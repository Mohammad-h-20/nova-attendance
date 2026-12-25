'use client';
import { useState } from 'react';
import { HandCoins, Plus, Check, X, Trash2, Printer, Save } from 'lucide-react';
import { PageHeader, Card, Field, Table, td, Empty, Loading, Notice, Modal, MoneyInput, YearSelect, MonthSelect, StatusBadge, btnMain, btnSecondary, btnIcon, btnDanger, api, useApi, periodLabel } from '@/components/payroll/ui';
import { currentPersianMonth, rial } from '@/lib/payroll';

export default function AdvancesPage() {
  const now = currentPersianMonth();
  const [year, setYear] = useState<number | ''>(now.year);
  const [month, setMonth] = useState<number | ''>(now.month);
  const [status, setStatus] = useState('');
  const query = new URLSearchParams({ ...(year && { year: String(year) }), ...(month && { month: String(month) }), ...(status && { status }) });
  const list = useApi<any[]>(`/api/payroll/advances?${query}`, []);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const act = async (fn: () => Promise<unknown>, text: string) => {
    try { await fn(); setMessage({ tone: 'success', text }); list.reload(); } catch (e: any) { setMessage({ tone: 'error', text: e.message }); }
  };
  const setState = (a: any, s: string) => act(() => api('/api/payroll/advances', { method: 'PATCH', body: { id: a.id, status: s } }), s === 'APPROVED' ? 'مساعده تأیید شد و در حقوق همان ماه کسر می‌شود.' : 'مساعده رد شد.');
  const total = list.data.filter(a => a.status !== 'REJECTED').reduce((t, a) => t + a.amount, 0);
  return (
    <div className="space-y-6">
      <div className="no-print"><PageHeader section="مساعده" title="مساعده (علی‌الحساب حقوق)" icon={HandCoins} description="مساعده‌های تأییدشده هنگام ثبت حقوق همان ماه از خالص پرداختی کسر می‌شوند."
        actions={<>
          <button type="button" onClick={() => setStatus('PENDING')} className={btnSecondary}>مشاهده درخواست‌ها</button>
          <button type="button" onClick={() => window.print()} disabled={!list.data.length} className={btnSecondary}><Printer className="w-4 h-4" aria-hidden="true" />چاپ گروهی</button>
          <button type="button" onClick={() => setOpen(true)} className={btnMain}><Plus className="w-4 h-4" aria-hidden="true" />ثبت مساعده</button>
        </>} /></div>
      {(message || list.error) && <Notice tone={message?.tone || 'error'}>{message?.text || list.error}</Notice>}
      <Card className="payroll-print">
        <div className="no-print grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <Field label="سال">{id => <YearSelect id={id} value={year} onChange={setYear} allowAll />}</Field>
          <Field label="ماه">{id => <MonthSelect id={id} value={month} onChange={setMonth} allowAll />}</Field>
          <Field label="وضعیت">{id => <select id={id} value={status} onChange={e => setStatus(e.target.value)} className="form-control font-bold"><option value="">همه وضعیت‌ها</option><option value="PENDING">در انتظار بررسی</option><option value="APPROVED">تأیید شده</option><option value="PAID">کسر شده از حقوق</option><option value="REJECTED">رد شده</option></select>}</Field>
        </div>
        {list.loading ? <Loading /> : list.data.length === 0 ? <Empty title="داده‌ای موجود نیست">برای این دوره مساعده‌ای ثبت نشده است.</Empty> : (
          <Table head={['#', 'سال', 'ماه', 'پرسنل', 'کارگاه (ردیف پیمان)', 'مقدار', 'وضعیت', <span key="ops" className="no-print">عملیات</span>]}
            footer={<tr><td className={td} colSpan={5}>جمع (بدون رد شده‌ها)</td><td className={td}>{rial(total)} ریال</td><td className={td} colSpan={2}></td></tr>}>
            {list.data.map((a, i) => (
              <tr key={a.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className={td}>{i + 1}</td>
                <td className={td}>{a.year}</td>
                <td className={td}>{periodLabel(a.year, a.month).split(' ')[0]}</td>
                <td className={`${td} font-bold`}>{a.personnelName}{a.note && <span className="block text-[11px] font-normal text-slate-500 max-w-[14rem] truncate" title={a.note}>{a.note}</span>}</td>
                <td className={td}>{a.workshop.name}</td>
                <td className={`${td} font-bold`}>{rial(a.amount)}</td>
                <td className={td}><StatusBadge status={a.status} /></td>
                <td className={`${td} no-print`}>
                  <span className="flex items-center gap-1">
                    {a.status !== 'PAID' && a.status !== 'APPROVED' && <button type="button" onClick={() => setState(a, 'APPROVED')} className={btnIcon} aria-label={`تأیید مساعده ${a.personnelName}`} title="تأیید"><Check className="w-4 h-4" /></button>}
                    {a.status !== 'PAID' && a.status !== 'REJECTED' && <button type="button" onClick={() => setState(a, 'REJECTED')} className={btnIcon} aria-label={`رد مساعده ${a.personnelName}`} title="رد"><X className="w-4 h-4" /></button>}
                    <button type="button" disabled={a.status === 'PAID'} onClick={() => confirm('این مساعده حذف شود؟') && act(() => api(`/api/payroll/advances?id=${a.id}`, { method: 'DELETE' }), 'مساعده حذف شد.')} className={btnDanger} aria-label={`حذف مساعده ${a.personnelName}`} title={a.status === 'PAID' ? 'کسر شده و قابل حذف نیست' : 'حذف'}><Trash2 className="w-4 h-4" /></button>
                  </span>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {open && <AdvanceModal defaultYear={Number(year) || now.year} defaultMonth={Number(month) || now.month} onClose={() => setOpen(false)} onSaved={() => { setOpen(false); setMessage({ tone: 'success', text: 'مساعده ثبت شد.' }); list.reload(); }} />}
    </div>
  );
}

function AdvanceModal({ defaultYear, defaultMonth, onClose, onSaved }: { defaultYear: number; defaultMonth: number; onClose: () => void; onSaved: () => void }) {
  const people = useApi<any[]>('/api/payroll/profiles', []);
  const eligible = people.data.filter(p => p.profile?.workshopId && p.status === 'ACTIVE');
  const [form, setForm] = useState({ personnelId: '', year: defaultYear as number | '', month: defaultMonth as number | '', amount: '' as number | '', note: '', approve: true });
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api('/api/payroll/advances', { body: form }); onSaved(); } catch (err: any) { setError(err.message); setBusy(false); }
  };
  return (
    <Modal title="ثبت مساعده" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <Notice tone="error">{error}</Notice>}
        {!people.loading && !eligible.length && <Notice tone="warn">هیچ پرسنلی کارگاه و حکم حقوقی ندارد؛ ابتدا از بخش پرسنل پرونده حقوقی را ثبت کنید.</Notice>}
        <Field label="پرسنل" required>{id => <select id={id} required value={form.personnelId} onChange={e => setForm({ ...form, personnelId: e.target.value })} className="form-control"><option value="" disabled>انتخاب پرسنل</option>{eligible.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.personnelCode})</option>)}</select>}</Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="سال کسر">{id => <YearSelect id={id} value={form.year} onChange={v => setForm({ ...form, year: v })} />}</Field>
          <Field label="ماه کسر">{id => <MonthSelect id={id} value={form.month} onChange={v => setForm({ ...form, month: v })} />}</Field>
        </div>
        <Field label="مبلغ مساعده" required>{id => <MoneyInput id={id} required value={form.amount} onChange={v => setForm({ ...form, amount: v })} />}</Field>
        <Field label="توضیحات">{id => <input id={id} maxLength={300} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} className="form-control" />}</Field>
        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300"><input type="checkbox" checked={form.approve} onChange={e => setForm({ ...form, approve: e.target.checked })} className="w-4 h-4 accent-purple-700" />ثبت به صورت تأیید شده</label>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={btnSecondary}>انصراف</button>
          <button type="submit" disabled={busy} className={btnMain}><Save className="w-4 h-4" aria-hidden="true" />{busy ? 'در حال ثبت…' : 'ثبت مساعده'}</button>
        </div>
      </form>
    </Modal>
  );
}
