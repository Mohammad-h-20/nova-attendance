'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { faDisplay } from '@/lib/request-rules';
import {
  Users,
  Plus,
  Search,
  MapPin,
  Wifi,
  Smartphone,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Briefcase,
  ClipboardList
} from 'lucide-react';
import { Personnel } from '@/lib/types';

export default function PersonnelListPage() {
  const [personnelList, setPersonnelList] = useState<Personnel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'code-asc' | 'code-desc' | 'family-az' | 'name-az' | 'newest' | 'oldest'>('default');
  const [filterGroup, setFilterGroup] = useState('همه');
  const [filterWorkplace, setFilterWorkplace] = useState('همه');

  const fetchPersonnel = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/personnel', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'بارگذاری لیست پرسنل ناموفق بود.');
      setPersonnelList(data.data);
    } catch (e: any) {
      setError(e.message || 'خطا در ارتباط با سرور. دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPersonnel();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از غیرفعال‌سازی این پرسنل اطمینان دارید؟')) return;
    setError('');
    try {
      const res = await fetch(`/api/personnel?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'عملیات ناموفق بود.');
      fetchPersonnel();
    } catch (e: any) {
      setError(e.message || 'خطا در غیرفعال‌سازی پرسنل.');
    }
  };

  const groupOptions = Array.from(new Set(personnelList.map(p => p.groupName || '').filter(Boolean)));
  const workplaceOptions = Array.from(new Set(personnelList.map(p => p.workplaceName || '').filter(Boolean)));

  const filtered = personnelList.filter(p => {
    const q = search.toLowerCase();
    const matchSearch =
      p.firstName.toLowerCase().includes(q) ||
      p.lastName.toLowerCase().includes(q) ||
      p.personnelCode.includes(search) ||
      p.nationalCode.includes(search) ||
      p.jobTitle.toLowerCase().includes(q);
    const matchGroup = filterGroup === 'همه' || (p.groupName || '') === filterGroup;
    const matchWorkplace = filterWorkplace === 'همه' || (p.workplaceName || '') === filterWorkplace;
    return matchSearch && matchGroup && matchWorkplace;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'code-asc':
        return (parseInt(a.personnelCode) || 0) - (parseInt(b.personnelCode) || 0) || a.personnelCode.localeCompare(b.personnelCode, 'fa');
      case 'code-desc':
        return (parseInt(b.personnelCode) || 0) - (parseInt(a.personnelCode) || 0) || b.personnelCode.localeCompare(a.personnelCode, 'fa');
      case 'family-az':
        return a.lastName.localeCompare(b.lastName, 'fa') || a.firstName.localeCompare(b.firstName, 'fa');
      case 'name-az':
        return a.firstName.localeCompare(b.firstName, 'fa') || a.lastName.localeCompare(b.lastName, 'fa');
      case 'newest':
        return (b.createdAt || '').localeCompare(a.createdAt || '') || b.id.localeCompare(a.id);
      case 'oldest':
        return (a.createdAt || '').localeCompare(b.createdAt || '') || a.id.localeCompare(b.id);
      default:
        return 0;
    }
  });

  return (
    <div className="space-y-6">
      
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">پرسنل / لیست پرسنل</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            <span>لیست پرسنل و اعضای سازمان</span>
          </h1>
        </div>

        <Link
          href="/dashboard/personnel/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن پرسنل جدید</span>
        </Link>
      </div>

      {error && (
        <p role="alert" className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-bold">
          {error}
        </p>
      )}

      {/* Search / Sort / Filter Bar */}
      <div className="bg-surface dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="relative flex-1">
          <input
            type="search"
            aria-label="جستجو بر اساس نام، کد ملی یا کد پرسنلی"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام، نام خانوادگی، کد ملی یا کد پرسنلی…"
            className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">مرتب‌سازی</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              <option value="default">پیش‌فرض (ترتیب ثبت)</option>
              <option value="code-asc">کد پرسنلی: کم به زیاد</option>
              <option value="code-desc">کد پرسنلی: زیاد به کم</option>
              <option value="family-az">نام خانوادگی (الفبا)</option>
              <option value="name-az">نام (الفبا)</option>
              <option value="newest">تاریخ ثبت: جدیدترین اول</option>
              <option value="oldest">تاریخ ثبت: قدیمی‌ترین اول</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">گروه شغلی</label>
            <select
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              <option value="همه">همه گروه‌ها</option>
              {groupOptions.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">محل کار</label>
            <select
              value={filterWorkplace}
              onChange={(e) => setFilterWorkplace(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              <option value="همه">همه محل‌ها</option>
              {workplaceOptions.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="text-[11px] text-slate-500 font-bold report-number">
          {sorted.length.toLocaleString('fa-IR')} نفر از {personnelList.length.toLocaleString('fa-IR')} پرسنل نمایش داده می‌شود
        </div>
      </div>

      {/* Personnel Table */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3.5 px-4 font-bold">کد پرسنلی</th>
                <th className="py-3.5 px-4 font-bold">نام و نام خانوادگی</th>
                <th className="py-3.5 px-4 font-bold">عنوان شغلی</th>
                <th className="py-3.5 px-4 font-bold">محل کار</th>
                <th className="py-3.5 px-4 font-bold">شیفت کاری</th>
                <th className="py-3.5 px-4 font-bold">روش‌های مجاز تردد</th>
                <th className="py-3.5 px-4 font-bold text-center">وضعیت</th>
                <th className="py-3.5 px-4 font-bold text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {sorted.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {faDisplay(p.personnelCode)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div aria-hidden="true" className="w-8 h-8 shrink-0 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold flex items-center justify-center text-xs">
                        {p.firstName[0]}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white whitespace-nowrap">{p.firstName} {p.lastName}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">{faDisplay(p.phone)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 font-medium min-w-[9rem]">
                    {p.jobTitle}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                    {p.workplaceName || 'دفتر مرکزی'}
                  </td>
                  <td className="py-3.5 px-4 text-purple-700 dark:text-purple-300 font-bold text-[11px] min-w-[10rem] leading-5">
                    {p.shiftName || 'شیفت اداری ثابت'}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      {p.authGps && (
                        <span className="p-1 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400" title="موقعیت GPS" role="img" aria-label="موقعیت GPS">
                          <MapPin className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {p.authWifi && (
                        <span className="p-1 rounded bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400" title="وای‌فای" role="img" aria-label="وای‌فای">
                          <Wifi className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {p.authDeviceLimit && (
                        <span className="p-1 rounded bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400" title="محدودیت دستگاه" role="img" aria-label="محدودیت دستگاه">
                          <Smartphone className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${
                      p.status === 'ACTIVE'
                        ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : p.status === 'LEAVE'
                        ? 'bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${p.status === 'ACTIVE' ? 'bg-emerald-500' : p.status === 'LEAVE' ? 'bg-amber-500' : 'bg-slate-400'}`} aria-hidden="true" />
                      <span>{p.status === 'ACTIVE' ? 'فعال' : p.status === 'LEAVE' ? 'مرخصی' : 'غیرفعال'}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <Link href={`/dashboard/requests?personnelId=${p.id}`} aria-label={`درخواست‌های ${p.firstName} ${p.lastName}`} title="درخواست‌های پرسنل" className="p-2 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950 rounded-lg transition-colors"><ClipboardList size={18} aria-hidden="true" /></Link>
                      <Link
                        href={`/dashboard/personnel/new?edit=${p.id}`}
                        aria-label={`ویرایش ${p.firstName} ${p.lastName}`}
                        className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg transition-colors"
                        title="ویرایش پرسنل"
                      >
                        <Edit2 className="w-4 h-4" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        aria-label={`غیرفعال‌سازی ${p.firstName} ${p.lastName}`}
                        className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition-colors"
                        title="غیرفعال‌سازی پرسنل"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {loading && (
                <tr>
                  <td colSpan={8} role="status" className="py-10 text-center text-xs text-slate-500">
                    در حال دریافت لیست پرسنل…
                  </td>
                </tr>
              )}
              {sorted.length === 0 && !loading && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    <Users className="w-10 h-10 mx-auto mb-2 text-slate-300 dark:text-slate-600" aria-hidden="true" />
                    <div className="font-bold text-slate-700 dark:text-slate-300 text-sm">
                      {personnelList.length === 0 ? 'هیچ پرسنلی در سامانه ثبت نشده است' : 'موردی با فیلترهای انتخابی پیدا نشد'}
                    </div>
                    {personnelList.length === 0 && (
                      <Link
                        href="/dashboard/personnel/new"
                        className="mt-3 inline-flex items-center gap-1.5 btn-primary text-xs"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>افزودن اولین پرسنل</span>
                      </Link>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
