'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Factory, ImagePlus, Save, Trash2 } from 'lucide-react';
import { PageHeader, Card, Field, Notice, Loading, btnMain, btnSecondary, api, useWorkshops } from '@/components/payroll/ui';

const empty = { code: '', name: '', employer: '', address: '', insuranceRate: 23 as number | '', account: '', logo: null as string | null };

function WorkshopForm() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const workshops = useWorkshops();
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const found = id && workshops.data.find(w => w.id === id);
    if (found) setForm({ code: found.code, name: found.name, employer: found.employer, address: found.address, insuranceRate: found.insuranceRate, account: found.account, logo: found.logo });
  }, [id, workshops.data]);
  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value });
  const pickLogo = (file?: File) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g)$/.test(file.type)) return setError('فرمت لوگو باید PNG یا JPG باشد.');
    if (file.size > 500 * 1024) return setError('حجم لوگو حداکثر ۵۰۰ کیلوبایت است.');
    const reader = new FileReader();
    reader.onload = () => { setError(''); setForm(f => ({ ...f, logo: String(reader.result) })); };
    reader.readAsDataURL(file);
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError('');
    try { await api('/api/payroll/workshops', { body: { ...form, id } }); router.push('/payroll/workshops'); }
    catch (err: any) { setError(err.message); setSaving(false); }
  };
  if (id && workshops.loading) return <Loading />;
  return (
    <form onSubmit={submit} className="space-y-6">
      <PageHeader section="کارگاه" title={id ? 'ویرایش کارگاه' : 'ثبت کارگاه جدید'} icon={Factory} description="اطلاعات کارگاه روی لیست بیمه، فیش حقوقی و قراردادها چاپ می‌شود." />
      {error && <Notice tone="error">{error}</Notice>}
      <Card title="مشخصات کارگاه">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-3 flex flex-col items-center gap-3">
            <div className="w-28 h-28 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
              {form.logo ? <img src={form.logo} alt="لوگوی کارگاه" className="w-full h-full object-cover" /> : <ImagePlus className="w-8 h-8 text-slate-400" aria-hidden="true" />}
            </div>
            <label className={`${btnSecondary} cursor-pointer`}>
              <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={e => pickLogo(e.target.files?.[0])} />
              انتخاب لوگو
            </label>
            {form.logo && <button type="button" onClick={() => setForm({ ...form, logo: null })} className="text-xs text-rose-600 font-bold inline-flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" aria-hidden="true" />حذف لوگو</button>}
            <p className="text-[11px] text-slate-500 text-center leading-5">PNG یا JPG، حداکثر ۵۰۰ کیلوبایت</p>
          </div>
          <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="کد کارگاه" required hint="کد کارگاه در سازمان تامین اجتماعی">{id => <input id={id} required maxLength={30} dir="ltr" value={form.code} onChange={set('code')} className="form-control text-left font-bold" />}</Field>
            <Field label="نام کارگاه (ردیف پیمان)" required>{id => <input id={id} required maxLength={120} value={form.name} onChange={set('name')} className="form-control" />}</Field>
            <Field label="نام کارفرما">{id => <input id={id} maxLength={120} value={form.employer} onChange={set('employer')} className="form-control" />}</Field>
            <Field label="نرخ حق بیمه سهم کارفرما (درصد)" hint="معمولاً ۲۰٪ کارفرما + ۳٪ بیکاری = ۲۳٪">{id => <input id={id} type="number" min={0} max={100} step={0.01} dir="ltr" value={form.insuranceRate} onChange={e => setForm({ ...form, insuranceRate: e.target.value === '' ? '' : Number(e.target.value) })} className="form-control text-center font-bold" />}</Field>
            <Field label="شماره حساب / شبا کارفرما" className="sm:col-span-2">{id => <input id={id} maxLength={40} dir="ltr" value={form.account} onChange={set('account')} placeholder="IR000000000000000000000000" className="form-control text-left" />}</Field>
            <Field label="آدرس کارگاه" className="sm:col-span-2">{id => <textarea id={id} rows={3} maxLength={400} value={form.address} onChange={set('address')} className="form-control resize-y" />}</Field>
          </div>
        </div>
      </Card>
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" onClick={() => router.push('/payroll/workshops')} className={btnSecondary}>انصراف</button>
        <button type="submit" disabled={saving} className={btnMain}><Save className="w-4 h-4" aria-hidden="true" />{saving ? 'در حال ذخیره…' : 'ثبت کارگاه'}</button>
      </div>
    </form>
  );
}

export default function Page() { return <Suspense fallback={<Loading />}><WorkshopForm /></Suspense>; }
