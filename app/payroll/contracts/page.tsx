'use client';
import Link from 'next/link';
import { useState } from 'react';
import { FileText, Plus, Pencil, Trash2, Printer } from 'lucide-react';
import { PageHeader, Card, Table, td, Empty, Loading, Notice, LinkButton, btnIcon, btnDanger, api, useApi } from '@/components/payroll/ui';

export default function ContractsPage() {
  const list = useApi<any[]>('/api/payroll/contracts', []);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const remove = async (c: any) => {
    if (!confirm(`قرارداد «${c.title}» حذف شود؟`)) return;
    try { await api(`/api/payroll/contracts?id=${c.id}`, { method: 'DELETE' }); setMessage({ tone: 'success', text: 'قرارداد حذف شد.' }); list.reload(); }
    catch (e: any) { setMessage({ tone: 'error', text: e.message }); }
  };
  return (
    <div className="space-y-6">
      <PageHeader section="تنظیمات" title="لیست قراردادها" icon={FileText} description="قالب قرارداد کار را یک بار بنویسید و برای هر پرسنل با اطلاعات پرونده‌اش چاپ کنید."
        actions={<LinkButton href="/payroll/contracts/new" primary><Plus className="w-4 h-4" aria-hidden="true" />ثبت قرارداد دلخواه</LinkButton>} />
      {(message || list.error) && <Notice tone={message?.tone || 'error'}>{message?.text || list.error}</Notice>}
      <Card>
        {list.loading ? <Loading /> : list.data.length === 0 ? <Empty title="قراردادی ثبت نشده است"><Link href="/payroll/contracts/new" className="font-bold text-purple-700 dark:text-purple-300 hover:underline">ثبت قرارداد با قالب پیش‌فرض قانون کار</Link></Empty> : (
          <Table head={['#', 'نام قرارداد', 'کارگاه', 'تاریخ ثبت', 'عملیات']}>
            {list.data.map((c, i) => (
              <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className={td}>{i + 1}</td>
                <td className={`${td} font-bold`}>{c.title}</td>
                <td className={td}>{c.workshop.name}</td>
                <td className={td}>{new Date(c.createdAt).toLocaleDateString('fa-IR')}</td>
                <td className={td}>
                  <span className="flex items-center gap-1">
                    <Link href={`/payroll/contracts/new?id=${c.id}&print=1`} className={btnIcon} aria-label={`چاپ قرارداد ${c.title} برای پرسنل`} title="چاپ برای پرسنل"><Printer className="w-4 h-4" /></Link>
                    <Link href={`/payroll/contracts/new?id=${c.id}`} className={btnIcon} aria-label={`ویرایش قرارداد ${c.title}`} title="ویرایش"><Pencil className="w-4 h-4" /></Link>
                    <button type="button" onClick={() => remove(c)} className={btnDanger} aria-label={`حذف قرارداد ${c.title}`} title="حذف"><Trash2 className="w-4 h-4" /></button>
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
