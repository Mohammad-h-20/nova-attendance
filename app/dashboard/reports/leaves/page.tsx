'use client';

import React, { useState, useEffect } from 'react';
import {
  Palmtree,
  Search,
  Download,
  Eye
} from 'lucide-react';
import * as XLSX from 'xlsx';

export default function LeavesReportPage() {
  const [year, setYear] = useState('1405');
  const [month, setMonth] = useState('شهریور');
  const [selectedGroup, setSelectedGroup] = useState('همه');
  const [selectedPersonnel, setSelectedPersonnel] = useState('همه');

  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [detailModal, setDetailModal] = useState<any | null>(null);

  const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];

  const [requests, setRequests] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/personnel').then(r => r.json()).then(d => {
      if (d.success) setPersonnelList(d.data);
    });
    fetch('/api/groups').then(r => r.json()).then(d => {
      if (d.success) setGroups(d.data);
    });
    fetch('/api/requests').then(r => r.json()).then(d => {
      if (d.success) setRequests(d.data);
    });
  }, []);

  const generateReport = () => {
    let filteredPersonnel = [...personnelList];
    if (selectedPersonnel !== 'همه') {
      filteredPersonnel = filteredPersonnel.filter(p => p.id === selectedPersonnel);
    }
    if (selectedGroup !== 'همه') {
      filteredPersonnel = filteredPersonnel.filter(p => p.groupName === selectedGroup || p.groupId === selectedGroup);
    }

    const approvedLeaves = requests.filter(r => {
      const isLeave = r.type?.includes('مرخصی') || r.category === 'LEAVE' || r.type?.includes('استحقاقی') || r.type?.includes('استعلاجی');
      const isApproved = r.status === 'تایید شده' || r.status === 'تایید' || r.status?.includes('تایید');
      return isLeave && isApproved;
    });

    const list = filteredPersonnel.map((p) => {
      const pLeaves = approvedLeaves.filter(r => r.personnelId === p.id);
      
      // محاسبه دقیق ساعات مرخصی (ساعتی یا روزانه)
      let totalMinutes = 0;
      pLeaves.forEach(l => {
        if (l.type?.includes('ساعتی') && l.startTime && l.endTime) {
          const [sh, sm] = l.startTime.split(':').map(Number);
          const [eh, em] = l.endTime.split(':').map(Number);
          const diff = (eh * 60 + em) - (sh * 60 + sm);
          totalMinutes += Math.max(0, diff);
        } else {
          // مرخصی روزانه = ۸ ساعت استاندارد
          totalMinutes += 8 * 60;
        }
      });

      const toPersian = (str: string | number) => {
        const f = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        return String(str).replace(/[0-9]/g, w => f[parseInt(w)]);
      };

      const usedHours = Math.floor(totalMinutes / 60);
      const usedMins = totalMinutes % 60;
      const formattedUsed = toPersian(`${String(usedHours).padStart(2, '0')}:${String(usedMins).padStart(2, '0')}`);
      
      const remainingMonthlyMinutes = Math.max(0, 16 * 60 - totalMinutes);
      const remMHours = Math.floor(remainingMonthlyMinutes / 60);
      const remMMins = remainingMonthlyMinutes % 60;
      const formattedMonthlyRemaining = toPersian(`${String(remMHours).padStart(2, '0')}:${String(remMMins).padStart(2, '0')}`);

      const remainingYearlyMinutes = Math.max(0, 192 * 60 - totalMinutes);
      const remYHours = Math.floor(remainingYearlyMinutes / 60);
      const remYMins = remainingYearlyMinutes % 60;
      const formattedYearlyRemaining = toPersian(`${String(remYHours).padStart(2, '0')}:${String(remYMins).padStart(2, '0')}`);

      return {
        id: p.id,
        code: toPersian(p.personnelCode),
        name: `${p.firstName} ${p.lastName}`,
        monthlyUsed: formattedUsed,
        yearlyUsed: formattedUsed,
        monthlyCount: toPersian(pLeaves.length),
        yearlyCount: toPersian(pLeaves.length),
        monthlyRemaining: formattedMonthlyRemaining,
        yearlyRemaining: formattedYearlyRemaining,
        jobTitle: p.jobTitle,
        group: p.groupName || 'واحد عمومی'
      };
    });
    setRecords(list);
  };

  useEffect(() => {
    generateReport();
  }, [personnelList, requests, selectedPersonnel, selectedGroup]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(records);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'گزارش مرخصی');
    XLSX.writeFile(wb, `گزارش_مرخصی_${month}_${year}.xlsx`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">گزارشات / مرخصی</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Palmtree className="w-5 h-5 text-amber-500" />
            <span>گزارش تجمیعی مرخصی پرسنل</span>
          </h1>
        </div>

        <button
          onClick={exportExcel}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>دانلود اکسل گزارش مرخصی</span>
        </button>
      </div>

      {/* Filter Bar (عناصر درخواستی: سال، ماه شهریور، گروه، پرسنل، دکمه مشاهده گزارش مرخصی) */}
      <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          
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
              <option value="1403">۱۴۰۳</option>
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
            <span>مشاهده گزارش مرخصی</span>
          </button>
        </div>
      </div>

      {/* Table (ستون‌های درخواستی: کد | نام | استفاده ماهانه | استفاده سالانه | تعداد ماهانه | تعداد سالانه | مانده ماهانه | مانده سالانه | جزییات مرخصی) */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right whitespace-nowrap">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3.5 px-4 font-bold">کد</th>
                <th className="py-3.5 px-4 font-bold">نام</th>
                <th className="py-3.5 px-4 font-bold">استفاده ماهانه</th>
                <th className="py-3.5 px-4 font-bold">استفاده سالانه</th>
                <th className="py-3.5 px-4 font-bold text-center">تعداد ماهانه</th>
                <th className="py-3.5 px-4 font-bold text-center">تعداد سالانه</th>
                <th className="py-3.5 px-4 font-bold">مانده ماهانه</th>
                <th className="py-3.5 px-4 font-bold">مانده سالانه</th>
                <th className="py-3.5 px-4 font-bold text-center">جزییات مرخصی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-bold">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400 font-sans">
                    هیچ رکوردی برای نمایش مرخصی پرسنل یافت نشد.
                  </td>
                </tr>
              ) : (
                records.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300">{r.code}</td>
                    <td className="py-3.5 px-4 font-sans font-bold text-slate-900 dark:text-white">{r.name}</td>
                    <td className="py-3.5 px-4 text-amber-600 font-bold">{r.monthlyUsed}</td>
                    <td className="py-3.5 px-4 text-purple-700 dark:text-purple-300 font-bold">{r.yearlyUsed}</td>
                    <td className="py-3.5 px-4 text-center font-bold">{r.monthlyCount}</td>
                    <td className="py-3.5 px-4 text-center font-bold">{r.yearlyCount}</td>
                    <td className="py-3.5 px-4 text-emerald-600 font-bold">{r.monthlyRemaining}</td>
                    <td className="py-3.5 px-4 text-sky-600 font-bold">{r.yearlyRemaining}</td>
                    <td className="py-3.5 px-4 text-center font-sans">
                      <button
                        onClick={() => setDetailModal(r)}
                        className="p-1.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950 rounded-lg transition-colors"
                        title="مشاهده جزئیات مرخصی"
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

      {detailModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <span className="font-bold text-sm text-slate-900 dark:text-white">جزئیات مرخصی: {detailModal.name}</span>
              <button onClick={() => setDetailModal(null)} className="text-slate-400">✕</button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-700">
                <span>استفاده در ماه {month}:</span>
                <span className="font-bold text-amber-600">{detailModal.monthlyUsed} ساعت</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-700">
                <span>مانده مرخصی تا پایان ماه:</span>
                <span className="font-bold text-emerald-600">{detailModal.monthlyRemaining} ساعت</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-700">
                <span>کل مرخصی استفاده شده سال:</span>
                <span className="font-bold text-purple-600">{detailModal.yearlyUsed} ساعت</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-700">
                <span>مانده کل مرخصی سال ۱۴۰۵:</span>
                <span className="font-bold text-sky-600">{detailModal.yearlyRemaining} ساعت</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
