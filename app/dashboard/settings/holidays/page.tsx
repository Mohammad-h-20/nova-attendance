'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  Search,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { Holiday } from '@/lib/types';

export default function HolidaysPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);

  // تعریف تعطیلات جدید
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('1405/06/25');
  const [newMonth, setNewMonth] = useState('شهریور');
  const [newYear, setNewYear] = useState('1405');

  // فیلتر لیست تعطیلات
  const [filterMonth, setFilterMonth] = useState('شهریور');
  const [filterYear, setFilterYear] = useState('1405');

  const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];

  const fetchHolidays = async () => {
    setLoading(true);
    try {
      let url = `/api/holidays?`;
      if (filterMonth !== 'همه') url += `month=${encodeURIComponent(filterMonth)}&`;
      if (filterYear !== 'همه') url += `year=${encodeURIComponent(filterYear)}&`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setHolidays(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, [filterMonth, filterYear]);

  const handleCreateHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date.trim()) return;

    try {
      const res = await fetch('/api/holidays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          date,
          month: newMonth,
          year: newYear
        })
      });
      const data = await res.json();
      if (data.success) {
        setTitle('');
        fetchHolidays();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این تعطیلی اطمینان دارید؟')) return;
    try {
      const res = await fetch(`/api/holidays?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setHolidays(holidays.filter(h => h.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-400 mb-1">تنظیمات کسب و کار / تعطیلات</div>
        <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-purple-600" />
          <span>تقویم و تعریف تعطیلات رسمی و سازمانی</span>
        </h1>
      </div>

      {/* ۱. تعریف تعطیلات (عناصر درخواستی: تعریف تعطیلات، عنوان تعطیلات، تاریخ، یه باتن ثبت) */}
      <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">تعریف تعطیلات جدید</h3>
          <p className="text-xs text-slate-400 mt-1">عنوان مناسبت و تاریخ شمسی تعطیلی را وارد کرده و دکمه ثبت را بزنید:</p>
        </div>

        <form onSubmit={handleCreateHoliday} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          
          <div className="sm:col-span-5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              عنوان تعطیلات <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: سالروز ولادت، روز ملی فناوری یا تعطیلی خاص سازمان"
              required
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              تاریخ <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              placeholder="1405/06/25"
              required
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              ماه
            </label>
            <select
              value={newMonth}
              onChange={(e) => setNewMonth(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              {months.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full whitespace-nowrap px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl shadow-md shadow-purple-600/20 active:scale-95 transition-colors"
            >
              ثبت تعطیلی
            </button>
          </div>

        </form>
      </div>

      {/* ۲. لیست تعطیلات (عناصر درخواستی: ماه شهریور، سال، یه باتن دریافت لیست تعطیلات و یه تیبل) */}
      <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">لیست تعطیلات</h3>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 font-bold">ماه:</span>
              <select
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                {months.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 font-bold">سال:</span>
              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                <option value="1405">۱۴۰۵</option>
                <option value="1404">۱۴۰۴</option>
              </select>
            </div>

            <button
              onClick={fetchHolidays}
              className="whitespace-nowrap px-4 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-sm"
            >
              دریافت لیست تعطیلات
            </button>
          </div>
        </div>

        {/* Table (ستون‌های درخواستی: تاریخ | عنوان تعطیلات | عملیات) */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3 px-4 font-bold w-44">تاریخ</th>
                <th className="py-3 px-4 font-bold">عنوان تعطیلات</th>
                <th className="py-3 px-4 font-bold text-center w-28">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {holidays.map((h) => (
                <tr key={h.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-purple-700 dark:text-purple-300">
                    {h.date}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                    {h.title}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button aria-label="حذف تعطیلی"
                      onClick={() => handleDelete(h.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition-colors"
                      title="حذف تعطیلی"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
              {holidays.length === 0 && !loading && (
                <tr>
                  <td colSpan={3} className="py-10 text-center text-slate-400">
                    <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    <div className="font-bold text-xs text-slate-600 dark:text-slate-300">هیچ روز تعطیلی برای این ماه ثبت نشده است</div>
                    <div className="text-[11px] text-slate-400 mt-1">می‌توانید از فرم بالا تعطیلات رسمی یا سازمانی را اضافه فرمایید.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
