import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import { normalizeDate, timeMinutes, today } from './request-rules';
import type {
  AnnualLeaveYearRule,
  DeadlineRule,
  OffsetYearRule,
  RequestItem,
  RequestSettings,
  WorkPolicy,
  WorkPolicyRules,
} from './types';

export type PolicyRuleKey =
  | 'annualLeave'
  | 'sickLeave'
  | 'unpaidLeave'
  | 'mission'
  | 'overtime'
  | 'manualTraffic'
  | 'projectTraffic'
  | 'shiftMove'
  | 'offset'
  | 'offDay'
  | 'shiftSwap';

export type RequestUnit = 'HOURLY' | 'DAILY' | 'POINT';
export type InboxCategory = 'LEAVE' | 'OVERTIME' | 'MISSION' | 'TRAFFIC' | 'SHIFT' | 'OFFSET';

export const POLICY_TAB_LABELS: Record<PolicyRuleKey, string> = {
  annualLeave: 'مرخصی استحقاقی',
  sickLeave: 'مرخصی استعلاجی',
  unpaidLeave: 'مرخصی بی‌حقوق',
  mission: 'ماموریت',
  overtime: 'اضافه کار',
  manualTraffic: 'تردد دستی',
  projectTraffic: 'تردد دستی پروژه',
  shiftMove: 'جابجایی شیفت',
  offset: 'تهاتر',
  offDay: 'روز تعطیل',
  shiftSwap: 'تعویض شیفت',
};

export const POLICY_TABS: PolicyRuleKey[] = [
  'annualLeave',
  'sickLeave',
  'unpaidLeave',
  'mission',
  'overtime',
  'manualTraffic',
  'projectTraffic',
  'shiftMove',
  'offset',
  'offDay',
  'shiftSwap',
];

export const REQUEST_TYPES_BY_CATEGORY: Record<string, string[]> = {
  'مرخصی': [
    'مرخصی استحقاقی روزانه',
    'مرخصی استحقاقی ساعتی',
    'مرخصی استعلاجی روزانه',
    'مرخصی استعلاجی ساعتی',
    'مرخصی بی‌حقوق روزانه',
    'مرخصی بی‌حقوق ساعتی',
  ],
  'ماموریت': ['ماموریت روزانه', 'ماموریت ساعتی'],
  'اضافه کاری': ['اضافه کاری ساعتی'],
  'تردد': ['تردد دستی', 'تردد دستی پروژه'],
  'شیفت و تعطیلی': ['جابجایی شیفت', 'تعویض شیفت', 'روز تعطیل'],
  'تهاتر': ['تهاتر'],
};

export const ALL_REQUEST_TYPES = Object.values(REQUEST_TYPES_BY_CATEGORY).flat();

const MINUTES_PER_WORKDAY = 440;

const persianDayNumber = (value: string) =>
  Math.floor(
    new DateObject({ date: normalizeDate(value), format: 'YYYY-MM-DD', calendar: persian })
      .toDate()
      .getTime() / 86400000,
  );

export function parseNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function combineHoursMinutes(hours: unknown, minutes: unknown): number | null {
  const h = parseNullableNumber(hours);
  const m = parseNullableNumber(minutes);
  if (h === null && m === null) return null;
  return (h ?? 0) * 60 + (m ?? 0);
}

export function splitMinutes(total: number | null | undefined): { hours: string; minutes: string } {
  if (total === null || total === undefined || !Number.isFinite(total)) return { hours: '', minutes: '' };
  const safe = Math.max(0, Math.round(total));
  return { hours: String(Math.floor(safe / 60)), minutes: String(safe % 60) };
}

export const defaultDeadline = (mode: 'AFTER' | 'BEFORE' = 'AFTER'): DeadlineRule => ({
  mode,
  daysAfter: null,
  daysBefore: null,
  anchor: 'START',
});

export const defaultUnitRule = () => ({
  maxCountYear: null as number | null,
  maxCountMonth: null as number | null,
  minDuration: null as number | null,
  maxDuration: null as number | null,
  deadline: defaultDeadline('AFTER'),
});

export const defaultCountRule = () => ({
  maxCountYear: null as number | null,
  maxCountMonth: null as number | null,
  deadline: defaultDeadline('AFTER'),
});

export const defaultAnnualLeaveYearRule = (): AnnualLeaveYearRule => ({
  yearlyCapMinutes: null,
  allowExceedYearly: false,
  monthlyCapMinutes: null,
  allowExceedMonthly: false,
  transferableMinutes: null,
});

export const defaultOffsetYearRule = (): OffsetYearRule => ({
  monthlyCapMinutes: null,
  autoOffsetEnabled: false,
});

export function createEmptyPolicyRules(year = today().slice(0, 4)): WorkPolicyRules {
  return {
    annualLeave: {
      byYear: { [year]: defaultAnnualLeaveYearRule() },
      hourly: defaultUnitRule(),
      daily: defaultUnitRule(),
    },
    sickLeave: {
      yearlyCapMinutes: null,
      monthlyCapMinutes: null,
      hourly: defaultUnitRule(),
      daily: defaultUnitRule(),
    },
    unpaidLeave: {
      yearlyCapMinutes: null,
      monthlyCapMinutes: null,
      hourly: defaultUnitRule(),
      daily: defaultUnitRule(),
    },
    mission: {
      yearlyCapMinutes: null,
      monthlyCapMinutes: null,
      hourly: defaultUnitRule(),
      daily: defaultUnitRule(),
    },
    overtime: {
      yearlyCapMinutes: null,
      monthlyCapMinutes: null,
      maxCountYear: null,
      maxCountMonth: null,
      minDurationMinutes: null,
      maxDurationMinutes: null,
      deadline: defaultDeadline('AFTER'),
    },
    manualTraffic: defaultCountRule(),
    projectTraffic: defaultCountRule(),
    shiftMove: defaultCountRule(),
    offset: {
      byYear: { [year]: defaultOffsetYearRule() },
      maxCountYear: null,
      maxCountMonth: null,
      deadline: defaultDeadline('AFTER'),
    },
    offDay: {
      maxCountYear: null,
      maxCountMonth: null,
      deadline: defaultDeadline('AFTER'),
    },
    shiftSwap: defaultCountRule(),
  };
}

function sanitizeDeadline(raw: any): DeadlineRule {
  return {
    mode: raw?.mode === 'BEFORE' ? 'BEFORE' : 'AFTER',
    daysAfter: parseNullableNumber(raw?.daysAfter),
    daysBefore: parseNullableNumber(raw?.daysBefore),
    anchor: raw?.anchor === 'END' ? 'END' : 'START',
  };
}

function sanitizeUnitRule(raw: any) {
  return {
    maxCountYear: parseNullableNumber(raw?.maxCountYear),
    maxCountMonth: parseNullableNumber(raw?.maxCountMonth),
    minDuration: parseNullableNumber(raw?.minDuration),
    maxDuration: parseNullableNumber(raw?.maxDuration),
    deadline: sanitizeDeadline(raw?.deadline),
  };
}

function sanitizeCountRule(raw: any) {
  return {
    maxCountYear: parseNullableNumber(raw?.maxCountYear),
    maxCountMonth: parseNullableNumber(raw?.maxCountMonth),
    deadline: sanitizeDeadline(raw?.deadline),
  };
}

function assertPositiveRange(label: string, min: number | null, max: number | null) {
  if (min !== null && max !== null && min > max) {
    throw new Error(`حداقل ${label} نمی‌تواند از حداکثر آن بیشتر باشد.`);
  }
}

function assertCountRange(label: string, month: number | null, year: number | null) {
  if (month !== null && !Number.isInteger(month)) throw new Error(`سقف تعداد ماهانه ${label} باید عدد صحیح باشد.`);
  if (year !== null && !Number.isInteger(year)) throw new Error(`سقف تعداد سالانه ${label} باید عدد صحیح باشد.`);
  if (month !== null && year !== null && month > year) {
    throw new Error(`سقف تعداد ماهانه ${label} نمی‌تواند از سقف سالانه بیشتر باشد.`);
  }
}

function assertDeadlineDays(label: string, deadline: DeadlineRule) {
  if (deadline.daysAfter !== null && !Number.isInteger(deadline.daysAfter)) {
    throw new Error(`مهلت ثبت بعد از درخواست برای ${label} باید عدد صحیح روز باشد.`);
  }
  if (deadline.daysBefore !== null && !Number.isInteger(deadline.daysBefore)) {
    throw new Error(`مهلت ثبت قبل از درخواست برای ${label} باید عدد صحیح روز باشد.`);
  }
}

function assertCapOrder(label: string, month: number | null, year: number | null) {
  if (month !== null && year !== null && month > year) {
    throw new Error(`سقف ماهانه ${label} نمی‌تواند از سقف سالانه بیشتر باشد.`);
  }
}

export function sanitizePolicyRules(raw: any, activeYear: string): WorkPolicyRules {
  const base = createEmptyPolicyRules(activeYear);
  if (!raw || typeof raw !== 'object') return base;

  const annualYears: Record<string, AnnualLeaveYearRule> = {};
  if (raw.annualLeave?.byYear && typeof raw.annualLeave.byYear === 'object') {
    for (const [yr, entry] of Object.entries<any>(raw.annualLeave.byYear)) {
      if (!/^1[34]\d{2}$/.test(yr)) continue;
      annualYears[yr] = {
        yearlyCapMinutes: parseNullableNumber(entry?.yearlyCapMinutes),
        allowExceedYearly: Boolean(entry?.allowExceedYearly),
        monthlyCapMinutes: parseNullableNumber(entry?.monthlyCapMinutes),
        allowExceedMonthly: Boolean(entry?.allowExceedMonthly),
        transferableMinutes: parseNullableNumber(entry?.transferableMinutes),
      };
    }
  }
  if (!annualYears[activeYear]) annualYears[activeYear] = defaultAnnualLeaveYearRule();

  const offsetYears: Record<string, OffsetYearRule> = {};
  if (raw.offset?.byYear && typeof raw.offset.byYear === 'object') {
    for (const [yr, entry] of Object.entries<any>(raw.offset.byYear)) {
      if (!/^1[34]\d{2}$/.test(yr)) continue;
      offsetYears[yr] = {
        monthlyCapMinutes: parseNullableNumber(entry?.monthlyCapMinutes),
        autoOffsetEnabled: Boolean(entry?.autoOffsetEnabled),
      };
    }
  }
  if (!offsetYears[activeYear]) offsetYears[activeYear] = defaultOffsetYearRule();

  return {
    annualLeave: {
      byYear: annualYears,
      hourly: sanitizeUnitRule(raw.annualLeave?.hourly),
      daily: sanitizeUnitRule(raw.annualLeave?.daily),
    },
    sickLeave: {
      yearlyCapMinutes: parseNullableNumber(raw.sickLeave?.yearlyCapMinutes),
      monthlyCapMinutes: parseNullableNumber(raw.sickLeave?.monthlyCapMinutes),
      hourly: sanitizeUnitRule(raw.sickLeave?.hourly),
      daily: sanitizeUnitRule(raw.sickLeave?.daily),
    },
    unpaidLeave: {
      yearlyCapMinutes: parseNullableNumber(raw.unpaidLeave?.yearlyCapMinutes),
      monthlyCapMinutes: parseNullableNumber(raw.unpaidLeave?.monthlyCapMinutes),
      hourly: sanitizeUnitRule(raw.unpaidLeave?.hourly),
      daily: sanitizeUnitRule(raw.unpaidLeave?.daily),
    },
    mission: {
      yearlyCapMinutes: parseNullableNumber(raw.mission?.yearlyCapMinutes),
      monthlyCapMinutes: parseNullableNumber(raw.mission?.monthlyCapMinutes),
      hourly: sanitizeUnitRule(raw.mission?.hourly),
      daily: sanitizeUnitRule(raw.mission?.daily),
    },
    overtime: {
      yearlyCapMinutes: parseNullableNumber(raw.overtime?.yearlyCapMinutes),
      monthlyCapMinutes: parseNullableNumber(raw.overtime?.monthlyCapMinutes),
      maxCountYear: parseNullableNumber(raw.overtime?.maxCountYear),
      maxCountMonth: parseNullableNumber(raw.overtime?.maxCountMonth),
      minDurationMinutes: parseNullableNumber(raw.overtime?.minDurationMinutes),
      maxDurationMinutes: parseNullableNumber(raw.overtime?.maxDurationMinutes),
      deadline: sanitizeDeadline(raw.overtime?.deadline),
    },
    manualTraffic: sanitizeCountRule(raw.manualTraffic),
    projectTraffic: sanitizeCountRule(raw.projectTraffic),
    shiftMove: sanitizeCountRule(raw.shiftMove),
    offset: {
      byYear: offsetYears,
      maxCountYear: parseNullableNumber(raw.offset?.maxCountYear),
      maxCountMonth: parseNullableNumber(raw.offset?.maxCountMonth),
      deadline: sanitizeDeadline(raw.offset?.deadline),
    },
    offDay: sanitizeCountRule(raw.offDay),
    shiftSwap: sanitizeCountRule(raw.shiftSwap),
  };
}

export function validatePolicyRules(rules: WorkPolicyRules) {
  for (const [yr, entry] of Object.entries(rules.annualLeave.byYear)) {
    assertCapOrder(`مرخصی استحقاقی (سال ${yr})`, entry.monthlyCapMinutes, entry.yearlyCapMinutes);
  }
  for (const key of ['annualLeave', 'sickLeave', 'unpaidLeave', 'mission'] as const) {
    const label = POLICY_TAB_LABELS[key];
    const sec = rules[key];
    if (key !== 'annualLeave') {
      assertCapOrder(label, (sec as any).monthlyCapMinutes, (sec as any).yearlyCapMinutes);
    }
    assertCountRange(`${label} ساعتی`, sec.hourly.maxCountMonth, sec.hourly.maxCountYear);
    assertPositiveRange(`بازه ${label} ساعتی`, sec.hourly.minDuration, sec.hourly.maxDuration);
    assertDeadlineDays(`${label} ساعتی`, sec.hourly.deadline);
    assertCountRange(`${label} روزانه`, sec.daily.maxCountMonth, sec.daily.maxCountYear);
    assertPositiveRange(`بازه ${label} روزانه`, sec.daily.minDuration, sec.daily.maxDuration);
    assertDeadlineDays(`${label} روزانه`, sec.daily.deadline);
  }
  assertCapOrder('اضافه کار', rules.overtime.monthlyCapMinutes, rules.overtime.yearlyCapMinutes);
  assertCountRange('اضافه کار', rules.overtime.maxCountMonth, rules.overtime.maxCountYear);
  assertPositiveRange('بازه اضافه کار', rules.overtime.minDurationMinutes, rules.overtime.maxDurationMinutes);
  assertDeadlineDays('اضافه کار', rules.overtime.deadline);
  for (const key of ['manualTraffic', 'projectTraffic', 'shiftMove', 'offDay', 'shiftSwap'] as const) {
    const label = POLICY_TAB_LABELS[key];
    assertCountRange(label, rules[key].maxCountMonth, rules[key].maxCountYear);
    assertDeadlineDays(label, rules[key].deadline);
  }
  assertCountRange('تهاتر', rules.offset.maxCountMonth, rules.offset.maxCountYear);
  assertDeadlineDays('تهاتر', rules.offset.deadline);
}

/** Hydrate legacy WorkPolicy rows whose `rules` column is empty into the full 11-tab structure. */
export function normalizeWorkPolicy(policy: WorkPolicy): WorkPolicy & { rules: WorkPolicyRules } {
  const activeYear = policy.year || today().slice(0, 4);
  const rawRules = policy.rules && typeof policy.rules === 'object' ? policy.rules : {};
  const hasStoredRules = Object.keys(rawRules).length > 0;
  const rules = sanitizePolicyRules(rawRules, activeYear);

  if (!hasStoredRules) {
    rules.annualLeave.byYear[activeYear] = {
      yearlyCapMinutes: combineHoursMinutes(policy.yearlyLeaveCapHours, policy.yearlyLeaveCapMinutes),
      allowExceedYearly: Boolean(policy.allowExceedYearlyCap),
      monthlyCapMinutes: combineHoursMinutes(policy.monthlyLeaveCapHours, policy.monthlyLeaveCapMinutes),
      allowExceedMonthly: Boolean(policy.allowExceedMonthlyCap),
      transferableMinutes: combineHoursMinutes(policy.transferableLeaveHours, policy.transferableLeaveMinutes),
    };
    rules.annualLeave.hourly = {
      maxCountYear: parseNullableNumber(policy.yearlyMaxHourlyRequests),
      maxCountMonth: parseNullableNumber(policy.monthlyMaxHourlyRequests),
      minDuration: combineHoursMinutes(policy.minHourlyRequestHours, policy.minHourlyRequestMinutes),
      maxDuration: combineHoursMinutes(policy.maxHourlyRequestHours, policy.maxHourlyRequestMinutes),
      deadline: {
        mode: 'AFTER',
        daysAfter: parseNullableNumber(policy.deadlineDaysAfter),
        daysBefore: parseNullableNumber(policy.deadlineDaysBefore),
        anchor: 'START',
      },
    };
  }

  return { ...policy, year: activeYear, rules };
}

/** Mirror annualLeave values back into legacy columns so older reports/backups stay consistent. */
export function legacyColumnsFromRules(rules: WorkPolicyRules, year: string) {
  const y = rules.annualLeave.byYear[year] || defaultAnnualLeaveYearRule();
  const h = rules.annualLeave.hourly;
  const toPair = (val: number | null) => ({
    hours: val === null ? 0 : Math.floor(val / 60),
    minutes: val === null ? 0 : val % 60,
  });
  const yc = toPair(y.yearlyCapMinutes);
  const mc = toPair(y.monthlyCapMinutes);
  const tr = toPair(y.transferableMinutes);
  const mn = toPair(h.minDuration);
  const mx = toPair(h.maxDuration);
  return {
    yearlyLeaveCapHours: yc.hours,
    yearlyLeaveCapMinutes: yc.minutes,
    allowExceedYearlyCap: y.allowExceedYearly,
    monthlyLeaveCapHours: mc.hours,
    monthlyLeaveCapMinutes: mc.minutes,
    allowExceedMonthlyCap: y.allowExceedMonthly,
    transferableLeaveHours: tr.hours,
    transferableLeaveMinutes: tr.minutes,
    yearlyMaxHourlyRequests: h.maxCountYear ?? 0,
    monthlyMaxHourlyRequests: h.maxCountMonth ?? 0,
    deadlineDaysAfter: h.deadline.daysAfter ?? 0,
    deadlineDaysBefore: h.deadline.daysBefore ?? 0,
    minHourlyRequestHours: mn.hours,
    minHourlyRequestMinutes: mn.minutes,
    maxHourlyRequestHours: mx.hours,
    maxHourlyRequestMinutes: mx.minutes,
  };
}

export function classifyRequest(type: string): { key: PolicyRuleKey; unit: RequestUnit; category: InboxCategory } | null {
  const t = type.trim();
  if (t === 'تردد دستی پروژه') return { key: 'projectTraffic', unit: 'POINT', category: 'TRAFFIC' };
  if (t === 'تردد دستی') return { key: 'manualTraffic', unit: 'POINT', category: 'TRAFFIC' };
  if (t === 'جابجایی شیفت') return { key: 'shiftMove', unit: 'DAILY', category: 'SHIFT' };
  if (t === 'تعویض شیفت') return { key: 'shiftSwap', unit: 'DAILY', category: 'SHIFT' };
  if (t === 'تهاتر') return { key: 'offset', unit: 'HOURLY', category: 'OFFSET' };
  if (t === 'روز تعطیل') return { key: 'offDay', unit: 'DAILY', category: 'LEAVE' };
  if (t.includes('اضافه')) return { key: 'overtime', unit: 'HOURLY', category: 'OVERTIME' };
  if (t.includes('ماموریت')) return { key: 'mission', unit: t.includes('ساعتی') ? 'HOURLY' : 'DAILY', category: 'MISSION' };
  if (t.includes('استعلاجی')) return { key: 'sickLeave', unit: t.includes('ساعتی') ? 'HOURLY' : 'DAILY', category: 'LEAVE' };
  if (t.includes('بی‌حقوق') || t.includes('بی حقوق') || t.includes('بدون حقوق')) {
    return { key: 'unpaidLeave', unit: t.includes('ساعتی') ? 'HOURLY' : 'DAILY', category: 'LEAVE' };
  }
  if (t.includes('مرخصی')) return { key: 'annualLeave', unit: t.includes('ساعتی') ? 'HOURLY' : 'DAILY', category: 'LEAVE' };
  return null;
}

export function requestInboxCategory(type: string): InboxCategory {
  return classifyRequest(type)?.category || 'LEAVE';
}

export function formatMinutes(total: number): string {
  const safe = Math.max(0, Math.round(total));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h.toLocaleString('fa-IR')}:${String(m).padStart(2, '0').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])}`;
}

export function inclusiveDays(startDate: string, endDate: string): number {
  return Math.max(1, persianDayNumber(endDate) - persianDayNumber(startDate) + 1);
}

function estimateRequestMinutes(r: Pick<RequestItem, 'type' | 'startDate' | 'endDate' | 'startTime' | 'endTime' | 'durationMinutes'>): number {
  if (r.durationMinutes != null && Number.isFinite(r.durationMinutes)) return Math.max(0, r.durationMinutes);
  const info = classifyRequest(r.type);
  if (!info) return 0;
  if (info.unit === 'HOURLY' && r.startTime && r.endTime) {
    try {
      return Math.max(0, timeMinutes(r.endTime) - timeMinutes(r.startTime));
    } catch {
      return 0;
    }
  }
  if (info.unit === 'DAILY') {
    return inclusiveDays(normalizeDate(r.startDate), normalizeDate(r.endDate || r.startDate)) * MINUTES_PER_WORKDAY;
  }
  return 0;
}

function checkDeadline(
  label: string,
  deadline: DeadlineRule,
  startDate: string,
  endDate: string,
  referenceDate: string,
): string | null {
  const anchorDate = deadline.anchor === 'END' ? endDate : startDate;
  const diff = persianDayNumber(referenceDate) - persianDayNumber(anchorDate);
  if (deadline.mode === 'AFTER' && deadline.daysAfter !== null && diff > deadline.daysAfter) {
    return `مهلت ثبت درخواست ${label} (${deadline.daysAfter.toLocaleString('fa-IR')} روز بعد از ${deadline.anchor === 'END' ? 'پایان' : 'شروع'} درخواست) به پایان رسیده است.`;
  }
  if (deadline.mode === 'BEFORE' && deadline.daysBefore !== null && -diff < deadline.daysBefore) {
    return `درخواست ${label} باید حداقل ${deadline.daysBefore.toLocaleString('fa-IR')} روز قبل از شروع ثبت شود.`;
  }
  return null;
}

export function annualLeaveEffectiveCaps(rules: WorkPolicyRules, year: string, personnelId: string, requests: RequestItem[], excludeId?: string) {
  const current = rules.annualLeave.byYear[year] || defaultAnnualLeaveYearRule();
  const prevYear = String(Number(year) - 1);
  const prevRule = rules.annualLeave.byYear[prevYear];
  let carryoverMinutes = 0;
  if (prevRule && prevRule.yearlyCapMinutes !== null && prevRule.transferableMinutes !== null && prevRule.transferableMinutes > 0) {
    const prevUsed = requests
      .filter(r => r.id !== excludeId && r.personnelId === personnelId && r.status !== 'رد شده' && classifyRequest(r.type)?.key === 'annualLeave' && normalizeDate(r.startDate).startsWith(prevYear + '-'))
      .reduce((sum, r) => sum + estimateRequestMinutes(r), 0);
    carryoverMinutes = Math.min(prevRule.transferableMinutes, Math.max(0, prevRule.yearlyCapMinutes - prevUsed));
  }
  return {
    yearlyCapMinutes: current.yearlyCapMinutes === null ? null : current.yearlyCapMinutes + carryoverMinutes,
    baseYearlyCapMinutes: current.yearlyCapMinutes,
    carryoverMinutes,
    monthlyCapMinutes: current.monthlyCapMinutes,
    allowExceedYearly: current.allowExceedYearly,
    allowExceedMonthly: current.allowExceedMonthly,
  };
}

export function effectiveOvertimeCaps(policy: WorkPolicy | null | undefined, settings: RequestSettings, year: string) {
  const normalized = policy ? normalizeWorkPolicy(policy) : null;
  const pYear = normalized?.rules.overtime.yearlyCapMinutes ?? null;
  const pMonth = normalized?.rules.overtime.monthlyCapMinutes ?? null;
  const globalMonth = Number(settings.monthlyOvertimeHours ?? 100) * 60;
  const globalDay = Number(settings.dailyOvertimeHours ?? 2) * 60;
  return {
    dailyMinutes: globalDay,
    monthlyMinutes: pMonth === null ? globalMonth : Math.min(globalMonth, pMonth),
    yearlyMinutes: pYear,
    policyMonthlyMinutes: pMonth,
    policyYearlyMinutes: pYear,
    year,
  };
}

export interface PolicyValidationResult {
  error?: string;
  requiresManagerApproval: boolean;
  approvalReason: string;
}

export function validatePolicyRequest(
  policy: WorkPolicy | null | undefined,
  candidate: {
    id?: string;
    personnelId: string;
    type: string;
    startDate: string;
    endDate: string;
    startTime?: string;
    endTime?: string;
    durationMinutes?: number;
    submitDate?: string;
  },
  existingRequests: RequestItem[],
  opts: { phase: 'SUBMIT' | 'APPROVE'; referenceDate?: string } = { phase: 'SUBMIT' },
): PolicyValidationResult {
  if (!policy) return { requiresManagerApproval: false, approvalReason: '' };
  const info = classifyRequest(candidate.type);
  if (!info) return { requiresManagerApproval: false, approvalReason: '' };

  const normalized = normalizeWorkPolicy(policy);
  const { rules } = normalized;
  const label = POLICY_TAB_LABELS[info.key];
  const startDate = normalizeDate(candidate.startDate);
  const endDate = normalizeDate(candidate.endDate || candidate.startDate);
  const year = startDate.slice(0, 4);
  const month = startDate.slice(0, 7);
  const referenceDate = normalizeDate(opts.referenceDate || (opts.phase === 'APPROVE' ? today() : candidate.submitDate || today()));

  const sameUser = existingRequests.filter(r => r.id !== candidate.id && r.personnelId === candidate.personnelId && r.status !== 'رد شده');
  const sameKey = sameUser.filter(r => classifyRequest(r.type)?.key === info.key);
  const sameKeyUnit = sameKey.filter(r => classifyRequest(r.type)?.unit === info.unit);
  const candidateMinutes = estimateRequestMinutes({ ...candidate, startDate, endDate });
  const days = inclusiveDays(startDate, endDate);

  const shouldCheckDeadline = opts.phase === 'SUBMIT' || Boolean(normalized.enforceTimeConstraint);
  const approvalReasons: string[] = [];

  const checkCounts = (maxMonth: number | null, maxYear: number | null, list: RequestItem[], suffix = '') => {
    const monthCount = list.filter(r => normalizeDate(r.startDate).slice(0, 7) === month).length;
    const yearCount = list.filter(r => normalizeDate(r.startDate).startsWith(year + '-')).length;
    if (maxMonth !== null && monthCount + 1 > maxMonth) {
      return `سقف تعداد درخواست ${label}${suffix} در ماه (${maxMonth.toLocaleString('fa-IR')} مورد) تکمیل شده است.`;
    }
    if (maxYear !== null && yearCount + 1 > maxYear) {
      return `سقف تعداد درخواست ${label}${suffix} در سال (${maxYear.toLocaleString('fa-IR')} مورد) تکمیل شده است.`;
    }
    return null;
  };

  if (info.key === 'annualLeave' || info.key === 'sickLeave' || info.key === 'unpaidLeave' || info.key === 'mission') {
    const unitRule = info.unit === 'HOURLY' ? rules[info.key].hourly : rules[info.key].daily;
    const unitLabel = info.unit === 'HOURLY' ? ' ساعتی' : ' روزانه';
    if (shouldCheckDeadline) {
      const deadlineErr = checkDeadline(label + unitLabel, unitRule.deadline, startDate, endDate, referenceDate);
      if (deadlineErr) return { error: deadlineErr, requiresManagerApproval: false, approvalReason: '' };
    }
    const countErr = checkCounts(unitRule.maxCountMonth, unitRule.maxCountYear, sameKeyUnit, unitLabel);
    if (countErr) return { error: countErr, requiresManagerApproval: false, approvalReason: '' };

    if (info.unit === 'HOURLY') {
      if (unitRule.minDuration !== null && candidateMinutes < unitRule.minDuration) {
        return { error: `مدت درخواست ${label} ساعتی نباید کمتر از ${formatMinutes(unitRule.minDuration)} ساعت باشد.`, requiresManagerApproval: false, approvalReason: '' };
      }
      if (unitRule.maxDuration !== null && candidateMinutes > unitRule.maxDuration) {
        return { error: `مدت درخواست ${label} ساعتی نباید بیشتر از ${formatMinutes(unitRule.maxDuration)} ساعت باشد.`, requiresManagerApproval: false, approvalReason: '' };
      }
    } else {
      if (unitRule.minDuration !== null && days < unitRule.minDuration) {
        return { error: `مدت درخواست ${label} روزانه نباید کمتر از ${unitRule.minDuration.toLocaleString('fa-IR')} روز باشد.`, requiresManagerApproval: false, approvalReason: '' };
      }
      if (unitRule.maxDuration !== null && days > unitRule.maxDuration) {
        return { error: `مدت درخواست ${label} روزانه نباید بیشتر از ${unitRule.maxDuration.toLocaleString('fa-IR')} روز باشد.`, requiresManagerApproval: false, approvalReason: '' };
      }
    }

    const monthUsed = sameKey.filter(r => normalizeDate(r.startDate).slice(0, 7) === month).reduce((s, r) => s + estimateRequestMinutes(r), 0);
    const yearUsed = sameKey.filter(r => normalizeDate(r.startDate).startsWith(year + '-')).reduce((s, r) => s + estimateRequestMinutes(r), 0);

    if (info.key === 'annualLeave') {
      const caps = annualLeaveEffectiveCaps(rules, year, candidate.personnelId, existingRequests, candidate.id);
      if (caps.monthlyCapMinutes !== null && monthUsed + candidateMinutes > caps.monthlyCapMinutes) {
        if (caps.allowExceedMonthly) approvalReasons.push(`عبور از سقف ماهانه ${label} (${formatMinutes(caps.monthlyCapMinutes)} ساعت)`);
        else return { error: `سقف ماهانه ${label} (${formatMinutes(caps.monthlyCapMinutes)} ساعت) با احتساب این درخواست پر می‌شود.`, requiresManagerApproval: false, approvalReason: '' };
      }
      if (caps.yearlyCapMinutes !== null && yearUsed + candidateMinutes > caps.yearlyCapMinutes) {
        if (caps.allowExceedYearly) approvalReasons.push(`عبور از سقف سالانه ${label} (${formatMinutes(caps.yearlyCapMinutes)} ساعت)`);
        else return { error: `سقف سالانه ${label} (${formatMinutes(caps.yearlyCapMinutes)} ساعت${caps.carryoverMinutes > 0 ? ` با احتساب ${formatMinutes(caps.carryoverMinutes)} انتقال از سال قبل` : ''}) تکمیل شده است.`, requiresManagerApproval: false, approvalReason: '' };
      }
    } else {
      const sec = rules[info.key];
      if (sec.monthlyCapMinutes !== null && monthUsed + candidateMinutes > sec.monthlyCapMinutes) {
        return { error: `سقف ماهانه ${label} (${formatMinutes(sec.monthlyCapMinutes)} ساعت) با احتساب این درخواست پر می‌شود.`, requiresManagerApproval: false, approvalReason: '' };
      }
      if (sec.yearlyCapMinutes !== null && yearUsed + candidateMinutes > sec.yearlyCapMinutes) {
        return { error: `سقف سالانه ${label} (${formatMinutes(sec.yearlyCapMinutes)} ساعت) با احتساب این درخواست پر می‌شود.`, requiresManagerApproval: false, approvalReason: '' };
      }
    }
  } else if (info.key === 'overtime') {
    const sec = rules.overtime;
    if (shouldCheckDeadline) {
      const deadlineErr = checkDeadline(label, sec.deadline, startDate, endDate, referenceDate);
      if (deadlineErr) return { error: deadlineErr, requiresManagerApproval: false, approvalReason: '' };
    }
    const countErr = checkCounts(sec.maxCountMonth, sec.maxCountYear, sameKey);
    if (countErr) return { error: countErr, requiresManagerApproval: false, approvalReason: '' };
    if (sec.minDurationMinutes !== null && candidateMinutes < sec.minDurationMinutes) {
      return { error: `مدت درخواست اضافه کار نباید کمتر از ${formatMinutes(sec.minDurationMinutes)} ساعت باشد.`, requiresManagerApproval: false, approvalReason: '' };
    }
    if (sec.maxDurationMinutes !== null && candidateMinutes > sec.maxDurationMinutes) {
      return { error: `مدت درخواست اضافه کار نباید بیشتر از ${formatMinutes(sec.maxDurationMinutes)} ساعت باشد.`, requiresManagerApproval: false, approvalReason: '' };
    }
    const monthUsed = sameKey.filter(r => normalizeDate(r.startDate).slice(0, 7) === month).reduce((s, r) => s + estimateRequestMinutes(r), 0);
    const yearUsed = sameKey.filter(r => normalizeDate(r.startDate).startsWith(year + '-')).reduce((s, r) => s + estimateRequestMinutes(r), 0);
    if (sec.monthlyCapMinutes !== null && monthUsed + candidateMinutes > sec.monthlyCapMinutes) {
      approvalReasons.push(`عبور از سقف ماهانه اضافه کار سیاست (${formatMinutes(sec.monthlyCapMinutes)} ساعت)`);
    }
    if (sec.yearlyCapMinutes !== null && yearUsed + candidateMinutes > sec.yearlyCapMinutes) {
      approvalReasons.push(`عبور از سقف سالانه اضافه کار سیاست (${formatMinutes(sec.yearlyCapMinutes)} ساعت)`);
    }
  } else if (info.key === 'offset') {
    const sec = rules.offset;
    if (shouldCheckDeadline) {
      const deadlineErr = checkDeadline(label, sec.deadline, startDate, endDate, referenceDate);
      if (deadlineErr) return { error: deadlineErr, requiresManagerApproval: false, approvalReason: '' };
    }
    const countErr = checkCounts(sec.maxCountMonth, sec.maxCountYear, sameKey);
    if (countErr) return { error: countErr, requiresManagerApproval: false, approvalReason: '' };
    const monthCap = sec.byYear[year]?.monthlyCapMinutes ?? null;
    if (monthCap !== null) {
      const monthUsed = sameKey.filter(r => normalizeDate(r.startDate).slice(0, 7) === month).reduce((s, r) => s + estimateRequestMinutes(r), 0);
      if (monthUsed + candidateMinutes > monthCap) {
        return { error: `سقف ماهانه تهاتر (${formatMinutes(monthCap)} ساعت) با احتساب این درخواست پر می‌شود.`, requiresManagerApproval: false, approvalReason: '' };
      }
    }
  } else {
    const sec = rules[info.key];
    if (shouldCheckDeadline) {
      const deadlineErr = checkDeadline(label, sec.deadline, startDate, endDate, referenceDate);
      if (deadlineErr) return { error: deadlineErr, requiresManagerApproval: false, approvalReason: '' };
    }
    const countErr = checkCounts(sec.maxCountMonth, sec.maxCountYear, sameKey);
    if (countErr) return { error: countErr, requiresManagerApproval: false, approvalReason: '' };
  }

  return {
    requiresManagerApproval: approvalReasons.length > 0,
    approvalReason: approvalReasons.join('؛ '),
  };
}
