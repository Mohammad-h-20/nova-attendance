const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

// Run the actual store and route handlers against a disposable storage file.
const root = path.resolve(__dirname, '..');
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'hozurak-regression-'));
process.env.STORAGE_PATH = path.join(temporary, 'data.json');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return originalResolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args);
};
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true }
}).outputText, filename);

process.env.LICENSE_MASTER_SECRET = 'isolated-regression-signing-secret-123456789';
process.env.LICENSE_PATH = path.join(temporary, 'license.json');
process.env.LICENSE_REGISTRY_PATH = path.join(temporary, 'licenses.json');
const { generateLicenseKey } = require('../lib/license-keys.ts');
fs.writeFileSync(process.env.LICENSE_PATH, JSON.stringify({ isActive: true, key: generateLicenseKey({ companyName: 'Regression', licenseType: 'ENTERPRISE', maxPersonnel: 100, validUntil: '2099-12-31', issuedAt: new Date().toISOString() }) }));
const { dataStore } = require('../lib/store.ts');
const requests = require('../app/api/requests/route.ts');
const fields = require('../app/api/custom-fields/route.ts');
const people = require('../app/api/personnel/route.ts');
const stats = require('../app/api/stats/route.ts');
const settingsRoute = require('../app/api/request-settings/route.ts');
const { overtimeApproval, defaultRequestSettings, requestDuration, validDate, currentMonthRange } = require('../lib/request-rules.ts');
const { validateCustomValues } = require('../lib/custom-fields.ts');
let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log(`PASS ${name}`); }
const request = (body, method = 'POST') => new Request('http://localhost/api', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

(async () => {
  const person = dataStore.getPersonnel()[0];
  const seed = JSON.parse(fs.readFileSync(process.env.STORAGE_PATH, 'utf8'));
  seed.requests = []; seed.attendanceLogs = []; seed.customFields = [];
  fs.writeFileSync(process.env.STORAGE_PATH, JSON.stringify(seed));
  let field;
  await test('empty collections stay empty after reload', () => {
    assert.equal(dataStore.getRequests().length, 0);
    assert.equal(dataStore.getCustomFields().length, 0);
  });
  await test('custom field appends and persists in order', async () => {
    field = (await (await fields.POST(request({ label: 'شماره بیمه آزمون', type: 'TEXT', required: true }))).json()).field;
    await fields.POST(request({ label: 'وضعیت آزمون', type: 'BOOLEAN', required: false }));
    assert.equal(dataStore.getCustomFields()[0].id, field.id);
    assert.equal(dataStore.getCustomFields()[1].label, 'وضعیت آزمون');
  });
  await test('invalid custom field definitions are rejected', async () => {
    assert.equal((await fields.POST(request({ label: 'گزینه خالی', type: 'DROPDOWN' }))).status, 400);
    assert.equal((await fields.POST(request({ label: 'نامعتبر', type: 'BAD' }))).status, 400);
  });
  await test('required custom fields validate and false is a valid answer', () => {
    assert.ok(validateCustomValues([field], {}));
    assert.equal(validateCustomValues([{ id: 'b', label: 'بیمه', type: 'BOOLEAN', required: true }], { b: false }), null);
  });
  await test('personnel edits preserve associations and password', async () => {
    const original = dataStore.getPersonnel().find(p => p.id === person.id);
    const result = await people.PATCH(request({ id: person.id, customFields: { [field.id]: '123' } }, 'PATCH'));
    assert.equal(result.status, 200);
    const edited = dataStore.getPersonnel().find(p => p.id === person.id);
    assert.equal(edited.shiftId, original.shiftId);
    assert.equal(edited.password, original.password);
    assert.equal(edited.customFields[field.id], '123');
    assert.equal((await result.json()).data.password, undefined);
  });
  await test('overtime limits use cumulative daily and monthly totals', () => {
    const base = { personnelId: person.id, startDate: '1405-07-01', durationMinutes: 120 };
    assert.equal(overtimeApproval(base, [], defaultRequestSettings).requiresManagerApproval, false);
    const previous = { ...base, id: 'earlier', durationMinutes: 1, type: 'اضافه کاری', status: 'در دست بررسی' };
    assert.equal(overtimeApproval(base, [previous], defaultRequestSettings).requiresManagerApproval, true);
    const month = { ...previous, startDate: '1405-07-02', durationMinutes: 6000 };
    assert.match(overtimeApproval(base, [month], defaultRequestSettings).approvalReason, /ماهانه/);
    assert.equal(overtimeApproval(base, [{ ...month, status: 'رد شده' }], defaultRequestSettings).requiresManagerApproval, false);
  });
  await test('invalid time ranges rejected', () => {
    assert.throws(() => requestDuration('18:00', '17:00'));
    assert.throws(() => requestDuration('25:00', '26:00'));
  });
  await test('Jalali dates reject rollover and handle real month lengths', () => {
    assert.equal(validDate('1405-07-31'), false);
    assert.equal(validDate('1405-12-30'), false);
    assert.equal(validDate('1405-07-30'), true);
    const range = currentMonthRange();
    assert.ok(validDate(range.from)); assert.ok(validDate(range.to));
  });
  await test('legacy overtime without duration still enforces the limit', () => {
    const item = { id: 'legacy', personnelId: person.id, startDate: '1405-07-01', startTime: '17:00', endTime: '20:00' };
    assert.equal(overtimeApproval(item, [], defaultRequestSettings).requiresManagerApproval, true);
  });
  let overtime;
  await test('over-limit overtime needs explicit manager confirmation', async () => {
    const response = await requests.POST(request({ personnelId: person.id, type: 'اضافه کاری ساعتی', startDate: '1405-07-01', startTime: '17:00', endTime: '20:00', reason: 'تکمیل کار' }));
    assert.equal(response.status, 201);
    overtime = (await response.json()).data;
    assert.equal(overtime.requiresManagerApproval, true);
    assert.equal((await requests.PATCH(request({ id: overtime.id, status: 'تایید شده' }, 'PATCH'))).status, 400);
    assert.equal((await requests.PATCH(request({ id: overtime.id, status: 'تایید شده', managerApproval: true }, 'PATCH'))).status, 200);
  });
  let mission;
  await test('mission stores destination, needs and assigned coordinator', async () => {
    const result = await settingsRoute.PUT(request({ ...defaultRequestSettings, missionCoordinatorId: person.id }, 'PUT'));
    assert.equal(result.status, 200);
    const response = await requests.POST(request({ personnelId: person.id, type: 'ماموریت روزانه', startDate: '1405-07-05', endDate: '1405-07-06', destination: 'کارخانه', coordinationNeeds: 'خودرو و هدیه', reason: 'جلسه' }));
    assert.equal(response.status, 201);
    mission = (await response.json()).data;
    assert.equal(mission.assignedToId, person.id);
    assert.equal(mission.coordinationNeeds, 'خودرو و هدیه');
    assert.equal(mission.coordinationStatus, 'PENDING');
  });
  await test('mission coordination follows approval and persists', async () => {
    assert.equal((await requests.PATCH(request({ id: mission.id, coordinationStatus: 'READY', coordinationComment: 'خودرو آماده' }, 'PATCH'))).status, 400);
    await requests.PATCH(request({ id: mission.id, status: 'تایید شده' }, 'PATCH'));
    assert.equal((await requests.PATCH(request({ id: mission.id, coordinationStatus: 'READY', coordinationComment: 'خودرو آماده' }, 'PATCH'))).status, 200);
    assert.equal(dataStore.getRequests().find(r => r.id === mission.id).coordinationStatus, 'READY');
  });
  await test('missing mission destination and forged traffic on leave rejected', async () => {
    assert.equal((await requests.POST(request({ personnelId: person.id, type: 'ماموریت روزانه', startDate: '1405-07-01', reason: 'جلسه' }))).status, 400);
    const result = await requests.POST(request({ personnelId: person.id, type: 'مرخصی روزانه', startDate: '1405-07-10', reason: 'مرخصی', trafficType: 'CHECK_IN' }));
    const leave = (await result.json()).data;
    assert.equal(leave.trafficType, undefined);
  });
  await test('manual traffic approval is idempotent', async () => {
    const result = await requests.POST(request({ personnelId: person.id, type: 'تردد دستی', startDate: '1405-07-10', startTime: '08:00', trafficType: 'CHECK_IN', reason: 'فراموشی' }));
    const item = (await result.json()).data;
    for (let i = 0; i < 2; i++) await requests.PATCH(request({ id: item.id, status: 'تایید شده' }, 'PATCH'));
    assert.equal(dataStore.getAttendanceLogs().length, 1);
    assert.equal((await requests.PATCH(request({ id: item.id, status: 'UNKNOWN' }, 'PATCH'))).status, 400);
  });
  await test('dashboard only counts leave and mission in selected date range', async () => {
    const response = await stats.GET(new Request('http://localhost/api/stats?date=1405-08-01'));
    const result = (await response.json()).data;
    assert.equal(result.onMissionToday, 0); assert.equal(result.onLeaveToday, 0);
    const legacyLeave = dataStore.addRequest({ personnelId: person.id, personnelName: person.firstName, personnelCode: person.personnelCode, type: 'مرخصی ساعتی', status: 'در دست بررسی', startDate: '1405-08-01', startTime: '09:00', endTime: '10:00' });
    dataStore.updateRequestStatus(legacyLeave.id, 'تایید شده');
    const legacyStats = await stats.GET(new Request('http://localhost/api/stats?date=1405-08-01'));
    assert.equal(legacyStats.status, 200); assert.equal((await legacyStats.json()).data.onLeaveToday, 1);
  });
  await test('request filtering matches category and date', async () => {
    const response = await requests.GET(new Request('http://localhost/api/requests?type=' + encodeURIComponent('اضافه') + '&fromDate=1405-07-01&toDate=1405-07-02'));
    const result = (await response.json()).data;
    assert.equal(result.length, 1); assert.equal(result[0].id, overtime.id);
  });
  await test('corrupt storage is preserved instead of resetting', () => {
    fs.writeFileSync(process.env.STORAGE_PATH, '{broken');
    assert.throws(() => dataStore.getState());
    assert.equal(fs.readFileSync(process.env.STORAGE_PATH, 'utf8'), '{broken');
  });
  console.log(`${passed} regression checks passed; original project data was untouched.`);
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => {
  fs.rmSync(temporary, { recursive: true, force: true });
});
