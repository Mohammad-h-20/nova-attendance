const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const Module = require('node:module');
const ts = require('typescript');
const { fork } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) { return originalResolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args); };
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText, filename);

if (process.argv.includes('--authority')) {
  const validate = require('../app/api/license/validate/route.ts');
  const http = require('node:http');
  const server = http.createServer(async (req, res) => {
    try {
      let body = ''; for await (const chunk of req) body += chunk;
      const result = await validate.POST(new Request('http://localhost/api/license/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }));
      res.writeHead(result.status, { 'Content-Type': 'application/json' }); res.end(await result.text());
    } catch { res.writeHead(500); res.end('{}'); }
  });
  server.listen(0, '127.0.0.1', () => process.send({ port: server.address().port }));
} else {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'hozurak-license-test-'));
  process.env.STORAGE_PATH = path.join(temporary, 'data.json');
  process.env.LICENSE_MASTER_SECRET = 'license-test-signing-secret-only-123456789';
  process.env.LICENSE_ADMIN_PASSWORD = 'license-test-admin-password-only';
  process.env.LICENSE_PATH = path.join(temporary, 'active.json');
  process.env.LICENSE_REGISTRY_PATH = path.join(temporary, 'registry.json');
  process.env.LICENSE_INSTALLATION_PATH = path.join(temporary, 'installation.json');
  delete process.env.LICENSE_SERVER_URL;
  const keys = require('../lib/license-keys.ts');
  const registry = require('../lib/license-registry.ts');
  const client = require('../lib/license.ts');
  const admin = require('../app/api/license-admin/route.ts');
  const session = require('../app/api/license-admin/session/route.ts');
  const validation = require('../app/api/license/validate/route.ts');
  const { requireActiveLicense } = require('../lib/license-access.ts');
  const personnelApi = require('../app/api/personnel/route.ts');
  const publicLicenseApi = require('../app/api/license/route.ts');
  const request = (body, cookie = '', method = 'POST', origin = 'http://localhost') => new Request('http://localhost/api/license-admin', { method, headers: { 'Content-Type': 'application/json', cookie, origin }, body: JSON.stringify(body) });
  let passed = 0;
  async function test(name, action) { await action(); passed++; console.log(`PASS ${name}`); }
  const tomorrow = new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10);
  const form = { name: 'Test organization', companyName: 'Test company', licenseType: 'ENTERPRISE', maxPersonnel: 100, maxInstallations: 2, validUntil: tomorrow, notes: 'private admin note' };
  let cookie, record, authority;
  (async () => {
    await test('current license imports once and stays active with a name', async () => {
      const key = keys.generateLicenseKey({ companyName: 'Existing company', licenseType: 'GOLD', maxPersonnel: 100, validUntil: tomorrow, issuedAt: new Date().toISOString() });
      fs.writeFileSync(process.env.LICENSE_PATH, JSON.stringify({ key, isActive: true }));
      assert.equal(registry.listLicenses().length, 1);
      assert.equal(registry.listLicenses().length, 1);
      const info = await client.getActiveLicense(); assert.equal(info.isActive, true); assert.equal(info.name, 'سازمان اصلی حضورک');
    });
    await test('management denies anonymous requests and wrong passwords', async () => {
      assert.equal((await admin.GET(new Request('http://localhost/api/license-admin'))).status, 401);
      assert.equal((await admin.POST(request(form))).status, 401);
      assert.equal((await publicLicenseApi.POST(request({ action: 'GENERATE' }))).status, 403);
      assert.equal((await session.POST(request({ password: 'wrong' }))).status, 401);
      assert.equal((await session.POST(request({ password: process.env.LICENSE_ADMIN_PASSWORD }, '', 'POST', 'http://evil.test'))).status, 403);
    });
    await test('login sets an HttpOnly Strict session and rejects tampering', async () => {
      const response = await session.POST(request({ password: process.env.LICENSE_ADMIN_PASSWORD }));
      assert.equal(response.status, 200); const header = response.headers.get('set-cookie');
      assert.match(header, /HttpOnly/i); assert.match(header, /SameSite=strict/i); cookie = header.split(';')[0];
      assert.equal((await admin.GET(new Request('http://localhost/api/license-admin', { headers: { cookie } }))).status, 200);
      assert.equal((await admin.GET(new Request('http://localhost/api/license-admin', { headers: { cookie: cookie.slice(0, -1) + 'x' } }))).status, 401);
    });
    await test('issuing license persists a signed key without internal notes', async () => {
      const response = await admin.POST(request(form, cookie)); assert.equal(response.status, 201);
      record = (await response.json()).data;
      const payload = keys.verifyLicenseKey(record.key).payload;
      assert.equal(payload.licenseId, record.id); assert.equal(payload.notes, undefined);
      assert.equal(registry.listLicenses().find(r => r.id === record.id).name, form.name);
    });
    await test('invalid expiry and capacity are rejected without creating records', async () => {
      assert.equal((await admin.POST(request({ ...form, validUntil: '2027-02-30' }, cookie))).status, 400);
      assert.equal((await admin.POST(request({ ...form, maxPersonnel: 0 }, cookie))).status, 400);
      assert.equal((await admin.PATCH(request({ id: record.id, expectedUpdatedAt: record.updatedAt, action: 'TOGGLE', enabled: false }, cookie, 'PATCH', 'https://evil.test'))).status, 403);
    });
    await test('expiry changes keep the customer key unchanged and record history', () => {
      const edited = registry.updateLicense(record.id, { ...form, action: 'EDIT', expectedUpdatedAt: record.updatedAt, validUntil: '2000-01-01' });
      assert.equal(edited.key, record.key); assert.equal(registry.resolveManagedKey(record.key).status, 'EXPIRED');
      assert.equal(edited.history[0].action, 'EDIT');
      record = registry.updateLicense(edited.id, { ...form, action: 'EDIT', expectedUpdatedAt: edited.updatedAt });
      assert.equal(registry.resolveManagedKey(record.key).isActive, true);
    });
    await test('stale edits are rejected and both extend and reduce work', () => {
      assert.throws(() => registry.updateLicense(record.id, { action: 'TOGGLE', expectedUpdatedAt: 'stale', enabled: false }), /تغییر/);
      const original = record.validUntil; const previousVersion = record.updatedAt;
      record = registry.updateLicense(record.id, { action: 'ADJUST_DAYS', expectedUpdatedAt: record.updatedAt, days: 30 });
      assert.ok(record.validUntil > original); assert.ok(record.updatedAt > previousVersion);
      assert.throws(() => registry.updateLicense(record.id, { action: 'ADJUST_DAYS', expectedUpdatedAt: previousVersion, days: 1 }), /تغییر/);
      record = registry.updateLicense(record.id, { action: 'ADJUST_DAYS', expectedUpdatedAt: record.updatedAt, days: -30 });
      assert.equal(record.validUntil, original);
    });
    await test('disabled keys cannot reactivate through the public activation API', async () => {
      record = registry.updateLicense(record.id, { action: 'TOGGLE', expectedUpdatedAt: record.updatedAt, enabled: false });
      assert.equal((await client.saveActiveLicense(record.key)).success, false);
      record = registry.updateLicense(record.id, { action: 'TOGGLE', expectedUpdatedAt: record.updatedAt, enabled: true });
      assert.equal((await client.saveActiveLicense(record.key)).success, true);
    });
    await test('server API protection follows central state', async () => {
      assert.equal(await requireActiveLicense(), null);
      record = registry.updateLicense(record.id, { action: 'TOGGLE', expectedUpdatedAt: record.updatedAt, enabled: false });
      assert.equal((await requireActiveLicense()).status, 403);
      assert.equal((await personnelApi.GET(new Request('http://localhost/api/personnel'))).status, 403);
      assert.equal((await admin.GET(new Request('http://localhost/api/license-admin', { headers: { cookie } }))).status, 200);
      record = registry.updateLicense(record.id, { action: 'TOGGLE', expectedUpdatedAt: record.updatedAt, enabled: true });
    });
    await test('unknown or forged signed keys are rejected', async () => {
      const forged = record.key.slice(0, -1) + (record.key.endsWith('0') ? '1' : '0');
      assert.equal(keys.verifyLicenseKey(forged).valid, false);
      const unknown = keys.generateLicenseKey({ companyName: 'Unknown', licenseType: 'GOLD', maxPersonnel: 10, validUntil: tomorrow, issuedAt: new Date().toISOString() });
      assert.equal((await client.saveActiveLicense(unknown)).success, false);
    });
    await test('installation registration is idempotent and capacity is enforced', async () => {
      for (let n = 0; n < 2; n++) assert.equal((await validation.POST(request({ licenseKey: record.key, installationId: 'installation-a', instanceName: 'First client' }))).status, 200);
      assert.equal(registry.listLicenses().find(r => r.id === record.id).installations.length, 1);
      assert.equal((await validation.POST(request({ licenseKey: record.key, installationId: 'installation-b' }))).status, 200);
      assert.equal((await validation.POST(request({ licenseKey: record.key, installationId: 'installation-c' }))).status, 403);
      assert.throws(() => registry.updateLicense(record.id, { ...form, action: 'EDIT', maxInstallations: 1, expectedUpdatedAt: record.updatedAt }), /سقف نصب/);
    });
    await test('an expired token can be renewed centrally without replacing the key', () => {
      const payload = keys.verifyLicenseKey(record.key).payload;
      const expiredKey = keys.generateLicenseKey({ ...payload, validUntil: '2000-01-01' });
      const data = JSON.parse(fs.readFileSync(process.env.LICENSE_REGISTRY_PATH, 'utf8'));
      data.licenses.find(r => r.id === record.id).key = expiredKey;
      fs.writeFileSync(process.env.LICENSE_REGISTRY_PATH, JSON.stringify(data));
      assert.equal(keys.verifyLicenseKey(expiredKey).valid, false);
      assert.equal(registry.resolveManagedKey(expiredKey).isActive, true);
      record.key = expiredKey;
      fs.writeFileSync(process.env.LICENSE_PATH, JSON.stringify({ key: expiredKey, isActive: true }));
    });
    await test('separate customer process validates and receives remote disable/enable', async () => {
      record = registry.updateLicense(record.id, { ...form, action: 'EDIT', expectedUpdatedAt: record.updatedAt, maxInstallations: 3 });
      authority = fork(__filename, ['--authority'], { env: { ...process.env, LICENSE_SERVER_URL: '' }, stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
      const port = await new Promise((resolve, reject) => { const timeout = setTimeout(() => reject(new Error('Authority did not start')), 10000); authority.once('message', message => { clearTimeout(timeout); resolve(message.port); }); authority.once('error', reject); });
      process.env.LICENSE_SERVER_URL = `http://127.0.0.1:${port}`;
      assert.equal((await client.getActiveLicense(true)).isActive, true);
      assert.equal((await admin.POST(request(form, cookie))).status, 403);
      record = registry.updateLicense(record.id, { action: 'TOGGLE', expectedUpdatedAt: record.updatedAt, enabled: false });
      assert.equal((await client.getActiveLicense(true)).status, 'DISABLED');
      assert.equal((await requireActiveLicense()).status, 403);
      record = registry.updateLicense(record.id, { action: 'TOGGLE', expectedUpdatedAt: record.updatedAt, enabled: true });
      assert.equal((await client.getActiveLicense(true)).isActive, true);
    });
    await test('central outage fails closed with a retryable status', async () => {
      authority.kill(); authority = undefined;
      process.env.LICENSE_SERVER_URL = 'http://127.0.0.1:1';
      assert.equal((await client.getActiveLicense(true)).status, 'UNAVAILABLE');
      assert.equal((await requireActiveLicense()).status, 503);
      delete process.env.LICENSE_SERVER_URL;
    });
    await test('corrupt registry is preserved rather than reset', () => {
      fs.writeFileSync(process.env.LICENSE_REGISTRY_PATH, '{broken');
      assert.throws(() => registry.listLicenses());
      assert.equal(fs.readFileSync(process.env.LICENSE_REGISTRY_PATH, 'utf8'), '{broken');
    });
    console.log(`${passed} license checks passed; all license files were isolated.`);
  })().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => { authority?.kill(); fs.rmSync(temporary, { force: true, recursive: true }); });
}
