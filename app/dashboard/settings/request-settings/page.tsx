'use client';

import React, { useState } from 'react';
import {
  Sliders,
  CheckCircle2,
  Clock,
  Shield
} from 'lucide-react';

export default function RequestSettingsPage() {
  const [autoApproveTime, setAutoApproveTime] = useState(false);
  const [managerApprovalLevel, setManagerApprovalLevel] = useState('یک مرحله‌ای');
  const [allowCancelPending, setAllowCancelPending] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-400 mb-1">تنظیمات کسب و کار / تنظیمات درخواست</div>
        <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Sliders className="w-5 h-5 text-purple-600" />
          <span>فرآیندها و گردش کار تایید درخواست‌ها</span>
        </h1>
      </div>

      {saved && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 rounded-2xl text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          <span>تنظیمات گردش کار با موفقیت ذخیره شد.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              سطوح تایید درخواست‌های مرخصی و ماموریت
            </label>
            <select
              value={managerApprovalLevel}
              onChange={(e) => setManagerApprovalLevel(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-bold"
            >
              <option value="یک مرحله‌ای">یک مرحله‌ای (صرفاً مدیر مستقیم یا منابع انسانی)</option>
              <option value="دو مرحله‌ای">دو مرحله‌ای (مدیر مستقیم ⬅️ مدیر عامل یا کارگزینی)</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border">
            <input
              type="checkbox"
              checked={allowCancelPending}
              onChange={(e) => setAllowCancelPending(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600"
            />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              امکان لغو یا انصراف از درخواست در حالت «در دست بررسی» توسط خود پرسنل
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border">
            <input
              type="checkbox"
              checked={autoApproveTime}
              onChange={(e) => setAutoApproveTime(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600"
            />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              تایید خودکار درخواست‌های مرخصی کمتر از ۲ ساعت در صورت وجود مانده مرخصی
            </span>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="submit"
            className="px-8 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md"
          >
            ذخیره تنظیمات
          </button>
        </div>
      </form>
    </div>
  );
}
