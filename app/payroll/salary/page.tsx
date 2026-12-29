'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ListChecks, Plus, Copy, FileSpreadsheet } from 'lucide-react';
import { PageHeader, Card, Field, Table, td, Empty, Loading, Notice, WorkshopSelect, MonthSelect, YearSelect, LinkButton, btnSecondary, api, useApi, useWorkshops, periodLabel } from '@/components/payroll/ui';
import { rial } from '@/lib/payroll';

export default function SalaryList() {
  const workshops = useWorkshops();
  const [workshopId, setWorkshopId] = useState('');
  const [year, setYear] = useState<number | ''>('');
  const [month, setMonth] = useState<number | ''>('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('period');
  const [page, setPage] = useState(0);
  const runs = useApi<any[]>(`/api/payroll/runs?${new URLSearchParams({ ...(workshopId && { workshopId }), ...(year && { year: String(year) }) })}`, []);
  const filtered = runs.data.filter(r => (!month || r.month === month) &&
    [r.workshop.name, r.workshop.code, r.workshop.employer].join(' ').includes(query.trim()));
  if (sort !== 'period') filtered.sort((a,b) => b[sort] - a[sort]);
  const last = Math.max(0, Math.ceil(filtered.length / 5) - 1);
  const current = Math.min(page,last);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const remove = async (r: any) => {
    if (!confirm(`لیست حقوق ${periodLabel(r.year, r.month)} کارگاه «${r.workshop.name}» حذف شود؟`)) return;
    try { await api(`/api/payroll/runs?id=${r.id}&revision=${r.revision}`, { method: 'DELETE' }); setMessage({ tone: 'success', text: 'لیست حقوق حذف شد.' }); runs.reload(); }
    catch (e: any) { setMessage({ tone: 'error', text: e.message }); }
  };
  const exportExcel = async () => {
    const XLSX = await import('xlsx');
    const sheet = XLSX.utils.json_to_sheet(filtered.map((r, i) => ({ '#': i + 1, 'کارگاه': r.workshop.name, 'کد کارگاه': r.workshop.code, 'کارفرما':r.workshop.employer, 'وضعیت':r.status==='APPROVED'?'تأیید شده':'در انتظار تأیید', 'سال': r.year, 'ماه': periodLabel(r.year, r.month), 'تعداد پرسنل': r.personnelCount, 'جمع ناخالص': r.gross, 'کسورات': r.deductions, 'خالص پرداختی': r.net, 'مبلغ فیش بیمه': r.insurance })));
    sheet['!views'] = [{ RTL: true }] as any;
    const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheet, 'لیست حقوق');
    XLSX.writeFile(book, 'payroll-runs.xlsx');
  };
  return (
    <div className="space-y-6">
      <PageHeader section="عملیات حقوق" title="لیست حقوق" icon={ListChecks}
        actions={<>
          <LinkButton href="/payroll/salary/new?fill=1"><Copy className="w-4 h-4" aria-hidden="true" />مشابه ماه قبل</LinkButton>
          <LinkButton href="/payroll/salary/new" primary><Plus className="w-4 h-4" aria-hidden="true" />ثبت حقوق جدید</LinkButton>
        </>} />
      {(message || runs.error) && <Notice tone={message?.tone || 'error'}>{message?.text || runs.error}</Notice>}
      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end mb-5">
          <Field label="کارگاه" className="sm:col-span-6">{id => <WorkshopSelect id={id} workshops={workshops.data} value={workshopId} onChange={setWorkshopId} allowAll="همه کارگاه‌ها" />}</Field>
          <Field label="سال" className="sm:col-span-3">{id => <YearSelect id={id} value={year} onChange={setYear} allowAll />}</Field>
          <div className="sm:col-span-3"><button type="button" onClick={exportExcel} disabled={!filtered.length} className={`${btnSecondary} w-full py-3`}><FileSpreadsheet className="w-4 h-4" aria-hidden="true" />خروجی اکسل</button></div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 mb-5">
          <Field label="جست‌وجوی کارگاه، کد یا کارفرما">{id=><input id={id} className="form-control" value={query} onChange={e=>{setQuery(e.target.value); setPage(0)}}/>}</Field>
          <Field label="ماه">{id=><MonthSelect id={id} value={month} onChange={m=>{setMonth(m); setPage(0)}} allowAll/>}</Field>
          <Field label="مرتب‌سازی">{id=><select id={id} className="form-control" value={sort} onChange={e=>{setSort(e.target.value); setPage(0)}}>
            <option value="period">جدیدترین دوره</option><option value="personnelCount">بیشترین نفرات</option>
            <option value="gross">بیشترین ناخالص</option><option value="deductions">بیشترین کسورات</option><option value="net">بیشترین خالص</option>
          </select>}</Field>
        </div>
        {runs.loading ? <Loading /> : filtered.length === 0 ? <Empty title="داده‌ای موجود نیست">برای این فیلتر لیست حقوقی ثبت نشده است.</Empty> : (
          <Table head={['#', 'کارگاه (ردیف پیمان)', 'سال', 'ماه', 'پرسنل', 'جمع ناخالص', 'کسورات', 'خالص پرداختی', 'مبلغ فیش بیمه', 'وضعیت', 'عملیات']}>
            {filtered.slice(current*5,current*5+5).map((r, i) => (
              <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className={td}>{current*5+i+1}</td>
                <td className={`${td} font-bold`}>{r.workshop.name}<small className="block text-slate-500">{r.workshop.code} · {r.workshop.employer}</small></td>
                <td className={td}>{r.year}</td>
                <td className={td}>{periodLabel(r.year, r.month).split(' ')[0]}</td>
                <td className={td}>{r.personnelCount}</td>
                <td className={td}>{rial(r.gross)}</td>
                <td className={`${td} text-rose-600 dark:text-rose-400`}>{rial(r.deductions)}</td>
                <td className={`${td} font-black text-emerald-700 dark:text-emerald-300`}>{rial(r.net)}</td>
                <td className={td}>{rial(r.insurance)}</td>
                <td className={td}>{r.status==='APPROVED'?'تأیید شده':'در انتظار تأیید'}</td>
                <td className={td}>
                  <details className="min-w-36">
                    <summary className="cursor-pointer font-bold text-purple-700 dark:text-purple-300 py-3">عملیات</summary>
                    <div className="grid gap-2 text-right pb-3">
                      <Link className={btnSecondary} href={`/payroll/salary/${r.id}`}>بازبینی و چاپ</Link>
                      <Link className={btnSecondary} href={`/payroll/salary/${r.id}#history`}>تاریخچه</Link>
                      {r.status==='PENDING' && <>
                        <Link className={btnSecondary} href={`/payroll/salary/new?workshop=${r.workshopId}&year=${r.year}&month=${r.month}&edit=1`}>ویرایش جزئیات</Link>
                        <button type="button" className={btnSecondary+' text-rose-600'} onClick={()=>remove(r)}>حذف لیست</button>
                      </>}
                    </div>
                  </details>
                </td>
              </tr>
            ))}
          </Table>
        )}
        {last>0 && <nav aria-label="صفحات حقوق" className="flex gap-3 items-center mt-4">
          <button className={btnSecondary} disabled={!current} onClick={()=>setPage(current-1)}>قبلی</button>
          {current+1} از {last+1}
          <button className={btnSecondary} disabled={current===last} onClick={()=>setPage(current+1)}>بعدی</button>
        </nav>}
      </Card>
    </div>
  );
}
