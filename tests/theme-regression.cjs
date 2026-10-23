require('../scripts/register.cjs');
const assert=require('node:assert/strict'),vm=require('node:vm');
const {themes,isTheme,isDarkTheme,themeInitScript,applyAppearance,themePresets,validCustom}=require('../lib/theme.ts');
const lum=c=>c.map(n=>{const v=n/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,n,i)=>s+n*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
function root(){const r={dataset:{},style:{setProperty:(k,v)=>r.tokens[k]=v.split(' ').map(Number)},tokens:{},classList:{toggle:(k,v)=>r.dark=v}};return r;}
let passed=0;function check(name,fn){fn();passed++;console.log('PASS',name)}
check('eight presets and custom are all accepted',()=>{assert.equal(Object.keys(themePresets).length,8);for(const t of themes)assert(isTheme(t));assert(!isTheme('__proto__'));assert(!isTheme('unknown'))});
for(const theme of Object.keys(themePresets))check(`${theme} initializes before paint with readable copy`,()=>{const r=root();vm.runInNewContext(themeInitScript,{document:{documentElement:r},localStorage:{getItem:k=>k==='app-theme'?theme:null},matchMedia:()=>({matches:false})});assert.equal(r.dataset.theme,theme);assert.equal(r.dark,isDarkTheme(theme));for(const bg of ['--page','--surface'])for(const fg of ['--foreground','--slate-500'])assert(contrast(r.tokens[fg],r.tokens[bg])>=4.45,`${theme}: ${fg} ${bg}`);assert(contrast(r.tokens['--accent-700'],[255,255,255])>=4.5)});
for(const background of ['#000000','#ffffff','#777777','#ff00cc','#00ff00'])check(`custom ${background} generates accessible surfaces`,()=>{const custom={mode:'dark',background,accent:'#ffff00'},r=root();assert(validCustom(custom));vm.runInNewContext(`(${applyAppearance.toString()})('custom',${JSON.stringify(custom)},${JSON.stringify(themePresets)})`,{document:{documentElement:r}});for(const bg of ['--page','--surface'])assert(contrast(r.tokens['--foreground'],r.tokens[bg])>=4.45);assert(contrast(r.tokens['--accent-700'],[255,255,255])>=4.5)});
check('blocked storage follows system preference',()=>{const r=root();vm.runInNewContext(themeInitScript,{document:{documentElement:r},localStorage:{getItem:()=>{throw Error()}},matchMedia:()=>({matches:true})});assert.equal(r.dataset.theme,'dark')});
check('invalid custom colors are rejected',()=>{assert(!validCustom({mode:'dark',background:'red',accent:'#000000'}));assert(!validCustom({mode:'system',background:'#000000',accent:'#ffffff'}))});
console.log(`${passed} appearance checks passed`);
