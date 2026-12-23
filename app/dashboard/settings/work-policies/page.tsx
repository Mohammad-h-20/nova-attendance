'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileCheck, Plus, Search, Trash2, Edit2 } from 'lucide-react';
import { WorkPolicy } from '@/lib/types';
import { formatMinutes, normalizeWorkPolicy } from '@/lib/policy-rules';

export default function WorkPoliciesListPage() {
  const [policies, setPolicies] = useState<WorkPolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const fetchPolicies = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/policies', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'بارگذاری سیاست‌های کاری ناموفق بود.');
      setPolicies(data.data.map(normalizeWorkPolicy));
    } catch (e: any) {
      setError(e.message || 'خطا در دریافت سیاست‌های کاری.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این سیاست کاری اطمینان دارید؟')) return;
    setError('');
    try {
      const res = await fetch(`/api/policies?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'حذف سیاست کاری ناموفق بود.');
      fetchPolicies();
    } catch (e: any) {
      setError(e.message || 'خطا در حذف سیاست کاری.');
    }
  };

  const filtered = policies.filter(
    p =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(search.toLowerCase())),
  );

  const showCap = (minutes: number | null | undefined) =>
    minutes === null || minutes === undefined ? 'بدون محدودیت' : `${formatMinutes(minutes)} ساعت`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-500 mb-1">تنظیمات کسب و کار / لیست سیاست کاری</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-purple-600" />
            <span>سیاست‌های کاری و قوانین درخواست‌ها</span>
          </h1>
        </div>

        <Link
          href="/dashboard/settings/work-policies/new"
          className="btn-primary inline-flex items-center gap-2 text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          <span>ثبت سیاست کاری جدید</span>
        </Link>
      </div>

      {error && (
        <p role="alert" className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-bold">
          {error}
        </p>
      )}

      <div className="bg-surface p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام سیاست کاری..."
            className="form-control pr-10 text-xs placeholder:text-slate-400"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map(raw => {
          const pol = normalizeWorkPolicy(raw);
          const annual = pol.rules.annualLeave.byYear[pol.year];
          const offsetYear = pol.rules.offset.byYear[pol.year];
          const badges = [
            pol.rules.sickLeave.yearlyCapMinutes !== null || pol.rules.sickLeave.monthlyCapMinutes !== null ? 'استعلاجی' : null,
            pol.rules.unpaidLeave.yearlyCapMinutes !== null || pol.rules.unpaidLeave.monthlyCapMinutes !== null ? 'بی‌حقوق' : null,
            pol.rules.mission.yearlyCapMinutes !== null || pol.rules.mission.monthlyCapMinutes !== null ? 'ماموریت' : null,
            pol.rules.overtime.yearlyCapMinutes !== null || pol.rules.overtime.monthlyCapMinutes !== null ? 'اضافه‌کار' : null,
            offsetYear?.autoOffsetEnabled ? 'تهاتر اتوماتیک' : offsetYear?.monthlyCapMinutes !== null ? 'تهاتر' : null,
            pol.enforceTimeConstraint ? 'کنترل مهلت در تأیید' : null,
          ].filter(Boolean) as string[];

          return (
            <div
              key={pol.id}
              className="surface-card !rounded-3xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                      <FileCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">{pol.name}</h2>
                      <span className="text-xs text-purple-700 dark:text-purple-300 font-bold">
                        سال مبنا: {pol.year}
                      </span>
                    </div>
                  </div>
                </div>

                {pol.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{pol.description}</p>
                )}

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                    <span className="text-[11px] text-slate-500 block">سقف سالانه استحقاقی</span>
                    <span className="font-bold text-slate-900 dark:text-white mt-1 block report-number">
                      {showCap(annual?.yearlyCapMinutes)}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                    <span className="text-[11px] text-slate-500 block">سقف ماهانه استحقاقی</span>
                    <span className="font-bold text-slate-900 dark:text-white mt-1 block report-number">
                      {showCap(annual?.monthlyCapMinutes)}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                    <span className="text-[11px] text-slate-500 block">انتقال به سال بعد</span>
                    <span className="font-bold text-slate-900 dark:text-white mt-1 block report-number">
                      {showCap(annual?.transferableMinutes)}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                    <span className="text-[11px] text-slate-500 block">سقف اضافه‌کار ماهانه</span>
                    <span className="font-bold text-purple-700 dark:text-purple-300 mt-1 block report-number">
                      {showCap(pol.rules.overtime.monthlyCapMinutes)}
                    </span>
                  </div>
                </div>

                {badges.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {badges.map(tag => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 truncate">
                  {pol.createdAt ? `ایجاد: ${pol.createdAt.slice(0, 10)}` : ''}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/dashboard/settings/work-policies/new?id=${encodeURIComponent(pol.id)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-xs font-bold"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>ویرایش قوانین</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(pol.id)}
                    className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition-colors"
                    aria-label={`حذف سیاست ${pol.name}`}
                    title="حذف سیاست"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && !loading && (
        <div className="surface-card !rounded-3xl p-12 text-center">
          <FileCheck className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">هیچ سیاست کاری ثبت نشده است</p>
          <Link
            href="/dashboard/settings/work-policies/new"
            className="mt-4 inline-flex items-center gap-2 btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت اولین سیاست کاری</span>
          </Link>
        </div>
      )}
    </div>
  );
}
