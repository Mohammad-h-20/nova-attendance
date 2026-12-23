'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  Plus,
  Search,
  MapPin,
  Wifi,
  Smartphone,
  Trash2,
  ExternalLink,
  Edit2
} from 'lucide-react';
import { Workplace } from '@/lib/types';

export default function WorkplacesListPage() {
  const [workplaces, setWorkplaces] = useState<Workplace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchWorkplaces = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/workplaces', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'بارگذاری لیست محل‌های کار ناموفق بود.');
      setWorkplaces(data.data);
    } catch (e: any) {
      setError(e.message || 'خطا در ارتباط با سرور. دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkplaces();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این محل کار اطمینان دارید؟')) return;
    setError('');
    try {
      const res = await fetch(`/api/workplaces?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'حذف محل کار ناموفق بود.');
      setWorkplaces(workplaces.filter(w => w.id !== id));
    } catch (e: any) {
      setError(e.message || 'خطا در حذف محل کار.');
    }
  };

  const filtered = workplaces.filter(w =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    w.city.toLowerCase().includes(search.toLowerCase()) ||
    w.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">محل کار / لیست محل کار</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-purple-600" />
            <span>مدیریت محل‌های کار و شعبات</span>
          </h1>
        </div>

        <Link
          href="/dashboard/workplaces/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن محل کار جدید</span>
        </Link>
      </div>

      {error && (
        <p role="alert" className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-bold">
          {error}
        </p>
      )}

      {/* Search Bar */}
      <div className="bg-surface dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
        <div className="relative flex-1">
          <input
            type="search"
            aria-label="جستجوی محل کار بر اساس نام، شهر یا آدرس"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام محل کار، شهر یا آدرس…"
            className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
        </div>
      </div>

      {loading && (
        <div role="status" className="surface-card p-10 text-center text-xs text-slate-500">
          در حال دریافت محل‌های کار…
        </div>
      )}

      {/* Workplaces Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((wp) => (
          <div
            key={wp.id}
            className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{wp.name}</h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">استان / شهر: {wp.city}</span>
                  </div>
                </div>
                <span className="text-[11px] bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold px-2.5 py-1 rounded-full border border-purple-200 dark:border-purple-800">
                  شعاع: {wp.radiusMeters} متر
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed flex items-start gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{wp.address}</span>
              </p>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span>مختصات جغرافیایی:</span>
                  <span dir="ltr" className="font-bold text-purple-700 dark:text-purple-300 report-number">{wp.latitude.toFixed(4)}, {wp.longitude.toFixed(4)}</span>
                </div>

                {wp.wifiBssids && wp.wifiBssids.length > 0 && (
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="flex items-center gap-1"><Wifi className="w-3.5 h-3.5 text-sky-500" /> وای‌فای مجاز:</span>
                    <span className="font-bold text-[11px] text-slate-700 dark:text-slate-300">{wp.wifiBssids.length} سیگنال</span>
                  </div>
                )}

                {wp.devices && wp.devices.length > 0 && (
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="flex items-center gap-1"><Smartphone className="w-3.5 h-3.5 text-purple-500" /> دستگاه حضور و غیاب:</span>
                    <span className="text-[11px] text-slate-700 dark:text-slate-300 truncate max-w-[180px]">{wp.devices[0]}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">تاریخ ثبت: {wp.createdAt}</span>
              <div className="flex gap-2">
                <Link
                  href={`/dashboard/workplaces/new?edit=${wp.id}`}
                  aria-label={`ویرایش محل کار ${wp.name}`}
                  className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl transition-colors"
                  title="ویرایش محل کار"
                >
                  <Edit2 className="w-4 h-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(wp.id)}
                  aria-label={`حذف محل کار ${wp.name}`}
                  className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
                  title="حذف محل کار"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && !loading && (
        <div className="bg-surface dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">هیچ محل کاری یافت نشد</p>
          <Link
            href="/dashboard/workplaces/new"
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>اولین محل کار خود را ثبت کنید</span>
          </Link>
        </div>
      )}

    </div>
  );
}
