'use client';

import { useEffect, useState } from 'react';
import { Check, Palette, MonitorSmartphone, CheckCircle2 } from 'lucide-react';
import { Theme, useTheme } from '@/components/ThemeProvider';

const choices: { id: Theme; name: string; description: string; colors: [string, string, string, string] }[] = [
  { id: 'light', name: 'روشن', description: 'شفاف و آشنا؛ برای محیط‌های پرنور', colors: ['#f8fafc', '#ffffff', '#1e293b', '#7e22ce'] },
  { id: 'dark', name: 'تیره', description: 'خاکستری عمیق؛ برای کار در نور کم', colors: ['#0c0c0f', '#18181b', '#fafafa', '#c084fc'] },
  { id: 'navy', name: 'سرمه‌ای', description: 'آبی شب؛ فضایی آرام و رسمی', colors: ['#020617', '#0f172a', '#f8fafc', '#c084fc'] },
  { id: 'sand', name: 'شنی', description: 'کرم و گرم؛ با زمینه‌ای ملایم', colors: ['#faf7f0', '#fffdf8', '#352d27', '#7e22ce'] },
];

export default function AppearancePage() {
  const { theme, setTheme } = useTheme();
  const [selected, setSelected] = useState<Theme>(theme);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setSelected(theme); }, [theme]);
  return <div className="space-y-6 max-w-5xl mx-auto">
    <div className="flex gap-3 items-start"><div className="p-3 bg-purple-100 dark:bg-purple-950 rounded-2xl text-purple-700 dark:text-purple-300"><Palette size={24} /></div><div><h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">تنظیمات ظاهری</h1><p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-7">فضای کار را به سلیقهٔ خودتان تنظیم کنید. تم انتخابی در تمام صفحات این مرورگر اعمال می‌شود.</p></div></div>
    <section className="surface-card space-y-6" aria-labelledby="theme-title">
      <div><h2 id="theme-title" className="font-bold text-lg">رنگ و حال‌وهوای سامانه</h2><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">یک تم انتخاب کنید و «اعمال تم» را بزنید.</p></div>
      <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4"><legend className="sr-only">انتخاب تم</legend>{choices.map(choice => <label key={choice.id} className={`relative cursor-pointer rounded-2xl border-2 p-4 transition-colors ${selected === choice.id ? 'border-purple-600 dark:border-purple-400 bg-purple-50/40 dark:bg-purple-950/20' : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'}`}>
        <div className="flex items-center justify-between gap-3 mb-4"><span className="font-bold text-sm">{choice.name}</span><input type="radio" name="appearance-theme" value={choice.id} checked={selected === choice.id} onChange={() => { setSelected(choice.id); setSaved(false); }} className="w-5 h-5 accent-purple-700" /></div>
        <div aria-hidden="true" className="rounded-xl overflow-hidden border border-black/10 flex h-32" style={{ background: choice.colors[0], color: choice.colors[2] }}><div className="w-12 shrink-0 p-2 space-y-2 border-l border-black/10" style={{ background: choice.colors[1] }}><div className="h-5 rounded" style={{ background: choice.colors[3] }} /><div className="h-2 rounded opacity-25 bg-current" /><div className="h-2 rounded opacity-25 bg-current" /></div><div className="p-3 flex-1 min-w-0"><div className="h-2 w-16 bg-current opacity-60 rounded mb-3" /><div className="rounded-lg p-3 flex justify-between gap-2 items-center" style={{ background: choice.colors[1] }}><span className="text-xs">کارکرد ماهانه</span><strong className="text-sm" dir="ltr">۱۲۸:۳۰</strong></div><div className="h-2 w-2/3 rounded mt-3" style={{ background: choice.colors[3] }} /></div></div>
        <p className="text-xs leading-6 text-slate-600 dark:text-slate-300 mt-3">{choice.description}</p>{theme === choice.id && <span className="inline-flex items-center gap-1 text-xs text-purple-700 dark:text-purple-300 mt-2"><Check size={14} />تم فعلی</span>}
      </label>)}</fieldset>
      <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 dark:border-slate-700 pt-5"><button onClick={() => { setTheme(selected); setSaved(true); }} className="btn-primary w-full sm:w-auto">اعمال تم</button><p role="status" className="text-sm text-slate-600 dark:text-slate-300">{saved && <span className="inline-flex gap-2 items-center text-emerald-700 dark:text-emerald-300"><CheckCircle2 size={18} />تم در همهٔ صفحات اعمال شد.</span>}</p></div>
    </section>
    <div className="flex gap-3 items-start text-sm leading-7 text-slate-600 dark:text-slate-300"><MonitorSmartphone className="shrink-0 mt-1" size={20} /><p>انتخاب شما با جابه‌جایی بین صفحات و باز کردن دوبارهٔ سایت حفظ می‌شود و تب‌های دیگر این مرورگر نیز هماهنگ می‌شوند. تنظیمات ظاهر مخصوص همین مرورگر است.</p></div>
  </div>;
}
