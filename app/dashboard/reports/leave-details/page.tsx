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

    const userLeaves = requests.filter(r => 
      r.personnelId === target.id && 
      (r.type?.includes('مرخصی') || r.category === 'LEAVE' || r.type === 'مرخصی استحقاقی' || r.type === 'مرخصی ساعتی' || r.type === 'مرخصی استعلاجی')
    );
    const approvedLeaves = userLeaves.filter(r => r.status === 'تایید شده' || r.status === 'تایید');

    let totalMinutes = 0;
    approvedLeaves.forEach(l => {
      if (l.type?.includes('ساعتی') && l.startTime && l.endTime) {
        const [sh, sm] = l.startTime.split(':').map(Number);
        const [eh, em] = l.endTime.split(':').map(Number);
        const diff = (eh * 60 + em) - (sh * 60 + sm);
        totalMinutes += Math.max(0, diff);
      } else {
        totalMinutes += 8 * 60;
      }
    });

    const usedHours = Math.floor(totalMinutes / 60);
    const usedMins = totalMinutes % 60;
    const formattedUsed = `${String(usedHours).padStart(2, '0')}:${String(usedMins).padStart(2, '0')}`;

    const remainingMonthlyMinutes = Math.max(0, 16 * 60 - totalMinutes);
    const remMHours = Math.floor(remainingMonthlyMinutes / 60);
    const remMMins = remainingMonthlyMinutes % 60;
    const formattedMonthlyRemaining = `${String(remMHours).padStart(2, '0')}:${String(remMMins).padStart(2, '0')}`;

    const remainingYearlyMinutes = Math.max(0, 192 * 60 - totalMinutes);
    const remYHours = Math.floor(remainingYearlyMinutes / 60);
    const remYMins = remainingYearlyMinutes % 60;
    const formattedYearlyRemaining = `${String(remYHours).padStart(2, '0')}:${String(remYMins).padStart(2, '0')}`;

    setPolicyData({
      personnelName: `${target.firstName} ${target.lastName}`,
      personnelCode: target.personnelCode,
      workPolicyName: target.workPolicyName || 'سیاست کاری استاندارد وزارت کار (۴۴ ساعت)',
      allowedMonth: '۱۶:۰۰',
      usedMonth: formattedUsed,
      remainingMonth: formattedMonthlyRemaining,
      allowedYear: '۱۹۲:۰۰',
      usedYear: formattedUsed,
      remainingYear: formattedYearlyRemaining,
      history: userLeaves
    });
  };

  useEffect(() => {
    if (selectedPersonnelId) handleQuery();
  }, [selectedPersonnelId, month, year, requests, personnelList]);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-400 mb-1">گزارشات / جزئیات مرخصی</div>
        <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-purple-600" />
          <span>گزارش جزئیات مرخصی بر اساس سیاست کاری</span>
        </h1>
      </div>

      {/* Filter Bar (پرسنل، سال، ماه شهریور و باتن مشاهده گزارش) */}
      <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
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
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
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
        <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-6 shadow-sm">
          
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

            <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-slate-600 dark:text-slate-300">
              {month} {year}
            </span>
          </div>

          {/* Grid of 6 Key Leave Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            
            {/* ۱. مرخصی مجاز در ماه */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">مرخصی مجاز در ماه</span>
              <div className="mt-3 font-black text-2xl text-slate-800 dark:text-white">
                {policyData.allowedMonth}
              </div>
            </div>

            {/* ۲. مرخصی استفاده شده در ماه */}
            <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex flex-col justify-between">
              <span className="text-xs text-amber-700 dark:text-amber-300 font-bold">مرخصی استفاده شده در ماه</span>
              <div className="mt-3 font-black text-2xl text-amber-900 dark:text-amber-100">
                {policyData.usedMonth}
              </div>
            </div>

            {/* ۳. مانده مرخصی در ماه */}
            <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex flex-col justify-between">
              <span className="text-xs text-emerald-700 dark:text-emerald-300 font-bold">مانده مرخصی در ماه</span>
              <div className="mt-3 font-black text-2xl text-emerald-900 dark:text-emerald-100">
                {policyData.remainingMonth}
              </div>
            </div>

            {/* ۴. مرخصی مجاز در سال */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">مرخصی مجاز در سال</span>
              <div className="mt-3 font-black text-2xl text-slate-800 dark:text-white">
                {policyData.allowedYear}
              </div>
            </div>

            {/* ۵. مرخصی استفاده شده در سال */}
            <div className="p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/60 flex flex-col justify-between">
              <span className="text-xs text-purple-700 dark:text-purple-300 font-bold">مرخصی استفاده شده در سال</span>
              <div className="mt-3 font-black text-2xl text-purple-900 dark:text-purple-100">
                {policyData.usedYear}
              </div>
            </div>

            {/* ۶. مانده مرخصی در سال */}
            <div className="p-5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/60 flex flex-col justify-between">
              <span className="text-xs text-sky-700 dark:text-sky-300 font-bold">مانده مرخصی در سال</span>
              <div className="mt-3 font-black text-2xl text-sky-900 dark:text-sky-100">
                {policyData.remainingYear}
              </div>
            </div>

          </div>

          {/* تاریخچه و سوابق مرخصی‌های ثبت شده پرسنل (مورد ۱۶) */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-600" />
                <span>سوابق و ریز درخواست‌های مرخصی ثبت شده</span>
              </h4>
              <span className="text-xs text-slate-400">
                تعداد درخواست‌ها: {policyData.history?.length || 0} مورد
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs text-right whitespace-nowrap">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-3 px-4">نوع مرخصی</th>
                    <th className="py-3 px-4">از تاریخ</th>
                    <th className="py-3 px-4">تا تاریخ</th>
                    <th className="py-3 px-4">ساعت شروع</th>
                    <th className="py-3 px-4">ساعت پایان</th>
                    <th className="py-3 px-4">علت / توضیحات</th>
                    <th className="py-3 px-4 text-center">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {(!policyData.history || policyData.history.length === 0) ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        هیچ سابقه مرخصی برای این پرسنل ثبت نشده است.
                      </td>
                    </tr>
                  ) : (
                    policyData.history.map((h: any, i: number) => (
                      <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-bold text-purple-700 dark:text-purple-300">
                          {h.type}
                        </td>
                        <td className="py-3 px-4">{h.startDate || '---'}</td>
                        <td className="py-3 px-4">{h.endDate || '---'}</td>
                        <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">{h.startTime || '---'}</td>
                        <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">{h.endTime || '---'}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{h.reason || 'بدون توضیحات'}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                            h.status === 'تایید شده'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : h.status === 'رد شده'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          }`}>
                            {h.status || 'در دست بررسی'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      ) : (
        <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-400">
          پرسنلی برای نمایش جزئیات مرخصی انتخاب نشده یا ثبت نشده است. لطفاً ابتدا پرسنل را در سامانه تعریف کنید.
        </div>
      )}

    </div>
  );
}
