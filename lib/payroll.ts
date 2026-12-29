import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';

/** Amounts are whole rials. Rates are percentages. */
export interface TaxBracket { upTo: number | null; rate: number }
export interface PayrollFactor { id: string; name: string; kind: 'EARNING' | 'DEDUCTION'; amount: number; insurable: boolean; taxable: boolean }
export interface PayrollSettings {
  minDailyWage: number;
  hoursPerDay: number;
  overtimeRate: number;
  employeeInsuranceRate: number;
  taxExemptMonthly: number;
  taxBrackets: TaxBracket[];
  eidi: { days: number; capDays: number };
  sanavat: { daysPerYear: number };
  print: { showLogo: boolean; showEmployerShare: boolean; footer: string; signatures: string };
  factors: PayrollFactor[];
}

// Defaults follow the 1404 circulars; each workshop must confirm them in settings for the current year.
export const defaultPayrollSettings: PayrollSettings = {
  minDailyWage: 3463656,
  hoursPerDay: 7.33,
  overtimeRate: 1.4,
  employeeInsuranceRate: 7,
  taxExemptMonthly: 240000000,
  taxBrackets: [
    { upTo: 300000000, rate: 10 },
    { upTo: 380000000, rate: 15 },
    { upTo: 500000000, rate: 20 },
    { upTo: 666666667, rate: 25 },
    { upTo: null, rate: 30 },
  ],
  eidi: { days: 60, capDays: 90 },
  sanavat: { daysPerYear: 30 },
  print: { showLogo: true, showEmployerShare: false, footer: '', signatures: 'امضای کارفرما|امضای کارمند' },
  factors: [],
};

const num = (v: unknown, fallback = 0) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : fallback; };

/** Merges stored workshop settings over defaults, dropping invalid values. */
export function payrollSettings(stored: any, year = currentPersianMonth().year): PayrollSettings {
  const s = stored && typeof stored === 'object' ? stored : {};
  const d = year === 1405 ? {
    ...defaultPayrollSettings,
    minDailyWage: 5541850,
    taxExemptMonthly: 400000000,
    taxBrackets: [800000000, 1000000000, 1200000000, 1400000000, null].map((upTo, i) => ({ upTo, rate: 10 + i * 5 })),
  } : defaultPayrollSettings;
  const brackets = Array.isArray(s.taxBrackets) && s.taxBrackets.length
    ? s.taxBrackets.map((b: any) => ({ upTo: b?.upTo == null || b.upTo === '' ? null : num(b.upTo), rate: Math.min(100, num(b?.rate)) }))
    : d.taxBrackets;
  return {
    minDailyWage: num(s.minDailyWage, d.minDailyWage),
    hoursPerDay: num(s.hoursPerDay, d.hoursPerDay) || d.hoursPerDay,
    overtimeRate: num(s.overtimeRate, d.overtimeRate),
    employeeInsuranceRate: Math.min(100, num(s.employeeInsuranceRate, d.employeeInsuranceRate)),
    taxExemptMonthly: num(s.taxExemptMonthly, d.taxExemptMonthly),
    taxBrackets: brackets,
    eidi: { days: num(s.eidi?.days, d.eidi.days), capDays: num(s.eidi?.capDays, d.eidi.capDays) },
    sanavat: { daysPerYear: num(s.sanavat?.daysPerYear, d.sanavat.daysPerYear) },
    print: {
      showLogo: s.print?.showLogo ?? d.print.showLogo,
      showEmployerShare: s.print?.showEmployerShare ?? d.print.showEmployerShare,
      footer: typeof s.print?.footer === 'string' ? s.print.footer.slice(0, 500) : d.print.footer,
      signatures: typeof s.print?.signatures === 'string' ? s.print.signatures.slice(0, 200) : d.print.signatures,
    },
    factors: Array.isArray(s.factors) ? s.factors.filter((f: any) => f?.name).map((f: any) => ({
      id: String(f.id || f.name), name: String(f.name).slice(0, 80), kind: f.kind === 'DEDUCTION' ? 'DEDUCTION' : 'EARNING',
      amount: num(f.amount), insurable: f.insurable !== false, taxable: f.taxable !== false,
    })) : [],
  };
}

export const monthNames = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export function daysInMonth(year: number, month: number) {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return new DateObject({ calendar: persian, year, month: 12, day: 1 }).month.length;
}
export function currentPersianMonth() {
  const d = new DateObject({ calendar: persian });
  return { year: d.year, month: d.month.number };
}

/** Progressive monthly tax on income above the exemption. */
export function monthlyTax(taxable: number, s: PayrollSettings) {
  let tax = 0, floor = s.taxExemptMonthly;
  for (const b of s.taxBrackets) {
    const ceiling = b.upTo ?? Infinity;
    if (taxable <= floor) break;
    tax += (Math.min(taxable, ceiling) - floor) * b.rate / 100;
    floor = Math.max(floor, ceiling);
  }
  return Math.round(tax);
}

export interface SalaryProfile { dailyWage: number; housing: number; food: number; childAllowance: number; seniority: number; attract: number; otherBenefit: number }
export const workFields = {
  absenceDays: 'غیبت', missionDays: 'روز مأموریت', mealDays: 'روز حق غذا',
  leaveDays: 'روز مرخصی استحقاقی', leaveMinutes: 'دقیقه مرخصی استحقاقی',
  sickDays: 'روز استعلاجی', unpaidDays: 'روز بدون حقوق',
  bonus: 'پاداش', eidi: 'عیدی', severance: 'سنوات پایان سال',
  missionRate: 'حق مأموریت روزانه', mealRate: 'حق غذا روزانه',
  advances: 'مساعده', loans: 'تسهیلات', manualTax: 'مالیات دستی',
} as const;
export type DetailKey = keyof typeof workFields;
export interface SlipInputs extends Partial<Record<DetailKey, number>> { workDays: number; overtimeHours: number; extraEarning: number; extraDeduction: number; shortageMinutes?: number }
export interface SlipExtras { advances: number; loanInstallments: number; employerRate: number; monthDays?: number; exemption?: string }

export function calculateSlip(p: SalaryProfile, input: SlipInputs, s: PayrollSettings, extra: SlipExtras) {
  const monthDays = extra.monthDays ?? 30;
  const days = Math.min(extra.monthDays ?? 31, num(input.workDays));
  const ratio = days / monthDays;
  const minuteWage = (num(p.dailyWage) + num(p.seniority)) / Math.max(1, Math.round(s.hoursPerDay * 60));
  const r = Math.round;
  const earnings = {
    base: r(num(p.dailyWage) * days),
    seniority: r(num(p.seniority) * days),
    housing: r(num(p.housing) * ratio),
    food: r(num(p.food) * ratio),
    childAllowance: r(num(p.childAllowance) * ratio),
    attract: r(num(p.attract) * ratio),
    otherBenefit: r(num(p.otherBenefit) * ratio),
    overtime: r(minuteWage * Math.round(num(input.overtimeHours) * 60) * s.overtimeRate),
    mission: r(num(input.missionDays) * num(input.missionRate)),
    meals: r(num(input.mealDays) * num(input.mealRate)),
    bonus: r(num(input.bonus)),
    eidi: r(num(input.eidi)),
    severance: r(num(input.severance)),
    factors: s.factors.filter(f => f.kind === 'EARNING').reduce((t, f) => t + f.amount, 0),
    extra: r(num(input.extraEarning)),
  };
  const gross = Object.values(earnings).reduce((a, b) => a + b, 0);
  const nonInsurable = earnings.childAllowance + earnings.mission + earnings.eidi + earnings.severance + s.factors.filter(f => f.kind === 'EARNING' && !f.insurable).reduce((t, f) => t + f.amount, 0);
  const insurable = extra.exemption === 'معاف از بیمه' ? 0 : Math.max(0, gross - nonInsurable);
  const employeeInsurance = r(insurable * s.employeeInsuranceRate / 100);
  const unemploymentInsurance = extra.employerRate === 23 ? r(insurable * 3 / 100) : 0;
  const employerShare = r(insurable * (extra.employerRate === 23 ? 20 : num(extra.employerRate)) / 100);
  const employerInsurance = employerShare + unemploymentInsurance;
  const nonTaxable = earnings.mission + earnings.severance + Math.min(earnings.eidi, s.taxExemptMonthly) + s.factors.filter(f => f.kind === 'EARNING' && !f.taxable).reduce((t, f) => t + f.amount, 0);
  const taxable = extra.exemption === 'معاف از مالیات' ? 0 : Math.max(0, gross - nonTaxable);
  const automaticTax = monthlyTax(taxable, s);
  const tax = input.manualTax ?? automaticTax;
  const deductionsBreakdown = {
    employeeInsurance, tax,
    shortage: r(minuteWage * num(input.shortageMinutes)),
    advances: r(num(input.advances ?? extra.advances)),
    loans: r(num(input.loans ?? extra.loanInstallments)),
    factors: s.factors.filter(f => f.kind === 'DEDUCTION').reduce((t, f) => t + f.amount, 0),
    extra: r(num(input.extraDeduction)),
  };
  const deductions = Object.values(deductionsBreakdown).reduce((a, b) => a + b, 0);
  return { workDays: days, automaticTax, earnings, deductionsBreakdown, gross, insurable, taxable, employerInsurance, employerShare, unemploymentInsurance, deductions, net: gross - deductions };
}

/** Eid bonus for days worked in a year: N days' wage, capped at capDays of the legal minimum. */
export function eidiAmount(dailyWage: number, workedDays: number, s: PayrollSettings, yearDays = 365) {
  const full = Math.min(num(dailyWage) * s.eidi.days, s.minDailyWage * s.eidi.capDays);
  return Math.round(full * Math.min(1, num(workedDays) / yearDays));
}
/** Severance (سنوات) for days worked in a year. */
export function sanavatAmount(dailyWage: number, workedDays: number, s: PayrollSettings, yearDays = 365) {
  return Math.round(num(dailyWage) * s.sanavat.daysPerYear * Math.min(1, num(workedDays) / yearDays));
}

export interface Installment { year: number; month: number; amount: number; paid: boolean }
/** Equal monthly installments of principal + interest; the last one absorbs rounding. */
export function buildInstallments(total: number, count: number, startYear: number, startMonth: number): Installment[] {
  const n = Math.max(1, Math.min(120, Math.floor(num(count, 1))));
  const each = Math.floor(num(total) / n);
  return Array.from({ length: n }, (_, i) => {
    const m = startMonth - 1 + i;
    return { year: startYear + Math.floor(m / 12), month: (m % 12) + 1, amount: i === n - 1 ? num(total) - each * (n - 1) : each, paid: false };
  });
}

export const rial = (n: number) => Math.round(Number.isFinite(n) ? n : 0).toLocaleString('fa-IR');

/** Contract template placeholders: $[key]$. */
export const contractPlaceholders: [string, string][] = [
  ['workshop_name', 'نام کارگاه'], ['boss', 'نام کارفرما'], ['workshop_address', 'آدرس کارگاه'],
  ['first_name', 'نام'], ['last_name', 'نام خانوادگی'], ['father_name', 'نام پدر'], ['melli_code', 'کد ملی'],
  ['personnel_code', 'کد پرسنلی'], ['job_title', 'سمت'], ['start_date', 'تاریخ شروع'], ['end_date', 'تاریخ پایان'],
  ['daily_salary', 'مزد روزانه'], ['month_salary', 'حقوق ماهانه'], ['home', 'حق مسکن'], ['food', 'بن خوار و بار'],
  ['attract', 'حق جذب'], ['benefit', 'سایر مزایا'], ['sum', 'جمع دریافتی'], ['account_number', 'شماره حساب'], ['bank', 'بانک'],
];
export function fillContract(body: string, values: Record<string, string>) {
  return body.replace(/\$\[(\w+)\]\$/g, (m, key) => values[key] ?? m);
}

/** Payroll file fields kept per personnel (labels for forms, keys for storage). Options make a select. */
export const payrollDetailFields: [string, string, string[]?][] = [
  ['nationality','ملیت'], ['country','کشور'], ['issueDate','تاریخ صدور شناسنامه'], ['issuePlace','محل صدور شناسنامه'],
  ['issueDistrict','بخش محل صدور'], ['experienceMonths','سابقه به ماه'], ['insuranceDescription','شرح بیمه'],
  ['jobCategory','رسته شغلی'], ['servicePlace','محل خدمت'], ['serviceStatus','وضعیت محل خدمت'],
  ['fatherName', 'نام پدر'], ['idNumber', 'شماره شناسنامه'], ['birthDate', 'تاریخ تولد'], ['birthPlace', 'محل تولد'],
  ['gender', 'جنسیت', ['مرد', 'زن']], ['maritalStatus', 'وضعیت تأهل', ['مجرد', 'متأهل']], ['children', 'تعداد فرزندان'],
  ['militaryService', 'خدمت سربازی', ['انجام داده', 'انجام نداده', 'معاف', 'مشمول نیست']],
  ['education', 'مدرک تحصیلی', ['زیر دیپلم', 'دیپلم', 'کاردانی', 'کارشناسی', 'کارشناسی ارشد', 'دکتری']], ['field', 'رشته تحصیلی'],
  ['insuranceType', 'نوع بیمه', ['تامین اجتماعی', 'خدمات درمانی', 'نیروهای مسلح', 'سایر']], ['insuranceNumber', 'شماره بیمه'],
  ['insuranceJob', 'سمت یا شغل (بیمه)'], ['taxJob', 'سمت یا شغل (دارایی)'], ['startDate', 'تاریخ شروع به کار'], ['endDate', 'تاریخ ترک کار'],
  ['bankName', 'نام بانک'], ['accountNumber', 'شماره حساب حقوق'],
  ['employmentType', 'نوع استخدام', ['قراردادی', 'رسمی', 'پیمانی', 'ساعتی', 'پروژه‌ای']], ['contractType', 'نوع قرارداد', ['تمام وقت', 'پاره وقت']],
  ['exemption', 'وضعیت معافیت', ['عدم معافیت', 'معاف از بیمه', 'معاف از مالیات']], ['address', 'آدرس'],
];
export const salaryFields = [['dailyWage', 'مزد روزانه'], ['housing', 'حق مسکن (ماهانه)'], ['food', 'بن خوار و بار (ماهانه)'], ['childAllowance', 'حق اولاد (ماهانه)'], ['seniority', 'پایه سنوات (روزانه)'], ['attract', 'حق جذب (ماهانه)'], ['otherBenefit', 'سایر مزایا (ماهانه)']] as const;
