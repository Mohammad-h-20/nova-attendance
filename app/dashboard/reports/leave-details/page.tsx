'use client';

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Clock,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export default function LeaveDetailsReportPage() {
  const [selectedPersonnelId, setSelectedPersonnelId] = useState('');
  const [year, setYear] = useState('1405');
  const [month, setMonth] = useState('شهریور');
  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [policyData, setPolicyData] = useState<any | null>(null);
  const [requests, setRequests] = useState<any[]>([]);

  const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];

  useEffect(() => {
    fetch('/api/personnel').then(r => r.json()).then(d => {
      if (d.success) {
        setPersonnelList(d.data);
        if (d.data.length > 0) setSelectedPersonnelId(d.data[0].id);
      }
    });
    fetch('/api/requests').then(r => r.json()).then(d => {
      if (d.success) setRequests(d.data);
    });
  }, []);

  const handleQuery = () => {
    const target = personnelList.find(p => p.id === selectedPersonnelId);
    if (!target) {
      setPolicyData(null);
      return;
    }

    const approvedLeaves = requests.filter(r => r.type === 'مرخصی' && (r.status === 'تایید شده' || r.status === 'تایید') && r.personnelId === target.id);
    const leaveHours = approvedLeaves.length * 8;

    setPolicyData({
      personnelName: `${target.firstName} ${target.lastName}`,
      personnelCode: target.personnelCode,
      workPolicyName: target.workPolicyName || 'سیاست کاری تعریف‌نشده',
      allowedMonth: '۱۶:۰۰',
      usedMonth: leaveHours > 0 ? `${leaveHours}:۰۰` : '۰۰:۰۰',
      remainingMonth: `${Math.max(0, 16 - leaveHours)}:۰۰`,
      allowedYear: '۱۹۲:۰۰',
      usedYear: leaveHours > 0 ? `${leaveHours}:۰۰` : '۰۰:۰۰',
      remainingYear: `${Math.max(0, 192 - leaveHours)}:۰۰`,
    });
  };

  useEffect(() => {
    if (selectedPersonnelId) handleQuery();
  }, [selectedPersonnelId, month, year, requests, personnelList]);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-400 mb-1">گزارشات / جزئیات مرخصی</div>
        <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-purple-600" />
          <span>گزارش جزئیات مرخصی بر اساس سیاست کاری</span>
        </h1>
      </div>

      {/* Filter Bar (پرسنل، سال، ماه شهریور و باتن مشاهده گزارش) */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              پرسنل
            </label>
            <select
              value={selectedPersonnelId}
              onChange={(e) => setSelectedPersonnelId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              {personnelList.length === 0 ? (
                <option value="">هیچ پرسنلی تعریف نشده است</option>
              ) : (
                personnelList.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.personnelCode} - {p.firstName} {p.lastName}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              سال
            </label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold font-mono text-center"
            >
              <option value="1405">۱۴۰۵</option>
              <option value="1404">۱۴۰۴</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              ماه
            </label>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
            >
              {months.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleQuery}
            className="px-8 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-all flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>مشاهده گزارش</span>
          </button>
        </div>
      </div>

      {/* Output Display Card (عیناً درخواستی کاربر):
          سیاست کاری:
          مرخصی مجاز در ماه: --:--
          مرخصی استفاده شده در ماه: --:--
          مانده مرخصی در ماه: --:--
          مرخصی مجاز در سال: --:--
          مرخصی استفاده شده در سال: --:--
          مانده مرخصی در سال: --:--
      */}
      {policyData ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-6 shadow-sm">
          
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  وضعیت مرخصی: {policyData.personnelName} (کد: {policyData.personnelCode})
                </h3>
                <div className="text-xs text-purple-700 dark:text-purple-300 font-medium mt-0.5">
                  سیاست کاری: <span className="font-bold">{policyData.workPolicyName}</span>
                </div>
              </div>
            </div>

            <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-slate-600 dark:text-slate-300">
              {month} {year}
            </span>
          </div>

          {/* Grid of 6 Key Leave Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            
            {/* ۱. مرخصی مجاز در ماه */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">مرخصی مجاز در ماه</span>
              <div className="mt-3 font-mono font-black text-2xl text-slate-800 dark:text-white">
                {policyData.allowedMonth}
              </div>
            </div>

            {/* ۲. مرخصی استفاده شده در ماه */}
            <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex flex-col justify-between">
              <span className="text-xs text-amber-700 dark:text-amber-300 font-bold">مرخصی استفاده شده در ماه</span>
              <div className="mt-3 font-mono font-black text-2xl text-amber-900 dark:text-amber-100">
                {policyData.usedMonth}
              </div>
            </div>

            {/* ۳. مانده مرخصی در ماه */}
            <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex flex-col justify-between">
              <span className="text-xs text-emerald-700 dark:text-emerald-300 font-bold">مانده مرخصی در ماه</span>
              <div className="mt-3 font-mono font-black text-2xl text-emerald-900 dark:text-emerald-100">
                {policyData.remainingMonth}
              </div>
            </div>

            {/* ۴. مرخصی مجاز در سال */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">مرخصی مجاز در سال</span>
              <div className="mt-3 font-mono font-black text-2xl text-slate-800 dark:text-white">
                {policyData.allowedYear}
              </div>
            </div>

            {/* ۵. مرخصی استفاده شده در سال */}
            <div className="p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/60 flex flex-col justify-between">
              <span className="text-xs text-purple-700 dark:text-purple-300 font-bold">مرخصی استفاده شده در سال</span>
              <div className="mt-3 font-mono font-black text-2xl text-purple-900 dark:text-purple-100">
                {policyData.usedYear}
              </div>
            </div>

            {/* ۶. مانده مرخصی در سال */}
            <div className="p-5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/60 flex flex-col justify-between">
              <span className="text-xs text-sky-700 dark:text-sky-300 font-bold">مانده مرخصی در سال</span>
              <div className="mt-3 font-mono font-black text-2xl text-sky-900 dark:text-sky-100">
                {policyData.remainingYear}
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-400">
          پرسنلی برای نمایش جزئیات مرخصی انتخاب نشده یا ثبت نشده است. لطفاً ابتدا پرسنل را در سامانه تعریف کنید.
        </div>
      )}

    </div>
  );
}
