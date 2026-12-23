'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';
import {
  POLICY_TAB_LABELS,
  POLICY_TABS,
  PolicyRuleKey,
  createEmptyPolicyRules,
  defaultAnnualLeaveYearRule,
  defaultOffsetYearRule,
  normalizeWorkPolicy,
} from '@/lib/policy-rules';
import { today } from '@/lib/request-rules';
import type {
  AnnualLeaveYearRule,
  DeadlineRule,
  OffsetYearRule,
  PolicyCountRule,
  PolicyUnitRule,
  WorkPolicyRules,
} from '@/lib/types';

function InfoTip({ text, id }: { text: string; id: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex items-center align-middle">
      <button
        type="button"
        aria-label={text}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setOpen(v => !v)}
        onBlur={() => setOpen(false)}
        className="text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-full p-0.5"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute z-30 bottom-full right-0 mb-2 w-60 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-[11px] leading-6 p-3 shadow-xl border border-slate-700 font-normal"
        >
          {text}
        </span>
      )}
    </span>
  );
}

function DurationInput({
  label,
  value,
  onChange,
  tip,
  tipId,
}: {
  label: string;
  value: number | null;
  onChange: (next: number | null) => void;
  tip?: string;
  tipId?: string;
}) {
  const [hoursStr, setHoursStr] = useState(value === null ? '' : String(Math.floor(value / 60)));
  const [minsStr, setMinsStr] = useState(value === null ? '' : String(value % 60));

  useEffect(() => {
    const current =
      hoursStr === '' && minsStr === '' ? null : (Number(hoursStr || 0) * 60 + Number(minsStr || 0));
    if (current !== value) {
      setHoursStr(value === null ? '' : String(Math.floor(value / 60)));
      setMinsStr(value === null ? '' : String(value % 60));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const emit = (h: string, m: string) => {
    const cleanH = h === '' ? '' : String(Math.max(0, Math.floor(Number(h) || 0)));
    const cleanM = m === '' ? '' : String(Math.min(59, Math.max(0, Math.floor(Number(m) || 0))));
    setHoursStr(cleanH);
    setMinsStr(cleanM);
    if (cleanH === '' && cleanM === '') onChange(null);
    else onChange(Number(cleanH || 0) * 60 + Number(cleanM || 0));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
        <span>{label}</span>
        {tip && tipId && <InfoTip text={tip} id={tipId} />}
      </div>
      <div className="flex items-center gap-2" dir="rtl">
        <div className="relative flex-1">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            aria-label={`${label} - ساعت`}
            value={hoursStr}
            onChange={e => emit(e.target.value, minsStr)}
            placeholder="ساعت"
            className="form-control text-center font-bold report-number !py-2.5 !px-3 placeholder:text-slate-400"
          />
        </div>
        <span className="text-slate-400 font-bold" aria-hidden="true">:</span>
        <div className="relative flex-1">
          <input
            type="number"
            min={0}
            max={59}
            inputMode="numeric"
            aria-label={`${label} - دقیقه`}
            value={minsStr}
            onChange={e => emit(hoursStr, e.target.value)}
            placeholder="دقیقه"
            className="form-control text-center font-bold report-number !py-2.5 !px-3 placeholder:text-slate-400"
          />
        </div>
      </div>
    </div>
  );
}

function CountInput({
  label,
  value,
  onChange,
  placeholder = 'تعداد',
}: {
  label: string;
  value: number | null;
  onChange: (next: number | null) => void;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-2">
      <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">{label}</span>
      <input
        type="number"
        min={0}
        step={1}
        inputMode="numeric"
        value={value === null ? '' : value}
        onChange={e => onChange(e.target.value === '' ? null : Math.max(0, Math.floor(Number(e.target.value) || 0)))}
        placeholder={placeholder}
        className="form-control text-right font-bold report-number !py-2.5 placeholder:text-slate-400"
      />
    </label>
  );
}

function DeadlineControl({
  namePrefix,
  label,
  value,
  onChange,
  dual,
  tip,
}: {
  namePrefix: string;
  label?: string;
  value: DeadlineRule;
  onChange: (next: DeadlineRule) => void;
  dual: boolean;
  tip?: string;
}) {
  const numInput = (val: number | null, onVal: (n: number | null) => void, aria: string) => (
    <input
      type="number"
      min={0}
      step={1}
      inputMode="numeric"
      aria-label={aria}
      value={val === null ? '' : val}
      onChange={e => onVal(e.target.value === '' ? null : Math.max(0, Math.floor(Number(e.target.value) || 0)))}
      placeholder="روز"
      className="form-control !w-20 text-center font-bold report-number !py-2 !px-2 placeholder:text-slate-400"
    />
  );

  if (!dual) {
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
          <span>{label || 'مهلت ثبت درخواست'}</span>
          {tip && <InfoTip text={tip} id={`${namePrefix}-tip`} />}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          {numInput(value.daysAfter, n => onChange({ ...value, mode: 'AFTER', daysAfter: n }), `${label || 'مهلت ثبت'} روز بعد`)}
          <span>روز بعد از</span>
          <select
            aria-label={`مبنای مهلت ${label || 'درخواست'}`}
            value={value.anchor}
            onChange={e => onChange({ ...value, anchor: e.target.value === 'END' ? 'END' : 'START' })}
            className="form-control !w-auto min-w-[140px] !py-2 font-bold"
          >
            <option value="START">شروع درخواست</option>
            <option value="END">پایان درخواست</option>
          </select>
        </div>
      </div>
    );
  }

  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">{label || 'مهلت ثبت درخواست'}</legend>
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
        <input
          type="radio"
          name={`${namePrefix}-deadline-mode`}
          id={`${namePrefix}-after`}
          checked={value.mode === 'AFTER'}
          onChange={() => onChange({ ...value, mode: 'AFTER' })}
          className="w-4 h-4 accent-purple-600 focus:ring-2 focus:ring-purple-500"
        />
        <label htmlFor={`${namePrefix}-after`} className="font-bold cursor-pointer">
          مهلت ثبت درخواست تا
        </label>
        {numInput(value.daysAfter, n => onChange({ ...value, mode: 'AFTER', daysAfter: n }), 'تعداد روز بعد از درخواست')}
        <span>روز بعد از</span>
        <select
          aria-label="مبنای مهلت ثبت بعد از درخواست"
          value={value.anchor}
          onChange={e => onChange({ ...value, mode: 'AFTER', anchor: e.target.value === 'END' ? 'END' : 'START' })}
          className="form-control !w-auto min-w-[140px] !py-2 font-bold"
        >
          <option value="START">شروع درخواست</option>
          <option value="END">پایان درخواست</option>
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
        <input
          type="radio"
          name={`${namePrefix}-deadline-mode`}
          id={`${namePrefix}-before`}
          checked={value.mode === 'BEFORE'}
          onChange={() => onChange({ ...value, mode: 'BEFORE' })}
          className="w-4 h-4 accent-purple-600 focus:ring-2 focus:ring-purple-500"
        />
        <label htmlFor={`${namePrefix}-before`} className="font-bold cursor-pointer">
          مهلت ثبت درخواست تا
        </label>
        {numInput(value.daysBefore, n => onChange({ ...value, mode: 'BEFORE', daysBefore: n }), 'تعداد روز قبل از درخواست')}
        <span>روز قبل</span>
      </div>
    </fieldset>
  );
}

const currentYearNum = Number(today().slice(0, 4)) || 1405;
const yearOptions = Array.from({ length: 5 }, (_, i) => String(currentYearNum - 2 + i));
const toFa = (s: string) => s.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

export default function WorkPolicyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const editId = params.get('id');
  const errorRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(Boolean(editId));
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [enforceTimeConstraint, setEnforceTimeConstraint] = useState(false);
  const [selectedYear, setSelectedYear] = useState(String(currentYearNum));
  const [offsetYear, setOffsetYear] = useState(String(currentYearNum));
  const [activeTab, setActiveTab] = useState<PolicyRuleKey>('annualLeave');
  const [unitTab, setUnitTab] = useState<'hourly' | 'daily'>('hourly');
  const [rules, setRules] = useState<WorkPolicyRules>(() => createEmptyPolicyRules(String(currentYearNum)));

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editId) return;
    let active = true;
    setLoading(true);
    fetch(`/api/policies?id=${encodeURIComponent(editId)}`, { cache: 'no-store' })
      .then(r => r.json())
      .then(d => {
        if (!active) return;
        if (!d.success || !d.data) throw new Error(d.error || 'بارگذاری سیاست کاری ناموفق بود.');
        const normalized = normalizeWorkPolicy(d.data);
        setName(normalized.name);
        setDescription(normalized.description || '');
        setEnforceTimeConstraint(Boolean(normalized.enforceTimeConstraint));
        setSelectedYear(normalized.year);
        setOffsetYear(normalized.year);
        setRules(normalized.rules);
      })
      .catch(e => {
        if (active) setError(e.message || 'خطا در دریافت سیاست کاری.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [editId]);

  const activeAnnualYear: AnnualLeaveYearRule =
    rules.annualLeave.byYear[selectedYear] || defaultAnnualLeaveYearRule();
  const activeOffsetYear: OffsetYearRule =
    rules.offset.byYear[offsetYear] || defaultOffsetYearRule();

  const patchAnnualYear = (patch: Partial<AnnualLeaveYearRule>) =>
    setRules(prev => ({
      ...prev,
      annualLeave: {
        ...prev.annualLeave,
        byYear: {
          ...prev.annualLeave.byYear,
          [selectedYear]: { ...(prev.annualLeave.byYear[selectedYear] || defaultAnnualLeaveYearRule()), ...patch },
        },
      },
    }));

  const patchOffsetYear = (patch: Partial<OffsetYearRule>) =>
    setRules(prev => ({
      ...prev,
      offset: {
        ...prev.offset,
        byYear: {
          ...prev.offset.byYear,
          [offsetYear]: { ...(prev.offset.byYear[offsetYear] || defaultOffsetYearRule()), ...patch },
        },
      },
    }));

  const patchUnit = (
    tab: 'annualLeave' | 'sickLeave' | 'unpaidLeave' | 'mission',
    unit: 'hourly' | 'daily',
    patch: Partial<PolicyUnitRule>,
  ) =>
    setRules(prev => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        [unit]: { ...prev[tab][unit], ...patch },
      },
    }));

  const patchCountSection = (
    tab: 'manualTraffic' | 'projectTraffic' | 'shiftMove' | 'offDay' | 'shiftSwap',
    patch: Partial<PolicyCountRule>,
  ) =>
    setRules(prev => ({
      ...prev,
      [tab]: { ...prev[tab], ...patch },
    }));

  const handleTabChange = (tab: PolicyRuleKey) => {
    setActiveTab(tab);
    setUnitTab(tab === 'offDay' ? 'daily' : 'hourly');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!name.trim()) {
      setError('لطفاً نام سیاست کاری را وارد نمایید.');
      setTimeout(() => errorRef.current?.focus(), 0);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/policies', {
        method: editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(editId ? { id: editId } : {}),
          name: name.trim(),
          description: description.trim(),
          enforceTimeConstraint,
          year: selectedYear,
          mode: unitTab === 'daily' ? 'روزانه' : 'ساعتی',
          rules,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'ذخیره سیاست کاری ناموفق بود.');
      setSuccess(editId ? 'تغییرات سیاست کاری با موفقیت ذخیره شد.' : 'سیاست کاری با موفقیت ثبت شد.');
      setTimeout(() => router.push('/dashboard/settings/work-policies'), 800);
    } catch (err: any) {
      setError(err.message || 'خطا در ارتباط با سرور.');
      setTimeout(() => errorRef.current?.focus(), 0);
    } finally {
      setSaving(false);
    }
  };

  const renderDualUnitSection = (tab: 'annualLeave' | 'sickLeave' | 'unpaidLeave' | 'mission') => {
    const label = POLICY_TAB_LABELS[tab];
    const section = rules[tab];
    const isAnnual = tab === 'annualLeave';
    const currentUnit = section[unitTab];
    const unitLabel = unitTab === 'hourly' ? 'ساعتی' : 'روزانه';

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 p-5 space-y-5">
          {isAnnual && (
            <div className="flex justify-start">
              <label className="w-48 space-y-1.5">
                <span className="block text-xs font-bold text-slate-600 dark:text-slate-300">سال</span>
                <select
                  value={selectedYear}
                  onChange={e => setSelectedYear(e.target.value)}
                  className="form-control font-bold text-center !py-2.5"
                >
                  {yearOptions.map(yr => (
                    <option key={yr} value={yr}>{toFa(yr)}</option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <div className={`grid grid-cols-1 gap-6 ${isAnnual ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
            <div className="space-y-2.5">
              <DurationInput
                label={`سقف ${label} مجاز در سال`}
                value={isAnnual ? activeAnnualYear.yearlyCapMinutes : rules[tab].yearlyCapMinutes}
                onChange={val =>
                  isAnnual
                    ? patchAnnualYear({ yearlyCapMinutes: val })
                    : setRules(prev => ({ ...prev, [tab]: { ...prev[tab], yearlyCapMinutes: val } }))
                }
                tip={isAnnual ? 'خالی یعنی بدون محدودیت؛ صفر یعنی مجاز به ثبت این نوع مرخصی نیست.' : undefined}
                tipId={`${tab}-yearly-tip`}
              />
              {isAnnual && (
                <label className="flex items-start gap-2 cursor-pointer text-[11px] leading-5 text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={activeAnnualYear.allowExceedYearly}
                    onChange={e => patchAnnualYear({ allowExceedYearly: e.target.checked })}
                    className="mt-0.5 w-4 h-4 accent-purple-600 rounded"
                  />
                  <span>امکان ثبت مرخصی در صورت رسیدن به سقف مجاز سالانه (با تأیید مالک)</span>
                </label>
              )}
            </div>

            <div className="space-y-2.5">
              <DurationInput
                label={`سقف ${label} مجاز در ماه`}
                value={isAnnual ? activeAnnualYear.monthlyCapMinutes : rules[tab].monthlyCapMinutes}
                onChange={val =>
                  isAnnual
                    ? patchAnnualYear({ monthlyCapMinutes: val })
                    : setRules(prev => ({ ...prev, [tab]: { ...prev[tab], monthlyCapMinutes: val } }))
                }
              />
              {isAnnual && (
                <label className="flex items-start gap-2 cursor-pointer text-[11px] leading-5 text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={activeAnnualYear.allowExceedMonthly}
                    onChange={e => patchAnnualYear({ allowExceedMonthly: e.target.checked })}
                    className="mt-0.5 w-4 h-4 accent-purple-600 rounded"
                  />
                  <span>امکان ثبت مرخصی در صورت رسیدن به سقف مجاز ماهانه (با تأیید مالک)</span>
                </label>
              )}
            </div>

            {isAnnual && (
              <DurationInput
                label="سقف مرخصی استحقاقی قابل انتقال به سال بعد"
                value={activeAnnualYear.transferableMinutes}
                onChange={val => patchAnnualYear({ transferableMinutes: val })}
                tip="ماندهٔ استفاده‌نشده سال قبل حداکثر تا این سقف به سال بعد اضافه می‌شود."
                tipId="annual-transfer-tip"
              />
            )}
          </div>
        </div>

        <div className="space-y-0">
          <div className="flex justify-start gap-1 pr-2" role="tablist" aria-label={`نوع بازه ${label}`}>
            {(['hourly', 'daily'] as const).map(unit => (
              <button
                key={unit}
                type="button"
                role="tab"
                aria-selected={unitTab === unit}
                onClick={() => setUnitTab(unit)}
                className={`px-5 py-2 rounded-t-xl text-xs font-bold border border-b-0 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  unitTab === unit
                    ? 'bg-slate-50/70 dark:bg-slate-900/70 border-slate-200 dark:border-slate-700 text-purple-700 dark:text-purple-300 -mb-px z-10'
                    : 'bg-transparent border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {unit === 'hourly' ? 'ساعتی' : 'روزانه'}
              </button>
            ))}
          </div>

          <div className="rounded-2xl rounded-tr-none border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 p-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <CountInput
                label={`سقف تعداد درخواست ${label} ${unitLabel} مجاز در سال`}
                value={currentUnit.maxCountYear}
                onChange={val => patchUnit(tab, unitTab, { maxCountYear: val })}
              />
              <CountInput
                label={`سقف تعداد درخواست ${label} ${unitLabel} مجاز در ماه`}
                value={currentUnit.maxCountMonth}
                onChange={val => patchUnit(tab, unitTab, { maxCountMonth: val })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {unitTab === 'hourly' ? (
                <>
                  <DurationInput
                    label={`حداقل طول بازه درخواست ${label}`}
                    value={currentUnit.minDuration}
                    onChange={val => patchUnit(tab, 'hourly', { minDuration: val })}
                  />
                  <DurationInput
                    label={`حداکثر طول بازه درخواست ${label}`}
                    value={currentUnit.maxDuration}
                    onChange={val => patchUnit(tab, 'hourly', { maxDuration: val })}
                  />
                </>
              ) : (
                <>
                  <CountInput
                    label={`حداقل طول بازه درخواست ${label} (روز)`}
                    value={currentUnit.minDuration}
                    onChange={val => patchUnit(tab, 'daily', { minDuration: val })}
                    placeholder="روز"
                  />
                  <CountInput
                    label={`حداکثر طول بازه درخواست ${label} (روز)`}
                    value={currentUnit.maxDuration}
                    onChange={val => patchUnit(tab, 'daily', { maxDuration: val })}
                    placeholder="روز"
                  />
                </>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200/70 dark:border-slate-700/70">
              <DeadlineControl
                namePrefix={`${tab}-${unitTab}`}
                value={currentUnit.deadline}
                onChange={deadline => patchUnit(tab, unitTab, { deadline })}
                dual
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCountOnlySection = (tab: 'manualTraffic' | 'projectTraffic' | 'shiftMove' | 'shiftSwap') => {
    const label = POLICY_TAB_LABELS[tab];
    const sec = rules[tab];
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 p-5">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
          <CountInput
            label={`سقف تعداد درخواست ${label} مجاز در سال`}
            value={sec.maxCountYear}
            onChange={val => patchCountSection(tab, { maxCountYear: val })}
          />
          <CountInput
            label={`سقف تعداد درخواست ${label} مجاز در ماه`}
            value={sec.maxCountMonth}
            onChange={val => patchCountSection(tab, { maxCountMonth: val })}
          />
          <DeadlineControl
            namePrefix={tab}
            label={`مهلت ثبت درخواست ${label}`}
            value={sec.deadline}
            onChange={deadline => patchCountSection(tab, { deadline })}
            dual={false}
            tip="در صورت خالی بودن، محدودیت مهلت ثبت برای این درخواست اعمال نمی‌شود."
          />
        </div>
      </div>
    );
  };

  const renderPanelContent = () => {
    switch (activeTab) {
      case 'annualLeave':
      case 'sickLeave':
      case 'unpaidLeave':
      case 'mission':
        return renderDualUnitSection(activeTab);

      case 'overtime':
        return (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 p-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <DurationInput
                label="سقف اضافه کار مجاز در سال"
                value={rules.overtime.yearlyCapMinutes}
                onChange={val => setRules(prev => ({ ...prev, overtime: { ...prev.overtime, yearlyCapMinutes: val } }))}
                tip="در محاسبه اضافه‌کاری مجاز گزارش کارکرد و هنگام ثبت درخواست بررسی می‌شود."
                tipId="overtime-yearly-tip"
              />
              <DurationInput
                label="سقف اضافه کار مجاز در ماه"
                value={rules.overtime.monthlyCapMinutes}
                onChange={val => setRules(prev => ({ ...prev, overtime: { ...prev.overtime, monthlyCapMinutes: val } }))}
              />
            </div>

            <DeadlineControl
              namePrefix="overtime"
              label="مهلت ثبت درخواست اضافه کار"
              value={rules.overtime.deadline}
              onChange={deadline => setRules(prev => ({ ...prev, overtime: { ...prev.overtime, deadline } }))}
              dual={false}
              tip="در صورت عبور از سقف یا مهلت، درخواست نیازمند مجوز یا متوقف می‌شود."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <CountInput
                label="سقف تعداد درخواست اضافه کار مجاز در سال"
                value={rules.overtime.maxCountYear}
                onChange={val => setRules(prev => ({ ...prev, overtime: { ...prev.overtime, maxCountYear: val } }))}
              />
              <CountInput
                label="سقف تعداد درخواست اضافه کار مجاز در ماه"
                value={rules.overtime.maxCountMonth}
                onChange={val => setRules(prev => ({ ...prev, overtime: { ...prev.overtime, maxCountMonth: val } }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <DurationInput
                label="حداقل طول بازه درخواست اضافه کار"
                value={rules.overtime.minDurationMinutes}
                onChange={val => setRules(prev => ({ ...prev, overtime: { ...prev.overtime, minDurationMinutes: val } }))}
              />
              <DurationInput
                label="حداکثر طول بازه درخواست اضافه کار"
                value={rules.overtime.maxDurationMinutes}
                onChange={val => setRules(prev => ({ ...prev, overtime: { ...prev.overtime, maxDurationMinutes: val } }))}
              />
            </div>
          </div>
        );

      case 'manualTraffic':
      case 'projectTraffic':
      case 'shiftMove':
      case 'shiftSwap':
        return renderCountOnlySection(activeTab);

      case 'offset':
        return (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 p-5 space-y-6">
            <div className="flex justify-start">
              <label className="w-48 space-y-1.5">
                <span className="block text-xs font-bold text-slate-600 dark:text-slate-300">سال</span>
                <select
                  value={offsetYear}
                  onChange={e => setOffsetYear(e.target.value)}
                  className="form-control font-bold text-center !py-2.5"
                >
                  {yearOptions.map(yr => (
                    <option key={yr} value={yr}>{toFa(yr)}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-end">
              <DurationInput
                label="سقف تهاتر مجاز در ماه"
                value={activeOffsetYear.monthlyCapMinutes}
                onChange={val => patchOffsetYear({ monthlyCapMinutes: val })}
              />
              <label className="flex items-start gap-2.5 cursor-pointer text-xs leading-6 text-slate-700 dark:text-slate-200 pb-2">
                <input
                  type="checkbox"
                  checked={activeOffsetYear.autoOffsetEnabled}
                  onChange={e => patchOffsetYear({ autoOffsetEnabled: e.target.checked })}
                  className="mt-1 w-4 h-4 accent-purple-600 rounded"
                />
                <span>محاسبه تهاتر به صورت اتوماتیک تا رسیدن به حد مجاز</span>
              </label>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
              <CountInput
                label="سقف تعداد درخواست تهاتر مجاز در سال"
                value={rules.offset.maxCountYear}
                onChange={val => setRules(prev => ({ ...prev, offset: { ...prev.offset, maxCountYear: val } }))}
              />
              <CountInput
                label="سقف تعداد درخواست تهاتر مجاز در ماه"
                value={rules.offset.maxCountMonth}
                onChange={val => setRules(prev => ({ ...prev, offset: { ...prev.offset, maxCountMonth: val } }))}
              />
              <DeadlineControl
                namePrefix="offset"
                label="مهلت ثبت درخواست تهاتر"
                value={rules.offset.deadline}
                onChange={deadline => setRules(prev => ({ ...prev, offset: { ...prev.offset, deadline } }))}
                dual={false}
                tip="در صورت فعال بودن حالت اتوماتیک، مازاد حضور با کسری کار همان ماه تا سقف مجاز جبران می‌شود."
              />
            </div>
          </div>
        );

      case 'offDay':
        return (
          <div className="space-y-0">
            <div className="flex justify-start gap-1 pr-2">
              <span className="px-5 py-2 rounded-t-xl text-xs font-bold border border-b-0 bg-slate-50/70 dark:bg-slate-900/70 border-slate-200 dark:border-slate-700 text-purple-700 dark:text-purple-300 -mb-px z-10">
                روزانه
              </span>
            </div>
            <div className="rounded-2xl rounded-tr-none border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 p-5 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <CountInput
                  label="سقف تعداد درخواست روز تعطیل روزانه مجاز در سال"
                  value={rules.offDay.maxCountYear}
                  onChange={val => patchCountSection('offDay', { maxCountYear: val })}
                />
                <CountInput
                  label="سقف تعداد درخواست روز تعطیل روزانه مجاز در ماه"
                  value={rules.offDay.maxCountMonth}
                  onChange={val => patchCountSection('offDay', { maxCountMonth: val })}
                />
              </div>
              <div className="pt-4 border-t border-slate-200/70 dark:border-slate-700/70">
                <DeadlineControl
                  namePrefix="offDay"
                  value={rules.offDay.deadline}
                  onChange={deadline => patchCountSection('offDay', { deadline })}
                  dual
                />
              </div>
            </div>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="surface-card p-10 text-center text-sm text-slate-500" role="status">
        در حال بارگذاری اطلاعات سیاست کاری…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs">
          <Link href="/dashboard/settings/work-policies" className="text-slate-500 hover:text-purple-600 dark:hover:text-purple-400">
            سیاست کاری
          </Link>
          <span className="text-slate-400">/</span>
          <span className="font-bold text-slate-800 dark:text-white">
            {editId ? 'ویرایش سیاست کاری' : 'ثبت سیاست کاری'}
          </span>
        </div>
        <Link
          href="/dashboard/settings/work-policies"
          className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 flex items-center gap-1"
        >
          <span>مشاهده لیست سیاست‌ها</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {error && (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-bold flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200 text-xs font-bold flex items-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="surface-card !rounded-3xl p-5 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <label className="sm:col-span-5 block space-y-1.5">
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              نام سیاست کاری <span className="text-rose-500">*</span>
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="نام سیاست کاری را وارد نمایید"
              className="form-control font-bold !py-2.5 placeholder:text-slate-400"
            />
          </label>

          <label className="sm:col-span-5 block space-y-1.5">
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">توضیحات</span>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="توضیحات سیاست کاری را وارد نمایید"
              className="form-control !py-2.5 placeholder:text-slate-400"
            />
          </label>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary w-full !py-2.5 text-xs font-black"
            >
              {saving ? 'در حال ذخیره...' : editId ? 'به‌روزرسانی' : 'ثبت'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={enforceTimeConstraint}
              onChange={e => setEnforceTimeConstraint(e.target.checked)}
              className="w-4 h-4 accent-purple-600 rounded"
            />
            <span>اعمال محدودیت زمانی در زمان تایید درخواست</span>
            <InfoTip
              text="اگر فعال باشد، مهلت ثبت هر درخواست هنگام تأیید توسط مدیر نیز دوباره بررسی می‌شود."
              id="enforce-time-tip"
            />
          </label>
          <span className="text-[11px] text-slate-500">
            فیلد خالی = بدون محدودیت · مقدار ۰ = غیرمجاز / سقف صفر
          </span>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-5 text-center">
          <h1 className="text-sm font-black text-slate-800 dark:text-white">درخواست ها</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-1 items-start">
          <div
            role="tablist"
            aria-label="انواع درخواست در سیاست کاری"
            className="md:col-span-3 flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0 md:border-l border-slate-200 dark:border-slate-700 md:pl-3"
          >
            {POLICY_TABS.map(tab => {
              const selected = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleTabChange(tab)}
                  className={`shrink-0 md:w-full text-right px-4 py-2.5 text-xs font-bold whitespace-nowrap transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-xl md:rounded-r-xl md:rounded-l-none ${
                    selected
                      ? 'text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 md:border-l-2 md:border-purple-600 md:-ml-[13px] md:pl-[19px]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {POLICY_TAB_LABELS[tab]}
                </button>
              );
            })}
          </div>

          <div className="md:col-span-9 min-w-0" role="tabpanel" aria-label={POLICY_TAB_LABELS[activeTab]}>
            {renderPanelContent()}
          </div>
        </div>
      </form>
    </div>
  );
}
