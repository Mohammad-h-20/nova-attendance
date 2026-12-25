'use client';
import React, { useCallback, useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { Inbox, Loader2, X } from 'lucide-react';
import { readApiResponse } from '@/lib/api-response';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import { normalizeDate } from '@/lib/request-rules';
import { monthNames, currentPersianMonth } from '@/lib/payroll';

/** JSON call to a payroll API; throws the server's Persian error message. */
export async function api<T = any>(url: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(url, init ? { method: init.method || 'POST', headers: { 'Content-Type': 'application/json' }, body: init.body === undefined ? undefined : JSON.stringify(init.body) } : { cache: 'no-store' });
  const result = await readApiResponse(res);
  if (!result.success) throw new Error(result.error || 'عملیات انجام نشد.');
  return result.data as T;
}

/** Loads a URL (null skips) and exposes reload; errors are kept as text for the page to show. */
export function useApi<T>(url: string | null, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(!!url);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    if (!url) { setLoading(false); return; }
    setLoading(true); setError('');
    try { setData(await api<T>(url)); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [url]);
  useEffect(() => { reload(); }, [reload]);
  return { data, setData, loading, error, reload };
}

export interface Workshop { id: string; code: string; name: string; employer: string; address: string; insuranceRate: number; account: string; logo: string | null; personnelCount: number; runCount: number }
export function useWorkshops() { return useApi<Workshop[]>('/api/payroll/workshops', []); }

export function PageHeader({ section, title, icon: Icon, description, actions }: { section?: string; title: string; icon: React.ComponentType<{ className?: string }>; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="min-w-0">
        {section && <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">حقوق و دستمزد / {section}</div>}
        <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Icon className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
          <span>{title}</span>
        </h1>
        {description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-6">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function Card({ title, description, actions, children, className = '' }: { title?: string; description?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm ${className}`}>
      {(title || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
          <div>
            {title && <h2 className="font-bold text-sm text-slate-900 dark:text-white">{title}</h2>}
            {description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-6">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/** Label + control; the control receives the generated id through a render prop. */
export function Field({ label, required, hint, className = '', children }: { label: string; required?: boolean; hint?: string; className?: string; children: (id: string) => React.ReactNode }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
        {label} {required && <span className="text-rose-500" aria-hidden="true">*</span>}
      </label>
      {children(id)}
      {hint && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-5">{hint}</p>}
    </div>
  );
}

const toLatin = (v: string) => v.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
/** Rial input with thousands separators; value is a plain number. */
export function MoneyInput({ id, value, onChange, required, placeholder = '۰', className = '' }: { id?: string; value: number | ''; onChange: (v: number | '') => void; required?: boolean; placeholder?: string; className?: string }) {
  return (
    <div className="relative">
      <input id={id} inputMode="numeric" dir="ltr" required={required} placeholder={placeholder}
        value={value === '' ? '' : Number(value).toLocaleString('en-US')}
        onChange={e => { const digits = toLatin(e.target.value).replace(/[^\d]/g, ''); onChange(digits ? Math.min(Number(digits), 1e15) : ''); }}
        className={`form-control text-left font-bold pl-12 ${className}`} />
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-500 dark:text-slate-400 pointer-events-none">ریال</span>
    </div>
  );
}
export function NumberInput({ id, value, onChange, max, step = 1, className = '' }: { id?: string; value: number | ''; onChange: (v: number | '') => void; max?: number; step?: number; className?: string }) {
  return <input id={id} type="number" min={0} max={max} step={step} dir="ltr" value={value} onChange={e => onChange(e.target.value === '' ? '' : Math.max(0, Number(toLatin(e.target.value))))} className={`form-control text-center font-bold ${className}`} />;
}

export function WorkshopSelect({ id, workshops, value, onChange, allowAll, required }: { id?: string; workshops: Workshop[]; value: string; onChange: (v: string) => void; allowAll?: string; required?: boolean }) {
  return (
    <select id={id} value={value} onChange={e => onChange(e.target.value)} required={required} className="form-control font-bold">
      {allowAll !== undefined ? <option value="">{allowAll}</option> : <option value="" disabled>انتخاب کارگاه</option>}
      {workshops.map(w => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
    </select>
  );
}
export function yearOptions() { const { year } = currentPersianMonth(); return [year + 1, year, year - 1, year - 2, year - 3]; }
export function YearSelect({ id, value, onChange, allowAll }: { id?: string; value: number | ''; onChange: (v: number | '') => void; allowAll?: boolean }) {
  return <select id={id} value={value} onChange={e => onChange(e.target.value ? Number(e.target.value) : '')} className="form-control font-bold">{allowAll && <option value="">همه سال‌ها</option>}{yearOptions().map(y => <option key={y} value={y}>{y}</option>)}</select>;
}
export function MonthSelect({ id, value, onChange, allowAll }: { id?: string; value: number | ''; onChange: (v: number | '') => void; allowAll?: boolean }) {
  return <select id={id} value={value} onChange={e => onChange(e.target.value ? Number(e.target.value) : '')} className="form-control font-bold">{allowAll && <option value="">همه ماه‌ها</option>}{monthNames.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>;
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success' | 'warn'; children: React.ReactNode }) {
  const tones = {
    info: 'bg-purple-50 border-purple-100 text-purple-800 dark:bg-purple-950/40 dark:border-purple-900 dark:text-purple-200',
    error: 'bg-rose-50 border-rose-100 text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-200',
    success: 'bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-200',
    warn: 'bg-amber-50 border-amber-100 text-amber-800 dark:bg-amber-950/40 dark:border-amber-900 dark:text-amber-200',
  };
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-2xl border px-4 py-3 text-xs leading-6 font-medium ${tones[tone]}`}>{children}</div>;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="py-12 px-4 text-center">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3"><Inbox className="w-6 h-6 text-slate-400" aria-hidden="true" /></div>
      <p className="font-bold text-sm text-slate-700 dark:text-slate-200">{title}</p>
      {children && <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-6">{children}</div>}
    </div>
  );
}
export function Loading({ label = 'در حال بارگذاری…' }: { label?: string }) {
  return <div role="status" className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500"><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />{label}</div>;
}

/** Scrollable table shell with the attendance panel's table styling. */
export function Table({ head, children, footer }: { head: React.ReactNode[]; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="overflow-x-auto -mx-5 sm:mx-0 sm:rounded-2xl sm:border border-slate-100 dark:border-slate-800">
      <table className="w-full text-xs text-right">
        <thead><tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300">{head.map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">{children}</tbody>
        {footer && <tfoot className="bg-slate-50 dark:bg-slate-800/60 font-black text-slate-800 dark:text-slate-100">{footer}</tfoot>}
      </table>
    </div>
  );
}
export const td = 'px-4 py-3 whitespace-nowrap';

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const id = useId();
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]" />
      <div role="dialog" aria-modal="true" aria-labelledby={id} className={`relative w-full ${wide ? 'sm:max-w-4xl' : 'sm:max-w-lg'} max-h-[92vh] overflow-y-auto bg-surface dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl`}>
        <div className="sticky top-0 z-10 bg-surface dark:bg-slate-900 flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 id={id} className="font-black text-sm text-slate-900 dark:text-white">{title}</h2>
          <button type="button" aria-label="بستن پنجره" onClick={onClose} className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

const statusTones: Record<string, [string, string]> = {
  PENDING: ['در انتظار بررسی', 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'],
  APPROVED: ['تأیید شده', 'bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300'],
  REJECTED: ['رد شده', 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'],
  PAID: ['کسر شده از حقوق', 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'],
};
export const statusLabel = (s: string) => statusTones[s]?.[0] || s;
export function StatusBadge({ status }: { status: string }) {
  const [label, tone] = statusTones[status] || [status, 'bg-slate-100 text-slate-600'];
  return <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${tone}`}>{label}</span>;
}

export const btnSecondary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 dark:border-slate-700 bg-surface dark:bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50';
export const btnMain = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-purple-700 hover:bg-purple-800 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-purple-700/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
export const btnIcon = 'inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-purple-700 dark:hover:text-purple-300 transition-colors';
export const btnDanger = 'inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600 transition-colors disabled:opacity-40';

export function LinkButton({ href, children, primary }: { href: string; children: React.ReactNode; primary?: boolean }) {
  return <Link href={href} className={primary ? btnMain : btnSecondary}>{children}</Link>;
}
export const periodLabel = (year: number, month: number) => `${monthNames[month - 1]} ${year}`;

/** Persian calendar input; value and onChange use Latin "YYYY/MM/DD" ('' when empty). */
export function PersianDate({ id, value, onChange, required }: { id?: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return <DatePicker id={id} value={value || ''} required={required} onChange={(d: any) => onChange(d ? normalizeDate(d.format('YYYY-MM-DD')).replace(/-/g, '/') : '')}
    calendar={persian} locale={persian_fa} format="YYYY/MM/DD" calendarPosition="bottom-right" inputClass="form-control text-center font-bold" containerClassName="w-full" />;
}
