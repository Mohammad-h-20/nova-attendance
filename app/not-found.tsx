import React from 'react';
import Link from 'next/link';
import { Home, ArrowLeft, Search, HelpCircle, ShieldAlert } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-lg w-full bg-surface dark:bg-slate-900 rounded-3xl p-8 sm:p-12 shadow-2xl border border-slate-200 dark:border-slate-800 text-center space-y-6 animate-in zoom-in-95">
        
        {/* Graphical Illustration */}
        <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
          <div className="absolute inset-0 bg-purple-500/10 dark:bg-purple-500/20 rounded-full animate-ping opacity-75" />
          <div className="w-32 h-32 rounded-3xl bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-600 flex flex-col items-center justify-center text-white shadow-xl shadow-purple-600/30 relative">
            <span className="text-4xl font-black tracking-wider font-mono">۴۰۴</span>
            <span className="text-[10px] font-bold text-purple-200 mt-0.5">صفحه مفقود</span>
          </div>
        </div>

        {/* Text Details */}
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            صفحه مورد نظر یافت نشد!
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
            متأسفانه صفحه‌ای که به دنبال آن بودید تغییر نام داده، حذف شده یا نشانی اینترنتی آن به درستی وارد نشده است.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 transition active:scale-95"
          >
            <Home className="w-4 h-4" />
            <span>بازگشت به داشبورد</span>
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>صفحه اصلی سامانه</span>
          </Link>
        </div>

        {/* Footer note */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-purple-600" />
          <span>نیاز به راهنمایی دارید؟</span>
          <Link href="/dashboard/support" className="text-purple-600 hover:underline font-bold">
            واحد پشتیبانی حضورک
          </Link>
        </div>

      </div>
    </div>
  );
}
