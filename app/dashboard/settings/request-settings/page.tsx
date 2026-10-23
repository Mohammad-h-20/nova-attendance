"use client";
import InboxSettings from '@/components/InboxSettings';
import { useEffect, useState } from 'react';
import { Sliders, Clock, UserCheck } from 'lucide-react';
import { Personnel, RequestSettings } from '@/lib/types';
import { defaultRequestSettings } from '@/lib/request-rules';

export default function RequestSettingsPage() {
  const [settings, setSettings] = useState<RequestSettings>(defaultRequestSettings);
  const [personnel, setPersonnel] = useState<Personnel[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    Promise.all([fetch('/api/request-settings').then(r => r.json()), fetch('/api/personnel').then(r => r.json())])
      .then(([s, p]) => { if (!s.success || !p.success) throw new Error('بارگذاری تنظیمات ناموفق بود.'); setSettings(s.data); setPersonnel(p.data.filter((x: Personnel) => x.status === 'ACTIVE')); })
      .catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setSaved(false); setError('');
    try {
      const result = await fetch('/api/request-settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) }).then(r => r.json());
      if (!result.success) throw new Error(result.error);
      setSettings(result.data); setSaved(true);
    } catch (e: any) { setError(e.message || 'ذخیره تنظیمات ناموفق بود.'); }
    finally { setSaving(false); }
  }
  return <div className="max-w-3xl mx-auto space-y-6">
    <div><p className="text-xs text-slate-500 mb-2">تنظیمات کسب‌وکار / گردش درخواست‌ها</p><h1 className="text-xl font-bold flex items-center gap-2"><Sliders className="text-purple-600" />قواعد اضافه‌کاری و هماهنگی مأموریت</h1><p className="text-sm text-slate-500 mt-3 leading-7">سقف‌ها و مسئولان ارجاع را مشخص کنید. تغییرات برای درخواست‌های جدید ذخیره می‌شود؛ سقف اضافه‌کاری هنگام تأیید نیز دوباره بررسی می‌شود.</p></div>
    {error && <p role="alert" className="rounded-xl bg-rose-50 text-rose-700 p-4">{error}</p>}
    {saved && <p role="status" className="rounded-xl bg-emerald-50 text-emerald-800 p-4">تنظیمات با موفقیت ذخیره شد.</p>}
    {loading ? <p role="status">در حال دریافت تنظیمات…</p> : <form onSubmit={save} className="surface-card space-y-6">
      <h2 className="font-bold flex items-center gap-2"><Clock size={18} />حدود مجاز اضافه‌کاری</h2>
      <div className="grid sm:grid-cols-2 gap-4">{(['dailyOvertimeHours', 'monthlyOvertimeHours'] as const).map((key, i) => <label key={key} className="block text-sm space-y-2"><span>{i === 0 ? 'سقف روزانه (ساعت)' : 'سقف ماهانه (ساعت)'}</span><input required type="number" min="0" max={i === 0 ? 24 : 744} step="0.25" value={settings[key]} onChange={e => { setSaved(false); setSettings({ ...settings, [key]: e.target.value === '' ? NaN : Number(e.target.value) }); }} className="form-control" /></label>)}</div>
      <p className="text-xs text-slate-500 leading-6">عبور از سقف، درخواست را مسدود نمی‌کند؛ تأیید صریح مدیر لازم می‌شود. مجموع درخواست‌های در انتظار و تأییدشده در روز و ماه شمسی محاسبه می‌شود. درخواست ردشده در جمع لحاظ نمی‌شود.</p>
      <h2 className="font-bold flex items-center gap-2 border-t pt-5 dark:border-slate-700"><UserCheck size={18} />مسئولان کارتابل</h2>
      {(['overtimeApproverId', 'missionCoordinatorId'] as const).map((key, i) => <label key={key} className="block text-sm space-y-2"><span>{i === 0 ? 'مسئول تأیید اضافه‌کاری' : 'مسئول هماهنگی مأموریت'}</span><select value={settings[key]} onChange={e => { setSaved(false); setSettings({ ...settings, [key]: e.target.value }); }} className="form-control"><option value="">{i === 0 ? 'کارتابل عمومی مدیر / منابع انسانی' : 'کارتابل عمومی هماهنگی مأموریت'}</option>{personnel.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} — {p.jobTitle}</option>)}</select></label>)}
      <button disabled={saving} className="btn-primary">{saving ? 'در حال ذخیره…' : 'ذخیره تنظیمات'}</button>
    </form>}
    <InboxSettings/>
  </div>;
}
