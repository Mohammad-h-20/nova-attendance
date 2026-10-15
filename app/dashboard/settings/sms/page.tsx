'use client';

import React, { useState } from 'react';
import {
  MessageSquare,
  Save,
  CheckCircle2,
  ShieldCheck,
  Smartphone
} from 'lucide-react';

export default function SmsSettingsPage() {
  const [apiKey, setApiKey] = useState('kavenegar-test-key-993821048123');
  const [senderNumber, setSenderNumber] = useState('10008888');
  const [notifyCheckIn, setNotifyCheckIn] = useState(true);
  const [notifyLeave, setNotifyLeave] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-400 mb-1">تنظیمات کسب و کار / پنل پیامک</div>
        <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-purple-600" />
          <span>تنظیمات سامانه پیامک و اطلاع‌رسانی تردد</span>
        </h1>
      </div>

      {saved && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 rounded-2xl text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          <span>تنظیمات وب‌سرویس پیامک با موفقیت ذخیره گردید.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              کلید دسترسی وب‌سرویس پیامک (API Key)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-mono dir-ltr text-left"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              شماره اختصاصی خط پیامک (ارسال‌کننده)
            </label>
            <input
              type="text"
              value={senderNumber}
              onChange={(e) => setSenderNumber(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-mono text-center"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <h4 className="font-bold text-xs text-slate-800 dark:text-white">رویدادهای خودکار ارسال پیامک</h4>
          
          <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <input
              type="checkbox"
              checked={notifyCheckIn}
              onChange={(e) => setNotifyCheckIn(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600"
            />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              ارسال پیامک تایید به پرسنل پس از ثبت ورود موفقیت‌آمیز
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <input
              type="checkbox"
              checked={notifyLeave}
              onChange={(e) => setNotifyLeave(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600"
            />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              ارسال پیامک به مدیر مستقیم هنگام ثبت درخواست مرخصی جدید
            </span>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="submit"
            className="px-8 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md"
          >
            ذخیره تنظیمات پیامک
          </button>
        </div>
      </form>
    </div>
  );
}
