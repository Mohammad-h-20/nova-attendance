require('../scripts/register.cjs');
const assert = require('node:assert/strict');
const {
  classifyRequest,
  createEmptyPolicyRules,
  normalizeWorkPolicy,
  sanitizePolicyRules,
  validatePolicyRequest,
  validatePolicyRules,
} = require('../lib/policy-rules.ts');
const { dailyAttendance, totalAttendance } = require('../lib/attendance-engine.ts');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('PASS', name);
}

const baseShift = {
  id: 'sh-a',
  name: 'Morning',
  daysOfWeek: ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'],
  startTime: '08:00',
  endTime: '16:00',
  breakMinutes: 0,
  floatingMinutes: 0,
  allowedDelayMinutes: 0,
  allowedEarlyLeaveMinutes: 0,
};
const nightShift = {
  ...baseShift,
  id: 'sh-b',
  name: 'Evening',
  startTime: '12:00',
  endTime: '20:00',
};
const person = { id: 'p1', firstName: 'Ali', lastName: 'Rezaei', personnelCode: '101', shiftId: 'sh-a' };
const colleague = { id: 'p2', firstName: 'Sara', lastName: 'Moradi', personnelCode: '102', shiftId: 'sh-b' };
const log = (time, type, date, pid = 'p1') => ({ id: `${pid}-${date}-${time}-${type}`, personnelId: pid, time, type, date });

const emptyPolicy = (rulesPatch = {}, overrides = {}) => {
  const rules = createEmptyPolicyRules('1405');
  Object.assign(rules, rulesPatch);
  return normalizeWorkPolicy({
    id: 'pol-t',
    name: 'Test Policy',
    enforceTimeConstraint: false,
    year: '1405',
    yearlyLeaveCapHours: 0,
    yearlyLeaveCapMinutes: 0,
    allowExceedYearlyCap: false,
    monthlyLeaveCapHours: 0,
    monthlyLeaveCapMinutes: 0,
    allowExceedMonthlyCap: false,
    transferableLeaveHours: 0,
    transferableLeaveMinutes: 0,
    mode: 'ساعتی',
    yearlyMaxHourlyRequests: 0,
    monthlyMaxHourlyRequests: 0,
    deadlineDaysAfter: 0,
    deadlineDaysBefore: 0,
    minHourlyRequestHours: 0,
    minHourlyRequestMinutes: 0,
    maxHourlyRequestHours: 0,
    maxHourlyRequestMinutes: 0,
    createdAt: '',
    rules,
    ...overrides,
  });
};

test('legacy policy without rules hydrates annual leave hourly rules without restricting other tabs', () => {
  const legacy = {
    id: 'pol-1', name: 'Legacy', enforceTimeConstraint: true, year: '1405',
    yearlyLeaveCapHours: 192, yearlyLeaveCapMinutes: 0, allowExceedYearlyCap: false,
    monthlyLeaveCapHours: 16, monthlyLeaveCapMinutes: 0, allowExceedMonthlyCap: true,
    transferableLeaveHours: 48, transferableLeaveMinutes: 30, mode: 'ساعتی',
    yearlyMaxHourlyRequests: 24, monthlyMaxHourlyRequests: 3, deadlineDaysAfter: 2, deadlineDaysBefore: 5,
    minHourlyRequestHours: 1, minHourlyRequestMinutes: 0, maxHourlyRequestHours: 4, maxHourlyRequestMinutes: 0,
    rules: {}, createdAt: '',
  };
  const n = normalizeWorkPolicy(legacy);
  assert.equal(n.rules.annualLeave.byYear['1405'].yearlyCapMinutes, 192 * 60);
  assert.equal(n.rules.annualLeave.byYear['1405'].transferableMinutes, 48 * 60 + 30);
  assert.equal(n.rules.annualLeave.hourly.maxCountMonth, 3);
  assert.equal(n.rules.annualLeave.hourly.deadline.daysAfter, 2);
  assert.equal(n.rules.sickLeave.monthlyCapMinutes, null);
  assert.equal(n.rules.manualTraffic.maxCountMonth, null);
  assert.equal(n.rules.offset.byYear['1405'].autoOffsetEnabled, false);
});

test('zero caps are preserved distinctly from unlimited null', () => {
  const rules = sanitizePolicyRules({
    sickLeave: { yearlyCapMinutes: 0, monthlyCapMinutes: 0, hourly: {}, daily: {} },
    manualTraffic: { maxCountYear: 0, maxCountMonth: 0, deadline: { mode: 'AFTER', daysAfter: 0, anchor: 'START' } },
  }, '1405');
  assert.equal(rules.sickLeave.yearlyCapMinutes, 0);
  assert.equal(rules.manualTraffic.maxCountMonth, 0);
  assert.equal(rules.manualTraffic.deadline.daysAfter, 0);
  assert.equal(rules.unpaidLeave.yearlyCapMinutes, null);
  const res = validatePolicyRequest(emptyPolicy({ manualTraffic: rules.manualTraffic }), {
    personnelId: 'p1', type: 'تردد دستی', startDate: '1405-06-10', endDate: '1405-06-10', submitDate: '1405-06-10',
  }, []);
  assert.match(res.error || '', /سقف تعداد درخواست/);
});

test('validation rejects invalid min > max or monthly > yearly caps', () => {
  const bad = createEmptyPolicyRules('1405');
  bad.overtime.monthlyCapMinutes = 600;
  bad.overtime.yearlyCapMinutes = 300;
  assert.throws(() => validatePolicyRules(bad), /ماهانه/);
  const badSpan = createEmptyPolicyRules('1405');
  badSpan.mission.hourly.minDuration = 180;
  badSpan.mission.hourly.maxDuration = 60;
  assert.throws(() => validatePolicyRules(badSpan), /حداقل/);
});

test('classifyRequest maps all 11 request types and legacy aliases', () => {
  assert.equal(classifyRequest('مرخصی روزانه').key, 'annualLeave');
  assert.equal(classifyRequest('مرخصی استعلاجی ساعتی').key, 'sickLeave');
  assert.equal(classifyRequest('مرخصی بدون حقوق').key, 'unpaidLeave');
  assert.equal(classifyRequest('مرخصی بی‌حقوق ساعتی').unit, 'HOURLY');
  assert.equal(classifyRequest('ماموریت روزانه').key, 'mission');
  assert.equal(classifyRequest('اضافه کاری ساعتی').key, 'overtime');
  assert.equal(classifyRequest('تردد دستی').key, 'manualTraffic');
  assert.equal(classifyRequest('تردد دستی پروژه').key, 'projectTraffic');
  assert.equal(classifyRequest('جابجایی شیفت').key, 'shiftMove');
  assert.equal(classifyRequest('تهاتر').key, 'offset');
  assert.equal(classifyRequest('روز تعطیل').key, 'offDay');
  assert.equal(classifyRequest('تعویض شیفت').key, 'shiftSwap');
});

test('annual leave carryover adds previous year unused balance and allowExceed flags manager approval', () => {
  const rules = createEmptyPolicyRules('1405');
  rules.annualLeave.byYear['1404'] = { yearlyCapMinutes: 600, allowExceedYearly: false, monthlyCapMinutes: null, allowExceedMonthly: false, transferableMinutes: 240 };
  rules.annualLeave.byYear['1405'] = { yearlyCapMinutes: 480, allowExceedYearly: true, monthlyCapMinutes: 300, allowExceedMonthly: false, transferableMinutes: 0 };
  const policy = emptyPolicy({ annualLeave: rules.annualLeave });
  const prior = [{ id: 'old', personnelId: 'p1', type: 'مرخصی استحقاقی ساعتی', status: 'تایید شده', startDate: '1404-06-01', endDate: '1404-06-01', durationMinutes: 400 }];
  // Remaining in 1404 = 200 <= transferable 240, so 1405 effective cap = 480 + 200 = 680.
  const current = [{ id: 'c1', personnelId: 'p1', type: 'مرخصی استحقاقی ساعتی', status: 'تایید شده', startDate: '1405-02-01', endDate: '1405-02-01', durationMinutes: 600 }];
  const within = validatePolicyRequest(policy, {
    personnelId: 'p1', type: 'مرخصی استحقاقی ساعتی', startDate: '1405-06-01', endDate: '1405-06-01', durationMinutes: 60, submitDate: '1405-06-01',
  }, [...prior, ...current]);
  assert.equal(within.error, undefined);
  assert.equal(within.requiresManagerApproval, false);

  const exceeded = validatePolicyRequest(policy, {
    personnelId: 'p1', type: 'مرخصی استحقاقی ساعتی', startDate: '1405-06-01', endDate: '1405-06-01', durationMinutes: 120, submitDate: '1405-06-01',
  }, [...prior, ...current]);
  assert.equal(exceeded.error, undefined);
  assert.equal(exceeded.requiresManagerApproval, true);
  assert.match(exceeded.approvalReason, /سالانه/);
});

test('enforceTimeConstraint re-checks deadline only when approving and flag is enabled', () => {
  const rules = createEmptyPolicyRules('1405');
  rules.offDay.deadline = { mode: 'BEFORE', daysAfter: null, daysBefore: 2, anchor: 'START' };
  const candidate = { personnelId: 'p1', type: 'روز تعطیل', startDate: '1405-06-10', endDate: '1405-06-10', submitDate: '1405-06-01' };

  const withoutEnforce = validatePolicyRequest(emptyPolicy({ offDay: rules.offDay }, { enforceTimeConstraint: false }), candidate, [], { phase: 'APPROVE', referenceDate: '1405-06-09' });
  assert.equal(withoutEnforce.error, undefined);

  const withEnforce = validatePolicyRequest(emptyPolicy({ offDay: rules.offDay }, { enforceTimeConstraint: true }), candidate, [], { phase: 'APPROVE', referenceDate: '1405-06-09' });
  assert.match(withEnforce.error || '', /حداقل ۲ روز قبل/);
});

test('sick leave, unpaid leave, mission and projectTraffic enforce duration, count, and END-anchor deadlines', () => {
  const rules = createEmptyPolicyRules('1405');
  rules.sickLeave.monthlyCapMinutes = 120;
  rules.mission.daily.minDuration = 2;
  rules.mission.daily.maxDuration = 3;
  rules.projectTraffic.deadline = { mode: 'AFTER', daysAfter: 2, daysBefore: null, anchor: 'END' };
  const policy = emptyPolicy({ sickLeave: rules.sickLeave, mission: rules.mission, projectTraffic: rules.projectTraffic });

  assert.match(validatePolicyRequest(policy, {
    personnelId: 'p1', type: 'مرخصی استعلاجی ساعتی', startDate: '1405-06-01', endDate: '1405-06-01', durationMinutes: 180, submitDate: '1405-06-01',
  }, []).error || '', /سقف ماهانه/);

  assert.match(validatePolicyRequest(policy, {
    personnelId: 'p1', type: 'ماموریت روزانه', startDate: '1405-06-01', endDate: '1405-06-01', submitDate: '1405-06-01',
  }, []).error || '', /کمتر از 2 روز|کمتر از ۲ روز/);

  assert.match(validatePolicyRequest(policy, {
    personnelId: 'p1', type: 'تردد دستی پروژه', startDate: '1405-06-01', endDate: '1405-06-01', submitDate: '1405-06-05',
  }, []).error || '', /پایان درخواست/);
});

test('attendance engine applies offDay, shiftMove, shiftSwap (both colleagues), and policy overtime cap', () => {
  const rules = createEmptyPolicyRules('1405');
  rules.overtime.monthlyCapMinutes = 90;
  const policy = emptyPolicy({ overtime: rules.overtime });
  const requests = [
    { id: 'off1', personnelId: 'p1', type: 'روز تعطیل', status: 'تایید شده', startDate: '1405-06-01', endDate: '1405-06-01' },
    { id: 'mv1', personnelId: 'p1', type: 'جابجایی شیفت', status: 'تایید شده', startDate: '1405-06-02', endDate: '1405-06-02', targetShiftId: 'sh-b' },
    { id: 'sw1', personnelId: 'p1', type: 'تعویض شیفت', status: 'تایید شده', startDate: '1405-06-03', endDate: '1405-06-03', swapPersonnelId: 'p2' },
  ];
  const logs = [
    log('12:00', 'CHECK_IN', '1405-06-02'), log('20:00', 'CHECK_OUT', '1405-06-02'),
    log('12:00', 'CHECK_IN', '1405-06-03'), log('22:00', 'CHECK_OUT', '1405-06-03'),
    log('08:00', 'CHECK_IN', '1405-06-03', 'p2'), log('16:00', 'CHECK_OUT', '1405-06-03', 'p2'),
  ];
  const rowsP1 = dailyAttendance({ person, shifts: [baseShift, nightShift], logs, requests, holidays: [], settings: { dailyOvertimeHours: 4, monthlyOvertimeHours: 100 }, policy, allPersonnel: [person, colleague], allRequests: requests }, '1405-06-01', '1405-06-03');
  assert.equal(rowsP1[0].obligation, 0);
  assert.equal(rowsP1[0].absence, 0);
  assert.equal(rowsP1[0].shiftName, 'روز تعطیل');
  assert.equal(rowsP1[1].shiftName, 'Evening');
  assert.equal(rowsP1[1].shortage, 0);
  assert.equal(rowsP1[2].shiftName, 'Evening');
  assert.equal(rowsP1[2].extra, 120);
  assert.equal(rowsP1[2].overtime, 90);

  const rowsP2 = dailyAttendance({ person: colleague, shifts: [baseShift, nightShift], logs, requests, holidays: [], settings: { dailyOvertimeHours: 4, monthlyOvertimeHours: 100 }, allPersonnel: [person, colleague], allRequests: requests }, '1405-06-03', '1405-06-03');
  assert.equal(rowsP2[0].shiftName, 'Morning');
  assert.equal(rowsP2[0].shortage, 0);
});

test('attendance engine applies monthly auto-offset and manual offset requests up to cap', () => {
  const rules = createEmptyPolicyRules('1405');
  rules.offset.byYear['1405'] = { monthlyCapMinutes: 90, autoOffsetEnabled: true };
  const policy = emptyPolicy({ offset: rules.offset });
  const logs = [
    log('09:00', 'CHECK_IN', '1405-06-01'), log('16:00', 'CHECK_OUT', '1405-06-01'), // 60m shortage
    log('08:00', 'CHECK_IN', '1405-06-02'), log('18:00', 'CHECK_OUT', '1405-06-02'), // 120m extra
  ];
  const rows = dailyAttendance({ person, shifts: [baseShift], logs, requests: [], holidays: [], settings: { dailyOvertimeHours: 4, monthlyOvertimeHours: 100 }, policy }, '1405-06-01', '1405-06-02');
  const totals = totalAttendance(rows);
  assert.equal(totals.offset, 60);
  assert.equal(totals.shortage, 0);
  assert.equal(totals.extra, 60);

  const manualRules = createEmptyPolicyRules('1405');
  manualRules.offset.byYear['1405'] = { monthlyCapMinutes: 45, autoOffsetEnabled: false };
  const manualPolicy = emptyPolicy({ offset: manualRules.offset });
  const manualRows = dailyAttendance({
    person, shifts: [baseShift], logs,
    requests: [{ id: 'of1', personnelId: 'p1', type: 'تهاتر', status: 'تایید شده', startDate: '1405-06-01', endDate: '1405-06-01', durationMinutes: 60 }],
    holidays: [], settings: { dailyOvertimeHours: 4, monthlyOvertimeHours: 100 }, policy: manualPolicy,
  }, '1405-06-01', '1405-06-02');
  const manualTotals = totalAttendance(manualRows);
  assert.equal(manualTotals.offset, 45);
  assert.equal(manualTotals.shortage, 15);
  assert.equal(manualTotals.extra, 75);
});

console.log(`${passed} policy rule checks passed`);
