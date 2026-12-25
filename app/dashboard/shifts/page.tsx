'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CalendarDays,
  Plus,
  Search,
  Trash2,
  Edit2,
  Clock,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  X,
  AlertTriangle,
  Building2,
  ChevronDown,
  ChevronUp,
  Sliders,
  Moon
} from 'lucide-react';
import { Shift } from '@/lib/types';

function TimePicker24({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  const parts = (value || '08:00').split(':');
  const h = parts[0] ? parts[0].padStart(2, '0') : '08';
  const m = parts[1] ? parts[1].padStart(2, '0') : '00';

  return (
    <div>
      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
        {label}
      </label>
      <div className="flex items-center justify-center gap-3 bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl p-2.5" dir="ltr">
        {/* ستون اول سمت چپ: ساعت ۰۰ تا ۲۳ */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">ساعت</span>
          <select
            value={h}
            onChange={(e) => onChange(`${e.target.value.padStart(2, '0')}:${m}`)}
            className="px-2.5 py-1.5 bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-bold text-purple-700 dark:text-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-600 cursor-pointer text-center"
            title="ساعت (۰۰ تا ۲۳)"
          >
            {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map((hour) => (
              <option key={hour} value={hour}>
                {hour}
              </option>
            ))}
          </select>
        </div>

        <span className="text-base font-bold text-slate-400">:</span>

        {/* ستون دوم سمت راست: دقیقه ۰۰ تا ۵۹ */}
        <div className="flex items-center gap-1.5">
          <select
            value={m}
            onChange={(e) => onChange(`${h}:${e.target.value.padStart(2, '0')}`)}
            className="px-2.5 py-1.5 bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-bold text-purple-700 dark:text-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-600 cursor-pointer text-center"
            title="دقیقه (۰۰ تا ۵۹)"
          >
            {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map((min) => (
              <option key={min} value={min}>
                {min}
              </option>
            ))}
          </select>
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">دقیقه</span>
        </div>
      </div>
    </div>
  );
}

const Time24Selector = TimePicker24;

// سلکتور زمان فشرده داخل سلول‌های جدول شیفت هفتگی (چپ: ساعت ۰۰ تا ۲۳ | راست: دقیقه ۰۰ تا ۵۵)
function CellTimeInput({
  value,
  onChange,
  disabled
}: {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}) {
  const parts = (value || '08:00').split(':');
  const h = parts[0] ? parts[0].padStart(2, '0') : '08';
  const m = parts[1] ? parts[1].padStart(2, '0') : '00';

  return (
    <div
      className={`relative flex items-center justify-between px-2.5 py-1.5 rounded-xl border transition-colors ${
        disabled
          ? 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 opacity-40 cursor-not-allowed'
          : 'bg-surface dark:bg-slate-800 border-slate-200 dark:border-slate-600 hover:border-purple-400 focus-within:ring-2 focus-within:ring-purple-600 shadow-sm'
      }`}
    >
      <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0 mr-1.5" />
      <div className="flex items-center gap-1.5 text-xs font-bold" dir="ltr">
        {/* ستون چپ: ساعت (۰۰ الی ۲۳) */}
        <select
          disabled={disabled}
          aria-label="ساعت (۰۰ تا ۲۳)"
          value={h}
          onChange={(e) => onChange(`${e.target.value.padStart(2, '0')}:${m}`)}
          className="bg-transparent text-purple-700 dark:text-purple-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 rounded cursor-pointer p-0 text-center font-bold"
          title="ساعت (۰۰ تا ۲۳)"
        >
          {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map((hour) => (
            <option key={hour} value={hour} className="dark:bg-slate-800 text-slate-900 dark:text-white">
              {hour}
            </option>
          ))}
        </select>
        <span className="text-slate-400 font-bold" aria-hidden="true">:</span>
        <select
          disabled={disabled}
          aria-label="دقیقه (۰۰ تا ۵۹)"
          value={m}
          onChange={(e) => onChange(`${h}:${e.target.value.padStart(2, '0')}`)}
          className="bg-transparent text-purple-700 dark:text-purple-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 rounded cursor-pointer p-0 text-center font-bold"
          title="دقیقه (۰۰ تا ۵۹)"
        >
          {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map((min) => (
            <option key={min} value={min} className="dark:bg-slate-800 text-slate-900 dark:text-white">
              {min}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function ShiftsContent() {
  const searchParams = useSearchParams();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState('');
  const [workplaceCount, setWorkplaceCount] = useState<number | null>(null);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<1 | 2>(1);
  const [editShiftId, setEditShiftId] = useState<string | null>(null);
  const [shiftType, setShiftType] = useState<'SIMPLE' | 'CUSTOM'>('SIMPLE');

  // Form fields
  const [shiftName, setShiftName] = useState('');
  const [shiftYear, setShiftYear] = useState('۱۴۰۵');
  const [dailyOvertimeLimitMinutes, setDailyOvertimeLimitMinutes] = useState(120);
  const [seasonalMode, setSeasonalMode] = useState<'ALL' | 'H1' | 'H2' | 'CUSTOM'>('ALL');
  const [seasonalFromMonth, setSeasonalFromMonth] = useState('فروردین');
  const [seasonalToMonth, setSeasonalToMonth] = useState('شهریور');

  const [weeklySchedule, setWeeklySchedule] = useState([
    { day: 'شنبه', active: true, startTime: '08:00', endTime: '16:30', hasSecond: false, secondStartTime: '17:00', secondEndTime: '20:30' },
    { day: 'یکشنبه', active: true, startTime: '08:00', endTime: '16:30', hasSecond: false, secondStartTime: '17:00', secondEndTime: '20:30' },
    { day: 'دوشنبه', active: true, startTime: '08:00', endTime: '16:30', hasSecond: false, secondStartTime: '17:00', secondEndTime: '20:30' },
    { day: 'سه شنبه', active: true, startTime: '08:00', endTime: '16:30', hasSecond: false, secondStartTime: '17:00', secondEndTime: '20:30' },
    { day: 'چهارشنبه', active: true, startTime: '08:00', endTime: '16:30', hasSecond: false, secondStartTime: '17:00', secondEndTime: '20:30' },
    { day: 'پنج‌شنبه', active: true, startTime: '08:00', endTime: '13:00', hasSecond: false, secondStartTime: '14:00', secondEndTime: '17:00' },
    { day: 'جمعه', active: false, startTime: '08:00', endTime: '16:30', hasSecond: false, secondStartTime: '17:00', secondEndTime: '20:30' },
  ]);

  const [selectedDays, setSelectedDays] = useState<string[]>(['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه']);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('16:30');
  
  // 2nd Period
  const [hasSecondPeriod, setHasSecondPeriod] = useState(false);
  const [secondStartTime, setSecondStartTime] = useState('17:00');
  const [secondEndTime, setSecondEndTime] = useState('20:30');
  
  // 3rd Period (Night Shift)
  const [hasThirdPeriod, setHasThirdPeriod] = useState(false);
  const [thirdStartTime, setThirdStartTime] = useState('22:00');
  const [thirdEndTime, setThirdEndTime] = useState('06:00');

  const [breakMinutes, setBreakMinutes] = useState(30);
  const [floatingMinutes, setFloatingMinutes] = useState(15);
  const [customDays, setCustomDays] = useState<number[]>([1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19]);

  // Advanced Shift Settings (تصویر ۴ و تصویر ۱)
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [overtimeStartMinutes, setOvertimeStartMinutes] = useState(0);
  const [overtimeMidMinutes, setOvertimeMidMinutes] = useState(0);
  const [overtimeEndMinutes, setOvertimeEndMinutes] = useState(60);
  const [allowedDelayMinutes, setAllowedDelayMinutes] = useState(10);
  const [allowedEarlyLeaveMinutes, setAllowedEarlyLeaveMinutes] = useState(5);
  const [floatingPreShiftMinutes, setFloatingPreShiftMinutes] = useState(15);

  const daysOfWeek = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];
  const allMonths = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];

  const fetchShifts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/shifts');
      const data = await res.json();
      if (data.success) {
        setShifts(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const checkWorkplaces = async () => {
    try {
      const res = await fetch('/api/workplaces');
      const data = await res.json();
      if (data.success && data.data) {
        setWorkplaceCount(data.data.length);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchShifts();
    checkWorkplaces();
    if (searchParams.get('create') === '1') {
      setModalOpen(true);
      setModalStep(1);
    }
  }, [searchParams]);

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const toggleCustomDay = (dayNum: number) => {
    if (customDays.includes(dayNum)) {
      setCustomDays(customDays.filter(d => d !== dayNum));
    } else {
      setCustomDays([...customDays, dayNum]);
    }
  };

  const handleOpenCreateModal = () => {
    if (workplaceCount === 0) {
      alert('هشدار پیش‌نیاز: برای تعریف شیفت کاری، ابتدا باید حداقل یک محل کار در سیستم ثبت کنید.');
      return;
    }
    setEditShiftId(null);
    setShiftName('');
    setShiftType('SIMPLE');
    setModalOpen(true);
    setModalStep(1);
  };

  const handleOpenEditModal = (sh: Shift) => {
    setEditShiftId(sh.id);
    setShiftName(sh.name);
    setShiftType(sh.type as 'SIMPLE' | 'CUSTOM');
    
    if (sh.type === 'SIMPLE') {
      // Setup simple shift data
      if (sh.daysOfWeek) setSelectedDays(sh.daysOfWeek);
      setStartTime(sh.startTime);
      setEndTime(sh.endTime);
      setHasSecondPeriod(sh.hasSecondPeriod || false);
      if (sh.secondStartTime) setSecondStartTime(sh.secondStartTime);
      if (sh.secondEndTime) setSecondEndTime(sh.secondEndTime);
      setHasThirdPeriod(sh.hasThirdPeriod || false);
      if (sh.thirdStartTime) setThirdStartTime(sh.thirdStartTime);
      if (sh.thirdEndTime) setThirdEndTime(sh.thirdEndTime);
    }
    
    setModalOpen(true);
    setModalStep(2);
  };

  const handleSaveShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shiftName.trim()) {
      alert('لطفاً نام شیفت را وارد کنید');
      return;
    }

    const activeDays = weeklySchedule.filter(w => w.active).map(w => w.day);

    try {
      const payload: any = {
        name: shiftName,
        type: shiftType,
        daysOfWeek: shiftType === 'SIMPLE' ? activeDays : selectedDays,
        startTime: weeklySchedule[0]?.startTime || startTime,
        endTime: weeklySchedule[0]?.endTime || endTime,
        hasSecondPeriod: weeklySchedule.some(w => w.hasSecond),
        secondStartTime: weeklySchedule.find(w => w.hasSecond)?.secondStartTime || secondStartTime,
        secondEndTime: weeklySchedule.find(w => w.hasSecond)?.secondEndTime || secondEndTime,
        hasThirdPeriod,
        thirdStartTime: hasThirdPeriod ? thirdStartTime : undefined,
        thirdEndTime: hasThirdPeriod ? thirdEndTime : undefined,
        breakMinutes,
        floatingMinutes,
        calendarConfigJson: JSON.stringify({
          shiftYear,
          seasonalMode,
          seasonalFromMonth,
          seasonalToMonth,
          dailyOvertimeLimitMinutes,
          weeklySchedule,
          customDays: shiftType === 'CUSTOM' ? customDays : undefined
        }),
        overtimeStartMinutes,
        overtimeMidMinutes,
        overtimeEndMinutes: dailyOvertimeLimitMinutes,
        allowedDelayMinutes,
        allowedEarlyLeaveMinutes,
        floatingPreShiftMinutes
      };
      
      if (editShiftId) {
        payload.id = editShiftId;
      }

      const res = await fetch('/api/shifts', {
        method: editShiftId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setModalOpen(false);
        setModalStep(1);
        setShiftName('');
        setEditShiftId(null);
        fetchShifts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این شیفت اطمینان دارید؟')) return;
    try {
      const res = await fetch(`/api/shifts?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchShifts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredShifts = shifts.filter(s => s.name.toLowerCase().includes(searchName.toLowerCase()));

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* Prerequisite Alert Banner */}
      {workplaceCount === 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-800 dark:text-amber-300 text-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
            <div>
              <span className="font-bold">پیش‌نیاز تعریف شیفت: </span>
              <span>هنوز هیچ محل کاری ثبت نشده است. لطفاً ابتدا محل کار شرکت را ثبت کنید تا شیفت‌ها به درستی به آن متصل شوند.</span>
            </div>
          </div>
          <Link
            href="/dashboard/workplaces/new"
            className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-xl shrink-0 shadow-sm"
          >
            ثبت محل کار
          </Link>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-purple-700 dark:text-purple-400" />
            <span>مدیریت شیفت‌های کاری</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            تعریف ساعات ورود و خروج با فرمت رسمی ۲۴ ساعته (بدون AM/PM)، شیفت‌های دو یا سه پارت، شیفت شب و تنظیمات پیشرفته
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex shrink-0 whitespace-nowrap items-center gap-2 px-5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 active:scale-95 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>تعریف شیفت جدید</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-surface dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
          <input
            type="text"
            placeholder="جستجوی نام شیفت..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            className="w-full pr-9 pl-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-600"
          />
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-bold">
          تعداد کل شیفت‌ها: {shifts.length}
        </div>
      </div>

      {/* Shifts Table */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold">
              <tr>
                <th className="py-3.5 px-4">ردیف</th>
                <th className="py-3.5 px-4">نام شیفت</th>
                <th className="py-3.5 px-4">نوع شیفت</th>
                <th className="py-3.5 px-4">ساعات کاری (فرمت ۲۴ ساعته)</th>
                <th className="py-3.5 px-4">روزهای کاری فعال</th>
                <th className="py-3.5 px-4 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredShifts.map((sh, idx) => (
                <tr key={sh.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-4 px-4 font-bold text-slate-400">
                    {idx + 1}
                  </td>
                  <td className="py-4 px-4 font-bold text-slate-900 dark:text-white min-w-[11rem] leading-6">
                    {sh.name}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                      sh.type === 'CUSTOM'
                        ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                        : 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                    }`}>
                      {sh.type === 'CUSTOM' ? 'سفارشی (تقویمی)' : 'ساده (هفتگی)'}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-bold text-purple-700 dark:text-purple-300 whitespace-nowrap">
                    <div>پارت ۱: {sh.startTime} الی {sh.endTime}</div>
                    {sh.hasSecondPeriod && (
                      <div className="text-slate-500 font-normal text-[11px] mt-0.5">
                        پارت ۲: {sh.secondStartTime} الی {sh.secondEndTime}
                      </div>
                    )}
                    {sh.hasThirdPeriod && (
                      <div className="text-indigo-600 font-normal text-[11px] mt-0.5">
                        پارت ۳ (شب): {sh.thirdStartTime} الی {sh.thirdEndTime}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4 text-slate-600 dark:text-slate-400 min-w-[12rem] leading-6">
                    {sh.daysOfWeek?.join('، ') || '---'}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button aria-label="ویرایش شیفت"
                        onClick={() => handleOpenEditModal(sh)}
                        className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg transition-colors"
                        title="ویرایش شیفت"
                      >
                        <Edit2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button aria-label="حذف شیفت"
                        onClick={() => handleDelete(sh.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition-colors"
                        title="حذف شیفت"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {shifts.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <CalendarDays className="w-10 h-10 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    <div className="font-bold text-slate-600 dark:text-slate-300 text-sm">هیچ شیفت کاری تعریف نشده است</div>
                    <button
                      onClick={handleOpenCreateModal}
                      className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>تعریف اولین شیفت کاری</span>
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Adding Shift */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5">
          <div role="dialog" aria-modal="true" className="bg-surface dark:bg-slate-800 rounded-3xl p-5 sm:p-8 max-w-5xl w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 max-h-[92vh] overflow-y-auto" dir="rtl">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700 mb-6">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 font-bold text-base">
                <CalendarDays className="w-5 h-5" />
                <span>{editShiftId ? 'ویرایش شیفت کاری' : 'تعریف شیفت کاری جدید'} {modalStep === 1 ? '- انتخاب نوع شیفت' : '- تنظیم ساعات و روزها'}</span>
              </div>
              <button aria-label="بستن"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Step 1: انتخاب شیفت ساده یا سفارشی */}
            {modalStep === 1 && (
              <div className="space-y-6">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  نوع شیفت کاری مورد نظر خود را مشخص کنید:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* شیفت ساده */}
                  <div
                    onClick={() => setShiftType('SIMPLE')}
                    className={`p-6 rounded-2xl border-2 cursor-pointer transition-colors flex flex-col justify-between ${
                      shiftType === 'SIMPLE'
                        ? 'border-purple-600 bg-purple-50/60 dark:bg-purple-950/40 shadow-md'
                        : 'border-slate-200 dark:border-slate-700 hover:border-purple-300 bg-surface dark:bg-slate-800'
                    }`}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 flex items-center justify-center mb-3 font-bold">
                        <Clock className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                        شیفت ساده (هفتگی)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        برای روزهای مشخص هفته با زمان شروع، پایان، امکان پارت دوم و پارت سوم (شیفت شب).
                      </p>
                    </div>
                    <div className="mt-4 flex justify-end">
                      {shiftType === 'SIMPLE' && <CheckCircle2 className="w-5 h-5 text-purple-600" />}
                    </div>
                  </div>

                  {/* شیفت سفارشی */}
                  <div
                    onClick={() => setShiftType('CUSTOM')}
                    className={`p-6 rounded-2xl border-2 cursor-pointer transition-colors flex flex-col justify-between ${
                      shiftType === 'CUSTOM'
                        ? 'border-purple-600 bg-purple-50/60 dark:bg-purple-950/40 shadow-md'
                        : 'border-slate-200 dark:border-slate-700 hover:border-purple-300 bg-surface dark:bg-slate-800'
                    }`}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 flex items-center justify-center mb-3 font-bold">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                        شیفت سفارشی (تقویمی)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        طراحی بر روی تقویم برای شیفت‌های چرخشی، نگهبانی یا پروژه‌های متغیر ماهانه.
                      </p>
                    </div>
                    <div className="mt-4 flex justify-end">
                      {shiftType === 'CUSTOM' && <CheckCircle2 className="w-5 h-5 text-purple-600" />}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setModalStep(2)}
                    className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-md shadow-purple-600/20 active:scale-95 transition-colors"
                  >
                    <span>مرحله بعد</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: جزئیات شیفت و تنظیمات پیشرفته (مطابق دقیق تصویر ۱ ارسالی کاربر) */}
            {modalStep === 2 && (
              <form onSubmit={handleSaveShift} className="space-y-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end bg-slate-50/60 dark:bg-slate-800/30 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      نام شیفت <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={shiftName}
                      onChange={(e) => setShiftName(e.target.value)}
                      placeholder="مثال: شیفت اداری مرکزی"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 shadow-sm"
                    />
                  </div>

                  {/* سال شیفت (تصویر ۱ - ستون راست) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      سال شیفت
                    </label>
                    <select
                      value={shiftYear}
                      onChange={(e) => setShiftYear(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 shadow-sm text-center"
                    >
                      <option value="۱۴۰۴">۱۴۰۴</option>
                      <option value="۱۴۰۵">۱۴۰۵</option>
                      <option value="۱۴۰۶">۱۴۰۶</option>
                      <option value="۱۴۰۷">۱۴۰۷</option>
                    </select>
                  </div>

                  {/* زمان شناوری (تصویر ۱ - ستون وسط) */}
                  <div>
                    <div className="flex items-center gap-1 mb-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        زمان شناوری
                      </label>
                      <span className="text-[11px] text-slate-400 cursor-help" title="میزان انعطاف در ساعت ورود و خروج">
                        ❓
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        value={floatingMinutes}
                        onChange={(e) => setFloatingMinutes(Number(e.target.value))}
                        className="w-full pl-12 pr-3.5 py-2.5 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 shadow-sm text-center"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 font-bold pointer-events-none">
                        دقیقه
                      </span>
                    </div>
                  </div>

                  {/* سقف اضافه کاری روزانه (تصویر ۱ - ستون چپ) */}
                  <div>
                    <div className="flex items-center gap-1 mb-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        سقف اضافه کاری روزانه
                      </label>
                      <span className="text-[11px] text-slate-400 cursor-help" title="حداکثر دقیقه مجاز اضافه کاری در طول روز">
                        ❓
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        value={dailyOvertimeLimitMinutes}
                        onChange={(e) => setDailyOvertimeLimitMinutes(Number(e.target.value))}
                        className="w-full pl-12 pr-3.5 py-2.5 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 shadow-sm text-center"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 font-bold pointer-events-none">
                        دقیقه
                      </span>
                    </div>
                  </div>
                </div>

                {/* دکمه بازشونده تنظیمات پیشرفته (مطابق تصویر ۱: + تنظیمات پیشرفته) */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900/60 p-0.5" aria-hidden="true" />
                    <span>تنظیمات پیشرفته {showAdvanced ? '(بستن)' : ''}</span>
                  </button>

                  {showAdvanced && (
                    <div className="mt-3 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4 animate-in fade-in">
                      {/* بازه فصلی شیفت (مورد ۳ درخواست کاربر: مشخص کردن از چه ماه تا چه ماهی) */}
                      <div>
                        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                          دوره و فصول اعمال شیفت کاری (شیفت‌های فصلی یا ۶ ماهه)
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => setSeasonalMode('ALL')}
                            className={`p-2.5 rounded-xl font-bold border transition-colors text-center ${
                              seasonalMode === 'ALL'
                                ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                                : 'bg-surface dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            تمام طول سال (۱۲ ماه)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSeasonalMode('H1');
                              setSeasonalFromMonth('فروردین');
                              setSeasonalToMonth('شهریور');
                            }}
                            className={`p-2.5 rounded-xl font-bold border transition-colors text-center ${
                              seasonalMode === 'H1'
                                ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                                : 'bg-surface dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            ۶ ماه اول (بهار و تابستان)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSeasonalMode('H2');
                              setSeasonalFromMonth('مهر');
                              setSeasonalToMonth('اسفند');
                            }}
                            className={`p-2.5 rounded-xl font-bold border transition-colors text-center ${
                              seasonalMode === 'H2'
                                ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                                : 'bg-surface dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            ۶ ماه دوم (پاییز و زمستان)
                          </button>
                          <button
                            type="button"
                            onClick={() => setSeasonalMode('CUSTOM')}
                            className={`p-2.5 rounded-xl font-bold border transition-colors text-center ${
                              seasonalMode === 'CUSTOM'
                                ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                                : 'bg-surface dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            بازه دلخواه ماه‌ها
                          </button>
                        </div>

                        {seasonalMode === 'CUSTOM' && (
                          <div className="grid grid-cols-2 gap-3 mt-3 p-3 bg-surface dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                            <div>
                              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">از ماه:</span>
                              <select
                                value={seasonalFromMonth}
                                onChange={(e) => setSeasonalFromMonth(e.target.value)}
                                className="w-full p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs font-bold border"
                              >
                                {allMonths.map(m => <option key={m} value={m}>{m}</option>)}
                              </select>
                            </div>
                            <div>
                              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">تا ماه:</span>
                              <select
                                value={seasonalToMonth}
                                onChange={(e) => setSeasonalToMonth(e.target.value)}
                                className="w-full p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs font-bold border"
                              >
                                {allMonths.map(m => <option key={m} value={m}>{m}</option>)}
                              </select>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* سایر تنظیمات تلرانس و ناهار */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                            زمان ناهار / استراحت (دقیقه)
                          </label>
                          <input
                            type="number"
                            value={breakMinutes}
                            onChange={(e) => setBreakMinutes(Number(e.target.value))}
                            className="w-full p-2 bg-surface dark:bg-slate-800 rounded-xl border text-xs text-center font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                            تاخیر مجاز ورود (دقیقه)
                          </label>
                          <input
                            type="number"
                            value={allowedDelayMinutes}
                            onChange={(e) => setAllowedDelayMinutes(Number(e.target.value))}
                            className="w-full p-2 bg-surface dark:bg-slate-800 rounded-xl border text-xs text-center font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                            تعجیل مجاز خروج (دقیقه)
                          </label>
                          <input
                            type="number"
                            value={allowedEarlyLeaveMinutes}
                            onChange={(e) => setAllowedEarlyLeaveMinutes(Number(e.target.value))}
                            className="w-full p-2 bg-surface dark:bg-slate-800 rounded-xl border text-xs text-center font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                            شناوری قبل شیفت (دقیقه)
                          </label>
                          <input
                            type="number"
                            value={floatingPreShiftMinutes}
                            onChange={(e) => setFloatingPreShiftMinutes(Number(e.target.value))}
                            className="w-full p-2 bg-surface dark:bg-slate-800 rounded-xl border text-xs text-center font-bold"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* جدول شیفت ساده (شنبه تا جمعه) مطابق تصویر ۱ ارسالی */}
                {shiftType === 'SIMPLE' ? (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-center whitespace-nowrap">
                        <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                          <tr>
                            <th className="py-3 px-3 text-right">
                              <span className="sr-only">انتخاب همه</span>
                            </th>
                            <th className="py-3 px-4 text-right">روز کاری</th>
                            <th className="py-3 px-3 min-w-[120px]">زمان شروع</th>
                            <th className="py-3 px-3 min-w-[120px]">زمان پایان</th>
                            <th className="py-3 px-3">قسمت دوم روز</th>
                            <th className="py-3 px-3 min-w-[120px]">زمان شروع</th>
                            <th className="py-3 px-3 min-w-[120px]">زمان پایان</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 bg-surface dark:bg-slate-900">
                          {weeklySchedule.map((row, idx) => (
                            <tr key={row.day} className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${!row.active ? 'opacity-40 bg-slate-50/40 dark:bg-slate-900/30' : ''}`}>
                              {/* تیک فعال/غیرفعال بودن روز */}
                              <td className="py-3 px-3 text-right">
                                <input
                                  type="checkbox"
                                  checked={row.active}
                                  onChange={(e) => {
                                    const updated = [...weeklySchedule];
                                    updated[idx].active = e.target.checked;
                                    setWeeklySchedule(updated);
                                  }}
                                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 cursor-pointer"
                                />
                              </td>

                              {/* نام روز کاری */}
                              <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200 text-right">
                                {row.day}
                              </td>

                              {/* زمان شروع پارت اول */}
                              <td className="py-3 px-3">
                                <CellTimeInput
                                  disabled={!row.active}
                                  value={row.startTime}
                                  onChange={(v) => {
                                    const updated = [...weeklySchedule];
                                    updated[idx].startTime = v;
                                    setWeeklySchedule(updated);
                                  }}
                                />
                              </td>

                              {/* زمان پایان پارت اول */}
                              <td className="py-3 px-3">
                                <CellTimeInput
                                  disabled={!row.active}
                                  value={row.endTime}
                                  onChange={(v) => {
                                    const updated = [...weeklySchedule];
                                    updated[idx].endTime = v;
                                    setWeeklySchedule(updated);
                                  }}
                                />
                              </td>

                              {/* چک‌باکس قسمت دوم روز */}
                              <td className="py-3 px-3">
                                <input
                                  type="checkbox"
                                  disabled={!row.active}
                                  checked={row.hasSecond}
                                  onChange={(e) => {
                                    const updated = [...weeklySchedule];
                                    updated[idx].hasSecond = e.target.checked;
                                    setWeeklySchedule(updated);
                                  }}
                                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 cursor-pointer disabled:opacity-40"
                                />
                              </td>

                              {/* زمان شروع قسمت دوم */}
                              <td className="py-3 px-3">
                                <CellTimeInput
                                  disabled={!row.active || !row.hasSecond}
                                  value={row.secondStartTime}
                                  onChange={(v) => {
                                    const updated = [...weeklySchedule];
                                    updated[idx].secondStartTime = v;
                                    setWeeklySchedule(updated);
                                  }}
                                />
                              </td>

                              {/* زمان پایان قسمت دوم */}
                              <td className="py-3 px-3">
                                <CellTimeInput
                                  disabled={!row.active || !row.hasSecond}
                                  value={row.secondEndTime}
                                  onChange={(v) => {
                                    const updated = [...weeklySchedule];
                                    updated[idx].secondEndTime = v;
                                    setWeeklySchedule(updated);
                                  }}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  /* شیفت تقویمی سفارشی */
                  <div className="space-y-4">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      تقویم انتخاب روزهای کاری ماه (شهریور ۱۴۰۵)
                    </label>
                    <div className="grid grid-cols-7 gap-2 p-3 bg-slate-50 dark:bg-slate-700/40 rounded-2xl border border-slate-200 dark:border-slate-600 text-center text-xs">
                      {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
                        const active = customDays.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleCustomDay(d)}
                            className={`py-2 rounded-xl text-xs font-bold transition-colors ${
                              active
                                ? 'bg-purple-700 text-white shadow-sm'
                                : 'bg-surface dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-purple-50 dark:hover:bg-purple-900/30'
                            }`}
                          >
                            {d}
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Time24Selector
                        label="ساعت شروع (۰۰ تا ۲۳)"
                        value={startTime}
                        onChange={setStartTime}
                      />
                      <Time24Selector
                        label="ساعت پایان (۰۰ تا ۲۳)"
                        value={endTime}
                        onChange={setEndTime}
                      />
                    </div>
                  </div>
                )}

                {/* دکمه‌های پایین فرم (مطابق تصویر ۱: بازگشت | ساختن تقویم) */}
                <div className="pt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setModalStep(1)}
                    className="px-6 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    بازگشت
                  </button>
                  <button
                    type="submit"
                    className="px-8 py-2.5 bg-[#7e22ce] hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/30 active:scale-95 transition-colors"
                  >
                    ساختن تقویم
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

export default function ShiftsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">در حال بارگذاری صفحه شیفت‌ها…</div>}>
      <ShiftsContent />
    </Suspense>
  );
}
