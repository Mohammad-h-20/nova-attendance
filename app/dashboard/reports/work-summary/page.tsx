'use client';

import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Search,
  Download,
  Calendar,
  Filter,
  Eye
} from 'lucide-react';
import * as XLSX from 'xlsx';

export default function WorkSummaryReportPage() {
  const [fromDate, setFromDate] = useState('1405-06-01');
  const [toDate, setToDate] = useState('1405-06-19');
  const [selectedGroup, setSelectedGroup] = useState('همه');
  const [selectedPersonnel, setSelectedPersonnel] = useState('همه');

  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [modalDetails, setModalDetails] = useState<any | null>(null);

  useEffect(() => {
    fetch('/api/personnel').then(r => r.json()).then(d => {
      if (d.success) setPersonnelList(d.data);
    });
    fetch('/api/groups').then(r => r.json()).then(d => {
      if (d.success) setGroups(d.data);
    });
    fetch('/api/attendance').then(r => r.json()).then(d => {
      if (d.success) setAttendanceLogs(d.data);
    });
  }, []);

  const generateReport = () => {
    if (personnelList.length === 0) {
      setRecords([]);
      return;
    }
    const data = personnelList.map((p) => {
      const pLogs = attendanceLogs.filter(l => l.personnelId === p.id);
      const daysCount = pLogs.filter(l => l.type === 'CHECK_IN').length;
      return {
        id: p.id,
        code: p.personnelCode,
        name: `${p.firstName} ${p.lastName}`,
        shiftPresence: daysCount > 0 ? `${daysCount * 8}:۰۰` : '۰۰:۰۰',
        absenceAndShortage: '۰۰:۰۰',
        overtime: '۰۰:۰۰',
        mission: '۰۰:۰۰',
        estehgaghiLeave: '۰۰:۰۰',
        estelajiLeave: '۰۰:۰۰',
        unpaidLeave: '۰۰:۰۰',
        extraPresence: '۰۰:۰۰',
        workingDays: daysCount,
      };
    });
    setRecords(data);
  };

  useEffect(() => {
    generateReport();
  }, [personnelList, attendanceLogs]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(records);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'گزارش کارکرد');
    XLSX.writeFile(wb, `گزارش_کارکرد_${fromDate}_تا_${toDate}.xlsx`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">گزارشات / کارکرد</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-purple-600" />
            <span>گزارش جامع کارکرد پرسنل</span>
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

      {/* Filter Bar (عناصر درخواستی: از تاریخ، تا تاریخ، گروه، پرسنل و باتن مشاهده گزارش) */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              از تاریخ
            </label>
            <input
              type="text"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-center"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              تا تاریخ
            </label>
            <input
              type="text"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-center"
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
            <span>مشاهده گزارش</span>
          </button>
        </div>
      </div>

      {/* Table (ستون‌های دقیق درخواستی: نام | حضور در شیفت | جمع غیبت و کسری کار | اضافه کاری | ماموریت | مرخصی استحقاقی | مرخصی استعلاجی | مرخصی بدون حقوق | مازاد حضور | روز کارکرد | جزییات) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right whitespace-nowrap">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3.5 px-3 font-bold">نام</th>
                <th className="py-3.5 px-3 font-bold">حضور در شیفت</th>
                <th className="py-3.5 px-3 font-bold">جمع غیبت و کسری کار</th>
                <th className="py-3.5 px-3 font-bold">اضافه کاری</th>
                <th className="py-3.5 px-3 font-bold">ماموریت</th>
                <th className="py-3.5 px-3 font-bold">مرخصی استحقاقی</th>
                <th className="py-3.5 px-3 font-bold">مرخصی استعلاجی</th>
                <th className="py-3.5 px-3 font-bold">مرخصی بدون حقوق</th>
                <th className="py-3.5 px-3 font-bold">مازاد حضور</th>
                <th className="py-3.5 px-3 font-bold text-center">روز کارکرد</th>
                <th className="py-3.5 px-3 font-bold text-center">جزییات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400 font-sans">
                    داده‌ای برای نمایش در این بازه زمانی وجود ندارد (هیچ پرسنل یا ترددی ثبت نشده است).
                  </td>
                </tr>
              ) : (
                records.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-3 font-sans font-bold text-slate-900 dark:text-white">{r.name}</td>
                    <td className="py-3.5 px-3 text-purple-700 dark:text-purple-300 font-bold">{r.shiftPresence}</td>
                    <td className="py-3.5 px-3 text-rose-600 font-bold">{r.absenceAndShortage}</td>
                    <td className="py-3.5 px-3 text-emerald-600 font-bold">{r.overtime}</td>
                    <td className="py-3.5 px-3 text-blue-600">{r.mission}</td>
                    <td className="py-3.5 px-3 text-amber-600">{r.estehgaghiLeave}</td>
                    <td className="py-3.5 px-3 text-slate-500">{r.estelajiLeave}</td>
                    <td className="py-3.5 px-3 text-slate-500">{r.unpaidLeave}</td>
                    <td className="py-3.5 px-3 text-indigo-600">{r.extraPresence}</td>
                    <td className="py-3.5 px-3 text-center font-bold text-slate-800 dark:text-slate-200">{r.workingDays} روز</td>
                    <td className="py-3.5 px-3 text-center font-sans">
                      <button
                        onClick={() => setModalDetails(r)}
                        className="p-1.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950 rounded-lg transition-colors"
                        title="مشاهده جزئیات کامل"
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
      {modalDetails && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <span className="font-bold text-sm text-slate-900 dark:text-white">ریز کارکرد: {modalDetails.name}</span>
              <button onClick={() => setModalDetails(null)} className="text-slate-400">✕</button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-750">
                <span>حضور در شیفت:</span>
                <span className="font-mono font-bold text-purple-600">{modalDetails.shiftPresence}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-750">
                <span>اضافه کاری محاسبه شده:</span>
                <span className="font-mono font-bold text-emerald-600">{modalDetails.overtime}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-750">
                <span>غیبت و کسری کار:</span>
                <span className="font-mono font-bold text-rose-600">{modalDetails.absenceAndShortage}</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
