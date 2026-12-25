'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { today, faDisplay } from '@/lib/request-rules';
import {
  Users,
  UserCheck,
  UserX,
  Palmtree,
  Briefcase,
  RotateCw,
  Plus,
  ArrowLeft,
  Building2,
  CalendarDays,
  Smartphone,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Wifi,
  Radio,
  TrendingUp,
  AlertTriangle,
  FileText,
  Activity,
  Award
} from 'lucide-react';

interface StatData {
  totalPersonnel: number;
  presentToday: number;
  absentToday: number;
  onLeaveToday: number;
  onMissionToday?: number;
  presentList: Array<{
    id: string;
    personnelCode: string;
    name: string;
    workplace: string;
    checkInTime: string;
    status: string;
    method: string;
  }>;
  absentList: Array<{
    id: string;
    personnelCode: string;
    name: string;
    jobTitle: string;
    group: string;
  }>;
  leaveList?: Array<{
    id: string;
    personnelCode: string;
    name: string;
    type: string;
    duration: string;
    reason: string;
    status: string;
  }>;
  missionList?: Array<{
    id: string;
    personnelCode: string;
    name: string;
    type: string;
    duration: string;
    reason: string;
    status: string;
  }>;
  analytics?: {
    onTimeCount: number;
    lateCount: number;
    punctualityRate: number;
    totalRequests: number;
    pendingRequests: number;
    approvedRequests: number;
    rejectedRequests: number;
    workplaceCount: number;
    shiftsCount: number;
  };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<StatData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/stats?date=${today()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setStats(data.data);
        setError('');
      }
    } catch (e) {
      setError('دریافت آمار ناموفق بود. دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const timer = setInterval(fetchStats, 30000);
    return () => clearInterval(timer);
  }, []);

  const hasWorkplaces = (stats?.analytics?.workplaceCount || 0) > 0;
  const hasShifts = (stats?.analytics?.shiftsCount || 0) > 0;
  const hasPersonnel = (stats?.totalPersonnel || 0) > 0;
  const punctualityKnown = !!stats?.analytics && stats.analytics.onTimeCount + stats.analytics.lateCount > 0;
  const coverage = stats?.totalPersonnel ? Math.round(((stats.presentToday + stats.onLeaveToday + (stats.onMissionToday || 0)) / stats.totalPersonnel) * 100) : 0;

  return (
    <div className="space-y-6" dir="rtl">
      {error && <p role="alert" className="p-4 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 rounded-xl text-xs font-bold">{error}</p>}
      
      {/* 1. Step Tracker Guide Banner with Real Prerequisite Checks */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl p-5 md:p-6 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              چرخه راه‌اندازی و پیش‌نیازهای سامانه حضور و غیاب حضورک
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-6">
              جهت عملکرد بدون خطا، الزامی است مراحل را به ترتیب (محل کار ➔ شیفت ➔ پرسنل) تکمیل نمایید.
            </p>
          </div>
          {(!hasWorkplaces || !hasShifts || !hasPersonnel) && (
            <span className="mt-2 sm:mt-0 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              پیش‌نیازها نیازمند تکمیل
            </span>
          )}
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between max-w-4xl mx-auto gap-4 relative">
          
          {/* Step 1: ثبت محل کار */}
          <Link
            href="/dashboard/workplaces/new"
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs group-hover:scale-110 transition-transform shadow-sm ${
              hasWorkplaces
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300 ring-2 ring-amber-400/50 animate-pulse'
            }`}>
              {hasWorkplaces ? <Check className="w-4 h-4" /> : '۱'}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-purple-600 transition-colors">
                ۱. ثبت محل کار
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {hasWorkplaces ? `${faDisplay(stats?.analytics?.workplaceCount ?? 0)} محل کار فعال` : 'هنوز تعریف نشده'}
              </span>
            </div>
          </Link>

          {/* Connector 1 */}
          <div className={`hidden md:block flex-1 h-0.5 mx-2 ${hasWorkplaces ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-800'}`} />

          {/* Step 2: تعریف شیفت */}
          <Link
            href={hasWorkplaces ? "/dashboard/shifts?create=1" : "/dashboard/workplaces/new"}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs group-hover:scale-110 transition-transform shadow-sm ${
              hasShifts
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                : hasWorkplaces
                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300 ring-2 ring-amber-400/50 animate-pulse'
                : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
            }`}>
              {hasShifts ? <Check className="w-4 h-4" /> : '۲'}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-purple-600 transition-colors">
                ۲. تعریف شیفت
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {hasShifts ? `${faDisplay(stats?.analytics?.shiftsCount ?? 0)} شیفت فعال` : 'پیش‌نیاز: محل کار'}
              </span>
            </div>
          </Link>

          {/* Connector 2 */}
          <div className={`hidden md:block flex-1 h-0.5 mx-2 ${hasShifts ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-800'}`} />

          {/* Step 3: ثبت پرسنل */}
          <Link
            href={hasShifts ? "/dashboard/personnel/new" : "/dashboard/shifts"}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs group-hover:scale-110 transition-transform shadow-sm ${
              hasPersonnel
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                : hasShifts
                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300 ring-2 ring-amber-400/50 animate-pulse'
                : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
            }`}>
              {hasPersonnel ? <Check className="w-4 h-4" /> : '۳'}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-purple-600 transition-colors">
                ۳. ثبت پرسنل
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {hasPersonnel ? `${faDisplay(stats?.totalPersonnel ?? 0)} پرسنل` : 'پیش‌نیاز: شیفت'}
              </span>
            </div>
          </Link>

          {/* Connector 3 */}
          <div className={`hidden md:block flex-1 h-0.5 mx-2 ${hasPersonnel ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-800'}`} />

          {/* Step 4: پورتال موبایل پرسنل */}
          <Link href="/portal" className="flex items-center gap-2.5 group cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-black text-xs group-hover:scale-110 transition-transform">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-purple-700 dark:text-purple-300">
                ۴. پورتال موبایل
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">ثبت تردد بیومتریک و QR</span>
            </div>
          </Link>

        </div>
      </div>

      {/* 2. Four KPI Cards (Personnel, Present, Absent, Leaves & Missions) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Card 1: پرسنل */}
        <Link
          href="/dashboard/personnel"
          className="p-4 sm:p-5 rounded-2xl bg-[#eff6ff] dark:bg-sky-950/40 border border-sky-200/80 dark:border-sky-900/60 shadow-sm hover:shadow-md transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm sm:text-base font-black leading-6 text-sky-700 dark:text-sky-300">کل پرسنل</span>
            <div aria-hidden="true" className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-sky-100 dark:bg-sky-900/60 text-sky-600 dark:text-sky-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-2xl font-black tabular-nums text-sky-950 dark:text-sky-100">
              {stats ? faDisplay(stats.totalPersonnel) : '…'}
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-sky-700 dark:text-sky-300 bg-surface/70 dark:bg-sky-900/50 px-2.5 py-1 rounded-lg whitespace-nowrap">
              <span>نفر</span>
              <ArrowLeft className="w-3 h-3" />
            </div>
          </div>
        </Link>

        {/* Card 2: حاضرین */}
        <Link
          href="/dashboard/reports/tracking"
          className="p-4 sm:p-5 rounded-2xl bg-[#faf5ff] dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-900/60 shadow-sm hover:shadow-md transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm sm:text-base font-black leading-6 text-purple-700 dark:text-purple-300">حاضرین امروز</span>
            <div aria-hidden="true" className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-purple-100 dark:bg-purple-900/60 text-purple-600 dark:text-purple-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-2xl font-black tabular-nums text-purple-950 dark:text-purple-100">
              {stats ? faDisplay(stats.presentToday) : '…'}
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-purple-700 dark:text-purple-300 bg-surface/70 dark:bg-purple-900/50 px-2.5 py-1 rounded-lg whitespace-nowrap">
              <span>مشاهده</span>
              <ArrowLeft className="w-3 h-3" />
            </div>
          </div>
        </Link>

        {/* Card 3: غایبین */}
        <a
          href="#absent-today"
          className="p-4 sm:p-5 rounded-2xl bg-[#fff1f2] dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/60 shadow-sm hover:shadow-md transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm sm:text-base font-black leading-6 text-rose-700 dark:text-rose-300">غایبین امروز</span>
            <div aria-hidden="true" className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserX className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-2xl font-black tabular-nums text-rose-950 dark:text-rose-100">
              {stats ? faDisplay(stats.absentToday) : '…'}
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300 bg-surface/70 dark:bg-rose-900/50 px-2.5 py-1 rounded-lg whitespace-nowrap">
              <span>مشاهده</span>
              <ArrowLeft className="w-3 h-3" />
            </div>
          </div>
        </a>

        {/* Card 4: مرخصی و ماموریت */}
        <Link
          href="/dashboard/requests"
          className="p-4 sm:p-5 rounded-2xl bg-[#fffbeb] dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 shadow-sm hover:shadow-md transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm sm:text-base font-black leading-6 text-amber-700 dark:text-amber-300">مرخصی / مأموریت</span>
            <div aria-hidden="true" className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Palmtree className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="flex flex-col">
              <span className="text-2xl font-black tabular-nums text-amber-950 dark:text-amber-100">
                {stats ? faDisplay(stats.onLeaveToday) : '…'}
              </span>
              <span className="text-[11px] text-amber-800 dark:text-amber-300 font-normal whitespace-nowrap">
                مرخصی · {faDisplay(stats?.onMissionToday ?? 0)} مأموریت
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300 bg-surface/70 dark:bg-amber-900/50 px-2.5 py-1 rounded-lg whitespace-nowrap">
              <span>درخواست‌ها</span>
              <ArrowLeft className="w-3 h-3" />
            </div>
          </div>
        </Link>

      </div>

      {/* 3. HR Analytics & Workplace Intelligence Widget */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl p-5 md:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <TrendingUp className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h3 className="font-bold text-sm text-slate-800 dark:text-white">
              تحلیل‌های پیشرفته منابع انسانی و پایش انضباط کاری
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">تاریخ مبنا: {faDisplay(today())} · به‌روزرسانی هر ۳۰ ثانیه</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Metric 1: نرخ حضور به موقع */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>شاخص وقت‌شناسی</span>
              <Award className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">
              {punctualityKnown ? `${faDisplay(stats!.analytics!.punctualityRate)}٪` : '—'}
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-colors duration-500" 
                style={{ width: `${punctualityKnown ? stats!.analytics!.punctualityRate : 0}%` }}
              />
            </div>
            <div className="flex justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              {punctualityKnown ? <>
                <span>به‌موقع: {faDisplay(stats!.analytics!.onTimeCount)}</span>
                <span>با تأخیر: {faDisplay(stats!.analytics!.lateCount)}</span>
              </> : <span>هنوز ورودی برای امروز ثبت نشده است.</span>}
            </div>
          </div>

          {/* Metric 2: وضعیت درخواست‌های باز */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>درخواست‌های معوق</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-amber-700 dark:text-amber-400">
              {faDisplay(stats?.analytics?.pendingRequests ?? 0)} <span className="text-xs font-normal text-slate-400">در دست بررسی</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-amber-500 h-full rounded-full transition-colors duration-500" 
                style={{ width: `${stats?.analytics?.totalRequests ? Math.round(((stats.analytics.pendingRequests) / stats.analytics.totalRequests) * 100) : 0}%` }}
              />
            </div>
            <div className="flex justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              <span>تأیید: {faDisplay(stats?.analytics?.approvedRequests ?? 0)}</span>
              <span>رد: {faDisplay(stats?.analytics?.rejectedRequests ?? 0)}</span>
            </div>
          </div>

          {/* Metric 3: پوشش ثبت تردد */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>پوشش ثبت تردد امروز</span>
              <Activity className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-black text-blue-700 dark:text-blue-400">
              {faDisplay(coverage)}٪
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-colors duration-500" 
                style={{ width: `${coverage}%` }}
              />
            </div>
            <div className="flex justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              <span>حاضر + مرخصی + مأموریت</span>
            </div>
          </div>

          {/* Metric 4: نمره سلامت انضباطی */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>نرخ حضور امروز</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">
              {stats ? `${faDisplay(Math.round((stats.presentToday / Math.max(1, stats.totalPersonnel)) * 100))}٪` : '—'}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
              نسبت پرسنل دارای ورود ثبت‌شده به کل پرسنل فعال در روز جاری.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Top Pair of Tables: حاضرین و غایبین */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Right Table: حاضرین (7 cols) */}
        <div className="xl:col-span-7 bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
              <UserCheck className="w-5 h-5" />
              <span className="font-black text-sm">پرسنل حاضر امروز</span>
              <span className="text-xs bg-purple-100 dark:bg-purple-950 px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                {faDisplay(stats?.presentList?.length ?? 0)} نفر
              </span>
            </div>
            <button
              onClick={fetchStats}
              className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950 transition-colors"
              title="به‌روزرسانی فهرست"
              aria-label="به‌روزرسانی فهرست"
            >
              <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
          </div>

          {stats?.presentList && stats.presentList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-bold">کد پرسنلی</th>
                    <th className="py-2.5 px-3 font-bold">نام و نام خانوادگی</th>
                    <th className="py-2.5 px-3 font-bold">محل کار</th>
                    <th className="py-2.5 px-3 font-bold">ساعت ورود</th>
                    <th className="py-2.5 px-3 font-bold">روش ثبت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {stats.presentList.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-bold whitespace-nowrap">{faDisplay(item.personnelCode)}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{item.name}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">{item.workplace}</td>
                      <td className="py-3 px-3 font-bold text-purple-700 dark:text-purple-300 whitespace-nowrap">{faDisplay(item.checkInTime)}</td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {item.method === 'GPS' ? <MapPin className="w-3 h-3 text-emerald-500" /> : item.method === 'WIFI' ? <Wifi className="w-3 h-3 text-sky-500" /> : <Smartphone className="w-3 h-3 text-purple-500" />}
                          <span>{item.method}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 dark:text-slate-500">
              <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 mx-auto flex items-center justify-center text-slate-300 mb-2">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-xs">تاکنون تردد ورودی برای امروز ثبت نشده است</span>
            </div>
          )}
        </div>

        {/* Left Table: غایبین (5 cols) */}
        <div id="absent-today" className="xl:col-span-5 scroll-mt-24 bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
              <UserX className="w-5 h-5" />
              <span className="font-black text-sm">غایبین امروز</span>
              <span className="text-xs bg-rose-100 dark:bg-rose-950 px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                {faDisplay(stats?.absentList?.length ?? 0)} نفر
              </span>
            </div>
            <button
              onClick={fetchStats}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
              title="به‌روزرسانی فهرست"
              aria-label="به‌روزرسانی فهرست"
            >
              <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
          </div>

          {stats?.absentList && stats.absentList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-bold">کد</th>
                    <th className="py-2.5 px-3 font-bold">نام و نام خانوادگی</th>
                    <th className="py-2.5 px-3 font-bold">واحد سازمانی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {stats.absentList.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-bold whitespace-nowrap">{faDisplay(item.personnelCode)}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{item.name}</td>
                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{item.group}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 dark:text-slate-500">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 mx-auto flex items-center justify-center mb-2">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">هیچ پرسنل غایبی برای امروز ثبت نشده است</span>
            </div>
          )}
        </div>

      </div>

      {/* 5. Bottom Pair of Tables: پرسنل حاضر در مرخصی و پرسنل حاضر در ماموریت (مورد درخواست کاربر مانند فینتو) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Table 3: پرسنل حاضر در مرخصی امروز */}
        <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <Palmtree className="w-5 h-5" />
              <span className="font-black text-sm">پرسنل در مرخصی امروز</span>
              <span className="text-xs bg-amber-100 dark:bg-amber-950 px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                {faDisplay(stats?.leaveList?.length ?? 0)} نفر
              </span>
            </div>
            <Link
              href="/dashboard/requests"
              className="text-xs text-amber-700 dark:text-amber-300 hover:underline font-semibold"
            >
              ثبت مرخصی
            </Link>
          </div>

          {stats?.leaveList && stats.leaveList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-bold">کد</th>
                    <th className="py-2.5 px-3 font-bold">نام و نام خانوادگی</th>
                    <th className="py-2.5 px-3 font-bold">نوع مرخصی</th>
                    <th className="py-2.5 px-3 font-bold">بازه زمانی</th>
                    <th className="py-2.5 px-3 font-bold">علت مرخصی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {stats.leaveList.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-bold whitespace-nowrap">{faDisplay(item.personnelCode)}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{item.name}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-[11px] font-semibold">
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">{faDisplay(item.duration)}</td>
                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{item.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center text-slate-400 dark:text-slate-500">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 mx-auto flex items-center justify-center mb-2">
                <Palmtree className="w-5 h-5" />
              </div>
              <span className="text-xs">هیچ مرخصی فعالی برای امروز ثبت نشده است</span>
            </div>
          )}
        </div>

        {/* Table 4: پرسنل حاضر در ماموریت امروز */}
        <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
              <Briefcase className="w-5 h-5" />
              <span className="font-black text-sm">پرسنل در مأموریت امروز</span>
              <span className="text-xs bg-blue-100 dark:bg-blue-950 px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                {faDisplay(stats?.missionList?.length ?? 0)} نفر
              </span>
            </div>
            <Link
              href="/dashboard/requests"
              className="text-xs text-blue-700 dark:text-blue-300 hover:underline font-semibold"
            >
              ثبت مأموریت
            </Link>
          </div>

          {stats?.missionList && stats.missionList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-bold">کد</th>
                    <th className="py-2.5 px-3 font-bold">نام و نام خانوادگی</th>
                    <th className="py-2.5 px-3 font-bold">نوع مأموریت</th>
                    <th className="py-2.5 px-3 font-bold">بازه زمانی</th>
                    <th className="py-2.5 px-3 font-bold">مقصد / شرح مأموریت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {stats.missionList.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-bold whitespace-nowrap">{faDisplay(item.personnelCode)}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{item.name}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-[11px] font-semibold">
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">{faDisplay(item.duration)}</td>
                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{item.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center text-slate-400 dark:text-slate-500">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-500 mx-auto flex items-center justify-center mb-2">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="text-xs">هیچ مأموریتی برای امروز ثبت نشده است</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
