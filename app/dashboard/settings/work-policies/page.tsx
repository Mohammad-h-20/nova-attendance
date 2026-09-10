'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileCheck,
  Plus,
  Search,
  Trash2,
  Edit2,
  Clock,
  Calendar,
  ArrowRight
} from 'lucide-react';
import { WorkPolicy } from '@/lib/types';

export default function WorkPoliciesListPage() {
  const [policies, setPolicies] = useState<WorkPolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchPolicies = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/policies');
      const data = await res.json();
      if (data.success) {
        setPolicies(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این سیاست کاری اطمینان دارید؟')) return;
    try {
      const res = await fetch(`/api/policies?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchPolicies();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = policies.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">تنظیمات کسب و کار / لیست سیاست کاری</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-purple-600" />
            <span>سیاست‌های کاری و قوانین مرخصی سازمان</span>
          </h1>
        </div>

        <Link
          href="/dashboard/settings/work-policies/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>ثبت سیاست کاری جدید</span>
        </Link>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام سیاست کاری..."
            className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Policies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((pol) => (
          <div
            key={pol.id}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{pol.name}</h3>
                    <span className="text-xs text-purple-600 dark:text-purple-400 font-bold">سال کاری: {pol.year}</span>
                  </div>
                </div>
                <span className="text-[11px] bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full text-slate-600 dark:text-slate-300 font-bold">
                  نوع: {pol.mode}
                </span>
              </div>

              {pol.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                  {pol.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-[11px] text-slate-400 block">سقف سالانه مرخصی</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-white mt-1 block">
                    {pol.yearlyLeaveCapHours} ساعت
                  </span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-[11px] text-slate-400 block">سقف ماهانه مرخصی</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-white mt-1 block">
                    {pol.monthlyLeaveCapHours} ساعت
                  </span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-[11px] text-slate-400 block">انتقال به سال بعد</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-white mt-1 block">
                    {pol.transferableLeaveHours} ساعت
                  </span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-[11px] text-slate-400 block">سقف ساعتی ماهانه</span>
                  <span className="font-mono font-bold text-purple-700 dark:text-purple-300 mt-1 block">
                    {pol.monthlyMaxHourlyRequests} درخواست
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">تاریخ ایجاد: {pol.createdAt}</span>
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard/settings/work-policies/new"
                  className="text-xs text-purple-600 hover:text-purple-800 font-bold flex items-center gap-1"
                >
                  <span>ویرایش قوانین</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => handleDelete(pol.id)}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition-colors"
                  title="حذف سیاست"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && !loading && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800">
          <FileCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">هیچ سیاست کاری ثبت نشده است</p>
          <Link
            href="/dashboard/settings/work-policies/new"
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت اولین سیاست کاری</span>
          </Link>
        </div>
      )}

    </div>
  );
}
