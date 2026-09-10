'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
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
  X
} from 'lucide-react';
import { Shift } from '@/lib/types';

function ShiftsContent() {
  const searchParams = useSearchParams();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<1 | 2>(1);
  const [shiftType, setShiftType] = useState<'SIMPLE' | 'CUSTOM'>('SIMPLE');

  // Form fields
  const [shiftName, setShiftName] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>(['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه']);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('16:30');
  const [hasSecondPeriod, setHasSecondPeriod] = useState(false);
  const [secondStartTime, setSecondStartTime] = useState('17:00');
  const [secondEndTime, setSecondEndTime] = useState('20:30');
  const [breakMinutes, setBreakMinutes] = useState(30);
  const [floatingMinutes, setFloatingMinutes] = useState(15);
  const [customDays, setCustomDays] = useState<number[]>([1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19]);

  const daysOfWeek = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];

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

  useEffect(() => {
    fetchShifts();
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

  const handleSaveShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shiftName.trim()) {
      alert('لطفاً نام شیفت را وارد کنید');
      return;
    }

    try {
      const res = await fetch('/api/shifts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: shiftName,
          type: shiftType,
          daysOfWeek: selectedDays,
          startTime,
          endTime,
          hasSecondPeriod,
          secondStartTime: hasSecondPeriod ? secondStartTime : undefined,
          secondEndTime: hasSecondPeriod ? secondEndTime : undefined,
          breakMinutes,
          floatingMinutes,
          calendarConfigJson: shiftType === 'CUSTOM' ? JSON.stringify({ customDays }) : undefined
        })
      });
      const data = await res.json();
      if (data.success) {
        setModalOpen(false);
        setModalStep(1);
        setShiftName('');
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
        setShifts(shifts.filter(s => s.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = shifts.filter(s =>
    s.name.toLowerCase().includes(searchName.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Top Header & Breadcrumb (کپی دقیق تصویر ۴) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">شیفت ها / لیست شیفت‌ها</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-purple-600" />
            <span>مدیریت شیفت‌های کاری</span>
          </h1>
        </div>

        <button
          onClick={() => {
            setModalStep(1);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>تعریف شیفت جدید</span>
        </button>
      </div>

      {/* Search Bar - کپی دقیق نوار جستجوی تصویر ۴ */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
        <button
          onClick={() => {}}
          className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition-all shrink-0"
        >
          <Search className="w-4 h-4" />
          <span>جستجو</span>
        </button>
        <div className="flex-1">
          <input
            type="text"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            placeholder="نام شیفت"
            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
        </div>
      </div>

      {/* Shifts Table - کپی دقیق جدول تصویر ۴ */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3.5 px-4 font-bold w-16 text-center">#</th>
                <th className="py-3.5 px-4 font-bold">نام شیفت</th>
                <th className="py-3.5 px-4 font-bold">نوع شیفت</th>
                <th className="py-3.5 px-4 font-bold">ساعات کاری</th>
                <th className="py-3.5 px-4 font-bold">روزهای کاری</th>
                <th className="py-3.5 px-4 font-bold text-center w-28">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filtered.map((sh, idx) => (
                <tr key={sh.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-4 px-4 font-mono font-bold text-center text-slate-600 dark:text-slate-300">
                    {idx + 1}
                  </td>
                  <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">
                    {sh.name}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                      sh.type === 'CUSTOM'
                        ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                        : 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                    }`}>
                      {sh.type === 'CUSTOM' ? 'سفارشی (تقویمی)' : 'ساده (هفتگی)'}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-mono font-bold text-purple-700 dark:text-purple-300">
                    {sh.startTime} الی {sh.endTime}
                    {sh.hasSecondPeriod && (
                      <span className="text-slate-500 font-normal mr-2 text-[11px]">
                        + پارت ۲: {sh.secondStartTime} الی {sh.secondEndTime}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-slate-600 dark:text-slate-400">
                    {sh.daysOfWeek.join('، ')}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <button
                      onClick={() => handleDelete(sh.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition-colors"
                      title="حذف شیفت"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {shifts.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <CalendarDays className="w-10 h-10 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    <div className="font-bold text-slate-600 dark:text-slate-300 text-sm">هیچ شیفت کاری تعریف نشده است</div>
                    <button
                      onClick={() => { setModalOpen(true); setModalStep(1); }}
                      className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span>تعریف اولین شیفت کاری</span>
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar - کپی دقیق پایین صفحه تصویر ۴ */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-2">
          <button className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs text-slate-400">
            &gt;
          </button>
          <div className="w-7 h-7 rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold border border-purple-400 flex items-center justify-center text-xs">
            ۱
          </div>
          <button className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs text-slate-400">
            &lt;
          </button>
        </div>
      </div>

      {/* 2-Step Pop-up / Modal for Adding Shift */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-8 max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700 mb-6">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 font-bold text-base">
                <CalendarDays className="w-5 h-5" />
                <span>تعریف شیفت کاری جدید {modalStep === 1 ? '- انتخاب نوع شیفت' : '- تنظیم ساعات و روزها'}</span>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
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
                    className={`p-6 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      shiftType === 'SIMPLE'
                        ? 'border-purple-600 bg-purple-50/60 dark:bg-purple-950/40 shadow-md'
                        : 'border-slate-200 dark:border-slate-700 hover:border-purple-300 bg-white dark:bg-slate-800'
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
                        برای روزهای مشخص هفته با زمان شروع، پایان و امکان پارت دوم کاری (مانند شیفت‌های اداری و فروشگاهی).
                      </p>
                    </div>
                    <div className="mt-4 flex justify-end">
                      {shiftType === 'SIMPLE' && <CheckCircle2 className="w-5 h-5 text-purple-600" />}
                    </div>
                  </div>

                  {/* شیفت سفارشی */}
                  <div
                    onClick={() => setShiftType('CUSTOM')}
                    className={`p-6 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      shiftType === 'CUSTOM'
                        ? 'border-purple-600 bg-purple-50/60 dark:bg-purple-950/40 shadow-md'
                        : 'border-slate-200 dark:border-slate-700 hover:border-purple-300 bg-white dark:bg-slate-800'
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
                        طراحی بر روی تقویم برای شیفت‌های چرخشی، شیفت شب، نگهبانی یا پروژه‌های متغیر ماهانه.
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
                    className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-md shadow-purple-600/20 active:scale-95 transition-all"
                  >
                    <span>مرحله بعد</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: جزئیات شیفت */}
            {modalStep === 2 && (
              <form onSubmit={handleSaveShift} className="space-y-6">
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    نام شیفت <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={shiftName}
                    onChange={(e) => setShiftName(e.target.value)}
                    placeholder="مثال: شیفت اداری ستاد مرکزی یا شیفت عصرگاهی"
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>

                {shiftType === 'SIMPLE' ? (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                        روزهای هفته فعال
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {daysOfWeek.map((day) => {
                          const active = selectedDays.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => toggleDay(day)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                                active
                                  ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                                  : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600'
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                          زمان شروع پارت اول
                        </label>
                        <input
                          type="time"
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-mono font-bold text-slate-900 dark:text-white text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                          زمان پایان پارت اول
                        </label>
                        <input
                          type="time"
                          value={endTime}
                          onChange={(e) => setEndTime(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-mono font-bold text-slate-900 dark:text-white text-center"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-600 space-y-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hasSecondPeriod}
                          onChange={(e) => setHasSecondPeriod(e.target.checked)}
                          className="w-4 h-4 rounded text-purple-600"
                        />
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          فعال‌سازی قسمت دوم روز (شیفت دوتکه)
                        </span>
                      </label>

                      {hasSecondPeriod && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                          <div>
                            <label className="block text-xs text-slate-500 mb-1">زمان شروع پارت دوم</label>
                            <input
                              type="time"
                              value={secondStartTime}
                              onChange={(e) => setSecondStartTime(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-xs font-mono font-bold text-center"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-500 mb-1">زمان پایان پارت دوم</label>
                            <input
                              type="time"
                              value={secondEndTime}
                              onChange={(e) => setSecondEndTime(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-xs font-mono font-bold text-center"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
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
                            className={`py-2 rounded-xl font-mono text-xs font-bold transition-all ${
                              active
                                ? 'bg-purple-700 text-white shadow-sm'
                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-purple-50'
                            }`}
                          >
                            {d}
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ساعت شروع</label>
                        <input
                          type="time"
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border text-xs font-mono text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ساعت پایان</label>
                        <input
                          type="time"
                          value={endTime}
                          onChange={(e) => setEndTime(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border text-xs font-mono text-center"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-700">
                  <div>
                    <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                      شناوری مجاز (دقیقه):
                    </label>
                    <input
                      type="number"
                      value={floatingMinutes}
                      onChange={(e) => setFloatingMinutes(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border text-xs font-mono text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                      زمان ناهار / استراحت (دقیقه):
                    </label>
                    <input
                      type="number"
                      value={breakMinutes}
                      onChange={(e) => setBreakMinutes(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border text-xs font-mono text-center"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setModalStep(1)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    بازگشت به مرحله قبل
                  </button>
                  <button
                    type="submit"
                    className="px-8 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-all"
                  >
                    ثبت نهایی شیفت در دیتابیس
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
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">در حال بارگذاری صفحه شیفت‌ها...</div>}>
      <ShiftsContent />
    </Suspense>
  );
}
