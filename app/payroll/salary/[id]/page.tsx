'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Receipt, Printer, ChevronRight } from 'lucide-react';
import { PageHeader, Card, Table, td, Loading, Notice, LinkButton, btnMain, btnSecondary, api, useApi, periodLabel } from '@/components/payroll/ui';
import { rial } from '@/lib/payroll';

const earningRows: [string, string][] = [['base', 'حقوق پایه'], ['seniority', 'پایه سنوات'], ['housing', 'حق مسکن'], ['food', 'بن خوار و بار'], ['childAllowance', 'حق اولاد'], ['attract', 'حق جذب'], ['otherBenefit', 'سایر مزایا'], ['overtime', 'اضافه‌کاری'], ['mission','مأموریت'],['meals','حق غذا'],['bonus','پاداش'],['eidi','عیدی'],['severance','سنوات پایان سال'],['factors', 'عوامل حقوقی'], ['extra', 'سایر پرداخت‌ها']];
const deductionRows: [string, string][] = [['employeeInsurance', 'حق بیمه سهم کارگر'], ['tax', 'مالیات حقوق'], ['advances', 'مساعده'], ['loans', 'قسط وام'], ['factors', 'کسورات ثابت'], ['shortage','کسری کار'],['extra', 'سایر کسور']];

function Slip({ slip, run, print }: { slip: any; run: any; print: any }) {
  const e = slip.result.earnings;
  const breakdown = slip.result.deductionsBreakdown;
  const d = breakdown;
  const lines = (rows: [string, string][], values: any) => rows.filter(([k]) => values[k]).map(([k, label]) => <div key={k} className="flex justify-between gap-3 py-1.5 border-b border-dashed border-slate-100 dark:border-slate-800 last:border-0"><span className="text-slate-600 dark:text-slate-300">{label}</span><b>{rial(values[k])}</b></div>);
  return (
    <article className="payroll-slip bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm text-xs">
      <header className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          {print.showLogo && run.workshop.logo && <img src={run.workshop.logo} alt="" className="w-11 h-11 rounded-xl object-cover" />}
          <div><h3 className="font-black text-sm text-slate-900 dark:text-white">فیش حقوقی {periodLabel(run.year, run.month)}</h3><p className="text-slate-500 mt-1">{run.workshop.name} — کد کارگاه {run.workshop.code}</p></div>
        </div>
        <div className="text-left"><b className="block text-sm text-slate-900 dark:text-white">{slip.personnelName}</b><span className="text-slate-500">کد پرسنلی {slip.personnelCode}</span></div>
      </header>
      <div className="grid grid-cols-3 gap-3 py-3 text-center">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2"><span className="block text-slate-500">کارکرد</span><b>{slip.result.workDays} روز</b></div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2"><span className="block text-slate-500">اضافه‌کاری</span><b>{slip.inputs.overtimeHours} ساعت</b></div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2"><span className="block text-slate-500">مشمول بیمه</span><b>{rial(slip.result.insurable)}</b></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
        <section><h4 className="font-black text-emerald-700 dark:text-emerald-300 mb-1">مزایا و پرداختی‌ها</h4>{lines(earningRows, e)}<div className="flex justify-between pt-2 font-black"><span>جمع ناخالص</span><span>{rial(slip.gross)}</span></div></section>
        <section><h4 className="font-black text-rose-600 dark:text-rose-400 mb-1">کسورات</h4>{lines(deductionRows, d)}<div className="flex justify-between pt-2 font-black"><span>جمع کسورات</span><span>{rial(slip.deductions)}</span></div></section>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-2xl bg-purple-50 dark:bg-purple-950/50 text-purple-900 dark:text-purple-100 px-4 py-3"><span className="font-bold">خالص پرداختی</span><span className="text-base font-black">{rial(slip.net)} ریال</span></div>
      {print.showEmployerShare && <p className="mt-2 text-slate-500">حق بیمه سهم کارفرما: {rial(slip.result.employerInsurance)} ریال</p>}
      {print.signatures && <div className="mt-6 grid gap-4 text-center text-slate-500" style={{ gridTemplateColumns: `repeat(${print.signatures.split('|').length}, minmax(0,1fr))` }}>{print.signatures.split('|').map((s: string) => <div key={s} className="pt-8 border-t border-slate-200 dark:border-slate-700">{s}</div>)}</div>}
      {print.footer && <p className="mt-4 text-center text-[11px] text-slate-500">{print.footer}</p>}
    </article>
  );
}

export default function RunPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { data: run, reload, loading, error } = useApi<any>(`/api/payroll/runs?id=${params.id}`, null);
  const [only, setOnly] = useState('');
  const [busy,setBusy] = useState(false);
  const [issue,setIssue] = useState('');
  const pending = run?.status === 'PENDING';
  async function transition() {
    if (!confirm(pending?'حقوق تأیید و اقساط و مساعده‌های مربوط تسویه شوند؟':'لیست برای اصلاح باز شود و تسویه این دوره برگشت بخورد؟')) return;
    setBusy(true);
    try {
      await api('/api/payroll/runs',{method:'PATCH',body:{id:run.id,revision:run.revision,action:pending?'approve':'reopen'}});
      await reload();
    } catch (e:any) { setIssue(e.message); } finally {setBusy(false)}
  }
  if (loading) return <Loading />;
  if (error || !run) return <Notice tone="error">{error || 'لیست حقوق یافت نشد.'}</Notice>;
  const slips = run.slips.filter((s: any) => !only || s.personnelId === only);
  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader section="عملیات حقوق" title={`فیش‌های حقوق ${periodLabel(run.year, run.month)}`} icon={Receipt} description={`${run.workshop.name} — ${run.slips.length.toLocaleString('fa-IR')} نفر`}
          actions={<>
            <button type="button" onClick={() => router.push('/payroll/salary')} className={btnSecondary}><ChevronRight className="w-4 h-4" aria-hidden="true" />لیست حقوق</button>
            {pending && ['ویرایش جزئیات','ویرایش دستی مالیات'].map((label,i)=>
              <LinkButton key={label} href={`/payroll/salary/new?workshop=${run.workshopId}&year=${run.year}&month=${run.month}&edit=1&tab=${i?'tax':'work'}`}>{label}</LinkButton>)}
            <button disabled={busy} className={btnMain} onClick={transition}>{pending?'تأیید و تسویه':'بازگشایی برای اصلاح'}</button>
            <button type="button" onClick={() => window.print()} className={btnMain}><Printer className="w-4 h-4" aria-hidden="true" />چاپ {only ? 'فیش' : 'گروهی'}</button>
          </>} />
      </div>
      {issue && <Notice tone="error">{issue}</Notice>}
      <Card className="no-print" title={pending?'بازبینی حقوق · در انتظار تأیید':'حقوق تأیید شده'}>
        <Table head={['پرسنل','کد پرسنلی','کد ملی','کارکرد','ناخالص','کسورات بدون مالیات','مالیات','خالص']}>
          {slips.map((s:any)=><tr key={s.id}>{[s.personnelName,s.personnelCode,s.inputs.nationalCode||'—',s.result.workDays,rial(s.gross),rial(s.deductions-s.result.deductionsBreakdown.tax),rial(s.result.deductionsBreakdown.tax),rial(s.net)].map((value,i)=><td key={i} className={td}>{value}</td>)}</tr>)}
        </Table>
        <section id="history" className="mt-4 text-sm"><h3 className="font-bold">تاریخچه</h3>
          {!run.history.length && <p>سابقه‌ای ثبت نشده است.</p>}
          {run.history.map((h:any,i:number)=><p key={i}>{h.action} · {h.reason} · {h.actorName} · {new Date(h.at).toLocaleString('fa-IR')}</p>)}
        </section>
      </Card>
      <div className="no-print grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[['جمع ناخالص', run.gross], ['کسورات', run.deductions], ['خالص پرداختی', run.net], ['مبلغ فیش بیمه', run.insurance]].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-surface dark:bg-slate-900 p-4 shadow-sm"><div className="text-xs font-bold text-slate-500">{l}</div><div className="mt-2 text-lg font-black">{rial(v)} <span className="text-[11px] text-slate-500">ریال</span></div></div>
        ))}
      </div>
      <Card className="no-print" title="خلاصه لیست">
        <div className="mb-4 max-w-xs">
          <select aria-label="نمایش فیش" value={only} onChange={e => setOnly(e.target.value)} className="form-control font-bold"><option value="">همه پرسنل</option>{run.slips.map((s: any) => <option key={s.personnelId} value={s.personnelId}>{s.personnelName}</option>)}</select>
        </div>
        <Table head={['کد پرسنلی', 'نام', 'کارکرد', 'ناخالص', 'کسورات', 'خالص']}>
          {slips.map((s: any) => <tr key={s.id}><td className={td}>{s.personnelCode}</td><td className={`${td} font-bold`}>{s.personnelName}</td><td className={td}>{s.result.workDays} روز</td><td className={td}>{rial(s.gross)}</td><td className={td}>{rial(s.deductions)}</td><td className={`${td} font-black text-emerald-700 dark:text-emerald-300`}>{rial(s.net)}</td></tr>)}
        </Table>
      </Card>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 payroll-slips">{slips.map((s: any) => <Slip key={s.id} slip={s} run={run} print={run.print} />)}</div>
    </div>
  );
}
