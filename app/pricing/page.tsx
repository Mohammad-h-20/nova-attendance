'use client';

import React from 'react';
import Link from 'next/link';
import LandingHeader from '@/components/LandingHeader';
import { ShoppingCart, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <LandingHeader />
      <div className="max-w-6xl mx-auto px-4 py-16 space-y-12">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 mx-auto flex items-center justify-center font-bold">
            <ShoppingCart className="w-7 h-7" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">انتخاب و خرید پکیج سازمانی</h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            پلن‌های اشتراک ابری حضور و غیاب نوا با قابلیت ارتقاء لحظه‌ای و پشتیبانی اختصاصی
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6 flex flex-col justify-between shadow-sm">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">پکیج برنزی (تا ۱۵ کاربر)</h3>
              <div className="mt-3 text-2xl font-black text-purple-700 dark:text-purple-400">۱۵۰,۰۰۰ تومان <span className="text-xs font-normal text-slate-400">/ ماهانه</span></div>
              <ul className="mt-6 space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> ثبت تردد با GPS</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> تعریف ۲ محل کار</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> گزارش کارکرد ماهانه</li>
              </ul>
            </div>
            <button onClick={() => alert('درگاه پرداخت متصل خواهد شد')} className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow">
              انتخاب و تمدید پکیج
            </button>
          </div>

          <div className="p-8 bg-gradient-to-b from-purple-50 to-white dark:from-purple-950/40 dark:to-slate-900 rounded-3xl border-2 border-purple-600 space-y-6 flex flex-col justify-between shadow-xl relative">
            <div className="absolute -top-3.5 right-1/2 translate-x-1/2 bg-purple-600 text-white text-[10px] font-black px-3 py-1 rounded-full">
              محبوب‌ترین سازمان‌ها
            </div>
            <div>
              <h3 className="font-bold text-base text-purple-800 dark:text-purple-300">پکیج طلایی (تا ۵۰ کاربر)</h3>
              <div className="mt-3 text-2xl font-black text-purple-700 dark:text-purple-400">۲۸۰,۰۰۰ تومان <span className="text-xs font-normal text-slate-400">/ ماهانه</span></div>
              <ul className="mt-6 space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> ثبت با GPS + وای‌فای BSSID</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> محل‌های کار نامحدود</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> شیفت‌های سفارشی تقویمی</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> خروجی اکسل کامل ۷ گزارش</li>
              </ul>
            </div>
            <button onClick={() => alert('درگاه پرداخت متصل خواهد شد')} className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/30">
              ارتقاء به پکیج طلایی
            </button>
          </div>

          <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6 flex flex-col justify-between shadow-sm">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">پکیج نامحدود سازمانی</h3>
              <div className="mt-3 text-2xl font-black text-slate-800 dark:text-white">تماس با پشتیبانی</div>
              <ul className="mt-6 space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> تعداد پرسنل نامحدود</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> اتصال به انواع دستگاه‌های ساعت‌زن</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> اتصال مستقیم به دیتابیس لوکال PostgreSQL</li>
              </ul>
            </div>
            <Link href="/dashboard/support" className="block text-center py-3 border border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300 rounded-xl text-xs font-bold">
              درخواست مشاوره فروش
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
