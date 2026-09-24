'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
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
  const [quickCheckInModal, setQuickCheckInModal] = useState(false);
  const [allPersonnel, setAllPersonnel] = useState<any[]>([]);
  const [selectedPersonnelId, setSelectedPersonnelId] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('GPS');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/stats?date=1405-06-19');
      const data = await res.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchPersonnel = async () => {
    try {
      const res = await fetch('/api/personnel');
      const data = await res.json();
      if (data.success) {
        setAllPersonnel(data.data);
        if (data.data.length > 0) setSelectedPersonnelId(data.data[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchPersonnel();
  }, []);

  const handleSimulateAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPersonnelId) return;

    try {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personnelId: selectedPersonnelId,
          date: '1405-06-19',
          time: timeStr,
          type: 'CHECK_IN',
          method: selectedMethod,
          details: `ثبت تردد زنده از طریق ${selectedMethod === 'GPS' ? 'موقعیت مکانی' : selectedMethod === 'WIFI' ? 'مودم وای‌فای' : 'دستگاه'}`
        })
      });
      const data = await res.json();
      if (data.success) {
        setSubmitSuccess('تردد با موفقیت ثبت و جداول بروزرسانی شدند!');
        setTimeout(() => {
          setSubmitSuccess('');
          setQuickCheckInModal(false);
        }, 1200);
        fetchStats();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const hasWorkplaces = (stats?.analytics?.workplaceCount || 0) > 0;
  const hasShifts = (stats?.analytics?.shiftsCount || 0) > 0;
  const hasPersonnel = (stats?.totalPersonnel || 0) > 0;

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* 1. Step Tracker Guide Banner with Real Prerequisite Checks */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 md:p-6 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              چرخه راه‌اندازی و پیش‌نیازهای سامانه حضور و غیاب حضورک
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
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
              <span className="text-[10px] text-slate-400">
                {hasWorkplaces ? `${stats?.analytics?.workplaceCount} محل کار فعال` : 'هنوز تعریف نشده'}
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
              <span className="text-[10px] text-slate-400">
                {hasShifts ? `${stats?.analytics?.shiftsCount} شیفت فعال` : 'پیش‌نیاز: محل کار'}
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
              <span className="text-[10px] text-slate-400">
                {hasPersonnel ? `${stats?.totalPersonnel} پرسنل` : 'پیش‌نیاز: شیفت'}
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
              <span className="text-[10px] text-slate-400">ثبت تردد بیومتریک و QR</span>
            </div>
          </Link>

        </div>
      </div>

      {/* 2. Four KPI Cards (Personnel, Present, Absent, Leaves & Missions) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: پرسنل */}
        <Link
          href="/dashboard/personnel"
          className="p-5 rounded-2xl bg-[#eff6ff] dark:bg-sky-950/40 border border-sky-200/80 dark:border-sky-900/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-black text-sky-700 dark:text-sky-300">کل پرسنل</span>
            <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/60 text-sky-600 dark:text-sky-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-2xl font-black text-sky-950 dark:text-sky-100">
              {stats ? stats.totalPersonnel : '...'}
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-sky-700 dark:text-sky-300 bg-white/70 dark:bg-sky-900/50 px-2.5 py-1 rounded-lg">
              <span>نفر</span>
              <ArrowLeft className="w-3 h-3" />
            </div>
          </div>
        </Link>

        {/* Card 2: حاضرین */}
        <Link
          href="/dashboard/reports/tracking"
          className="p-5 rounded-2xl bg-[#faf5ff] dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-900/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-black text-purple-700 dark:text-purple-300">حاضرین امروز</span>
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/60 text-purple-600 dark:text-purple-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-2xl font-black text-purple-950 dark:text-purple-100">
              {stats ? stats.presentToday : '...'}
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-purple-700 dark:text-purple-300 bg-white/70 dark:bg-purple-900/50 px-2.5 py-1 rounded-lg">
              <span>مشاهده</span>
              <ArrowLeft className="w-3 h-3" />
            </div>
          </div>
        </Link>

        {/* Card 3: غایبین */}
        <div className="p-5 rounded-2xl bg-[#fff1f2] dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between">
            <span className="text-base font-black text-rose-700 dark:text-rose-300">غایبین امروز</span>
            <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserX className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-2xl font-black text-rose-950 dark:text-rose-100">
              {stats ? stats.absentToday : '...'}
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300 bg-white/70 dark:bg-rose-900/50 px-2.5 py-1 rounded-lg">
              <span>نفر</span>
              <ArrowLeft className="w-3 h-3" />
            </div>
          </div>
        </div>

        {/* Card 4: مرخصی و ماموریت */}
        <Link
          href="/dashboard/requests"
          className="p-5 rounded-2xl bg-[#fffbeb] dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-black text-amber-700 dark:text-amber-300">مرخصی / ماموریت</span>
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Palmtree className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-amber-950 dark:text-amber-100">
                {stats ? stats.onLeaveToday : '...'}
              </span>
              <span className="text-xs text-amber-600 font-normal">
                مرخصی | {stats?.onMissionToday ?? 0} ماموریت
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300 bg-white/70 dark:bg-amber-900/50 px-2.5 py-1 rounded-lg">
              <span>مورد</span>
              <ArrowLeft className="w-3 h-3" />
            </div>
          </div>
        </Link>

      </div>

      {/* 3. HR Analytics & Workplace Intelligence Widget */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 md:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <TrendingUp className="w-5 h-5" />
            <h3 className="font-bold text-sm text-slate-800 dark:text-white">
              تحلیل‌های پیشرفته منابع انسانی و پایش انضباط کاری
            </h3>
          </div>
          <span className="text-xs text-slate-400">تاریخ مبنا: چهارشنبه ۱۹ شهریور ۱۴۰۵</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Metric 1: نرخ حضور به موقع */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>شاخص وقت‌شناسی (Punctuality)</span>
              <Award className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">
              {stats?.analytics?.punctualityRate ?? 100}%
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${stats?.analytics?.punctualityRate ?? 100}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 pt-1">
              <span>به‌موقع: {stats?.analytics?.onTimeCount ?? 0}</span>
              <span>با تاخیر: {stats?.analytics?.lateCount ?? 0}</span>
            </div>
          </div>

          {/* Metric 2: وضعیت درخواست‌های باز */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>درخواست‌های معوق</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {stats?.analytics?.pendingRequests ?? 0} <span className="text-xs font-normal text-slate-400">در دست بررسی</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${stats?.analytics?.totalRequests ? Math.round(((stats.analytics.pendingRequests) / stats.analytics.totalRequests) * 100) : 0}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 pt-1">
              <span>تایید: {stats?.analytics?.approvedRequests ?? 0}</span>
              <span>رد: {stats?.analytics?.rejectedRequests ?? 0}</span>
            </div>
          </div>

          {/* Metric 3: پوشش ثبت تردد */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>پوشش ثبت تردد امروز</span>
              <Activity className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
              {stats?.totalPersonnel ? Math.round(((stats.presentToday + stats.onLeaveToday + (stats.onMissionToday || 0)) / stats.totalPersonnel) * 100) : 0}%
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${stats?.totalPersonnel ? Math.round(((stats.presentToday + stats.onLeaveToday + (stats.onMissionToday || 0)) / stats.totalPersonnel) * 100) : 0}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 pt-1">
              <span>حاضر + مرخصی + ماموریت</span>
            </div>
          </div>

          {/* Metric 4: نمره سلامت انضباطی */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>وضعیت سلامت انضباطی</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              عالی (A+)
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
              میزان غیبت‌های غیرموجه کمتر از ۵ درصد و درصد حضور منظم در سقف ایده‌آل است.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Action Simulator Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-purple-50/70 dark:bg-purple-950/30 p-4 rounded-2xl border border-purple-200/60 dark:border-purple-800/60 gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-purple-900 dark:text-purple-200">
          <Radio className="w-4 h-4 text-purple-600 animate-pulse" />
          <span>پایش آنلاین ترددها | امکان ثبت تردد شبیه‌سازی شده جهت تست بلادرنگ</span>
        </div>
        <button
          onClick={() => setQuickCheckInModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 active:scale-95 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>ثبت تردد زنده (شبیه‌ساز)</span>
        </button>
      </div>

      {/* 4. Top Pair of Tables: حاضرین و غایبین */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Right Table: حاضرین (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
              <UserCheck className="w-5 h-5" />
              <span className="font-black text-sm">پرسنل حاضر امروز</span>
              <span className="text-xs bg-purple-100 dark:bg-purple-950 px-2 py-0.5 rounded-full font-bold">
                {stats?.presentList?.length ?? 0} نفر
              </span>
            </div>
            <button
              onClick={fetchStats}
              className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950 transition-colors"
              title="بروزرسانی لیست"
            >
              <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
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
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-bold">{item.personnelCode}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{item.name}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">{item.workplace}</td>
                      <td className="py-3 px-3 font-bold text-purple-700 dark:text-purple-300">{item.checkInTime}</td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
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
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
              <UserX className="w-5 h-5" />
              <span className="font-black text-sm">غایبین امروز</span>
              <span className="text-xs bg-rose-100 dark:bg-rose-950 px-2 py-0.5 rounded-full font-bold">
                {stats?.absentList?.length ?? 0} نفر
              </span>
            </div>
            <button
              onClick={fetchStats}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
              title="بروزرسانی لیست"
            >
              <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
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
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-bold">{item.personnelCode}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{item.name}</td>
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Table 3: پرسنل حاضر در مرخصی امروز */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <Palmtree className="w-5 h-5" />
              <span className="font-black text-sm">پرسنل حاضر در مرخصی امروز</span>
              <span className="text-xs bg-amber-100 dark:bg-amber-950 px-2 py-0.5 rounded-full font-bold">
                {stats?.leaveList?.length ?? 0} نفر
              </span>
            </div>
            <Link
              href="/dashboard/requests"
              className="text-xs text-amber-600 hover:underline font-semibold"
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
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-bold">{item.personnelCode}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{item.name}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-[11px] font-semibold">
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-600 dark:text-slate-300">{item.duration}</td>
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
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
              <Briefcase className="w-5 h-5" />
              <span className="font-black text-sm">پرسنل حاضر در ماموریت امروز</span>
              <span className="text-xs bg-blue-100 dark:bg-blue-950 px-2 py-0.5 rounded-full font-bold">
                {stats?.missionList?.length ?? 0} نفر
              </span>
            </div>
            <Link
              href="/dashboard/requests"
              className="text-xs text-blue-600 hover:underline font-semibold"
            >
              ثبت ماموریت
            </Link>
          </div>

          {stats?.missionList && stats.missionList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-bold">کد</th>
                    <th className="py-2.5 px-3 font-bold">نام و نام خانوادگی</th>
                    <th className="py-2.5 px-3 font-bold">نوع ماموریت</th>
                    <th className="py-2.5 px-3 font-bold">بازه زمانی</th>
                    <th className="py-2.5 px-3 font-bold">مقصد / شرح ماموریت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {stats.missionList.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-bold">{item.personnelCode}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{item.name}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-[11px] font-semibold">
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-600 dark:text-slate-300">{item.duration}</td>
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
              <span className="text-xs">هیچ ماموریتی برای امروز ثبت نشده است</span>
            </div>
          )}
        </div>

      </div>

      {/* Interactive Quick Check-in Modal */}
      {quickCheckInModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
                <Clock className="w-5 h-5" />
                <span className="font-bold text-base">ثبت تردد زنده پرسنل</span>
              </div>
              <button
                onClick={() => setQuickCheckInModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            {submitSuccess && (
              <div className="my-4 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {allPersonnel.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 mx-auto flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-white">
                  هنوز پرسنلی در سامانه ثبت نشده است.
                </p>
                <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                  جهت پایش تردد و استفاده از شبیه‌ساز، ابتدا پرسنل شرکت را تعریف کنید.
                </p>
                <div className="pt-2">
                  <Link
                    href="/dashboard/personnel/new"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>افزودن اولین پرسنل</span>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSimulateAttendance} className="py-4 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    انتخاب پرسنل
                  </label>
                  <select
                    value={selectedPersonnelId}
                    onChange={(e) => setSelectedPersonnelId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-800 dark:text-white"
                  >
                    {allPersonnel.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.personnelCode} - {p.firstName} {p.lastName} ({p.jobTitle})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    روش ثبت تردد
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedMethod('GPS')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border flex flex-col items-center gap-1 ${
                        selectedMethod === 'GPS'
                          ? 'bg-purple-100 dark:bg-purple-950 border-purple-600 text-purple-700 dark:text-purple-300'
                          : 'bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <MapPin className="w-4 h-4" />
                      <span>موقعیت GPS</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedMethod('WIFI')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border flex flex-col items-center gap-1 ${
                        selectedMethod === 'WIFI'
                          ? 'bg-purple-100 dark:bg-purple-950 border-purple-600 text-purple-700 dark:text-purple-300'
                          : 'bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Wifi className="w-4 h-4" />
                      <span>وای‌فای BSSID</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedMethod('DEVICE')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border flex flex-col items-center gap-1 ${
                        selectedMethod === 'DEVICE'
                          ? 'bg-purple-100 dark:bg-purple-950 border-purple-600 text-purple-700 dark:text-purple-300'
                          : 'bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>دستگاه ثبت</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md transition-all active:scale-95"
                  >
                    ثبت ورود در سامانه
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
