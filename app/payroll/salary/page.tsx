'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ListChecks, Plus, Copy, Eye, Trash2, FileSpreadsheet } from 'lucide-react';
import { PageHeader, Card, Field, Table, td, Empty, Loading, Notice, WorkshopSelect, YearSelect, LinkButton, btnIcon, btnDanger, btnSecondary, api, useApi, useWorkshops, periodLabel } from '@/components/payroll/ui';
import { rial } from '@/lib/payroll';

export default function SalaryList() {
  const workshops = useWorkshops();
  const [workshopId, setWorkshopId] = useState('');
  const [year, setYear] = useState<number | ''>('');
  const runs = useApi<any[]>(`/api/payroll/runs?${new URLSearchParams({ ...(workshopId && { workshopId }), ...(year && { year: String(year) }) })}`, []);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const remove = async (r: any) => {
    if (!confirm(`لیست حقوق ${periodLabel(r.year, r.month)} کارگاه «${r.workshop.name}» حذف شود؟ مساعده‌ها و اقساط این ماه دوباره «پرداخت‌نشده» می‌شوند.`)) return;
    try { await api(`/api/payroll/runs?id=${r.id}`, { method: 'DELETE' }); setMessage({ tone: 'success', text: 'لیست حقوق حذف شد.' }); runs.reload(); }
    catch (e: any) { setMessage({ tone: 'error', text: e.message }); }
  };
  const exportExcel = async () => {
    const XLSX = await import('xlsx');
    const sheet = XLSX.utils.json_to_sheet(runs.data.map((r, i) => ({ '#': i + 1, 'کارگاه': r.workshop.name, 'سال': r.year, 'ماه': periodLabel(r.year, r.month), 'تعداد پرسنل': r.personnelCount, 'جمع ناخالص': r.gross, 'کسورات': r.deductions, 'خالص پرداختی': r.net, 'مبلغ فیش بیمه': r.insurance })));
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
          <div className="sm:col-span-3"><button type="button" onClick={exportExcel} disabled={!runs.data.length} className={`${btnSecondary} w-full py-3`}><FileSpreadsheet className="w-4 h-4" aria-hidden="true" />خروجی اکسل</button></div>
        </div>
        {runs.loading ? <Loading /> : runs.data.length === 0 ? <Empty title="داده‌ای موجود نیست">برای این فیلتر لیست حقوقی ثبت نشده است.</Empty> : (
          <Table head={['#', 'کارگاه (ردیف پیمان)', 'سال', 'ماه', 'پرسنل', 'جمع ناخالص', 'کسورات', 'خالص پرداختی', 'مبلغ فیش بیمه', 'عملیات']}>
            {runs.data.map((r, i) => (
              <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className={td}>{i + 1}</td>
                <td className={`${td} font-bold`}>{r.workshop.name}</td>
                <td className={td}>{r.year}</td>
                <td className={td}>{periodLabel(r.year, r.month).split(' ')[0]}</td>
                <td className={td}>{r.personnelCount}</td>
                <td className={td}>{rial(r.gross)}</td>
                <td className={`${td} text-rose-600 dark:text-rose-400`}>{rial(r.deductions)}</td>
                <td className={`${td} font-black text-emerald-700 dark:text-emerald-300`}>{rial(r.net)}</td>
                <td className={td}>{rial(r.insurance)}</td>
                <td className={td}>
                  <span className="flex items-center gap-1">
                    <Link href={`/payroll/salary/${r.id}`} className={btnIcon} aria-label={`مشاهده فیش‌های ${periodLabel(r.year, r.month)}`} title="مشاهده و چاپ فیش"><Eye className="w-4 h-4" /></Link>
                    <button type="button" onClick={() => remove(r)} className={btnDanger} aria-label={`حذف لیست حقوق ${periodLabel(r.year, r.month)}`} title="حذف"><Trash2 className="w-4 h-4" /></button>
                  </span>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
