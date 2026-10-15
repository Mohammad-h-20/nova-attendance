'use client';

import { today, currentMonthRange } from '@/lib/request-rules';
import React, { useState, useEffect } from 'react';
import {
  Clock,
  Search,
  Download,
  Calendar,
  UserCheck
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import DateObject from 'react-date-object';

export default function TrafficReportPage() {
  const [selectedPersonnel, setSelectedPersonnel] = useState('');
  const [fromDate, setFromDate] = useState(() => currentMonthRange().from);
  const [toDate, setToDate] = useState(() => currentMonthRange().to);
  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/personnel').then(r => r.json()).then(d => {
      if (d.success) {
        setPersonnelList(d.data);
        if (d.data.length > 0) setSelectedPersonnel(d.data[0].id);
      }
    });
  }, []);

  const calculateDuration = (checkIn?: string, checkOut?: string) => {
    if (!checkIn || !checkOut) return '۰۰:۰۰';
    const [h1, m1] = checkIn.split(':').map(Number);
    const [h2, m2] = checkOut.split(':').map(Number);
    if (isNaN(h1) || isNaN(m1) || isNaN(h2) || isNaN(m2)) return '۰۰:۰۰';
    let diffMin = (h2 * 60 + m2) - (h1 * 60 + m1);
    if (diffMin < 0) diffMin = 0;
    const toPersian = (str: string | number) => {
      const f = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
      return String(str).replace(/[0-9]/g, w => f[parseInt(w)]);
    };

    const hours = Math.floor(diffMin / 60).toString().padStart(2, '0');
    const mins = (diffMin % 60).toString().padStart(2, '0');
    return toPersian(`${hours}:${mins}`);
  };

  // --- Approved-request merge helpers (overtime / mission / leaves) ---
  const toFa = (str: string | number) => {
    const f = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(str).replace(/[0-9]/g, w => f[parseInt(w)]);
  };

  const diffMinutes = (s?: string, e?: string) => {
    if (!s || !e) return 0;
    const [h1, m1] = s.split(':').map(Number);
    const [h2, m2] = e.split(':').map(Number);
    if ([h1, m1, h2, m2].some(v => isNaN(v))) return 0;
    return Math.max(0, (h2 * 60 + m2) - (h1 * 60 + m1));
  };

  const formatFaHM = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return toFa(String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'));
  };

  // Expand a YYYY-MM-DD range day-by-day (Jalali-aware). Capped for safety.
  const expandRange = (start: string, end: string, cap = 370): string[] => {
    const out: string[] = [];
    try {
      if (!start) return out;
      if (!end || end < start) return [start];
      const cur: any = new (DateObject as any)({ date: start, format: 'YYYY-MM-DD', calendar: persian });
      for (let i = 0; i < cap; i++) {
        const s: string = cur.format('YYYY-MM-DD');
        if (s > end) break;
        out.push(s);
        cur.add(1, 'day');
      }
      if (out.length === 0) out.push(start);
    } catch {
      if (start && !out.includes(start)) out.push(start);
    }
    return out;
  };

  const requestBucket = (type?: string): 'overtime' | 'mission' | 'estehgaghi' | 'estelaji' | 'unpaid' | null => {
    if (!type) return null;
    if (type.includes('اضافه')) return 'overtime';
    if (type.includes('ماموریت')) return 'mission';
    if (type.includes('بدون حقوق')) return 'unpaid';
    if (type.includes('استعلاجی')) return 'estelaji';
    if (type.includes('استحقاقی') || type.includes('مرخصی')) return 'estehgaghi';
    return null;
  };

  const generateReport = async () => {
    if (!selectedPersonnel) {
      setRecords([]);
      return;
    }
    try {
      const [attRes, reqRes] = await Promise.all([
        fetch('/api/attendance?personnelId=' + selectedPersonnel),
        fetch('/api/requests?personnelId=' + selectedPersonnel + '&status=' + encodeURIComponent('تایید شده'))
      ]);
      const att = await attRes.json();
      const reqData = await reqRes.json();
      const logs: any[] = att.success && Array.isArray(att.data) ? att.data : [];
      const approved: any[] = reqData.success && Array.isArray(reqData.data) ? reqData.data : [];

      const inRange = (day: string) => (!fromDate || day >= fromDate) && (!toDate || day <= toDate);
      const filtered = logs.filter((log: any) => inRange(log.date || ''));

      // Per-date minutes from approved requests (overtime / mission / leaves)
      const agg: Record<string, { overtime: number; mission: number; estehgaghi: number; estelaji: number; unpaid: number }> = {};
      const ensure = (day: string) => {
        if (!agg[day]) agg[day] = { overtime: 0, mission: 0, estehgaghi: 0, estelaji: 0, unpaid: 0 };
        return agg[day];
      };
      approved.forEach((r: any) => {
        const bucket = requestBucket(r.type);
        if (!bucket) return;
        const s: string = r.startDate || '';
        const e: string = r.endDate || r.startDate || '';
        if (!s) return;
        const timed = diffMinutes(r.startTime, r.endTime);
        if (timed > 0) {
          // Hourly request: counted once on its start date
          if (inRange(s)) ensure(s)[bucket] += timed;
        } else {
          // Daily request: 8 hours for each covered day inside the range
          expandRange(s, e).forEach(day => {
            if (inRange(day)) ensure(day)[bucket] += 8 * 60;
          });
        }
      });

      // Rows = union of logged dates and approved-request dates
      const groupedByDate: Record<string, any[]> = {};
      filtered.forEach((log: any) => {
        const day = log.date || '';
        if (!day) return;
        if (!groupedByDate[day]) groupedByDate[day] = [];
        groupedByDate[day].push(log);
      });
      Object.keys(agg).forEach(day => {
        if (!groupedByDate[day]) groupedByDate[day] = [];
      });

      const mapped = Object.keys(groupedByDate).sort().map((date) => {
        const dayLogs = groupedByDate[date];
        const checkIns = dayLogs.filter(l => l.type === 'CHECK_IN').map(l => l.time).sort();
        const checkOuts = dayLogs.filter(l => l.type === 'CHECK_OUT').map(l => l.time).sort();

        const checkIn = checkIns[0] || null;
        const checkOut = checkOuts[checkOuts.length - 1] || null;
        const a = agg[date] || { overtime: 0, mission: 0, estehgaghi: 0, estelaji: 0, unpaid: 0 };

        return {
          dateKey: date,
          date: toFa(date),
          dayOfWeek: 'روز کاری',
          trafficSummary: 'ورود: ' + (checkIn ? toFa(checkIn) : '--:--') + ' | خروج: ' + (checkOut ? toFa(checkOut) : '--:--'),
          shiftPresence: calculateDuration(checkIn, checkOut),
          absenceAndShortage: '۰۰:۰۰',
          overtime: a.overtime > 0 ? formatFaHM(a.overtime) : '۰۰:۰۰',
          mission: a.mission > 0 ? formatFaHM(a.mission) : '۰۰:۰۰',
          estehgaghiLeave: a.estehgaghi > 0 ? formatFaHM(a.estehgaghi) : '۰۰:۰۰',
          estelajiLeave: a.estelaji > 0 ? formatFaHM(a.estelaji) : '۰۰:۰۰',
          unpaidLeave: a.unpaid > 0 ? formatFaHM(a.unpaid) : '۰۰:۰۰',
          extraPresence: a.overtime > 0 ? formatFaHM(a.overtime) : '۰۰:۰۰',
        };
      });

      // Newest first (by latin date key so Persian digits can't break ordering)
      mapped.sort((a, b) => b.dateKey.localeCompare(a.dateKey));

      setRecords(mapped);
    } catch {
      setRecords([]);
    }
  };

  useEffect(() => {
    if (selectedPersonnel) generateReport();
  }, [selectedPersonnel]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(records.map(({ dateKey, ...rest }: any) => rest));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'گزارش تردد');
    XLSX.writeFile(wb, `گزارش_تردد_${fromDate}.xlsx`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">گزارشات / تردد</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-600" />
            <span>گزارش جزئیات تردد روزانه</span>
          </h1>
        </div>

        <button
          onClick={exportExcel}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>دانلود اکسل گزارش</span>
        </button>
      </div>

      {/* Filter Bar (عناصر درخواستی: پرسنل، از تاریخ 1405-06-19، تا تاریخ 1405-06-19، باتن مشاهده گزارش) */}
      <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              پرسنل
            </label>
            <select
              value={selectedPersonnel}
              onChange={(e) => setSelectedPersonnel(e.target.value)}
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
              از تاریخ
            </label>
            <DatePicker
              value={fromDate}
              onChange={(date: any) => setFromDate(date?.format('YYYY-MM-DD') || '')}
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              inputClass="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-purple-600 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              تا تاریخ
            </label>
            <DatePicker
              value={toDate}
              onChange={(date: any) => setToDate(date?.format('YYYY-MM-DD') || '')}
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              inputClass="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-purple-600 dark:text-white"
            />
          </div>

        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={generateReport}
            className="px-8 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-all flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>مشاهده گزارش</span>
          </button>
        </div>
      </div>

      {/* Table (ستون‌های دقیق درخواستی: تاریخ | روز هفته | خلاصه تردد | حضور در شیفت | جمع غیبت و کسری کار | اضافه کاری | ماموریت | مرخصی استحقاقی | مرخصی استعلاجی | مرخصی بدون حقوق | مازاد حضور) */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right whitespace-nowrap">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3.5 px-3 font-bold">تاریخ</th>
                <th className="py-3.5 px-3 font-bold">روز هفته</th>
                <th className="py-3.5 px-4 font-bold">خلاصه تردد</th>
                <th className="py-3.5 px-3 font-bold">حضور در شیفت</th>
                <th className="py-3.5 px-3 font-bold">جمع غیبت و کسری کار</th>
                <th className="py-3.5 px-3 font-bold">اضافه کاری</th>
                <th className="py-3.5 px-3 font-bold">ماموریت</th>
                <th className="py-3.5 px-3 font-bold">مرخصی استحقاقی</th>
                <th className="py-3.5 px-3 font-bold">مرخصی استعلاجی</th>
                <th className="py-3.5 px-3 font-bold">مرخصی بدون حقوق</th>
                <th className="py-3.5 px-3 font-bold">مازاد حضور</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-bold">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400 font-sans">
                    ترددی برای این پرسنل در بازه زمانی مشخص شده ثبت نشده است.
                  </td>
                </tr>
              ) : (
                records.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-white">{r.date}</td>
                    <td className="py-3.5 px-3 font-sans text-slate-600 dark:text-slate-300">{r.dayOfWeek}</td>
                    <td className="py-3.5 px-4 font-sans font-bold text-purple-700 dark:text-purple-300">{r.trafficSummary}</td>
                    <td className="py-3.5 px-3 text-slate-700 dark:text-slate-300 font-bold">{r.shiftPresence}</td>
                    <td className="py-3.5 px-3 text-rose-600 font-bold">{r.absenceAndShortage}</td>
                    <td className="py-3.5 px-3 text-emerald-600 font-bold">{r.overtime}</td>
                    <td className="py-3.5 px-3 text-blue-600">{r.mission}</td>
                    <td className="py-3.5 px-3 text-amber-600">{r.estehgaghiLeave}</td>
                    <td className="py-3.5 px-3 text-slate-500">{r.estelajiLeave}</td>
                    <td className="py-3.5 px-3 text-slate-500">{r.unpaidLeave}</td>
                    <td className="py-3.5 px-3 text-indigo-600 font-bold">{r.extraPresence}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
