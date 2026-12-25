'use client';
import { Fragment, useState } from 'react';
import { Landmark, Plus, Trash2, ChevronDown } from 'lucide-react';
import { PageHeader, Card, Field, Table, td, Empty, Loading, Notice, WorkshopSelect, LinkButton, btnIcon, btnDanger, api, useApi, useWorkshops, periodLabel } from '@/components/payroll/ui';
import { rial } from '@/lib/payroll';

export default function LoansPage() {
  const workshops = useWorkshops();
  const [workshopId, setWorkshopId] = useState('');
  const loans = useApi<any[]>(`/api/payroll/loans${workshopId ? `?workshopId=${workshopId}` : ''}`, []);
  const [openId, setOpenId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const remove = async (l: any) => {
    if (!confirm(`وام «${l.title}» برای ${l.personnelName} حذف شود؟`)) return;
    try { await api(`/api/payroll/loans?id=${l.id}`, { method: 'DELETE' }); setMessage({ tone: 'success', text: 'وام حذف شد.' }); loans.reload(); }
    catch (e: any) { setMessage({ tone: 'error', text: e.message }); }
  };
  return (
    <div className="space-y-6">
      <PageHeader section="وام" title="لیست وام‌ها" icon={Landmark} description="اقساط هر ماه هنگام ثبت حقوق همان ماه خودکار کسر و «پرداخت شده» علامت می‌خورد."
        actions={<LinkButton href="/payroll/loans/new" primary><Plus className="w-4 h-4" aria-hidden="true" />ثبت وام جدید</LinkButton>} />
      {(message || loans.error) && <Notice tone={message?.tone || 'error'}>{message?.text || loans.error}</Notice>}
      <Card>
        <div className="max-w-sm mb-5"><Field label="کارگاه">{id => <WorkshopSelect id={id} workshops={workshops.data} value={workshopId} onChange={setWorkshopId} allowAll="همه کارگاه‌ها" />}</Field></div>
        {loans.loading ? <Loading /> : loans.data.length === 0 ? <Empty title="داده‌ای موجود نیست">وامی ثبت نشده است.</Empty> : (
          <Table head={['#', 'نام وام', 'کارگاه (ردیف پیمان)', 'پرسنل', 'تاریخ پرداخت وام', 'مبلغ وام', 'مبلغ سود', 'مبلغ باقی‌مانده', 'تعداد اقساط', 'تاریخ اولین قسط', 'عملیات']}>
            {loans.data.map((l, i) => {
              const first = l.installments[0];
              return (
                <Fragment key={l.id}>
                  <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className={td}>{i + 1}</td>
                    <td className={`${td} font-bold`}>{l.title}</td>
                    <td className={td}>{l.workshop.name}</td>
                    <td className={td}>{l.personnelName}</td>
                    <td className={td}>{l.paidAt}</td>
                    <td className={td}>{rial(l.amount)}</td>
                    <td className={td}>{rial(l.interest)}</td>
                    <td className={`${td} font-bold ${l.remaining ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'}`}>{l.remaining ? rial(l.remaining) : 'تسویه شده'}</td>
                    <td className={td}>{l.paidCount.toLocaleString('fa-IR')} از {l.installments.length.toLocaleString('fa-IR')}</td>
                    <td className={td}>{first ? periodLabel(first.year, first.month) : '—'}</td>
                    <td className={td}>
                      <span className="flex items-center gap-1">
                        <button type="button" onClick={() => setOpenId(openId === l.id ? null : l.id)} aria-expanded={openId === l.id} className={btnIcon} aria-label={`جدول اقساط ${l.title}`} title="جدول اقساط"><ChevronDown className={`w-4 h-4 transition-transform ${openId === l.id ? 'rotate-180' : ''}`} /></button>
                        <button type="button" onClick={() => remove(l)} disabled={l.paidCount > 0} className={btnDanger} aria-label={`حذف وام ${l.title}`} title={l.paidCount ? 'قسط کسر شده دارد' : 'حذف'}><Trash2 className="w-4 h-4" /></button>
                      </span>
                    </td>
                  </tr>
                  {openId === l.id && (
                    <tr><td colSpan={11} className="px-4 py-4 bg-slate-50/70 dark:bg-slate-800/30">
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                        {l.installments.map((it: any, k: number) => (
                          <div key={k} className={`rounded-xl border px-3 py-2 ${it.paid ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40' : 'border-slate-200 bg-surface dark:border-slate-700 dark:bg-slate-900'}`}>
                            <div className="text-[11px] text-slate-500">قسط {k + 1} — {periodLabel(it.year, it.month)}</div>
                            <div className="font-bold mt-0.5">{rial(it.amount)}</div>
                            <div className={`text-[11px] font-bold mt-0.5 ${it.paid ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500'}`}>{it.paid ? 'کسر شده' : 'باقی‌مانده'}</div>
                          </div>
                        ))}
                      </div>
                    </td></tr>
                  )}
                </Fragment>
              );
            })}
          </Table>
        )}
      </Card>
    </div>
  );
}
