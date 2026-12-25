'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Landmark, Save, CalendarRange } from 'lucide-react';
import { PageHeader, Card, Field, Notice, MoneyInput, NumberInput, YearSelect, MonthSelect, PersianDate, btnMain, btnSecondary, api, useApi, periodLabel } from '@/components/payroll/ui';
import { buildInstallments, currentPersianMonth, rial } from '@/lib/payroll';
import { today } from '@/lib/request-rules';

export default function NewLoan() {
  const router = useRouter();
  const now = currentPersianMonth();
  const people = useApi<any[]>('/api/payroll/profiles', []);
  const eligible = people.data.filter(p => p.profile?.workshopId && p.status === 'ACTIVE');
  const [form, setForm] = useState({ title: '', personnelId: '', amount: '' as number | '', interest: '' as number | '', count: 12 as number | '', paidAt: today().replace(/-/g, '/'), startYear: (now.month === 12 ? now.year + 1 : now.year) as number | '', startMonth: (now.month % 12) + 1 as number | '' });
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const preview = useMemo(() => form.amount && form.count && form.startYear && form.startMonth ? buildInstallments(Number(form.amount) + Number(form.interest || 0), Number(form.count), Number(form.startYear), Number(form.startMonth)) : [], [form]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api('/api/payroll/loans', { body: form }); router.push('/payroll/loans'); } catch (err: any) { setError(err.message); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-6">
      <PageHeader section="وام" title="ثبت وام جدید" icon={Landmark} description="اقساط مساوی ماهانه ساخته می‌شود و از حقوق هر ماه کسر می‌گردد." />
      {error && <Notice tone="error">{error}</Notice>}
      {!people.loading && !eligible.length && <Notice tone="warn">هیچ پرسنلی کارگاه و حکم حقوقی ندارد؛ ابتدا از بخش پرسنل پرونده حقوقی را ثبت کنید.</Notice>}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <Card title="مشخصات وام" className="xl:col-span-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="عنوان وام" required>{id => <input id={id} required maxLength={120} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="مثال: وام ضروری" className="form-control" />}</Field>
            <Field label="پرسنل" required hint="کارگاه از پرونده حقوقی پرسنل خوانده می‌شود.">{id => <select id={id} required value={form.personnelId} onChange={e => setForm({ ...form, personnelId: e.target.value })} className="form-control"><option value="" disabled>انتخاب پرسنل</option>{eligible.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.personnelCode})</option>)}</select>}</Field>
            <Field label="مبلغ وام" required>{id => <MoneyInput id={id} required value={form.amount} onChange={v => setForm({ ...form, amount: v })} />}</Field>
            <Field label="مبلغ سود (کل دوره)">{id => <MoneyInput id={id} value={form.interest} onChange={v => setForm({ ...form, interest: v })} />}</Field>
            <Field label="تاریخ پرداخت" required>{id => <PersianDate id={id} required value={form.paidAt} onChange={v => setForm({ ...form, paidAt: v })} />}</Field>
            <Field label="تعداد اقساط" required hint="حداکثر ۱۲۰ قسط">{id => <NumberInput id={id} max={120} value={form.count} onChange={v => setForm({ ...form, count: v === '' ? '' : Math.min(120, Math.floor(v)) })} />}</Field>
            <Field label="سال اولین قسط">{id => <YearSelect id={id} value={form.startYear} onChange={v => setForm({ ...form, startYear: v })} />}</Field>
            <Field label="ماه اولین قسط">{id => <MonthSelect id={id} value={form.startMonth} onChange={v => setForm({ ...form, startMonth: v })} />}</Field>
          </div>
        </Card>
        <Card title="پیش‌نمایش اقساط" description={preview.length ? `${preview.length.toLocaleString('fa-IR')} قسط، جمع ${rial(preview.reduce((t, i) => t + i.amount, 0))} ریال` : 'مبلغ و تعداد اقساط را وارد کنید.'} className="xl:col-span-5">
          {preview.length ? (
            <ol className="max-h-[26rem] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {preview.map((it, i) => <li key={i} className="flex items-center justify-between py-2.5"><span className="text-slate-600 dark:text-slate-300">قسط {i + 1} — {periodLabel(it.year, it.month)}</span><b>{rial(it.amount)} ریال</b></li>)}
            </ol>
          ) : <div className="py-10 text-center text-slate-400"><CalendarRange className="w-8 h-8 mx-auto" aria-hidden="true" /></div>}
        </Card>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => router.push('/payroll/loans')} className={btnSecondary}>انصراف</button>
        <button type="submit" disabled={busy || !eligible.length} className={btnMain}><Save className="w-4 h-4" aria-hidden="true" />{busy ? 'در حال ثبت…' : 'ایجاد اقساط و ثبت وام'}</button>
      </div>
    </form>
  );
}
