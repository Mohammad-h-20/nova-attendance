const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ts = require('typescript');
const postcss = require('postcss');
const source = fs.readFileSync(path.join(__dirname, '../lib/theme.ts'), 'utf8');
const exportsObject = {};
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports: exportsObject });
const { themes, isTheme, isDarkTheme, themeInitScript } = exportsObject;
let checks = 0;
function initialize(saved, darkSystem = false, storageBlocked = false) {
  const root = { dataset: {}, style: {}, classList: { toggle: (name, enabled) => { root.dark = enabled; } } };
  vm.runInNewContext(themeInitScript, {
    document: { documentElement: root },
    localStorage: { getItem: () => { if (storageBlocked) throw Error('blocked'); return saved; } },
    matchMedia: () => ({ matches: darkSystem }),
  });
  return root;
}
for (const theme of themes) {
  const root = initialize(theme);
  assert.equal(root.dataset.theme, theme);
  assert.equal(root.dark, isDarkTheme(theme));
  assert.equal(root.style.colorScheme, isDarkTheme(theme) ? 'dark' : 'light');
  assert.equal(isTheme(theme), true);
  checks++;
}
for (const value of [null, '', 'unknown', '<script>', {}, 12]) {
  assert.equal(isTheme(value), false);
  assert.equal(initialize(value).dataset.theme, 'light');
  assert.equal(initialize(value, true).dataset.theme, 'dark');
  checks++;
}
assert.equal(initialize('sand', true, true).dataset.theme, 'dark');
checks++;

const css = postcss.parse(fs.readFileSync(path.join(__dirname, '../app/globals.css'), 'utf8'));
const luminance = channels => channels.map(n => { const v = n / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, n, i) => a + n * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);
for (const theme of themes) {
  const tokens = {};
  css.walkRules(rule => {
    if (!rule.selectors.some(selector => selector === ':root' || selector === `[data-theme="${theme}"]`)) return;
    rule.walkDecls(decl => { if (/^--/.test(decl.prop)) tokens[decl.prop] = decl.value.split(' ').map(Number); });
  });
  for (const [foreground, background] of [['--foreground', '--page'], ['--foreground', '--surface'], ['--slate-500', '--surface'], [isDarkTheme(theme) ? '--slate-300' : '--slate-600', '--surface']]) {
    assert.ok(contrast(tokens[foreground], tokens[background]) >= 4.5, `${theme}: ${foreground} / ${background} must have 4.5:1 contrast`);
  }
  checks++;
}
console.log(`PASS ${checks} theme checks: validation, before-paint initialization, system fallback, blocked storage and palette contrast`);
