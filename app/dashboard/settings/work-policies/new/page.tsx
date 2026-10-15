'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Settings,
  HelpCircle,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

export default function NewWorkPolicyPage() {
  const router = useRouter();

  // Top fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [enforceTimeConstraint, setEnforceTimeConstraint] = useState(false);

  // Tabs
  const [activeTab, setActiveTab] = useState('مرخصی استحقاقی');

  // Fields for مرخصی استحقاقی
  const [year, setYear] = useState('1405');
  
  // Caps
  const [yearlyCapHours, setYearlyCapHours] = useState(192);
  const [yearlyCapMinutes, setYearlyCapMinutes] = useState(0);
  const [allowExceedYearly, setAllowExceedYearly] = useState(false);

  const [monthlyCapHours, setMonthlyCapHours] = useState(16);
  const [monthlyCapMinutes, setMonthlyCapMinutes] = useState(0);
  const [allowExceedMonthly, setAllowExceedMonthly] = useState(false);

  const [transferableHours, setTransferableHours] = useState(48);
  const [transferableMinutes, setTransferableMinutes] = useState(0);

  // Hourly vs Daily Toggle
  const [mode, setMode] = useState<'ساعتی' | 'روزانه'>('ساعتی');

  // Hourly rules
  const [yearlyMaxHourly, setYearlyMaxHourly] = useState(24);
  const [monthlyMaxHourly, setMonthlyMaxHourly] = useState(3);
  const [deadlineDaysAfter, setDeadlineDaysAfter] = useState(2);
  const [deadlineDaysBefore, setDeadlineDaysBefore] = useState(3);
  const [deadlineMode, setDeadlineMode] = useState<'AFTER' | 'BEFORE'>('AFTER');
  const [minHours, setMinHours] = useState(1);
  const [minMinutes, setMinMinutes] = useState(0);
  const [maxHours, setMaxHours] = useState(4);
  const [maxMinutes, setMaxMinutes] = useState(0);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const requestTabs = [
    'مرخصی استحقاقی',
    'مرخصی استعلاجی',
    'مرخصی بی‌حقوق',
    'ماموریت',
    'اضافه کار',
    'تردد دستی',
    'تردد دستی پروژه',
    'جابجایی شیفت',
    'تهاتر',
    'روز تعطیل',
    'تعویض شیفت'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('لطفاً نام سیاست کاری را وارد نمایید');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/policies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          enforceTimeConstraint,
          year,
          yearlyLeaveCapHours: yearlyCapHours,
          yearlyLeaveCapMinutes: yearlyCapMinutes,
          allowExceedYearlyCap: allowExceedYearly,
          monthlyLeaveCapHours: monthlyCapHours,
          monthlyLeaveCapMinutes: monthlyCapMinutes,
          allowExceedMonthlyCap: allowExceedMonthly,
          transferableLeaveHours: transferableHours,
          transferableLeaveMinutes: transferableMinutes,
          mode,
          yearlyMaxHourlyRequests: yearlyMaxHourly,
          monthlyMaxHourlyRequests: monthlyMaxHourly,
          deadlineDaysAfter,
          deadlineDaysBefore,
          minHourlyRequestHours: minHours,
          minHourlyRequestMinutes: minMinutes,
          maxHourlyRequestHours: maxHours,
          maxHourlyRequestMinutes: maxMinutes
        })
      });

      const data = await res.json();
      if (data.success) {
        setSuccess('سیاست کاری با موفقیت در دیتابیس ثبت شد!');
        setTimeout(() => {
          router.push('/dashboard/settings/work-policies');
        }, 1000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Breadcrumb (کپی دقیق بالای تصویر ۵) */}
      <div className="flex items-center justify-between bg-surface dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Link href="/dashboard/settings/work-policies" className="text-xs text-slate-400 hover:text-purple-600">
            سیاست کاری
          </Link>
          <span className="text-xs text-slate-400">/</span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            ثبت سیاست کاری
          </span>
        </div>
        <Link
          href="/dashboard/settings/work-policies"
          className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 flex items-center gap-1"
        >
          <span>مشاهده لیست سیاست‌ها</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 rounded-2xl text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          <span>{success}</span>
        </div>
      )}

      {/* Main Container - کپی دقیق طراحی تصویر ۵ */}
      <form onSubmit={handleSubmit} className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-6 shadow-sm">
        
        {/* Top Row: دکمه بنفش ثبت در راست | توضیحات | نام سیاست کاری * */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          
          <div className="sm:col-span-2 order-3 sm:order-1">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-black text-xs rounded-xl shadow-md shadow-purple-600/25 active:scale-95 transition-all disabled:opacity-50"
            >
              {saving ? 'در حال ثبت...' : 'ثبت'}
            </button>
          </div>

          <div className="sm:col-span-5 order-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 text-right">
              توضیحات
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="توضیحات سیاست کاری را وارد نمایید"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
            />
          </div>

          <div className="sm:col-span-5 order-1 sm:order-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 text-right">
              نام سیاست کاری <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="نام سیاست کاری را وارد نمایید"
              required
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
          </div>

        </div>

        {/* Checkbox: اعمال محدودیت زمانی در زمان تایید درخواست */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1">
              <span>اعمال محدودیت زمانی در زمان تایید درخواست</span>
              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            </span>
            <input
              type="checkbox"
              checked={enforceTimeConstraint}
              onChange={(e) => setEnforceTimeConstraint(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-slate-300 dark:border-slate-700"
            />
          </label>
        </div>

        {/* Title: درخواست ها */}
        <div className="text-center pt-2">
          <span className="text-sm font-black text-slate-800 dark:text-white">
            درخواست ها
          </span>
        </div>

        {/* Main Body with RTL Side Tabs and Content (عیناً مانند تصویر ۵) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
          
          {/* Right Column (in RTL): Request Type Tabs list */}
          <div className="md:col-span-3 space-y-1 border-r-2 border-purple-200 dark:border-slate-800 pr-2">
            {requestTabs.map((tabName) => {
              const isSelected = activeTab === tabName;
              return (
                <button
                  key={tabName}
                  type="button"
                  onClick={() => setActiveTab(tabName)}
                  className={`w-full text-right px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isSelected
                      ? 'text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 border-r-4 border-purple-600'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tabName}
                </button>
              );
            })}
          </div>

          {/* Left Column (in RTL): Configuration of the selected tab */}
          <div className="md:col-span-9 space-y-6">
            
            {/* Box 1: سقف‌های مرخصی */}
            <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/80 p-5 space-y-6">
              
              {/* انتخاب سال */}
              <div className="flex justify-end">
                <div className="w-44">
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1 text-right">
                    سال
                  </label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                  >
                    <option value="1405">۱۴۰۵</option>
                    <option value="1404">۱۴۰۴</option>
                  </select>
                </div>
              </div>

              {/* ۳ ستون سقف‌ها (سقف قابل انتقال | سقف ماه | سقف سال) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-right">
                
                {/* ۳. سقف مرخصی قابل انتقال به سال بعد */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    سقف مرخصی استحقاقی قابل انتقال به سال بعد (؟)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={transferableMinutes}
                      onChange={(e) => setTransferableMinutes(Number(e.target.value))}
                      placeholder="دقیقه"
                      className="w-1/2 px-2 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                    <span className="text-slate-400">:</span>
                    <input
                      type="number"
                      value={transferableHours}
                      onChange={(e) => setTransferableHours(Number(e.target.value))}
                      placeholder="ساعت"
                      className="w-1/2 px-2 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                  </div>
                </div>

                {/* ۲. سقف مرخصی در ماه */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    سقف مرخصی استحقاقی مجاز در ماه
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={monthlyCapMinutes}
                      onChange={(e) => setMonthlyCapMinutes(Number(e.target.value))}
                      placeholder="دقیقه"
                      className="w-1/2 px-2 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                    <span className="text-slate-400">:</span>
                    <input
                      type="number"
                      value={monthlyCapHours}
                      onChange={(e) => setMonthlyCapHours(Number(e.target.value))}
                      placeholder="ساعت"
                      className="w-1/2 px-2 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                  </div>
                  <label className="flex items-center gap-1.5 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={allowExceedMonthly}
                      onChange={(e) => setAllowExceedMonthly(e.target.checked)}
                      className="w-3.5 h-3.5 rounded text-purple-600"
                    />
                    <span className="text-[11px] text-slate-600 dark:text-slate-400">
                      امکان ثبت مرخصی در صورت رسیدن به سقف مجاز ماهانه
                    </span>
                  </label>
                </div>

                {/* ۱. سقف مرخصی در سال */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    سقف مرخصی استحقاقی مجاز در سال (؟)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={yearlyCapMinutes}
                      onChange={(e) => setYearlyCapMinutes(Number(e.target.value))}
                      placeholder="دقیقه"
                      className="w-1/2 px-2 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                    <span className="text-slate-400">:</span>
                    <input
                      type="number"
                      value={yearlyCapHours}
                      onChange={(e) => setYearlyCapHours(Number(e.target.value))}
                      placeholder="ساعت"
                      className="w-1/2 px-2 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                  </div>
                  <label className="flex items-center gap-1.5 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={allowExceedYearly}
                      onChange={(e) => setAllowExceedYearly(e.target.checked)}
                      className="w-3.5 h-3.5 rounded text-purple-600"
                    />
                    <span className="text-[11px] text-slate-600 dark:text-slate-400">
                      امکان ثبت مرخصی در صورت رسیدن به سقف مجاز سالانه
                    </span>
                  </label>
                </div>

              </div>

            </div>

            {/* Box 2: قوانین ساعتی و روزانه (سوئیچ ساعتی / روزانه - تصویر ۵) */}
            <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/80 p-5 space-y-6">
              
              {/* Segmented Toggle: ساعتی / روزانه */}
              <div className="flex justify-end">
                <div className="inline-flex rounded-xl p-1 bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setMode('ساعتی')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      mode === 'ساعتی'
                        ? 'text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    ساعتی
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('روزانه')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      mode === 'روزانه'
                        ? 'text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    روزانه
                  </button>
                </div>
              </div>

              {/* سقف تعداد درخواست‌ها */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-right">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    سقف تعداد درخواست مرخصی استحقاقی ساعتی مجاز در ماه
                  </label>
                  <input
                    type="number"
                    value={monthlyMaxHourly}
                    onChange={(e) => setMonthlyMaxHourly(Number(e.target.value))}
                    placeholder="تعداد"
                    className="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    سقف تعداد درخواست مرخصی استحقاقی ساعتی مجاز در سال
                  </label>
                  <input
                    type="number"
                    value={yearlyMaxHourly}
                    onChange={(e) => setYearlyMaxHourly(Number(e.target.value))}
                    placeholder="تعداد"
                    className="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                  />
                </div>
              </div>

              {/* مهلت ثبت درخواست (بعد از / قبل از) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-right">
                
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-bold">مهلت ثبت درخواست تا</span>
                  <input
                    type="number"
                    value={deadlineDaysAfter}
                    onChange={(e) => setDeadlineDaysAfter(Number(e.target.value))}
                    className="w-16 px-2 py-1.5 rounded-lg bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                  />
                  <span className="text-xs text-slate-500">روز بعد از</span>
                  <select className="px-2 py-1.5 rounded-lg bg-surface dark:bg-slate-800 border border-slate-200 text-xs font-bold">
                    <option>شروع درخواست</option>
                    <option>پایان درخواست</option>
                  </select>
                  <input
                    type="radio"
                    name="deadlineMode"
                    checked={deadlineMode === 'AFTER'}
                    onChange={() => setDeadlineMode('AFTER')}
                    className="w-4 h-4 text-purple-600"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-bold">مهلت ثبت درخواست تا</span>
                  <input
                    type="number"
                    value={deadlineDaysBefore}
                    onChange={(e) => setDeadlineDaysBefore(Number(e.target.value))}
                    className="w-16 px-2 py-1.5 rounded-lg bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                  />
                  <span className="text-xs text-slate-500">روز قبل</span>
                  <input
                    type="radio"
                    name="deadlineMode"
                    checked={deadlineMode === 'BEFORE'}
                    onChange={() => setDeadlineMode('BEFORE')}
                    className="w-4 h-4 text-purple-600"
                  />
                </div>

              </div>

              {/* حداقل و حداکثر طول بازه */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-right pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    حداکثر طول بازه درخواست مرخصی استحقاقی
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={maxMinutes}
                      onChange={(e) => setMaxMinutes(Number(e.target.value))}
                      placeholder="دقیقه"
                      className="w-1/2 px-2 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                    <span className="text-slate-400">:</span>
                    <input
                      type="number"
                      value={maxHours}
                      onChange={(e) => setMaxHours(Number(e.target.value))}
                      placeholder="ساعت"
                      className="w-1/2 px-2 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    حداقل طول بازه درخواست مرخصی استحقاقی
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={minMinutes}
                      onChange={(e) => setMinMinutes(Number(e.target.value))}
                      placeholder="دقیقه"
                      className="w-1/2 px-2 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                    <span className="text-slate-400">:</span>
                    <input
                      type="number"
                      value={minHours}
                      onChange={(e) => setMinHours(Number(e.target.value))}
                      placeholder="ساعت"
                      className="w-1/2 px-2 py-2 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center"
                    />
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>

      </form>

    </div>
  );
}
