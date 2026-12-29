'use client';
import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calculator, ChevronLeft, ChevronRight, RefreshCw, Save, Check, Copy } from 'lucide-react';
import { PageHeader, Card, Field, Table, td, Notice, Loading, Empty, WorkshopSelect, YearSelect, MonthSelect, NumberInput, MoneyInput, btnMain, btnSecondary, api, useWorkshops, periodLabel } from '@/components/payroll/ui';
import { currentPersianMonth, rial } from '@/lib/payroll';

interface Line { personnelId: string; personnelName: string; personnelCode: string; inputs: { workDays: number; overtimeHours: number; extraEarning: number; extraDeduction: number }; result: any }
interface Draft { workshop: { id: string; name: string }; year: number; month: number; monthDays: number; saved: boolean; runId: string | null; lines: Line[] }
const steps = ['انتخاب کارگاه و دوره', 'ورود کارکرد', 'بازبینی و ثبت'];

function NewSalary() {
  const params = useSearchParams(), router = useRouter();
  const fill = params.get('fill') === '1';
  const workshops = useWorkshops();
  const now = currentPersianMonth();
  const [workshopId, setWorkshopId] = useState(params.get('workshop') || '');
  const [year, setYear] = useState<number | ''>(Number(params.get('year')) || now.year);
  const [month, setMonth] = useState<number | ''>(Number(params.get('month')) || now.month);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  useEffect(() => { if (!workshopId && workshops.data.length === 1) setWorkshopId(workshops.data[0].id); }, [workshops.data, workshopId]);

  const load = async () => {
    if (!workshopId) return setError('کارگاه را انتخاب کنید.');
    setBusy(true); setError('');
    try {
      const d = await api<Draft>(`/api/payroll/runs?draft=1&workshopId=${workshopId}&year=${year}&month=${month}${fill ? '&fill=1' : ''}`);
      setDraft(d); setDirty(false); setStep(1);
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  const body = (extra: object = {}) => ({ workshopId, year, month, lines: draft!.lines.map(l => ({ personnelId: l.personnelId, inputs: l.inputs })), ...extra });
  const recalc = async () => {
    setBusy(true); setError('');
    try { setDraft(await api<Draft>('/api/payroll/runs', { body: body({ preview: true }) })); setDirty(false); return true; }
    catch (e: any) { setError(e.message); return false; } finally { setBusy(false); }
  };
  const save = async () => {
    setBusy(true); setError('');
    try { const run = await api<{ id: string }>('/api/payroll/runs', { body: body() }); router.push(`/payroll/salary/${run.id}`); }
    catch (e: any) { setError(e.message); setBusy(false); }
  };
  const setInput = (i: number, key: keyof Line['inputs'], v: number | '') => {
    setDraft(d => d && { ...d, lines: d.lines.map((l, j) => j === i ? { ...l, inputs: { ...l.inputs, [key]: v === '' ? 0 : v } } : l) });
    setDirty(true);
  };
  const totals = useMemo(() => (draft?.lines || []).reduce((t, l) => ({ gross: t.gross + l.result.gross, deductions: t.deductions + l.result.deductions, net: t.net + l.result.net, employer: t.employer + l.result.employerInsurance, insurance: t.insurance + l.result.deductionsBreakdown.employeeInsurance, tax: t.tax + l.result.deductionsBreakdown.tax }), { gross: 0, deductions: 0, net: 0, employer: 0, insurance: 0, tax: 0 }), [draft]);

  return (
    <div className="space-y-6">
      <PageHeader section="عملیات حقوق" title={fill ? 'ثبت حقوق مشابه ماه قبل' : 'ثبت عملیات حقوق جدید'} icon={fill ? Copy : Calculator}
        description={fill ? 'کارکرد و اضافه‌کاری از ترددهای همین ماه و سایر اقلام از آخرین لیست کارگاه خوانده می‌شوند.' : 'حقوق یک ماه را برای همه پرسنل فعال کارگاه محاسبه و ثبت کنید.'} />

      <ol className="grid grid-cols-3 gap-2" aria-label="مراحل ثبت حقوق">
        {steps.map((s, i) => (
          <li key={s} aria-current={step === i ? 'step' : undefined} className={`flex items-center gap-2 rounded-2xl border px-3 py-3 text-xs font-bold ${step === i ? 'border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/50 dark:text-purple-200' : step > i ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300' : 'border-slate-200 bg-surface text-slate-500 dark:border-slate-800 dark:bg-slate-900'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${step > i ? 'bg-emerald-600 text-white' : step === i ? 'bg-purple-700 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>{step > i ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : i + 1}</span>
            <span className="hidden sm:inline">{s}</span>
          </li>
        ))}
      </ol>
      {error && <Notice tone="error">{error}</Notice>}

      {step === 0 && (
        <Card title="کارگاه و دوره حقوق">
          {!workshops.loading && workshops.data.length === 0 ? <Empty title="هنوز کارگاهی ثبت نشده است"><Link href="/payroll/workshops/new" className="font-bold text-purple-700 hover:underline">ثبت کارگاه</Link></Empty> : (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <Field label="کارگاه" required className="sm:col-span-6">{id => <WorkshopSelect id={id} workshops={workshops.data} value={workshopId} onChange={setWorkshopId} required />}</Field>
              <Field label="سال" className="sm:col-span-2">{id => <YearSelect id={id} value={year} onChange={setYear} />}</Field>
              <Field label="ماه" className="sm:col-span-2">{id => <MonthSelect id={id} value={month} onChange={setMonth} />}</Field>
              <div className="sm:col-span-2"><button type="button" onClick={load} disabled={busy || !workshopId} className={`${btnMain} w-full py-3`}>{busy ? 'در حال دریافت…' : 'مرحله بعد'}<ChevronLeft className="w-4 h-4" aria-hidden="true" /></button></div>
            </div>
          )}
        </Card>
      )}

      {step === 1 && draft && (
        <Card title={`کارکرد ${periodLabel(draft.year, draft.month)} — ${draft.workshop.name}`} description={`ماه ${draft.monthDays} روزه است. مساعده‌های تأییدشده و اقساط وام این ماه خودکار کسر می‌شوند.`}
          actions={<button type="button" onClick={recalc} disabled={busy || !dirty} className={btnSecondary}><RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />محاسبه مجدد</button>}>
          {draft.saved && <div className="mb-4"><Notice tone="warn">حقوق این ماه قبلاً ثبت شده است؛ با ثبت دوباره، لیست قبلی جایگزین می‌شود.</Notice></div>}
          {draft.lines.length === 0 ? <Empty title="پرسنل فعالی در این کارگاه نیست"><Link href="/payroll/personnel" className="font-bold text-purple-700 hover:underline">از بخش پرسنل، کارگاه و حکم حقوقی را ثبت کنید</Link></Empty> : (
            <Table head={['پرسنل', 'روز کارکرد', 'اضافه‌کاری (ساعت)', 'سایر پرداخت', 'سایر کسور', 'ناخالص', 'خالص']}>
              {draft.lines.map((l, i) => (
                <tr key={l.personnelId}>
                  <td className={`${td} font-bold`}>{l.personnelName}<span className="block text-[11px] font-normal text-slate-500">{l.personnelCode}</span></td>
                  <td className="px-2 py-2 min-w-[6rem]"><NumberInput value={l.inputs.workDays} max={draft.monthDays} onChange={v => setInput(i, 'workDays', v)} className="py-2" /></td>
                  <td className="px-2 py-2 min-w-[6rem]"><NumberInput value={l.inputs.overtimeHours} max={400} step={0.5} onChange={v => setInput(i, 'overtimeHours', v)} className="py-2" /></td>
                  <td className="px-2 py-2 min-w-[10rem]"><MoneyInput value={l.inputs.extraEarning} onChange={v => setInput(i, 'extraEarning', v)} className="py-2" /></td>
                  <td className="px-2 py-2 min-w-[10rem]"><MoneyInput value={l.inputs.extraDeduction} onChange={v => setInput(i, 'extraDeduction', v)} className="py-2" /></td>
                  <td className={`${td} ${dirty ? 'opacity-40' : ''}`}>{rial(l.result.gross)}</td>
                  <td className={`${td} font-bold text-emerald-700 dark:text-emerald-300 ${dirty ? 'opacity-40' : ''}`}>{rial(l.result.net)}</td>
                </tr>
              ))}
            </Table>
          )}
          <div className="flex flex-wrap justify-between gap-3 mt-5">
            <button type="button" onClick={() => setStep(0)} className={btnSecondary}><ChevronRight className="w-4 h-4" aria-hidden="true" />مرحله قبل</button>
            <button type="button" disabled={busy || !draft.lines.length} onClick={async () => { if (!dirty || await recalc()) setStep(2); }} className={btnMain}>بازبینی نهایی<ChevronLeft className="w-4 h-4" aria-hidden="true" /></button>
          </div>
        </Card>
      )}

      {step === 2 && draft && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[['جمع ناخالص', totals.gross], ['جمع کسورات', totals.deductions], ['خالص پرداختی', totals.net], ['حق بیمه کل (کارگر + کارفرما)', totals.insurance + totals.employer]].map(([label, v], i) => (
              <div key={label as string} className={`rounded-2xl border p-4 ${i === 2 ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40' : 'border-slate-200 bg-surface dark:border-slate-800 dark:bg-slate-900'}`}>
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{label}</div>
                <div className="mt-2 text-lg font-black text-slate-900 dark:text-white">{rial(v as number)} <span className="text-[11px] text-slate-500">ریال</span></div>
              </div>
            ))}
          </div>
          <Card title="جزئیات محاسبه" description={`${draft.workshop.name} — ${periodLabel(draft.year, draft.month)}`}>
            <Table head={['پرسنل', 'کارکرد', 'حقوق پایه', 'مزایا', 'اضافه‌کاری', 'ناخالص', 'بیمه سهم کارگر', 'مالیات', 'مساعده و وام', 'خالص']}
              footer={<tr><td className={td}>جمع</td><td className={td} colSpan={4}></td><td className={td}>{rial(totals.gross)}</td><td className={td}>{rial(totals.insurance)}</td><td className={td}>{rial(totals.tax)}</td><td className={td}></td><td className={`${td} text-emerald-700 dark:text-emerald-300`}>{rial(totals.net)}</td></tr>}>
              {draft.lines.map(l => {
                const e = l.result.earnings, d = l.result.deductionsBreakdown;
                return (
                  <tr key={l.personnelId}>
                    <td className={`${td} font-bold`}>{l.personnelName}</td>
                    <td className={td}>{l.result.workDays} روز</td>
                    <td className={td}>{rial(e.base + e.seniority)}</td>
                    <td className={td}>{rial(e.housing + e.food + e.childAllowance + e.attract + e.otherBenefit + e.factors + e.extra)}</td>
                    <td className={td}>{rial(e.overtime)}</td>
                    <td className={`${td} font-bold`}>{rial(l.result.gross)}</td>
                    <td className={td}>{rial(d.employeeInsurance)}</td>
                    <td className={td}>{rial(d.tax)}</td>
                    <td className={td}>{rial(d.advances + d.loans)}</td>
                    <td className={`${td} font-black text-emerald-700 dark:text-emerald-300`}>{rial(l.result.net)}</td>
                  </tr>
                );
              })}
            </Table>
            <div className="flex flex-wrap justify-between gap-3 mt-5">
              <button type="button" onClick={() => setStep(1)} className={btnSecondary}><ChevronRight className="w-4 h-4" aria-hidden="true" />ویرایش کارکرد</button>
              <button type="button" onClick={save} disabled={busy} className={btnMain}><Save className="w-4 h-4" aria-hidden="true" />{busy ? 'در حال ثبت…' : draft.saved ? 'جایگزینی و ثبت حقوق' : 'ثبت حقوق'}</button>
            </div>
          </Card>
        </>
      )}
      {workshops.loading && step === 0 && <Loading />}
    </div>
  );
}

export default function Page() { return <Suspense fallback={<Loading />}><NewSalary /></Suspense>; }
