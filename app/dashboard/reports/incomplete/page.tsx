'use client';

import { today, currentMonthRange } from '@/lib/request-rules';
import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Search,
  Download,
  Eye,
  X
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';

export default function IncompleteTrafficReportPage() {
  const [fromDate, setFromDate] = useState(() => currentMonthRange().from);
  const [toDate, setToDate] = useState(() => currentMonthRange().to);
  const [selectedGroup, setSelectedGroup] = useState('همه');
  const [selectedPersonnel, setSelectedPersonnel] = useState('همه');

  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [detailModal, setDetailModal] = useState<any | null>(null);

  useEffect(() => {
    fetch('/api/personnel').then(r => r.json()).then(d => {
      if (d.success) setPersonnelList(d.data);
    });
    fetch('/api/groups').then(r => r.json()).then(d => {
      if (d.success) setGroups(d.data);
    });
  }, []);

  const generateReport = async () => {
    try {
      const res = await fetch('/api/attendance');
      const d = await res.json();
      if (d.success && Array.isArray(d.data)) {
        let filteredLogs = d.data.filter((log: any) => {
          return (!fromDate || log.date >= fromDate) && (!toDate || log.date <= toDate);
        });

        if (selectedPersonnel !== 'همه') {
          filteredLogs = filteredLogs.filter((log: any) => log.personnelId === selectedPersonnel);
        }

        const incompleteLogs = filteredLogs.filter((log: any) => {
          return (log.checkIn && !log.checkOut) || (!log.checkIn && log.checkOut);
        });

        const mapByPersonnel: { [key: string]: { personnelCode: string; name: string; incompleteCount: number; detailsList: string[] } } = {};

        incompleteLogs.forEach((log: any) => {
          const pId = log.personnelId;
          const p = personnelList.find(item => item.id === pId);
          if (!mapByPersonnel[pId]) {
            mapByPersonnel[pId] = {
              personnelCode: p?.personnelCode || log.personnelCode || '-',
              name: p ? `${p.firstName} ${p.lastName}` : log.personnelName || 'پرسنل',
              incompleteCount: 0,
              detailsList: []
            };
          }
          mapByPersonnel[pId].incompleteCount += 1;
          const reason = log.checkIn && !log.checkOut 
            ? `${log.date}: عدم ثبت خروج (ورود: ${log.checkIn})`
            : `${log.date}: عدم ثبت ورود (خروج: ${log.checkOut})`;
          mapByPersonnel[pId].detailsList.push(reason);
        });

        setRecords(Object.values(mapByPersonnel));
      } else {
        setRecords([]);
      }
    } catch {
      setRecords([]);
    }
  };

  useEffect(() => {
    generateReport();
  }, [personnelList, fromDate, toDate, selectedPersonnel]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(records.map(r => ({
      'کد پرسنلی': r.personnelCode,
      'نام پرسنل': r.name,
      'تعداد تردد ناقص': r.incompleteCount,
      'جزییات': r.detailsList.join(' | ')
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'تردد ناقص');
    XLSX.writeFile(wb, `گزارش_تردد_ناقص_${fromDate}.xlsx`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">گزارشات / تردد ناقص</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-500" />
            <span>گزارش ترددهای ناقص (ورود یا خروج ثبت نشده)</span>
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

      {/* Filter Bar (عناصر درخواستی: از تاریخ، تا تاریخ، گروه، پرسنل و باتن دریافت گزارش) */}
      <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          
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

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              گروه
            </label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              <option value="همه">همه گروه‌ها</option>
              {groups.map((g) => (
                <option key={g.id} value={g.name}>{g.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              پرسنل
            </label>
            <select
              value={selectedPersonnel}
              onChange={(e) => setSelectedPersonnel(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              <option value="همه">همه پرسنل</option>
              {personnelList.map((p) => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
              ))}
            </select>
          </div>

        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={generateReport}
            className="px-8 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-all flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>دریافت گزارش</span>
          </button>
        </div>
      </div>

      {/* Table (ستون‌های دقیق درخواستی: کد پرسنلی | نام پرسنل | تعداد تردد ناقص | جزییات) */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3.5 px-4 font-bold w-36">کد پرسنلی</th>
                <th className="py-3.5 px-4 font-bold">نام پرسنل</th>
                <th className="py-3.5 px-4 font-bold text-center w-36">تعداد تردد ناقص</th>
                <th className="py-3.5 px-4 font-bold text-center w-28">جزییات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400 font-sans">
                    هیچ تردد ناقصی در بازه زمانی مشخص شده ثبت نشده است.
                  </td>
                </tr>
              ) : (
                records.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300">
                      {r.personnelCode}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                      {r.name}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-black bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900">
                        {r.incompleteCount} مورد
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => setDetailModal(r)}
                        className="p-1.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950 rounded-lg transition-colors"
                        title="مشاهده جزئیات تاریخ‌های ناقص"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {detailModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                تاریخ‌های تردد ناقص: {detailModal.name}
              </span>
              <button onClick={() => setDetailModal(null)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {detailModal.detailsList.map((item: string, i: number) => (
                <div key={i} className="p-3 bg-rose-50/70 dark:bg-rose-950/40 rounded-xl border border-rose-200/80 text-rose-800 dark:text-rose-200 font-medium">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
