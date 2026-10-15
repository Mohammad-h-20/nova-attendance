'use client';

import React from 'react';
import Link from 'next/link';
import LandingHeader from '@/components/LandingHeader';
import { Smartphone, Download, CheckCircle2, QrCode, ArrowLeft } from 'lucide-react';

export default function MobileAppPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <LandingHeader />
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-8">
        
        <div className="w-16 h-16 rounded-3xl bg-purple-700 text-white mx-auto flex items-center justify-center font-bold shadow-xl shadow-purple-600/30">
          <Smartphone className="w-8 h-8" />
        </div>

        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          نصب اپلیکیشن ثبت تردد موبایل حضورک
        </h1>

        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
          اپلیکیشن اختصاصی ثبت تردد پرسنل با قابلیت اعتبارسنجی آفلاین، موقعیت جغرافیایی GPS، وای‌فای و اثرانگشت
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-lg mx-auto pt-4">
          <div className="p-6 bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">نسخه اندروید (APK مستقیم)</h3>
            <button
              onClick={() => alert('دانلود فایل نصب مستقیم نسخه اندروید آغاز شد')}
              className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>دانلود فایل APK مستقیم</span>
            </button>
          </div>

          <div className="p-6 bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">نسخه وب پیشرو (PWA / iOS)</h3>
            <button
              onClick={() => alert('جهت نصب روی iOS از منوی اشتراک‌گذاری گزینه Add to Home Screen را انتخاب کنید')}
              className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md"
            >
              <Smartphone className="w-4 h-4" />
              <span>اجرای نسخه PWA</span>
            </button>
          </div>
        </div>

        <div className="pt-8">
          <Link href="/dashboard" className="text-xs font-bold text-purple-600 hover:underline inline-flex items-center gap-1">
            <span>بازگشت به پنل مدیریت</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

      </div>
    </div>
  );
}
