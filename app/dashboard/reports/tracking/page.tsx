'use client';

import { today, normalizeDate } from '@/lib/request-rules';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Navigation,
  MapPin,
  Clock,
  Eye,
  X
} from 'lucide-react';

const WorkplaceMap = dynamic(() => import('@/components/WorkplaceMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-80 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-xs text-slate-400">
      در حال آماده‌سازی نقشه رهگیری پرسنل…
    </div>
  ),
});

export default function TrackingReportPage() {
  const [date, setDate] = useState(today);
  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);
  const [workplaces, setWorkplaces] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [trackingModal, setTrackingModal] = useState<any | null>(null);

  useEffect(() => {
    fetch('/api/personnel').then(r => r.json()).then(d => {
      if (d.success) setPersonnelList(d.data);
    });
    fetch('/api/attendance').then(r => r.json()).then(d => {
      if (d.success) setAttendanceLogs(d.data);
    });
    fetch('/api/workplaces').then(r => r.json()).then(d => {
      if (d.success) setWorkplaces(d.data);
    });
  }, []);

  const calculateDuration = (checkIn?: string, checkOut?: string) => {
    if (!checkIn || !checkOut) return '۰۰:۰۰';
    const [h1, m1] = checkIn.split(':').map(Number);
    const [h2, m2] = checkOut.split(':').map(Number);
    if (isNaN(h1) || isNaN(m1) || isNaN(h2) || isNaN(m2)) return '۰۰:۰۰';
    let diffMin = (h2 * 60 + m2) - (h1 * 60 + m1);
    if (diffMin < 0) diffMin = 0;
    const hours = Math.floor(diffMin / 60).toString().padStart(2, '0');
    const mins = (diffMin % 60).toString().padStart(2, '0');
    return `${hours}:${mins}`;
  };

  const generateReport = () => {
    if (personnelList.length === 0) {
      setRecords([]);
      return;
    }

    const recs = personnelList.map((p) => {
      const logs = attendanceLogs.filter(a => a.personnelId === p.id && (!date || a.date === date));
      const hasLogs = logs.length > 0;
      const wp = workplaces.find(w => w.id === p.workplaceId || w.name === p.workplaceName);
      return {
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        totalPresence: hasLogs ? calculateDuration(logs[0].checkIn, logs[0].checkOut) : '۰۰:۰۰',
        pointsCount: hasLogs ? (logs[0].checkOut ? 2 : 1) : 0,
        lastLocation: p.workplaceName || 'محل کار ثبت‌نشده',
        latitude: wp?.latitude || 35.6892,
        longitude: wp?.longitude || 51.3890,
        radius: wp?.radiusMeters || 100,
        lastTime: hasLogs ? (logs[0].checkOut || logs[0].checkIn || '--:--') : 'ثبت‌نشده'
      };
    });
    setRecords(recs);
  };

  useEffect(() => {
    generateReport();
  }, [personnelList, attendanceLogs, workplaces, date]);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-400 mb-1">گزارشات / رهگیری</div>
        <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Navigation className="w-5 h-5 text-purple-600" />
          <span>گزارش رهگیری و پایش مسیر پرسنل</span>
        </h1>
      </div>

      {/* Filter Bar (عناصر درخواستی: تاریخ و دکمه مشاهده گزارش) */}
      <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-end gap-4">
        <div className="flex-1 w-full sm:w-auto max-w-xs">
          <label htmlFor="tracking-date" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            تاریخ
          </label>
          <DatePicker
            id="tracking-date"
            value={date.replaceAll('-', '/')}
            onChange={(d: any) => setDate(normalizeDate(d?.format('YYYY-MM-DD')))}
            calendar={persian}
            locale={persian_fa}
            format="YYYY/MM/DD"
            calendarPosition="bottom-right"
            inputClass="form-control text-center font-bold"
          />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 sm:pb-3">گزارش با تغییر تاریخ به‌روز می‌شود.</p>
      </div>

      {/* Table (ستون‌های دقیق درخواستی: نام | مجموع حضور | رهگیری پرسنل) */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3.5 px-4 font-bold">نام</th>
                <th className="py-3.5 px-4 font-bold">مجموع حضور</th>
                <th className="py-3.5 px-4 font-bold text-center w-48">رهگیری پرسنل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-slate-500 dark:text-slate-400">
                    مسیری برای رهگیری در این تاریخ یافت نشد (پرسنلی تعریف نشده یا ترددی ثبت نگردیده است).
                  </td>
                </tr>
              ) : (
                records.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {r.name}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-purple-700 dark:text-purple-300">
                      {r.totalPresence} ساعت
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => setTrackingModal(r)}
                        type="button"
                        className="inline-flex whitespace-nowrap items-center gap-1.5 px-3 py-1.5 bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 rounded-xl font-bold text-xs hover:bg-purple-100 transition-colors border border-purple-200 dark:border-purple-800"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>مشاهده مسیر و نقاط</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Map Modal for Tracking */}
      {trackingModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" className="bg-surface dark:bg-slate-800 rounded-3xl p-6 max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300 font-bold text-sm">
                <Navigation className="w-4 h-4" />
                <span>نقشه نقاط تردد و رهگیری: {trackingModal.name}</span>
              </div>
              <button aria-label="بستن" onClick={() => setTrackingModal(null)} className="text-slate-400">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="h-80 w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
              <WorkplaceMap
                latitude={trackingModal.latitude || 35.6892}
                longitude={trackingModal.longitude || 51.3890}
                radius={trackingModal.radius || 100}
                onLocationChange={() => {}}
              />
            </div>

            <div className="flex flex-wrap gap-2 justify-between items-center text-xs text-slate-500 dark:text-slate-400 pt-2">
              <span>تعداد نقاط ثبت شده: {trackingModal.pointsCount} نقطه</span>
              <span>آخرین ثبت موقعیت: {trackingModal.lastTime} ({trackingModal.lastLocation})</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
