'use client';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilePen, Save, Printer, Braces } from 'lucide-react';
import { PageHeader, Card, Field, Notice, Loading, WorkshopSelect, btnMain, btnSecondary, api, useApi, useWorkshops } from '@/components/payroll/ui';
import { contractPlaceholders, fillContract, rial } from '@/lib/payroll';

const defaultBody = `این قرارداد بر اساس ماده ۱۰ قانون کار جمهوری اسلامی ایران میان کارفرما و کارگر منعقد می‌شود.

۱. طرفین قرارداد
کارفرما: $[workshop_name]$ به مدیریت $[boss]$ به نشانی $[workshop_address]$
کارگر: $[first_name]$ $[last_name]$ فرزند $[father_name]$ به کد ملی $[melli_code]$ و کد پرسنلی $[personnel_code]$

۲. نوع کار و سمت: $[job_title]$
۳. محل انجام کار: $[workshop_address]$
۴. مدت قرارداد: از تاریخ $[start_date]$ تا تاریخ $[end_date]$
۵. ساعت کار: مطابق قانون کار و برنامه شیفت ثبت‌شده در سامانه حضور و غیاب.

۶. حق‌السعی
مزد روزانه: $[daily_salary]$ ریال
حقوق ماهانه: $[month_salary]$ ریال
حق مسکن: $[home]$ ریال
بن خوار و بار: $[food]$ ریال
حق جذب: $[attract]$ ریال
سایر مزایا: $[benefit]$ ریال
جمع دریافتی ماهانه: $[sum]$ ریال

۷. پرداخت: حقوق و مزایا ماهانه به حساب $[account_number]$ نزد بانک $[bank]$ واریز می‌شود.
۸. بیمه: کارگر مطابق قانون تأمین اجتماعی بیمه می‌شود.
۹. عیدی، سنوات و مرخصی مطابق قانون کار پرداخت و محاسبه می‌شود.

این قرارداد در دو نسخه تنظیم شد و هر نسخه حکم واحد دارد.`;

function ContractEditor() {
  const params = useSearchParams(), router = useRouter();
  const id = params.get('id');
  const workshops = useWorkshops();
  const existing = useApi<any>(id ? `/api/payroll/contracts?id=${id}` : null, null);
  const people = useApi<any[]>('/api/payroll/profiles', []);
  const [form, setForm] = useState({ workshopId: '', title: 'قرارداد کار موقت', firstSignature:"امضای کارفرما",secondSignature:"امضای کارگر",body: defaultBody });
  const [personId, setPersonId] = useState('');
  const [mode, setMode] = useState<'edit' | 'print'>(params.get('print') ? 'print' : 'edit');
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [saved, setSaved] = useState('');
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (existing.data) setForm({ workshopId: existing.data.workshopId, title: existing.data.title, firstSignature:existing.data.firstSignature,secondSignature:existing.data.secondSignature,body: existing.data.body }); }, [existing.data]);
  useEffect(() => { if (!form.workshopId && workshops.data.length === 1) setForm(f => ({ ...f, workshopId: workshops.data[0].id })); }, [workshops.data, form.workshopId]);
  const insert = (key: string) => {
    const el = area.current, token = `$[${key}]$`;
    if (!el) return;
    const start = el.selectionStart, end = el.selectionEnd;
    setForm(f => ({ ...f, body: f.body.slice(0, start) + token + f.body.slice(end) }));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start + token.length, start + token.length); });
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError(''); setSaved('');
    try { const c = await api<any>('/api/payroll/contracts', { body: { ...form, id } }); setSaved('قرارداد ذخیره شد.'); if (!id) router.replace(`/payroll/contracts/new?id=${c.id}`); }
    catch (err: any) { setError(err.message); } finally { setBusy(false); }
  };
  const staff = people.data.filter(p => p.profile?.workshopId === form.workshopId);
  const filled = useMemo(() => {
    const w = workshops.data.find(x => x.id === form.workshopId), p = people.data.find(x => x.id === personId);
    if (!w || !p) return '';
    const pr = p.profile || {}, d = pr.details || {};
    const month = (pr.dailyWage || 0) * 30, sum = month + (pr.housing || 0) + (pr.food || 0) + (pr.attract || 0) + (pr.otherBenefit || 0);
    return fillContract(form.body, {
      workshop_name: w.name, boss: w.employer, workshop_address: w.address, first_name: p.firstName, last_name: p.lastName, father_name: d.fatherName || '……', melli_code: p.nationalCode,
      personnel_code: p.personnelCode, job_title: d.insuranceJob || p.jobTitle, start_date: d.startDate || '……', end_date: d.endDate || '……', daily_salary: rial(pr.dailyWage), month_salary: rial(month),
      home: rial(pr.housing), food: rial(pr.food), attract: rial(pr.attract), benefit: rial(pr.otherBenefit), sum: rial(sum), account_number: d.accountNumber || '……', bank: d.bankName || '……',
    });
  }, [form, personId, people.data, workshops.data]);
  if (id && existing.loading) return <Loading />;
  const tabClass = (t: string) => `px-4 py-2 rounded-xl text-xs font-bold transition-colors ${mode === t ? 'bg-surface dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`;
  return (
    <div className="space-y-6">
      <div className="no-print space-y-6">
        <PageHeader section="قراردادها" title={id ? 'ویرایش قرارداد' : 'ثبت قرارداد'} icon={FilePen} description="متغیرهای درج‌شده (مانند نام، کد ملی و مزد) هنگام چاپ با اطلاعات پرونده حقوقی هر پرسنل جایگزین می‌شوند." />
        {(error || existing.error) && <Notice tone="error">{error || existing.error}</Notice>}
        {saved && <Notice tone="success">{saved}</Notice>}
        <div role="tablist" aria-label="حالت قرارداد" className="inline-flex gap-1 p-1 rounded-2xl bg-slate-200/60 dark:bg-slate-800">
          <button type="button" role="tab" aria-selected={mode === 'edit'} onClick={() => setMode('edit')} className={tabClass('edit')}>ویرایش متن قرارداد</button>
          <button type="button" role="tab" aria-selected={mode === 'print'} onClick={() => setMode('print')} className={tabClass('print')}>چاپ برای پرسنل</button>
        </div>
      </div>
      {mode === 'edit' ? (
        <form onSubmit={submit} className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <Card className="xl:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
              <Field label="کارگاه" required>{fid => <WorkshopSelect id={fid} workshops={workshops.data} value={form.workshopId} onChange={v => setForm({ ...form, workshopId: v })} required />}</Field>
              <Field label="نام قرارداد" required>{fid => <input id={fid} required maxLength={120} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="form-control" />}</Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(['firstSignature','secondSignature'] as const).map((key,i)=>
                <Field key={key} label={i?'متن امضای دوم':'متن امضای اول'}>{fid=>
                  <input id={fid} className="form-control" maxLength={120} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>}
                </Field>)}
            </div>
            <Field label="متن قرارداد"  required>{fid => <textarea id={fid} ref={area} required rows={22} maxLength={30000} value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} className="form-control leading-8 resize-y font-medium" />}</Field>
            <div className="flex justify-end gap-3 mt-5">
              <button type="button" onClick={() => router.push('/payroll/contracts')} className={btnSecondary}>بازگشت</button>
              <button type="submit" disabled={busy} className={btnMain}><Save className="w-4 h-4" aria-hidden="true" />{busy ? 'در حال ذخیره…' : 'ذخیره قرارداد'}</button>
            </div>
          </Card>
          <Card title="درج متغیر" description="روی هر مورد بزنید تا در محل نشانگر متن درج شود." className="xl:col-span-4 self-start xl:sticky xl:top-24">
            <div className="flex flex-wrap gap-2">
              {contractPlaceholders.map(([key, label]) => <button key={key} type="button" onClick={() => insert(key)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"><Braces className="w-3.5 h-3.5 text-purple-600" aria-hidden="true" />{label}</button>)}
            </div>
          </Card>
        </form>
      ) : (
        <>
          <Card className="no-print">
            {!id && <div className="mb-4"><Notice tone="warn">ابتدا قرارداد را ذخیره کنید؛ پیش‌نمایش از متن فعلی ساخته می‌شود.</Notice></div>}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <Field label="کارگاه" className="sm:col-span-5">{fid => <WorkshopSelect id={fid} workshops={workshops.data} value={form.workshopId} onChange={v => { setForm({ ...form, workshopId: v }); setPersonId(''); }} />}</Field>
              <Field label="پرسنل" className="sm:col-span-5">{fid => <select id={fid} value={personId} onChange={e => setPersonId(e.target.value)} className="form-control"><option value="">انتخاب پرسنل</option>{staff.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select>}</Field>
              <div className="sm:col-span-2"><button type="button" disabled={!filled} onClick={() => window.print()} className={`${btnMain} w-full py-3`}><Printer className="w-4 h-4" aria-hidden="true" />چاپ</button></div>
            </div>
          </Card>
          {filled ? (
            <article className="payroll-print bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm">
              <h2 className="text-center font-black text-lg mb-6 text-slate-900 dark:text-white">{form.title}</h2>
              <div className="whitespace-pre-wrap leading-9 text-sm text-slate-800 dark:text-slate-100">{filled}</div>
              <div className="mt-12 grid grid-cols-2 gap-8 text-center text-xs text-slate-500"><div className="pt-10 border-t border-slate-200 dark:border-slate-700">{form.firstSignature}</div><div className="pt-10 border-t border-slate-200 dark:border-slate-700">{form.secondSignature}</div></div>
            </article>
          ) : <Card><p className="text-center text-xs text-slate-500 py-8">برای پیش‌نمایش، کارگاه و یکی از پرسنل آن را انتخاب کنید.</p></Card>}
        </>
      )}
    </div>
  );
}

export default function Page() { return <Suspense fallback={<Loading />}><ContractEditor /></Suspense>; }
