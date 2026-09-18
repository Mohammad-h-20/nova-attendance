'use client';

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

export default function TrafficReportPage() {
  const [selectedPersonnel, setSelectedPersonnel] = useState('');
  const [fromDate, setFromDate] = useState('1405-06-19');
  const [toDate, setToDate] = useState('1405-06-19');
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

  const generateReport = async () => {
    if (!selectedPersonnel) {
      setRecords([]);
      return;
    }
    try {
      const res = await fetch(`/api/attendance?personnelId=${selectedPersonnel}`);
      const d = await res.json();
      if (d.success && Array.isArray(d.data)) {
        const filtered = d.data.filter((log: any) => {
          if (!fromDate && !toDate) return true;
          return (!fromDate || log.date >= fromDate) && (!toDate || log.date <= toDate);
        });

        // Group by date
        const groupedByDate: Record<string, any[]> = {};
        filtered.forEach((log: any) => {
          if (!groupedByDate[log.date]) groupedByDate[log.date] = [];
          groupedByDate[log.date].push(log);
        });

        const mapped = Object.keys(groupedByDate).map((date) => {
          const dayLogs = groupedByDate[date];
          const checkIns = dayLogs.filter(l => l.type === 'CHECK_IN').map(l => l.time).sort();
          const checkOuts = dayLogs.filter(l => l.type === 'CHECK_OUT').map(l => l.time).sort();
          
          const checkIn = checkIns[0] || null;
          const checkOut = checkOuts[checkOuts.length - 1] || null;

          const toPersian = (str: string | number) => {
            const f = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
            return String(str).replace(/[0-9]/g, w => f[parseInt(w)]);
          };

          return {
            date: toPersian(date),
            dayOfWeek: 'روز کاری',
            trafficSummary: `ورود: ${checkIn ? toPersian(checkIn) : '--:--'} | خروج: ${checkOut ? toPersian(checkOut) : '--:--'}`,
            shiftPresence: calculateDuration(checkIn, checkOut),
            absenceAndShortage: '۰۰:۰۰',
            overtime: '۰۰:۰۰',
            mission: '۰۰:۰۰',
            estehgaghiLeave: '۰۰:۰۰',
            estelajiLeave: '۰۰:۰۰',
            unpaidLeave: '۰۰:۰۰',
            extraPresence: '۰۰:۰۰',
          };
        });
        
        // Sort by date descending
        mapped.sort((a, b) => b.date.localeCompare(a.date));
        
        setRecords(mapped);
      } else {
        setRecords([]);
      }
    } catch {
      setRecords([]);
    }
  };

  useEffect(() => {
    if (selectedPersonnel) generateReport();
  }, [selectedPersonnel]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(records);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'گزارش تردد');
    XLSX.writeFile(wb, `گزارش_تردد_${fromDate}.xlsx`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">گزارشات / تردد</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-600" />
            <span>گزارش جزئیات تردد روزانه</span>
          </h1>
        </div>

        <button
          onClick={exportExcel}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>دانلود اکسل گزارش</span>
        </button>
      </div>

      {/* Filter Bar (عناصر درخواستی: پرسنل، از تاریخ 1405-06-19، تا تاریخ 1405-06-19، باتن مشاهده گزارش) */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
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
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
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
