require('../scripts/register.cjs');
const assert = require('node:assert/strict');
const { payrollSettings, calculateSlip, monthlyTax, eidiAmount, sanavatAmount, buildInstallments, daysInMonth, fillContract } = require('../lib/payroll.ts');

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('PASS', name); };
const s = payrollSettings({}, 1404);
const profile = { dailyWage: 4000000, housing: 9000000, food: 22000000, childAllowance: 3000000, seniority: 100000, attract: 0, otherBenefit: 0 };

check('tax is zero up to the exemption and progressive above it', () => {
  assert.equal(monthlyTax(240000000, s), 0);
  assert.equal(monthlyTax(300000000, s), 6000000); // 10% of 60M
  assert.equal(monthlyTax(400000000, s), 6000000 + 12000000 + 4000000); // 10% 60M, 15% 80M, 20% 20M
});

check('slip sums earnings and deductions and nets them', () => {
  const r = calculateSlip(profile, { workDays: 30, overtimeHours: 10, extraEarning: 0, extraDeduction: 0 }, s, { advances: 5000000, loanInstallments: 2000000, employerRate: 23 });
  assert.equal(r.earnings.base, 120000000);
  assert.equal(r.earnings.seniority, 3000000);
  assert.equal(r.earnings.overtime, Math.round(4100000 / 440 * 1.4 * 600));
  const gross = 120000000 + 3000000 + 9000000 + 22000000 + 3000000 + r.earnings.overtime;
  assert.equal(r.gross, gross);
  assert.equal(r.insurable, gross - 3000000, 'child allowance is not insurable');
  assert.equal(r.deductionsBreakdown.employeeInsurance, Math.round((gross - 3000000) * 0.07));
  assert.equal(r.net, r.gross - r.deductions);
  assert.equal(r.deductionsBreakdown.advances + r.deductionsBreakdown.loans, 7000000);
});

check('allowances are prorated by days worked', () => {
  const r = calculateSlip(profile, { workDays: 15, overtimeHours: 0, extraEarning: 0, extraDeduction: 0 }, s, { advances: 0, loanInstallments: 0, employerRate: 23 });
  assert.equal(r.earnings.housing, 4500000);
  assert.equal(r.earnings.base, 60000000);
});

check('custom factors apply with their insurable flag', () => {
  const custom = payrollSettings({ factors: [{ name: 'پاداش', kind: 'EARNING', amount: 1000000, insurable: false }, { name: 'صندوق', kind: 'DEDUCTION', amount: 500000 }] });
  const r = calculateSlip(profile, { workDays: 30, overtimeHours: 0, extraEarning: 0, extraDeduction: 0 }, custom, { advances: 0, loanInstallments: 0, employerRate: 0 });
  const plain = calculateSlip(profile, { workDays: 30, overtimeHours: 0, extraEarning: 0, extraDeduction: 0 }, s, { advances: 0, loanInstallments: 0, employerRate: 0 });
  assert.equal(r.gross, plain.gross + 1000000);
  assert.equal(r.insurable, plain.insurable);
  assert.equal(r.deductionsBreakdown.factors, 500000);
});

check('eidi is capped and prorated; sanavat prorated', () => {
  assert.equal(eidiAmount(4000000, 365, s), Math.min(240000000, 3463656 * 90));
  assert.equal(eidiAmount(1000000, 182.5, s), 30000000);
  assert.equal(sanavatAmount(4000000, 365, s), 120000000);
});

check('installments cover the total and roll over the year', () => {
  const list = buildInstallments(1000, 3, 1405, 11);
  assert.deepEqual(list.map(i => [i.year, i.month, i.amount]), [[1405, 11, 333], [1405, 12, 333], [1406, 1, 334]]);
});

check('Persian month lengths and contract placeholders', () => {
  assert.equal(daysInMonth(1405, 1), 31);
  assert.equal(daysInMonth(1405, 7), 30);
  assert([29, 30].includes(daysInMonth(1405, 12)));
  assert.equal(fillContract('کارگر $[first_name]$ $[unknown]$', { first_name: 'علی' }), 'کارگر علی $[unknown]$');
});

check('minute rates include daily seniority and separate deductions from gross', () => {
  const wage = { ...profile, dailyWage: 4300000, seniority: 100000 };
  const input = { workDays: 31, overtimeHours: 77/60, shortageMinutes: 13, extraEarning: 0, extraDeduction: 0 };
  const slip = calculateSlip(wage, input, payrollSettings({},1405), { monthDays:31, advances:0, loanInstallments:0, employerRate:23 });
  assert.equal(slip.earnings.overtime, 1078000);
  assert.equal(slip.deductionsBreakdown.shortage, 130000);
  assert.equal(slip.earnings.food, 22000000);
  assert.equal(slip.taxable, slip.gross);
  assert.equal(slip.net, slip.gross - slip.deductionsBreakdown.employeeInsurance - 130000);
});
check('monthly factors follow calendar length, and workshop overrides take precedence', () => {
  const settings = payrollSettings({},1405);
  assert.equal(monthlyTax(400000000,settings),0);
  assert.equal(monthlyTax(1600000000,settings),220000000);
  assert.equal(payrollSettings({taxExemptMonthly:123},1405).taxExemptMonthly,123);
  for (const monthDays of [29,30,31]) {
    const slip = calculateSlip(profile,{workDays:8,overtimeHours:0,extraEarning:0,extraDeduction:0},settings,{monthDays,advances:0,loanInstallments:0,employerRate:23});
    assert.equal(slip.earnings.food, Math.round(22000000*8/monthDays));
  }
});
check('review amounts, manual zero tax and exempt insurance affect totals once', () => {
  const inputs = { workDays:30, overtimeHours:0, extraEarning:0, extraDeduction:0,
    missionDays:2, missionRate:50000, mealDays:20, mealRate:10000, bonus:90000,
    eidi:50000, severance:30000, advances:40000, loans:50000, manualTax:0 };
  const extras = {monthDays:30, advances:40000, loanInstallments:50000, employerRate:23, exemption:'معاف از بیمه'};
  const slip = calculateSlip({...profile,dailyWage:20000000},inputs,s,extras);
  assert.equal(slip.earnings.mission,100000);
  assert.equal(slip.earnings.meals,200000);
  assert(slip.automaticTax>0);
  assert.equal(slip.employerInsurance,0);
  assert.equal(slip.deductions,90000);
  assert.equal(slip.net,slip.gross-90000);
  const automatic = calculateSlip({...profile,dailyWage:20000000},{...inputs,manualTax:undefined},s,extras);
  assert.equal(automatic.net,slip.net-slip.automaticTax);
});
console.log(`${passed} payroll checks passed`);
