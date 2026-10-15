'use client';

import { today, currentMonthRange, normalizeDate } from '@/lib/request-rules';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileSpreadsheet,
  Clock,
  Search,
  Download,
  Calendar,
  Filter,
  Eye,
  Settings,
  X,
  Check,
  GripVertical,
  ExternalLink
} from 'lucide-react';
import * as XLSX from 'xlsx';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';

interface ColumnConfig {
  id: string;
  order: number;
  label: string;
  enabled: boolean;
}

const DEFAULT_COLUMNS: ColumnConfig[] = [
  { id: 'shiftPresence', order: 1, label: 'حضور در شیفت', enabled: true },
  { id: 'overtime', order: 2, label: 'اضافه کاری', enabled: true },
  { id: 'mission', order: 3, label: 'ماموریت', enabled: true },
  { id: 'estehgaghiLeave', order: 4, label: 'مرخصی استحقاقی', enabled: true },
  { id: 'absenceAndShortage', order: 5, label: 'کسری کار', enabled: false },
  { id: 'estelajiLeave', order: 6, label: 'مرخصی استعلاجی', enabled: true },
  { id: 'unpaidLeave', order: 7, label: 'مرخصی بدون حقوق', enabled: true },
  { id: 'extraPresence', order: 8, label: 'مازاد حضور', enabled: true },
  { id: 'workingDays', order: 9, label: 'روز کارکرد', enabled: true },
  { id: 'absence', order: 10, label: 'غیبت', enabled: false },
  { id: 'nightShift', order: 11, label: 'شب کاری', enabled: false },
  { id: 'obligatory', order: 12, label: 'موظفی', enabled: false },
  { id: 'delay', order: 13, label: 'تاخیر', enabled: false },
  { id: 'earlyLeave', order: 14, label: 'تعجیل', enabled: false },
];

export default function WorkSummaryReportPage() {
  const router = useRouter();
  const [fromDate, setFromDate] = useState(() => currentMonthRange().from);
  const [toDate, setToDate] = useState(() => currentMonthRange().to);
  const [selectedGroup, setSelectedGroup] = useState('همه');
  const [selectedPersonnel, setSelectedPersonnel] = useState('همه');

  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [modalDetails, setModalDetails] = useState<any | null>(null);

  // Column Selector Modal (تصویر ۲ ارسالی کاربر)
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [columns, setColumns] = useState<ColumnConfig[]>(DEFAULT_COLUMNS);

  const [requests, setRequests] = useState<any[]>([]);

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
    fetch('/api/requests').then(r => r.json()).then(d => {
      if (d.success) setRequests(d.data);
    });
  }, []);

  const generateReport = () => {
    let filtered = [...personnelList];
    if (selectedPersonnel !== 'همه') {
      filtered = filtered.filter(p => p.id === selectedPersonnel);
    }
    if (selectedGroup !== 'همه') {
      filtered = filtered.filter(p => p.groupName === selectedGroup || p.groupId === selectedGroup);
    }

    if (filtered.length === 0) {
      setRecords([]);
      return;
    }

    const data = filtered.map((p) => {
      const pLogs = attendanceLogs.filter(l => l.personnelId === p.id && (!fromDate || normalizeDate(l.date) >= normalizeDate(fromDate)) && (!toDate || normalizeDate(l.date) <= normalizeDate(toDate)));
      const daysCount = new Set(pLogs.filter(l => l.type === 'CHECK_IN').map(l => normalizeDate(l.date))).size;

      const pRequests = requests.filter(r => r.personnelId === p.id && (r.status === 'تایید شده' || r.status === 'تایید') && (!fromDate || normalizeDate(r.startDate) >= normalizeDate(fromDate)) && (!toDate || normalizeDate(r.startDate) <= normalizeDate(toDate)));

      // مرخصی استحقاقی
      let estehgaghiMins = 0;
      pRequests.filter(r => r.type?.includes('استحقاقی')).forEach(r => {
        if (r.type?.includes('ساعتی') && r.startTime && r.endTime) {
          const [sh, sm] = r.startTime.split(':').map(Number);
          const [eh, em] = r.endTime.split(':').map(Number);
          estehgaghiMins += Math.max(0, (eh * 60 + em) - (sh * 60 + sm));
        } else {
          estehgaghiMins += 8 * 60;
        }
      });

      // مرخصی استعلاجی
      let estelajiMins = 0;
      pRequests.filter(r => r.type?.includes('استعلاجی')).forEach(r => {
        estelajiMins += 8 * 60;
      });

      // مرخصی بدون حقوق
      let unpaidMins = 0;
      pRequests.filter(r => r.type?.includes('بدون حقوق')).forEach(r => {
        unpaidMins += 8 * 60;
      });

      // ماموریت
      let missionMins = 0;
      pRequests.filter(r => r.type?.includes('ماموریت')).forEach(r => {
        if (r.type?.includes('ساعتی') && r.startTime && r.endTime) {
          const [sh, sm] = r.startTime.split(':').map(Number);
          const [eh, em] = r.endTime.split(':').map(Number);
          missionMins += Math.max(0, (eh * 60 + em) - (sh * 60 + sm));
        } else {
          missionMins += 8 * 60;
        }
      });

      // اضافه کاری تاییدشده (درخواست‌های مصوب) + وضعیت OVERTIME لاگ‌ها
      let overtimeMins = 0;
      pRequests.filter(r => r.type?.includes('اضافه')).forEach(r => {
        if (r.startTime && r.endTime) {
          const [sh, sm] = r.startTime.split(':').map(Number);
          const [eh, em] = r.endTime.split(':').map(Number);
          if (![sh, sm, eh, em].some(v => isNaN(v))) {
            overtimeMins += Math.max(0, (eh * 60 + em) - (sh * 60 + sm));
          }
        } else {
          overtimeMins += 8 * 60;
        }
      });
      let delayMins = 0;
      let earlyLeaveMins = 0;

      pLogs.forEach(l => {

        if (l.status === 'LATE') delayMins += 15;
        if (l.status === 'EARLY_LEAVE') earlyLeaveMins += 30;
      });

      const toPersian = (str: string | number) => {
        const f = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        return String(str).replace(/[0-9]/g, w => f[parseInt(w)]);
      };

      const formatHM = (mins: number) => {
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return toPersian(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      };

      return {
        id: p.id,
        code: toPersian(p.personnelCode),
        name: `${p.firstName} ${p.lastName}`,
        shiftPresence: daysCount > 0 ? toPersian(`${daysCount * 8}:00`) : '۰۰:۰۰',
        absenceAndShortage: delayMins + earlyLeaveMins > 0 ? formatHM(delayMins + earlyLeaveMins) : '۰۰:۰۰',
        overtime: overtimeMins > 0 ? formatHM(overtimeMins) : '۰۰:۰۰',
        mission: missionMins > 0 ? formatHM(missionMins) : '۰۰:۰۰',
        estehgaghiLeave: estehgaghiMins > 0 ? formatHM(estehgaghiMins) : '۰۰:۰۰',
        estelajiLeave: estelajiMins > 0 ? formatHM(estelajiMins) : '۰۰:۰۰',
        unpaidLeave: unpaidMins > 0 ? formatHM(unpaidMins) : '۰۰:۰۰',
        extraPresence: overtimeMins > 0 ? formatHM(overtimeMins) : '۰۰:۰۰',
        workingDays: toPersian(daysCount),
        absence: daysCount === 0 ? '۱ روز' : '۰۰:۰۰',
        nightShift: p.shiftName?.includes('شب') ? '۰۸:۰۰' : '۰۰:۰۰',
        obligatory: daysCount > 0 ? toPersian(`${daysCount * 8}:00`) : '۰۰:۰۰',
        delay: delayMins > 0 ? formatHM(delayMins) : '۰۰:۰۰',
        earlyLeave: earlyLeaveMins > 0 ? formatHM(earlyLeaveMins) : '۰۰:۰۰',
      };
    });
    setRecords(data);
  };

  useEffect(() => {
    generateReport();
  }, [personnelList, attendanceLogs, requests, selectedPersonnel, selectedGroup]);

  const toggleColumn = (colId: string) => {
    setColumns(cols => cols.map(c => c.id === colId ? { ...c, enabled: !c.enabled } : c));
  };

  const exportExcel = () => {
    const activeCols = columns.filter(c => c.enabled);
    const exportData = records.map(r => {
      const rowObj: Record<string, any> = { 'نام': r.name, 'کد پرسنلی': r.code };
      activeCols.forEach(col => {
        rowObj[col.label] = (r as any)[col.id];
      });
      return rowObj;
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'گزارش کارکرد');
    XLSX.writeFile(wb, `گزارش_کارکرد_${fromDate}_تا_${toDate}.xlsx`);
  };

  const handleDetailsClick = (r: any) => {
    // مورد ۱۰: کلیک روی جزئیات مستقیماً هدایت به گزارش تردد با فیلتر پرسنل انتخابی
    router.push(`/dashboard/reports/traffic?personnelId=${r.id}`);
  };

  const enabledColumns = columns.filter(c => c.enabled);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="text-xs text-slate-400 mb-1">گزارشات / گزارش کارکرد پرسنل</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-purple-600" />
            <span>گزارش جامع کارکرد پرسنل</span>
          </h1>
        </div>

        {/* دکمه‌های دانلود گزارش و چرخ‌دنده تنظیم ستون‌ها (مطابق تصویر ۲) */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setColumnModalOpen(true)}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-all border border-slate-200 dark:border-slate-700 shadow-sm"
            title="انتخاب ستون های گزارش"
          >
            <Settings className="w-4 h-4" />
          </button>
          
          <button
            onClick={exportExcel}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>دانلود گزارش</span>
          </button>
        </div>
      </div>

      {/* Filter Bar (از تاریخ، تا تاریخ، گروه، پرسنل و باتن مشاهده گزارش کارکرد) */}
      <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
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
              inputClass="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-purple-600 dark:text-white"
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
              inputClass="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-purple-600 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              گروه
            </label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              <option value="همه">همه گروه‌ها</option>
              {groups.map((g) => (
                <option key={g.id} value={g.name}>{g.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              پرسنل (مورد ۸: انتخاب پرسنل خاص)
            </label>
            <select
              value={selectedPersonnel}
              onChange={(e) => setSelectedPersonnel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              <option value="همه">همه پرسنل</option>
              {personnelList.map((p) => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.personnelCode})</option>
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
            <span>مشاهده گزارش کارکرد</span>
          </button>
        </div>
      </div>

      {/* Table (ستون‌ها به طور داینامیک بر اساس انتخابگر چرخ‌دنده نمایش داده می‌شوند) */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right whitespace-nowrap">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-800/40">
                <th className="py-3.5 px-4 font-bold">نام</th>
                {enabledColumns.map(col => (
                  <th key={col.id} className="py-3.5 px-3 font-bold text-center">
                    {col.label}
                  </th>
                ))}
                <th className="py-3.5 px-4 font-bold text-center">جزییات تردد</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-bold">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={enabledColumns.length + 2} className="py-12 text-center text-slate-400 font-normal">
                    داده‌ای برای نمایش در این بازه زمانی وجود ندارد (هیچ پرسنل یا ترددی ثبت نشده است).
                  </td>
                </tr>
              ) : (
                records.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{r.name}</td>
                    
                    {enabledColumns.map(col => {
                      const val = (r as any)[col.id];
                      let colorClass = 'text-slate-700 dark:text-slate-200';
                      if (col.id === 'shiftPresence') colorClass = 'text-purple-700 dark:text-purple-300 font-black';
                      if (col.id === 'overtime') colorClass = 'text-emerald-600 font-black';
                      if (col.id === 'absenceAndShortage' || col.id === 'absence') colorClass = 'text-rose-600 font-black';
                      if (col.id === 'mission') colorClass = 'text-blue-600';
                      if (col.id === 'workingDays') colorClass = 'text-slate-900 dark:text-white font-black';

                      return (
                        <td key={col.id} className={`py-3.5 px-3 text-center ${colorClass}`}>
                          {col.id === 'workingDays' ? `${val} روز` : val}
                        </td>
                      );
                    })}

                    {/* دکمه جزییات تردد (مورد ۱۰: هدایت به گزارش تردد پرسنل) */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleDetailsClick(r)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/60 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 rounded-lg text-[11px] font-bold transition-colors"
                        title="مشاهده لاگ‌های دقیق تردد این پرسنل"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>جزییات تردد</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal انتخاب ستون های گزارش (دقیقاً مطابق تصویر ۲ ارسالی کاربر) */}
      {columnModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface dark:bg-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 text-right" dir="rtl">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                انتخاب ستون های گزارش
              </h3>
              <button
                onClick={() => setColumnModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List of Columns with Switches (مطابق تصویر ۲) */}
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pl-1 pr-1">
              {columns.map((col) => (
                <div
                  key={col.id}
                  onClick={() => toggleColumn(col.id)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-purple-50/50 dark:hover:bg-slate-700 border border-slate-100 dark:border-slate-700 cursor-pointer transition-all"
                >
                  {/* Purple Switch Toggle */}
                  <div className="relative inline-flex items-center cursor-pointer">
                    <div className={`w-11 h-6 rounded-full transition-colors ${col.enabled ? 'bg-[#7e22ce]' : 'bg-slate-300 dark:bg-slate-600'}`}>
                      <div className={`w-5 h-5 rounded-full bg-surface shadow-md transform transition-transform duration-200 mt-0.5 mr-0.5 ${col.enabled ? '-translate-x-5' : 'translate-x-0'}`} />
                    </div>
                  </div>

                  {/* Label & Number */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {col.label}
                    </span>
                    <span className="text-xs text-slate-400 font-bold">
                      .{col.order}
                    </span>
                    <GripVertical className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600" />
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Button (مطابق تصویر ۲: تایید با رنگ بنفش) */}
            <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-700 flex justify-end">
              <button
                onClick={() => setColumnModalOpen(false)}
                className="w-full sm:w-auto px-8 py-2.5 bg-[#7e22ce] hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/30 active:scale-95 transition-all"
              >
                تایید
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
