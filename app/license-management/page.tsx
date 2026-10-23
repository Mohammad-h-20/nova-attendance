"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, KeyRound, Plus, Search, RefreshCw, ArrowRight, Copy, Check, MoreHorizontal, CalendarClock, Users, Monitor, History, Power, Pencil, X, LogOut, LockKeyhole, Globe2, ArrowUpRight, AlertCircle, Loader2, Activity } from 'lucide-react';
import DatePicker from 'react-multi-date-picker';
import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import gregorian from 'react-date-object/calendars/gregorian';
import persian_fa from 'react-date-object/locales/persian_fa';
import gregorian_en from 'react-date-object/locales/gregorian_en';
import { ManagedLicense, LicenseInfo } from '@/lib/types';
import { readApiResponse } from '@/lib/api-response';

type Item = ManagedLicense & LicenseInfo;
type Mode = 'create' | 'edit' | 'days' | 'toggle';
const statusLabels = { ACTIVE: 'فعال', DISABLED: 'غیرفعال', EXPIRED: 'منقضی', INVALID: 'نامعتبر', UNAVAILABLE: 'قطع ارتباط' };
const plans = { STANDARD: 'استاندارد', GOLD: 'طلایی', ENTERPRISE: 'سازمانی' };
const number = (value: number) => value.toLocaleString('fa-IR');
function dateLabel(value: string, time = false) {
  return new Date(value.length === 10 ? `${value}T12:00:00Z` : value).toLocaleString('fa-IR', { timeZone: 'Asia/Tehran', year: 'numeric', month: 'short', day: 'numeric', ...(time ? { hour: '2-digit', minute: '2-digit' } as const : {}) });
}
function afterDays(value: string, days: number) { if (!Number.isFinite(days) || Math.abs(days) > 36500) return value; const date = new Date(`${value}T12:00:00Z`); date.setUTCDate(date.getUTCDate() + days); return date.toISOString().slice(0, 10); }
const emptyForm = () => ({ name: '', companyName: '', licenseType: 'ENTERPRISE' as ManagedLicense['licenseType'], maxPersonnel: 100, maxInstallations: 1, validUntil: afterDays(new Date().toISOString().slice(0, 10), 365), notes: '' });

function Badge({ status }: { status: Item['status'] }) {
  return <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : status === 'DISABLED' ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200' : 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200'}`}><span className={`w-1.5 h-1.5 rounded-full ${status === 'ACTIVE' ? 'bg-emerald-500' : status === 'DISABLED' ? 'bg-slate-400' : 'bg-amber-500'}`} />{statusLabels[status || 'INVALID']}</span>;
}

export default function LicenseManagementPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [currentId, setCurrentId] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [tab, setTab] = useState<'licenses' | 'installations' | 'history'>('licenses');
  const [mode, setMode] = useState<Mode | null>(null);
  const [target, setTarget] = useState<Item | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [days, setDays] = useState(30);
  const [direction, setDirection] = useState(1);
  const [copied, setCopied] = useState('');
  const [origin, setOrigin] = useState('');

  async function load() {
    setLoading(true);
    try {
      const response = await fetch('/api/license-admin', { cache: 'no-store' });
      const result = await readApiResponse(response);
      if (response.status === 401) { setAuthenticated(false); setItems([]); return; }
      if (!result.success) throw new Error(result.error);
      setAuthenticated(true); setItems(result.data); setSelectedId(id => id || result.data[0]?.id || '');
      const active = await fetch('/api/license?refresh=1', { cache: 'no-store' }).then(readApiResponse);
      setCurrentId(active.data?.id || '');
    } catch (e: any) { setError(e.message || 'دریافت اطلاعات ناموفق بود.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { setOrigin(window.location.origin); load(); }, []);
  useEffect(() => {
    if (!mode) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) setMode(null);
      if (e.key === 'Tab') {
        const controls = Array.from(document.querySelectorAll<HTMLElement>('#license-dialog button:not(:disabled), #license-dialog input:not(:disabled), #license-dialog select:not(:disabled), #license-dialog textarea:not(:disabled)')).filter(element => element.getClientRects().length);
        const first = controls[0], last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', close);
    (document.getElementById('license-dialog-first') || document.querySelector<HTMLElement>('#license-dialog button'))?.focus();
    return () => window.removeEventListener('keydown', close);
  }, [mode, busy]);

  const selected = items.find(i => i.id === selectedId) || items[0];
  const filtered = useMemo(() => items.filter(item => (filter === 'ALL' || item.status === filter) && `${item.name} ${item.companyName}`.toLocaleLowerCase('fa').includes(query.trim().toLocaleLowerCase('fa'))), [items, query, filter]);
  const installations = items.flatMap(item => item.installations.map(installation => ({ ...installation, licenseName: item.name, licenseStatus: item.status })));
  const events = items.flatMap(item => item.history.map(event => ({ ...event, licenseName: item.name }))).sort((a, b) => b.at.localeCompare(a.at));

  async function login(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const result = await fetch('/api/license-admin/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) }).then(readApiResponse);
      if (!result.success) throw new Error(result.error);
      setPassword(''); await load();
    } catch (e: any) { setError(e.message || 'ورود ناموفق بود.'); }
    finally { setBusy(false); }
  }
  async function logout() {
    try { const response = await fetch('/api/license-admin/session', { method: 'DELETE' }); if (!response.ok) throw new Error(); setAuthenticated(false); setItems([]); setNotice(''); }
    catch { setError('خروج ناموفق بود؛ دوباره تلاش کنید.'); }
  }
  function open(mode: Mode, item?: Item) {
    setError(''); setMode(mode); setTarget(item || null); setDays(30); setDirection(1);
    setForm(item ? { name: item.name, companyName: item.companyName, licenseType: item.licenseType, maxPersonnel: item.maxPersonnel, maxInstallations: item.maxInstallations, validUntil: item.validUntil, notes: item.notes } : emptyForm());
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (busy) return; setBusy(true); setError('');
    try {
      const body = mode === 'create' ? form : { id: target!.id, expectedUpdatedAt: target!.updatedAt, ...(mode === 'edit' ? { ...form, action: 'EDIT' } : mode === 'days' ? { action: 'ADJUST_DAYS', days: days * direction } : { action: 'TOGGLE', enabled: !target!.enabled }) };
      const response = await fetch('/api/license-admin', { method: mode === 'create' ? 'POST' : 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const result = await readApiResponse(response);
      if (response.status === 401) { setAuthenticated(false); setMode(null); throw new Error('نشست مدیریت تمام شده است؛ دوباره وارد شوید.'); }
      if (!result.success) throw new Error(result.error);
      setSelectedId(result.data.id); setMode(null); setNotice(mode === 'create' ? 'لایسنس صادر شد. کلید آن را کپی و در نصب مشتری فعال کنید.' : 'تغییرات ذخیره شد و در اعتبارسنجی بعدی نصب‌های متصل اعمال می‌شود.');
      await load();
    } catch (e: any) { setError(e.message || 'ذخیره تغییرات ناموفق بود.'); }
    finally { setBusy(false); }
  }
  function selectLicense(id: string) {
    setSelectedId(id);
    if (window.innerWidth < 1280) requestAnimationFrame(() => document.getElementById('license-details')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
  }
  async function copy(value: string, id: string) {
    try { await navigator.clipboard.writeText(value); setCopied(id); setTimeout(() => setCopied(''), 2000); }
    catch { setError('کپی خودکار ممکن نشد؛ دسترسی کلیپ‌بورد را بررسی کنید.'); }
  }

  return <div className="license-console min-h-screen overflow-x-clip bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100" dir="rtl">
    <header className="border-b border-slate-200 bg-surface dark:border-slate-800 dark:bg-slate-900"><div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4 flex flex-wrap gap-4 items-center justify-between"><Link href="/dashboard" className="flex gap-3 items-center"><div className="h-11 w-11 rounded-2xl bg-teal-700 text-white flex items-center justify-center"><ShieldCheck size={25} /></div><div><strong className="block text-base">حضورک <span className="text-slate-400 font-normal">/</span> مرکز لایسنس</strong><span className="text-xs text-slate-500 dark:text-slate-400">کنترل مرکزی مجوزهای نرم‌افزار</span></div></Link><div className="flex gap-3 items-center"><Link href="/dashboard" className="flex gap-1.5 items-center text-xs text-slate-600 dark:text-slate-300"><ArrowRight size={16} />بازگشت به نرم‌افزار</Link>{authenticated && <button onClick={logout} className="p-2 text-slate-500 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-700" aria-label="خروج از مدیریت"><LogOut size={17} /></button>}</div></div></header>
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-7 sm:py-10 space-y-7">
      {!authenticated ? <div className="max-w-5xl mx-auto grid md:grid-cols-2 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-surface dark:bg-slate-900 shadow-sm mt-5">
        <div className="order-2 md:order-1 bg-slate-900 p-8 sm:p-12 text-white flex flex-col justify-between gap-12"><div><span className="inline-flex text-xs gap-2 items-center rounded-full bg-teal-400/10 text-teal-200 border border-teal-400/20 px-3 py-1.5"><Globe2 size={14} />کنسول مرکزی</span><h1 className="text-3xl font-bold leading-relaxed mt-7">تمام لایسنس‌ها،<br />در یک مرکز کنترل.</h1><p className="text-sm text-slate-300 leading-8 mt-4">وضعیت مشتریان، اعتبار مجوزها و نصب‌های متصل را ببینید و تغییرات را با یک تاریخچه روشن مدیریت کنید.</p></div><div className="space-y-4 text-sm text-slate-200">{[[Power, 'فعال‌سازی و توقف مجوز'], [CalendarClock, 'تمدید یا کاهش اعتبار'], [Monitor, 'پیگیری نصب‌های مشتریان']].map(([Icon, title]: any, index) => <div key={title} className="flex items-center gap-3"><span className="text-teal-300"><Icon size={18} /></span>{title}</div>)}</div></div>
        <form onSubmit={login} className="order-1 md:order-2 p-8 sm:p-12 flex flex-col justify-center space-y-6"><div className="h-12 w-12 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-200 flex items-center justify-center"><LockKeyhole size={23} /></div><div><h2 className="text-xl font-bold">ورود مدیر لایسنس</h2><p className="text-sm text-slate-500 dark:text-slate-400 mt-3 leading-7">دسترسی این بخش مستقل از فعال‌بودن لایسنس نرم‌افزار است.</p></div><label className="block text-sm space-y-2"><span>رمز مدیریت مرکزی</span><input autoComplete="current-password" required type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} /></label>{error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300 leading-7">{error}</p>}<button disabled={busy || loading} className="license-primary">{busy || loading ? 'در حال بررسی…' : 'ورود به مرکز کنترل'}</button><p className="text-xs leading-7 text-slate-500 dark:text-slate-400">رمز این بخش توسط مدیر سرور در تنظیمات امن محیط تعیین می‌شود.</p></form>
      </div> : <>
        <div className="flex flex-wrap gap-4 items-start justify-between"><div><p className="text-xs font-bold text-teal-700 dark:text-teal-300 mb-2 flex items-center gap-1.5"><Activity size={14} />مدیریت مجوزهای سازمانی</p><h1 className="text-2xl sm:text-3xl font-bold">مدیریت مرکزی لایسنس‌ها</h1><p className="text-sm text-slate-500 dark:text-slate-400 mt-3 leading-7">مجوزها را صادر کنید، اعتبار را تغییر دهید و نصب‌های متصل را زیر نظر بگیرید.</p></div><div className="flex gap-2"><button disabled={loading} onClick={() => { setError(''); load(); }} aria-label="تازه‌سازی لایسنس‌ها" className="border border-slate-200 dark:border-slate-700 rounded-xl px-3 bg-surface dark:bg-slate-900"><RefreshCw size={18} className={loading ? 'animate-spin' : ''} /></button><button onClick={() => open('create')} className="license-primary flex items-center gap-2"><Plus size={17} />صدور لایسنس</button></div></div>
        {notice && <p role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 p-4 text-sm leading-7">{notice}</p>}
        {error && !mode && <p role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-200 p-4 text-sm">{error}</p>}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">{[
          { label: 'کل لایسنس‌ها', value: items.length, icon: KeyRound, tone: 'text-slate-800 dark:text-slate-100', caption: 'مجوز ثبت‌شده' },
          { label: 'فعال و معتبر', value: items.filter(i => i.status === 'ACTIVE').length, icon: ShieldCheck, tone: 'text-teal-700 dark:text-teal-300', caption: 'آماده استفاده' },
          { label: 'رو به پایان', value: items.filter(i => i.status === 'ACTIVE' && i.remainingDays! <= 30).length, icon: CalendarClock, tone: 'text-amber-700 dark:text-amber-300', caption: '۳۰ روز یا کمتر' },
          { label: 'نصب‌های ثبت‌شده', value: installations.length, icon: Monitor, tone: 'text-indigo-700 dark:text-indigo-300', caption: 'شناسه نصب مستقل' }
        ].map(metric => <div key={metric.label} className="surface-card !p-4 sm:!p-5"><div className="flex justify-between items-center gap-2"><span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{metric.label}</span><metric.icon size={18} className={metric.tone} /></div><strong className={`block text-3xl mt-4 ${metric.tone}`}>{number(metric.value)}</strong><p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{metric.caption}</p></div>)}</div>
        <div className="grid grid-cols-3 sm:flex gap-1 border-b border-slate-200 dark:border-slate-800" role="tablist" aria-label="بخش‌های مرکز لایسنس">{[{ id: 'licenses', title: 'لایسنس‌ها', icon: KeyRound }, { id: 'installations', title: 'نصب‌های مشتریان', icon: Monitor }, { id: 'history', title: 'تاریخچه تغییرات', icon: History }].map(item => <button key={item.id} role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id as typeof tab)} className={`flex items-center justify-center sm:justify-start whitespace-normal sm:whitespace-nowrap gap-2 px-2 sm:px-4 py-3 text-xs sm:text-sm border-b-2 ${tab === item.id ? 'text-teal-700 dark:text-teal-300 border-teal-600 font-bold' : 'border-transparent text-slate-500 dark:text-slate-400'}`}><item.icon size={16} />{item.title}</button>)}</div>
        {tab === 'licenses' && <div className="grid xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)] gap-6 items-start">
          <section className="surface-card !p-0 overflow-hidden"><div className="p-4 sm:p-5 flex flex-wrap gap-3 border-b border-slate-100 dark:border-slate-800"><label className="relative flex-1 min-w-[180px]"><span className="sr-only">جستجوی لایسنس</span><Search size={17} className="absolute right-3 top-3.5 text-slate-400" /><input className="form-control !pr-10" placeholder="نام لایسنس یا سازمان…" value={query} onChange={e => setQuery(e.target.value)} /></label><select aria-label="فیلتر وضعیت" className="form-control !w-auto" value={filter} onChange={e => setFilter(e.target.value)}><option value="ALL">همه وضعیت‌ها</option><option value="ACTIVE">فعال</option><option value="DISABLED">غیرفعال</option><option value="EXPIRED">منقضی</option></select></div>
            <div className="overflow-x-auto"><table className="w-full text-right text-sm"><thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50"><tr><th className="px-5 py-3 font-medium">لایسنس / سازمان</th><th className="px-3 py-3 font-medium">وضعیت</th><th className="px-3 py-3 font-medium whitespace-nowrap">اعتبار تا</th><th className="px-3 py-3 font-medium">ظرفیت</th><th className="px-3 py-3"><span className="sr-only">جزئیات</span></th></tr></thead><tbody>{filtered.map(item => <tr key={item.id} className={`border-t border-slate-100 dark:border-slate-800 ${selected?.id === item.id ? 'bg-teal-50/60 dark:bg-teal-950/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}><td className="px-5 py-5 min-w-[185px]"><button onClick={() => selectLicense(item.id)} className="text-right"><strong className="block font-bold">{item.name}</strong><span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">{item.companyName}</span>{currentId === item.id && <span className="block text-[11px] text-teal-700 dark:text-teal-300 mt-2">لایسنس همین سامانه</span>}</button></td><td className="px-3 py-4"><Badge status={item.status} /></td><td className="px-3 py-4 whitespace-nowrap text-xs">{dateLabel(item.validUntil)}<span className="block mt-1 text-slate-500 dark:text-slate-400">{number(item.remainingDays || 0)} روز مانده</span></td><td className="px-3 py-4 whitespace-nowrap text-xs">{number(item.maxPersonnel)} نفر<span className="block text-slate-500 dark:text-slate-400 mt-1">{plans[item.licenseType]}</span></td><td className="px-3 py-4"><button aria-label={`جزئیات ${item.name}`} onClick={() => selectLicense(item.id)} className="p-2 text-teal-700 dark:text-teal-300"><ArrowUpRight size={18} /></button></td></tr>)}</tbody></table></div>
            {!filtered.length && <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">{items.length ? 'لایسنسی با این فیلتر پیدا نشد.' : 'اولین لایسنس مشتری را صادر کنید.'}</div>}
            <div className="border-t border-slate-100 dark:border-slate-800 px-5 py-3 text-xs text-slate-500 dark:text-slate-400">{number(filtered.length)} لایسنس · انتخاب هر ردیف برای مشاهده جزئیات</div>
          </section>
          {selected ? <aside id="license-details" className="surface-card space-y-5 scroll-mt-5"><div className="flex justify-between items-start gap-3"><div className="h-11 w-11 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-200 flex items-center justify-center"><ShieldCheck size={23} /></div><Badge status={selected.status} /></div><div><h2 className="text-xl font-bold">{selected.name}</h2><p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{selected.companyName}</p></div><div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3"><div className="flex justify-between text-xs gap-2"><span className="text-slate-500 dark:text-slate-400">اعتبار باقی‌مانده</span><strong>{number(selected.remainingDays || 0)} روز</strong></div><div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"><div className={`h-full rounded-full ${selected.status === 'ACTIVE' ? 'bg-teal-500' : 'bg-slate-400'}`} style={{ width: `${Math.max(0, Math.min(100, ((selected.remainingDays || 0) / Math.max(1, (Date.parse(selected.validUntil) - Date.parse(selected.issuedAt)) / 86400000)) * 100))}%` }} /></div><p className="text-xs text-slate-500 dark:text-slate-400">پایان اعتبار: {dateLabel(selected.validUntil)}</p></div><dl className="grid grid-cols-2 gap-4 text-sm"><div><dt className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">پلن</dt><dd className="font-bold">{plans[selected.licenseType]}</dd></div><div><dt className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">ظرفیت پرسنل</dt><dd className="font-bold">{number(selected.maxPersonnel)} نفر</dd></div><div><dt className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">نصب‌های مجاز</dt><dd className="font-bold">{number(selected.installations.length)} از {number(selected.maxInstallations)}</dd></div><div><dt className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">آخرین ویرایش</dt><dd className="text-xs">{dateLabel(selected.updatedAt)}</dd></div></dl><div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 flex items-center gap-2 justify-between"><code className="text-xs text-slate-500 dark:text-slate-300" dir="ltr">NOVA-••••••{selected.key.slice(-8)}</code><button onClick={() => copy(selected.key, selected.id)} aria-label="کپی کلید لایسنس" className="p-2 text-teal-700 dark:text-teal-300">{copied === selected.id ? <Check size={17} /> : <Copy size={17} />}</button></div>{selected.notes && <p className="text-sm text-slate-500 dark:text-slate-400 leading-7">{selected.notes}</p>}<div className="grid grid-cols-2 gap-2"><button onClick={() => open('days', selected)} className="license-primary !px-3 flex justify-center items-center gap-2 text-xs"><CalendarClock size={16} />تغییر اعتبار</button><button onClick={() => open('edit', selected)} className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-3 text-xs flex items-center justify-center gap-2"><Pencil size={15} />ویرایش مشخصات</button><button onClick={() => open('toggle', selected)} className={`col-span-2 rounded-xl border py-3 text-xs font-bold flex justify-center gap-2 items-center ${selected.enabled ? 'border-rose-200 text-rose-700 dark:border-rose-900 dark:text-rose-300' : 'border-emerald-200 text-emerald-700 dark:border-emerald-900 dark:text-emerald-300'}`}><Power size={16} />{selected.enabled ? 'غیرفعال‌کردن لایسنس' : 'فعال‌کردن لایسنس'}</button></div><p className="text-xs leading-6 text-slate-500 dark:text-slate-400">تغییر اعتبار نیازمند تعویض کلید نیست. نصب‌های متصل، وضعیت جدید را در بررسی بعدی از مرکز دریافت می‌کنند.</p></aside> : <div className="surface-card text-sm text-slate-500 dark:text-slate-400">برای شروع، یک لایسنس صادر کنید.</div>}
        </div>}
        {tab === 'installations' && <section className="surface-card space-y-5"><h2 className="font-bold text-lg">نصب‌های متصل به مرکز</h2><p className="text-sm text-slate-500 dark:text-slate-400 leading-7">هر نصب پس از اولین اعتبارسنجی موفق اینجا ثبت می‌شود. آخرین ارتباط به معنی آخرین بررسی لایسنس است.</p>{!installations.length && <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-sm">هنوز نصبی از مشتریان به مرکز متصل نشده است.</div>}<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{installations.map(installation => <article key={installation.id} className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3"><div className="flex items-center gap-2"><Monitor size={18} className="text-teal-600" /><h3 className="font-bold text-sm">{installation.name}</h3></div><p className="text-xs text-slate-500 dark:text-slate-400">{installation.licenseName}</p><p className="text-xs">آخرین ارتباط: {dateLabel(installation.lastSeen, true)}</p><Badge status={installation.licenseStatus} /><p className="text-[11px] text-slate-500 break-all" dir="ltr">{installation.id}</p></article>)}</div></section>}
        {tab === 'history' && <section className="surface-card space-y-5"><h2 className="font-bold text-lg">تاریخچه عملیات مدیریت</h2>{events.map(event => <article key={event.id} className="flex gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 last:border-0"><div className="h-8 w-8 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 shrink-0 flex items-center justify-center"><History size={15} /></div><div className="min-w-0"><h3 className="text-sm font-bold">{event.licenseName}</h3><p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-7">{event.detail.replace(/\d{4}-\d{2}-\d{2}/g, value => dateLabel(value))}</p><p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{dateLabel(event.at, true)} · مدیر لایسنس</p></div></article>)}</section>}
        <section className="rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap gap-4 justify-between items-center"><div><h2 className="text-sm font-bold flex items-center gap-2"><Globe2 size={17} className="text-teal-600" />نشانی این مرکز</h2><p className="text-xs mt-2 text-slate-500 dark:text-slate-400 leading-6">{origin.includes('localhost') || origin.includes('127.0.0.1') ? 'این مرکز فعلاً محلی است. برای اتصال مشتریان باید روی دامنه HTTPS در دسترس قرار گیرد.' : 'این نشانی در تنظیمات سرور نصب‌های مشتری قرار می‌گیرد.'}</p></div><button onClick={() => copy(origin, 'origin')} className="text-sm text-teal-700 dark:text-teal-300 flex items-center gap-2" dir="ltr">{origin}{copied === 'origin' ? <Check size={16} /> : <Copy size={16} />}</button></section>
      </>}
    </main>
    {mode && <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"><form onSubmit={save} id="license-dialog" role="dialog" aria-modal="true" aria-labelledby="license-dialog-title" className="surface-card w-full max-w-xl max-h-[90dvh] overflow-y-auto space-y-5"><div className="flex justify-between gap-3 items-center"><h2 id="license-dialog-title" className="text-lg font-bold">{mode === 'create' ? 'صدور لایسنس جدید' : mode === 'edit' ? 'ویرایش لایسنس' : mode === 'days' ? 'تمدید یا کاهش اعتبار' : target?.enabled ? 'غیرفعال‌کردن لایسنس' : 'فعال‌کردن لایسنس'}</h2><button type="button" disabled={busy} aria-label="بستن فرم لایسنس" onClick={() => setMode(null)} className="p-2"><X size={18} /></button></div>
      {(mode === 'create' || mode === 'edit') && <><label className="block text-sm space-y-2"><span>نام لایسنس *</span><input id="license-dialog-first" autoFocus required maxLength={120} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="form-control" placeholder="مثلاً شعبه تهران — شرکت آریا" /></label><label className="block text-sm space-y-2"><span>نام سازمان *</span><input required maxLength={160} value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} className="form-control" /></label><div className="grid sm:grid-cols-2 gap-4"><label className="block text-sm space-y-2"><span>نوع پلن</span><select value={form.licenseType} onChange={e => setForm({ ...form, licenseType: e.target.value as typeof form.licenseType })} className="form-control">{Object.entries(plans).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="block text-sm space-y-2"><span>اعتبار تا پایان روز *</span><DatePicker value={new DateObject({ date: form.validUntil, format: 'YYYY-MM-DD', calendar: gregorian }).convert(persian)} onChange={(value: any) => setForm({ ...form, validUntil: value ? new DateObject(value).convert(gregorian).setLocale(gregorian_en).format('YYYY-MM-DD') : '' })} calendar={persian} locale={persian_fa} inputClass="form-control" calendarPosition="bottom-right" /></label><label className="block text-sm space-y-2"><span>ظرفیت پرسنل *</span><input required type="number" min={1} max={1000000} className="form-control" value={form.maxPersonnel} onChange={e => setForm({ ...form, maxPersonnel: Number(e.target.value) })} /></label><label className="block text-sm space-y-2"><span>تعداد نصب مجاز *</span><input required type="number" min={1} max={10000} className="form-control" value={form.maxInstallations} onChange={e => setForm({ ...form, maxInstallations: Number(e.target.value) })} /></label></div><label className="block text-sm space-y-2"><span>یادداشت داخلی</span><textarea rows={3} maxLength={2000} className="form-control" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></label><p className="text-xs text-slate-500 dark:text-slate-400 leading-6">{mode === 'edit' ? 'تغییر تاریخ به گذشته، لایسنس را منقضی می‌کند. کلید مشتری تغییر نمی‌کند.' : 'کلید به صورت امن در سرور صادر می‌شود و بعد از ثبت قابل کپی است.'}</p></>}
      {mode === 'days' && target && <><p className="text-sm text-slate-500 dark:text-slate-400">{target.name} · اعتبار فعلی تا {dateLabel(target.validUntil)}</p><fieldset className="grid grid-cols-2 gap-3"><legend className="sr-only">نوع تغییر اعتبار</legend>{[{ value: 1, label: 'تمدید اعتبار' }, { value: -1, label: 'کاهش اعتبار' }].map(option => <label key={option.value} className={`flex items-center justify-center gap-2 rounded-xl p-3 border text-sm cursor-pointer ${direction === option.value ? 'border-teal-600 bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-200' : 'border-slate-200 dark:border-slate-700'}`}><input type="radio" name="adjust" checked={direction === option.value} onChange={() => setDirection(option.value)} />{option.label}</label>)}</fieldset><label className="block text-sm space-y-2"><span>تعداد روز</span><input id="license-dialog-first" autoFocus required type="number" min={1} max={3650} className="form-control" value={days} onChange={e => setDays(Number(e.target.value))} /></label><div className="flex flex-wrap gap-2">{[7, 30, 90, 365].map(value => <button key={value} type="button" onClick={() => setDays(value)} className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs">{number(value)} روز</button>)}</div><div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-900 dark:text-teal-200 text-sm">تاریخ جدید: {dateLabel(afterDays(target.validUntil, Number.isFinite(days) ? days * direction : 0))}</div></>}
      {mode === 'toggle' && target && <div className="space-y-3"><p className="text-sm leading-8">لایسنس «{target.name}» {target.enabled ? 'غیرفعال' : 'فعال'} می‌شود.</p><p className="text-sm text-slate-500 dark:text-slate-400 leading-7">{target.enabled ? 'نصب‌های متصل در اعتبارسنجی بعدی دسترسی به بخش‌های عملیاتی را از دست می‌دهند. امکان فعال‌کردن دوباره وجود دارد.' : new Date(`${target.validUntil}T23:59:59.999+03:30`).getTime() < Date.now() ? 'اعتبار این لایسنس تمام شده است؛ برای استفاده باید تاریخ آن را نیز تمدید کنید.' : 'نصب‌های متصل پس از بررسی دوباره وضعیت می‌توانند از نرم‌افزار استفاده کنند.'}</p></div>}
      {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300 leading-7">{error}</p>}
      <div className="flex gap-3 justify-end border-t border-slate-100 dark:border-slate-800 pt-4"><button disabled={busy} type="button" onClick={() => setMode(null)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm">انصراف</button><button disabled={busy} className="license-primary">{busy ? 'در حال ذخیره…' : mode === 'create' ? 'صدور و ثبت لایسنس' : 'ثبت تغییرات'}</button></div>
    </form></div>}
  </div>;
}
