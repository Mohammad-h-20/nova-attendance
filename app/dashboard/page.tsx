'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  UserX,
  Palmtree,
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
  Radio
} from 'lucide-react';

interface StatData {
  totalPersonnel: number;
  presentToday: number;
  absentToday: number;
  onLeaveToday: number;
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

  return (
    <div className="space-y-6">
      
      {/* 1. Step Tracker Guide Banner (کپی دقیق تصویر شماره ۱) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 md:p-6 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="text-center text-xs md:text-sm font-bold text-slate-700 dark:text-slate-300 mb-6">
          جهت استفاده از سامانه حضور و غیاب نوا، مراحل زیر را تکمیل کنید:
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between max-w-4xl mx-auto gap-4 relative">
          
          {/* Step 1: ثبت محل کار */}
          <Link
            href="/dashboard/workplaces/new"
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-black text-xs group-hover:scale-110 transition-transform shadow-sm">
              <Check className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-purple-600 transition-colors">
              ثبت محل کار
            </span>
          </Link>

          {/* Connector 1 */}
          <div className="hidden md:block flex-1 h-0.5 bg-gradient-to-l from-purple-500 to-purple-300 mx-2" />

          {/* Step 2: تعریف شیفت */}
          <Link
            href="/dashboard/shifts?create=1"
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-black text-xs group-hover:scale-110 transition-transform shadow-sm">
              <Check className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-purple-600 transition-colors">
              تعریف شیفت
            </span>
          </Link>

          {/* Connector 2 */}
          <div className="hidden md:block flex-1 h-0.5 bg-gradient-to-l from-purple-500 to-purple-300 mx-2" />

          {/* Step 3: ثبت پرسنل */}
          <Link
            href="/dashboard/personnel/new"
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-black text-xs group-hover:scale-110 transition-transform shadow-sm">
              <Check className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-purple-600 transition-colors">
              ثبت پرسنل
            </span>
          </Link>

          {/* Connector 3 */}
          <div className="hidden md:block flex-1 h-0.5 bg-gradient-to-l from-purple-300 to-slate-200 dark:to-slate-700 mx-2" />

          {/* Step 4: نصب نرم افزار موبایل */}
          <div className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400">
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center font-black text-xs">
              <Smartphone className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold">
              نصب نرم‌افزار موبایل
            </span>
          </div>

        </div>
      </div>

      {/* 2. Four KPI Cards (کپی دقیق کارت‌های رنگی تصویر ۱) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: پرسنل (Blue) */}
        <Link
          href="/dashboard/personnel"
          className="p-5 rounded-2xl bg-[#eff6ff] dark:bg-sky-950/40 border border-sky-200/80 dark:border-sky-900/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-black text-sky-700 dark:text-sky-300">پرسنل</span>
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

        {/* Card 2: حاضرین (Purple) */}
        <div className="p-5 rounded-2xl bg-[#faf5ff] dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-900/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between">
            <span className="text-base font-black text-purple-700 dark:text-purple-300">حاضرین</span>
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/60 text-purple-600 dark:text-purple-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-2xl font-black text-purple-950 dark:text-purple-100">
              {stats ? stats.presentToday : '...'}
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-purple-700 dark:text-purple-300 bg-white/70 dark:bg-purple-900/50 px-2.5 py-1 rounded-lg">
              <span>نفر</span>
              <ArrowLeft className="w-3 h-3" />
            </div>
          </div>
        </div>

        {/* Card 3: غایبین (Pink / Rose) */}
        <div className="p-5 rounded-2xl bg-[#fff1f2] dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between">
            <span className="text-base font-black text-rose-700 dark:text-rose-300">غایبین</span>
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

        {/* Card 4: مرخصی (Yellow / Amber) */}
        <Link
          href="/dashboard/reports/leaves"
          className="p-5 rounded-2xl bg-[#fffbeb] dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-black text-amber-700 dark:text-amber-300">مرخصی</span>
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Palmtree className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-2xl font-black text-amber-950 dark:text-amber-100">
              {stats ? stats.onLeaveToday : '...'}
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300 bg-white/70 dark:bg-amber-900/50 px-2.5 py-1 rounded-lg">
              <span>نفر</span>
              <ArrowLeft className="w-3 h-3" />
            </div>
          </div>
        </Link>

      </div>

      {/* Quick Action Simulator Bar */}
      <div className="flex items-center justify-between bg-purple-50/70 dark:bg-purple-950/30 p-4 rounded-2xl border border-purple-200/60 dark:border-purple-800/60">
        <div className="flex items-center gap-2 text-xs font-bold text-purple-900 dark:text-purple-200">
          <Radio className="w-4 h-4 text-purple-600 animate-pulse" />
          <span>تاریخ امروز: چهارشنبه ۱۹ شهریور ۱۴۰۵ | پایش وضعیت لحظه‌ای پرسنل</span>
        </div>
        <button
          onClick={() => setQuickCheckInModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>ثبت تردد زنده (شبیه‌ساز ورود)</span>
        </button>
      </div>

      {/* 3. Bottom Two Tables (حاضرین و غایبین - کپی دقیق تصویر ۱) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Right Table (RTL): حاضرین (7 cols in desktop) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
              <UserCheck className="w-5 h-5" />
              <span className="font-black text-sm">حاضرین</span>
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
                    <th className="py-2.5 px-3 font-bold">نام</th>
                    <th className="py-2.5 px-3 font-bold">محل کار</th>
                    <th className="py-2.5 px-3 font-bold">ساعت ورود</th>
                    <th className="py-2.5 px-3 font-bold">روش</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {stats.presentList.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-300 font-bold">{item.personnelCode}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{item.name}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">{item.workplace}</td>
                      <td className="py-3 px-3 font-mono font-bold text-purple-700 dark:text-purple-300">{item.checkInTime}</td>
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
            <div className="py-16 text-center text-slate-400 dark:text-slate-500">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 mx-auto flex items-center justify-center text-slate-300 dark:text-slate-600 mb-3">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-xs">داده‌ای موجود نیست</span>
            </div>
          )}
        </div>

        {/* Left Table (RTL): غایبین (5 cols in desktop) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
              <UserX className="w-5 h-5" />
              <span className="font-black text-sm">غایبین</span>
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
                    <th className="py-2.5 px-3 font-bold">کد پرسنلی</th>
                    <th className="py-2.5 px-3 font-bold">نام</th>
                    <th className="py-2.5 px-3 font-bold">واحد سازمانی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {stats.absentList.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-300 font-bold">{item.personnelCode}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{item.name}</td>
                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{item.group}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 text-center text-slate-400 dark:text-slate-500">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 mx-auto flex items-center justify-center text-slate-300 dark:text-slate-600 mb-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              </div>
              <span className="text-xs">هیچ غایبی ثبت نشده است</span>
            </div>
          )}
        </div>

      </div>

      {/* Interactive Quick Check-in Modal */}
      {quickCheckInModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95">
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
