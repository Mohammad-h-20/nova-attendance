'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Factory, Plus, Pencil, Trash2, Settings2 } from 'lucide-react';
import { PageHeader, Card, Table, td, Empty, Loading, Notice, LinkButton, btnIcon, btnDanger, api, useWorkshops } from '@/components/payroll/ui';

export default function WorkshopsPage() {
  const { data, loading, error, reload } = useWorkshops();
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const remove = async (id: string, name: string) => {
    if (!confirm(`کارگاه «${name}» حذف شود؟ پرسنل این کارگاه بدون کارگاه می‌مانند.`)) return;
    try { await api(`/api/payroll/workshops?id=${id}`, { method: 'DELETE' }); setMessage({ tone: 'success', text: 'کارگاه حذف شد.' }); reload(); }
    catch (e: any) { setMessage({ tone: 'error', text: e.message }); }
  };
  return (
    <div className="space-y-6">
      <PageHeader section="کارگاه" title="لیست کارگاه‌ها" icon={Factory} description="هر کارگاه (ردیف پیمان) لیست حقوق، نرخ بیمه و تنظیمات جداگانه دارد."
        actions={<LinkButton href="/payroll/workshops/new" primary><Plus className="w-4 h-4" aria-hidden="true" />ثبت کارگاه جدید</LinkButton>} />
      {(message || error) && <Notice tone={message?.tone || 'error'}>{message?.text || error}</Notice>}
      <Card>
        {loading ? <Loading /> : data.length === 0 ? (
          <Empty title="هنوز کارگاهی ثبت نشده است"><Link href="/payroll/workshops/new" className="font-bold text-purple-700 dark:text-purple-300 hover:underline">اولین کارگاه را ثبت کنید</Link></Empty>
        ) : (
          <Table head={['#', 'کد کارگاه', 'نام کارگاه (ردیف پیمان)', 'کارفرما', 'نرخ حق بیمه', 'تعداد پرسنل', 'عملیات']}>
            {data.map((w, i) => (
              <tr key={w.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className={td}>{i + 1}</td>
                <td className={`${td} font-bold`}>{w.code}</td>
                <td className={td}>
                  <span className="flex items-center gap-2">
                    {w.logo ? <img src={w.logo} alt="" className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700" /> : <span className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center font-black">{w.name.slice(0, 1)}</span>}
                    <span className="font-bold">{w.name}</span>
                  </span>
                </td>
                <td className={td}>{w.employer || '—'}</td>
                <td className={td}>{w.insuranceRate}٪</td>
                <td className={td}>{w.personnelCount}</td>
                <td className={td}>
                  <span className="flex items-center gap-1">
                    <Link href={`/payroll/workshops/new?id=${w.id}`} className={btnIcon} aria-label={`ویرایش کارگاه ${w.name}`} title="ویرایش"><Pencil className="w-4 h-4" /></Link>
                    <Link href={`/payroll/settings/general?workshop=${w.id}`} className={btnIcon} aria-label={`تنظیمات حقوق کارگاه ${w.name}`} title="تنظیمات حقوق"><Settings2 className="w-4 h-4" /></Link>
                    <button type="button" onClick={() => remove(w.id, w.name)} className={btnDanger} aria-label={`حذف کارگاه ${w.name}`} title="حذف"><Trash2 className="w-4 h-4" /></button>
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
