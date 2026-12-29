'use client';
import { useMemo, useState } from 'react';
import { FileBarChart, Search, FileSpreadsheet, Printer } from 'lucide-react';
import { PageHeader, Card, Field, Table, td, Empty, Loading, Notice, WorkshopSelect, YearSelect, MonthSelect, btnMain, btnSecondary, api, useApi, useWorkshops, periodLabel } from '@/components/payroll/ui';
import { currentPersianMonth, rial } from '@/lib/payroll';

function amounts(row:any) {
  const {earnings:e,deductionsBreakdown:d}=row.result;
  return {
    'حقوق پایه':e.base,'سنوات پایه':e.seniority,'بن':e.food,'مسکن':e.housing,'اولاد':e.childAllowance,
    'جذب':e.attract,'مزایای دیگر':e.otherBenefit,'مأموریت':e.mission??0,'غذا':e.meals??0,
    'اضافه‌کاری':e.overtime,'عیدی':e.eidi??0,'سنوات پایان سال':e.severance??0,'پاداش':e.bonus??0,
    'عوامل پرداختی':e.factors,'سایر پرداخت':e.extra,'ناخالص':row.gross,'مشمول بیمه':row.result.insurable,
    'بیمه کارگر':d.employeeInsurance,'بیکاری':row.result.unemploymentInsurance??0,
    'سهم کارفرما':row.result.employerShare??row.result.employerInsurance,'مشمول مالیات':row.result.taxable,
    'مالیات':d.tax,'مساعده':d.advances,'تسهیلات':d.loans,'کسری کار':d.shortage??0,
    'کسورات ثابت':d.factors,'سایر کسورات':d.extra,'جمع کسورات':row.deductions,'خالص':row.net,
  };
}

export default function FullReport() {
  const now = currentPersianMonth();
  const workshops = useWorkshops();
  const [f, setF] = useState({ workshopId: '', personnelId: '', fromYear: now.year as number | '', fromMonth: 1 as number | '', toYear: now.year as number | '', toMonth: now.month as number | '' });
  const people = useApi<any[]>(f.workshopId ? `/api/payroll/profiles?workshopId=${f.workshopId}` : null, []);
  const [rows, setRows] = useState<any[] | null>(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const load = async () => {
    if (!f.workshopId) return setError('کارگاه را انتخاب کنید.');
    setBusy(true); setError('');
    try { setRows(await api<any[]>(`/api/payroll/report?${new URLSearchParams(Object.entries(f).filter(([, v]) => v !== '').map(([k, v]) => [k, String(v)]))}`)); }
    catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  const sum = useMemo(() => (rows || []).reduce((t, r) => ({
    gross: t.gross + r.gross, deductions: t.deductions + r.deductions, net: t.net + r.net,
    insurance: t.insurance + r.result.deductionsBreakdown.employeeInsurance, employer: t.employer + r.result.employerInsurance, tax: t.tax + r.result.deductionsBreakdown.tax, overtime: t.overtime + r.result.earnings.overtime,
  }), { gross: 0, deductions: 0, net: 0, insurance: 0, employer: 0, tax: 0, overtime: 0 }), [rows]);
  const exportExcel = async () => {
    const XLSX = await import('xlsx');
    const sheet = XLSX.utils.json_to_sheet((rows || []).map(r => ({
      'دوره': periodLabel(r.year,r.month),'کد پرسنلی':r.personnelCode,'نام':r.personnelName,
      'کارکرد':r.result.workDays,'اضافه‌کاری (دقیقه)':Math.round(r.inputs.overtimeHours*60),
      'کسری (دقیقه)':r.inputs.shortageMinutes??0,...amounts(r),
    })));
    sheet['!views'] = [{ RTL: true }] as any;
    const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheet, 'گزارش جامع');
    XLSX.writeFile(book, 'payroll-report.xlsx');
  };
  return (
    <div className="space-y-6">
      <div className="no-print"><PageHeader section="گزارش" title="گزارش جامع حقوق" icon={FileBarChart} description="جمع حقوق، بیمه، مالیات و کسورات هر پرسنل در بازه چند ماهه." /></div>
      {error && <Notice tone="error">{error}</Notice>}
      <Card className="no-print">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <Field label="کارگاه" required className="lg:col-span-3">{id => <WorkshopSelect id={id} workshops={workshops.data} value={f.workshopId} onChange={v => setF({ ...f, workshopId: v, personnelId: '' })} required />}</Field>
          <Field label="پرسنل (اختیاری)" className="lg:col-span-3">{id => <select id={id} value={f.personnelId} onChange={e => setF({ ...f, personnelId: e.target.value })} disabled={!f.workshopId} className="form-control"><option value="">همه پرسنل</option>{people.data.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select>}</Field>
          <Field label="از" className="lg:col-span-2">{id => <div className="flex gap-2"><MonthSelect id={id} value={f.fromMonth} onChange={v => setF({ ...f, fromMonth: v })} /><YearSelect value={f.fromYear} onChange={v => setF({ ...f, fromYear: v })} /></div>}</Field>
          <Field label="تا" className="lg:col-span-2">{id => <div className="flex gap-2"><MonthSelect id={id} value={f.toMonth} onChange={v => setF({ ...f, toMonth: v })} /><YearSelect value={f.toYear} onChange={v => setF({ ...f, toYear: v })} /></div>}</Field>
          <div className="lg:col-span-2"><button type="button" onClick={load} disabled={busy || !f.workshopId} className={`${btnMain} w-full py-3`}><Search className="w-4 h-4" aria-hidden="true" />{busy ? 'در حال دریافت…' : 'دریافت اطلاعات'}</button></div>
        </div>
      </Card>
      {busy ? <Loading /> : rows && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 no-print">
            {[['جمع ناخالص', sum.gross], ['جمع خالص پرداختی', sum.net], ['حق بیمه (کارگر + کارفرما)', sum.insurance + sum.employer], ['مالیات حقوق', sum.tax]].map(([l, v]) => (
              <div key={l as string} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-surface dark:bg-slate-900 p-4 shadow-sm"><div className="text-xs font-bold text-slate-500">{l}</div><div className="mt-2 text-lg font-black">{rial(v as number)} <span className="text-[11px] text-slate-500">ریال</span></div></div>
            ))}
          </div>
          <Card className="payroll-print" title={`${rows.length.toLocaleString('fa-IR')} فیش تأییدشده در بازه انتخابی`} actions={<span className="no-print flex gap-2"><button type="button" onClick={exportExcel} disabled={!rows.length} className={btnSecondary}><FileSpreadsheet className="w-4 h-4" aria-hidden="true" />خروجی اکسل</button><button type="button" onClick={() => window.print()} disabled={!rows.length} className={btnSecondary}><Printer className="w-4 h-4" aria-hidden="true" />چاپ</button></span>}>
            {!rows.length ? <Empty title="داده‌ای موجود نیست">در این بازه لیست حقوقی ثبت نشده است.</Empty> : (
              <Table head={['دوره','پرسنل','کارکرد','دقیقه اضافه‌کاری',...Object.keys(amounts(rows[0]))]}
                footer={<tr><td className={td} colSpan={4}>جمع کل</td>
                  {Object.keys(amounts(rows[0])).map(key=><td className={td} key={key}>{rial(rows.reduce((total,row)=>total+amounts(row)[key as keyof ReturnType<typeof amounts>],0))}</td>)}
                </tr>}>
                {rows.map((r,i)=><tr key={i}>
                  <td className={td}>{periodLabel(r.year,r.month)}</td>
                  <td className={td}>{r.personnelName}</td>
                  <td className={td}>{r.result.workDays}</td>
                  <td className={td}>{Math.round(r.inputs.overtimeHours*60)}</td>
                  {Object.entries(amounts(r)).map(([key,value])=><td className={td} key={key}>{rial(value)}</td>)}
                </tr>)}
              </Table>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
