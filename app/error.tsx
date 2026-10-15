'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home, Headphones } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('System Runtime Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-lg w-full bg-surface dark:bg-slate-900 rounded-3xl p-8 sm:p-12 shadow-2xl border border-slate-200 dark:border-slate-800 text-center space-y-6 animate-in zoom-in-95">
        
        {/* Warning Icon Graphic */}
        <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
          <div className="absolute inset-0 bg-rose-500/10 rounded-full animate-ping opacity-60" />
          <div className="w-28 h-28 rounded-3xl bg-gradient-to-tr from-rose-600 to-amber-600 flex flex-col items-center justify-center text-white shadow-xl shadow-rose-600/30 relative">
            <AlertTriangle className="w-12 h-12 stroke-[2.2]" />
            <span className="text-[10px] font-bold text-rose-100 mt-1">خطای سیستمی</span>
          </div>
        </div>

        {/* Text */}
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            متأسفانه مشکلی در پردازش پیش آمد
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
            خطایی در اجرای صفحه رخ داده است. می‌توانید صفحه را مجدداً تلاش کنید یا در صورت تکرار با تیم فنی پشتیبانی ارتباط بگیرید.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 transition active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>تلاش مجدد</span>
          </button>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition active:scale-95"
          >
            <Home className="w-4 h-4" />
            <span>میز کاربری داشبورد</span>
          </Link>
        </div>

        {/* Support Note */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
          <Headphones className="w-3.5 h-3.5 text-purple-600" />
          <span>ارتباط مستقیم با تیم فنی:</span>
          <Link href="/dashboard/support" className="text-purple-600 hover:underline font-bold">
            ارسال تیکت فوری
          </Link>
        </div>

      </div>
    </div>
  );
}
