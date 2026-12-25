'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import LandingHeader from '@/components/LandingHeader';
import {
  ShoppingCart,
  CheckCircle2,
  Users,
  HardDrive,
  Compass,
  Code2,
  MessageSquare,
  FileText,
  CreditCard,
  Plus,
  Minus,
  Download,
  Clock,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';

const TABS = [
  { id: 'plans', label: 'تعرفه ها', icon: ShoppingCart },
  { id: 'history', label: 'سوابق خرید', icon: FileText },
  { id: 'extra-personnel', label: 'پرسنل اضافه', icon: Users },
  { id: 'storage', label: 'فضای ذخیره‌سازی', icon: HardDrive },
  { id: 'tracking', label: 'ماژول رهگیری', icon: Compass },
  { id: 'api', label: 'ماژول API', icon: Code2 },
  { id: 'sms', label: 'پنل پیامک', icon: MessageSquare }
];

function PricingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentTab = searchParams.get('tab') || 'plans';

  // Plans billing duration
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');

  // Extra personnel counter
  const [extraCount, setExtraCount] = useState<number>(10);

  // Storage selected
  const [selectedStorage, setSelectedStorage] = useState<'10gb' | '50gb' | '100gb'>('50gb');

  // SMS pack selected
  const [selectedSms, setSelectedSms] = useState<'1000' | '5000' | '10000'>('5000');

  const setTab = (tabId: string) => {
    router.push(`/pricing?tab=${tabId}`);
  };

  const calculateDiscount = (basePrice: number) => {
    if (billingCycle === 'quarterly') return Math.round(basePrice * 3 * 0.9);
    if (billingCycle === 'yearly') return Math.round(basePrice * 12 * 0.75);
    return basePrice;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
      <LandingHeader />

      <div className="max-w-6xl mx-auto px-4 pt-10 space-y-8">
        
        {/* Page Title & Breadcrumb */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-700 to-indigo-600 text-white mx-auto flex items-center justify-center font-bold shadow-lg shadow-purple-600/20">
            <ShoppingCart className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            خرید پکیج و خدمات ابری حضورک
          </h1>
          <p className="text-xs text-slate-500 max-w-lg mx-auto">
            مدیریت اشتراک سازمانی، افزایش ظرفیت پرسنل، فضای ابری و ماژول‌های توسعه‌پذیر
          </p>
        </div>

        {/* Tab Navigation (7 Submenu Items Matching Image 4) */}
        <div className="flex items-center justify-start sm:justify-center overflow-x-auto gap-1.5 p-1.5 bg-surface dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm scrollbar-none">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  isActive
                    ? 'bg-purple-700 text-white shadow-md shadow-purple-700/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: تعرفه ها (Plans) */}
        {currentTab === 'plans' && (
          <div className="space-y-8 animate-in fade-in">
            {/* Duration Selector */}
            <div className="flex items-center justify-center gap-2">
              <div className="bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl flex items-center border border-slate-200 dark:border-slate-800 text-xs font-bold">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-2 rounded-xl transition ${billingCycle === 'monthly' ? 'bg-surface dark:bg-slate-800 text-purple-700 dark:text-purple-300 shadow-sm' : 'text-slate-500'}`}
                >
                  ماهانه
                </button>
                <button
                  onClick={() => setBillingCycle('quarterly')}
                  className={`px-4 py-2 rounded-xl transition flex items-center gap-1 ${billingCycle === 'quarterly' ? 'bg-surface dark:bg-slate-800 text-purple-700 dark:text-purple-300 shadow-sm' : 'text-slate-500'}`}
                >
                  <span>۳ ماهه</span>
                  <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 rounded-full">۱۰٪ تخفیف</span>
                </button>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className={`px-4 py-2 rounded-xl transition flex items-center gap-1 ${billingCycle === 'yearly' ? 'bg-surface dark:bg-slate-800 text-purple-700 dark:text-purple-300 shadow-sm' : 'text-slate-500'}`}
                >
                  <span>۱ ساله</span>
                  <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded-full">۲۵٪ تخفیف</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Bronze */}
              <div className="p-7 bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6 flex flex-col justify-between shadow-sm">
                <div>
                  <span className="text-xs font-bold text-slate-400">مناسب تیم‌های کوچک</span>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white mt-1">پکیج برنزی (تا ۱۵ پرسنل)</h3>
                  <div className="mt-4 text-2xl font-black text-purple-700 dark:text-purple-400">
                    {calculateDiscount(150000).toLocaleString('fa-IR')} تومان
                    <span className="text-xs font-normal text-slate-400 block mt-1">
                      {billingCycle === 'monthly' ? 'پرداخت ماهانه' : billingCycle === 'quarterly' ? 'برای ۳ ماه' : 'برای یک سال'}
                    </span>
                  </div>
                  <ul className="mt-6 space-y-3 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> ثبت تردد با GPS و شعاع مجاز</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> تعریف حداکثر ۳ محل کار</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> کارتابل تایید مرخصی و ماموریت</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> گزارش کارکرد و خروجی اکسل</li>
                  </ul>
                </div>
                <button
                  onClick={() => alert('انتقال به درگاه امن شاپرک')}
                  className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md transition active:scale-95"
                >
                  خرید و تمدید پکیج برنزی
                </button>
              </div>

              {/* Gold (Featured) */}
              <div className="p-7 bg-gradient-to-b from-purple-50 to-white dark:from-purple-950/40 dark:to-slate-900 rounded-3xl border-2 border-purple-600 space-y-6 flex flex-col justify-between shadow-xl relative">
                <div className="absolute -top-3.5 right-1/2 translate-x-1/2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[10px] font-black px-4 py-1 rounded-full shadow">
                  محبوب‌ترین شرکت‌ها
                </div>
                <div>
                  <span className="text-xs font-bold text-purple-600 dark:text-purple-400">کسب‌وکارهای رو‌به‌رشد</span>
                  <h3 className="font-bold text-lg text-purple-900 dark:text-purple-200 mt-1">پکیج طلایی (تا ۶۰ پرسنل)</h3>
                  <div className="mt-4 text-2xl font-black text-purple-700 dark:text-purple-400">
                    {calculateDiscount(350000).toLocaleString('fa-IR')} تومان
                    <span className="text-xs font-normal text-slate-400 block mt-1">
                      {billingCycle === 'monthly' ? 'پرداخت ماهانه' : billingCycle === 'quarterly' ? 'برای ۳ ماه' : 'برای یک سال'}
                    </span>
                  </div>
                  <ul className="mt-6 space-y-3 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> احراز هویت دومرحله‌ای با چهره و صوت</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> اتصال وای‌فای BSSID + کدهای پویا QR</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> تعریف نامحدود محل‌های کار و پروژه‌ها</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> شیفت‌های دوره‌ای و فصلی پیشرفته</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> پشتیبانی اختصاصی آنلاین و تیکتینگ</li>
                  </ul>
                </div>
                <button
                  onClick={() => alert('انتقال به درگاه امن شاپرک')}
                  className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-600/30 transition active:scale-95"
                >
                  خرید پکیج طلایی
                </button>
              </div>

              {/* Enterprise */}
              <div className="p-7 bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6 flex flex-col justify-between shadow-sm">
                <div>
                  <span className="text-xs font-bold text-slate-400">سازمان‌ها و کارخانجات</span>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white mt-1">پکیج نامحدود سازمانی</h3>
                  <div className="mt-4 text-2xl font-black text-slate-800 dark:text-white">
                    قرارداد سالانه
                    <span className="text-xs font-normal text-slate-400 block mt-1">مشاوره و قیمت سفارشی</span>
                  </div>
                  <ul className="mt-6 space-y-3 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> تعداد کاربران و پرسنل کاملاً نامحدود</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> اتصال به انواع دستگاه‌های ساعت‌زن ZKTeco و Virdi</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> نصب روی سرور اختصاصی شرکت (On-Premise)</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> وب‌سرویس اتصال به نرم‌افزار حقوق دستمزد</li>
                  </ul>
                </div>
                <Link
                  href="/dashboard/support"
                  className="block text-center py-3 border-2 border-purple-600 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-xl text-xs font-bold transition"
                >
                  درخواست مشاوره فروش سازمانی
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: سوابق خرید (History) */}
        {currentTab === 'history' && (
          <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm animate-in fade-in space-y-4 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-600" />
                <span>فاکتورها و تراکنش‌های مالی سازمان</span>
              </h2>
              <span className="text-xs text-slate-400 font-bold">تعداد کل: ۳ فاکتور</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 bg-slate-50 dark:bg-slate-800/40">
                    <th className="py-3 px-4 font-bold">شماره فاکتور</th>
                    <th className="py-3 px-4 font-bold">شرح بسته / سرویس</th>
                    <th className="py-3 px-4 font-bold">تاریخ خرید</th>
                    <th className="py-3 px-4 font-bold">مدت اعتبار</th>
                    <th className="py-3 px-4 font-bold">مبلغ پرداختی</th>
                    <th className="py-3 px-4 font-bold text-center">وضعیت</th>
                    <th className="py-3 px-4 font-bold text-center">دریافت فاکتور</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4 font-bold">INV-1405-0982</td>
                    <td className="py-3.5 px-4 font-bold text-purple-700 dark:text-purple-300">پکیج طلایی (۵۰ پرسنل)</td>
                    <td className="py-3.5 px-4">۱۴۰۵/۰۵/۱۵</td>
                    <td className="py-3.5 px-4">۱۴۰۵/۰۶/۱۵</td>
                    <td className="py-3.5 px-4 font-bold">۲۸۰,۰۰۰ تومان</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        پرداخت موفق
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button onClick={() => alert('دانلود فایل PDF فاکتور رسمی')} className="p-1.5 rounded-lg text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950 inline-flex items-center gap-1">
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4 font-bold">INV-1405-0811</td>
                    <td className="py-3.5 px-4 font-bold text-purple-700 dark:text-purple-300">شارژ پنل پیامک (۵۰۰۰ پیامک)</td>
                    <td className="py-3.5 px-4">۱۴۰۵/۰۴/۲۰</td>
                    <td className="py-3.5 px-4">نامحدود</td>
                    <td className="py-3.5 px-4 font-bold">۴۰۰,۰۰۰ تومان</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        پرداخت موفق
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button onClick={() => alert('دانلود فایل PDF فاکتور رسمی')} className="p-1.5 rounded-lg text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950 inline-flex items-center gap-1">
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: پرسنل اضافه (Extra Personnel) */}
        {currentTab === 'extra-personnel' && (
          <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-10 shadow-sm animate-in fade-in space-y-8">
            <div className="max-w-xl mx-auto text-center space-y-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">افزایش ظرفیت پرسنل سامانه</h2>
              <p className="text-xs text-slate-500">
                در صورت استخدام پرسنل جدید، بدون نیاز به تعویض پکیج اصلی می‌توانید ظرفیت پرسنل فعال را افزایش دهید.
              </p>
            </div>

            {/* Counter Box */}
            <div className="max-w-md mx-auto p-6 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/60 text-center space-y-5">
              <span className="text-xs font-bold text-purple-900 dark:text-purple-300 block">
                تعداد نفرات مورد نیاز اضافه:
              </span>
              
              <div className="flex items-center justify-center gap-4">
                <button aria-label="کاهش"
                  type="button"
                  onClick={() => setExtraCount(Math.max(5, extraCount - 5))}
                  className="w-10 h-10 rounded-xl bg-surface dark:bg-slate-800 border shadow-sm font-bold flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <div className="text-3xl font-black text-purple-700 dark:text-purple-400 w-24">
                  +{extraCount} نفر
                </div>
                <button aria-label="افزایش"
                  type="button"
                  onClick={() => setExtraCount(extraCount + 5)}
                  className="w-10 h-10 rounded-xl bg-surface dark:bg-slate-800 border shadow-sm font-bold flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="pt-3 border-t border-purple-200 dark:border-purple-800/60 flex items-center justify-between text-xs">
                <span className="text-slate-500">هزینه ماهانه پرسنل اضافه:</span>
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  {(extraCount * 12000).toLocaleString('fa-IR')} تومان / ماه
                </span>
              </div>

              <button
                onClick={() => alert(`ثبت سفارش افزایش ${extraCount} پرسنل اضافه`)}
                className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md transition active:scale-95"
              >
                خرید و افزایش آنی ظرفیت
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: فضای ذخیره‌سازی (Storage) */}
        {currentTab === 'storage' && (
          <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-10 shadow-sm animate-in fade-in space-y-8">
            <div className="max-w-xl mx-auto text-center space-y-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">فضای ذخیره‌سازی ابری پیوست‌ها</h2>
              <p className="text-xs text-slate-500">
                ذخیره امن مدارک پرسنلی، تصاویر احراز چهره، قراردادها و فایل‌های بک‌آپ خودکار
              </p>
            </div>

            {/* Current Storage Meter */}
            <div className="max-w-md mx-auto p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border text-xs space-y-2">
              <div className="flex justify-between font-bold">
                <span>مصرف فعلی فضای سازمانی:</span>
                <span className="text-purple-600">۲.۴ گیگابایت از ۵ گیگابایت (۴۸٪)</span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="w-[48%] h-full bg-purple-600 rounded-full" />
              </div>
            </div>

            {/* Storage Packs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {[
                { id: '10gb', size: '۱۰ گیگابایت', price: '۴۹,۰۰۰ تومان' },
                { id: '50gb', size: '۵۰ گیگابایت', price: '۱۸۰,۰۰۰ تومان' },
                { id: '100gb', size: '۱۰۰ گیگابایت', price: '۳۲۰,۰۰۰ تومان' }
              ].map((pack) => (
                <div
                  key={pack.id}
                  onClick={() => setSelectedStorage(pack.id as any)}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition text-center space-y-3 ${
                    selectedStorage === pack.id
                      ? 'border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-purple-300'
                  }`}
                >
                  <HardDrive className="w-6 h-6 mx-auto text-purple-600" />
                  <div className="font-bold text-sm text-slate-800 dark:text-white">{pack.size}</div>
                  <div className="text-xs font-bold text-purple-700 dark:text-purple-400">{pack.price}</div>
                </div>
              ))}
            </div>

            <div className="text-center">
              <button
                onClick={() => alert('خرید فضای ذخیره‌سازی ابری با موفقیت ثبت شد')}
                className="px-8 py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md transition active:scale-95"
              >
                ارتقاء و اتصال فضای اضافه
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: ماژول رهگیری (Tracking) */}
        {currentTab === 'tracking' && (
          <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-10 shadow-sm animate-in fade-in space-y-6">
            <div className="max-w-xl mx-auto text-center space-y-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">ماژول رهگیری موقعیت مکانی (GPS Live)</h2>
              <p className="text-xs text-slate-500">
                ویژه پرسنل ویزیتور، ماموران پخش و رانندگان با رسم نقشه زنده تردد و ثبت توقف‌ها
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border space-y-1.5">
                <span className="font-bold text-purple-700 dark:text-purple-300 block">✓ ثبت زنده موقعیت</span>
                <p className="text-slate-500">ارسال ژئولوکیشن رمزنگاری‌شده هر ۵ دقیقه یک‌بار با مصرف بهینه باتری گوشی.</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border space-y-1.5">
                <span className="font-bold text-purple-700 dark:text-purple-300 block">✓ گزارش مسافت و سرعت</span>
                <p className="text-slate-500">محاسبه مجموع کیلومتر پیموده‌شده و مدت زمان توقف در محل مشتریان.</p>
              </div>
            </div>

            <div className="max-w-md mx-auto p-5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 text-center space-y-3">
              <span className="text-xs text-slate-500">هزینه فعال‌سازی ماژول رهگیری برای هر کاربر میدانی:</span>
              <div className="text-2xl font-black text-purple-700 dark:text-purple-400">۲۵,۰۰۰ تومان / ماهانه</div>
              <button
                onClick={() => alert('ماژول رهگیری برای سازمان شما فعال شد')}
                className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow transition active:scale-95"
              >
                فعال‌سازی ماژول رهگیری میدانی
              </button>
            </div>
          </div>
        )}

        {/* TAB 6: ماژول API (API) */}
        {currentTab === 'api' && (
          <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-10 shadow-sm animate-in fade-in space-y-6">
            <div className="max-w-xl mx-auto text-center space-y-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">ماژول وب‌سرویس و API یکپارچه‌سازی</h2>
              <p className="text-xs text-slate-500">
                اتصال مستقیم ترددها و کارکرد ماهانه پرسنل به نرم‌افزارهای حقوق‌ودستمزد، ERP و سیستم‌های مالی
              </p>
            </div>

            <div className="max-w-xl mx-auto p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border space-y-3 text-xs">
              <div className="flex items-center justify-between font-bold">
                <span>کلید API اختصاصی شما (API Token):</span>
                <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 px-2 py-0.5 rounded-full">فعال</span>
              </div>
              <div className="p-3 bg-slate-900 text-emerald-400 rounded-xl font-mono text-[11px] select-all truncate dir-ltr text-left">
                nova_live_8f7b2c9e104a43d99e52c8b820a
              </div>
              <p className="text-slate-400 text-[11px]">
                مستندات استاندارد OpenAPI / Swagger در آدرس <code className="text-purple-600">/api/docs</code> در دسترس است.
              </p>
            </div>

            <div className="text-center">
              <button
                onClick={() => alert('کلید جدید API با موفقیت بازتولید شد')}
                className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow transition"
              >
                تمدید اشتراک ماژول وب‌سرویس (API)
              </button>
            </div>
          </div>
        )}

        {/* TAB 7: پنل پیامک (SMS) */}
        {currentTab === 'sms' && (
          <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-10 shadow-sm animate-in fade-in space-y-8">
            <div className="max-w-xl mx-auto text-center space-y-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">شارژ آنلاین پنل پیامک اطلاع‌رسانی</h2>
              <p className="text-xs text-slate-500">
                ارسال خودکار پیامک ورود، خروج، تاخیر و تایید مرخصی به موبایل پرسنل و مدیران
              </p>
            </div>

            {/* Current balance */}
            <div className="max-w-md mx-auto p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 text-center">
              <span className="text-xs text-slate-500 block mb-1">اعتبار باقیمانده پیامک سازمان:</span>
              <span className="text-2xl font-black text-purple-700 dark:text-purple-400">۴۵۰ پیامک</span>
            </div>

            {/* SMS Recharge Packs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {[
                { id: '1000', count: '۱,۰۰۰ پیامک', price: '۹۵,۰۰۰ تومان' },
                { id: '5000', count: '۵,۰۰۰ پیامک', price: '۴۲۰,۰۰۰ تومان' },
                { id: '10000', count: '۱۰,۰۰۰ پیامک', price: '۷۸۰,۰۰۰ تومان' }
              ].map((pack) => (
                <div
                  key={pack.id}
                  onClick={() => setSelectedSms(pack.id as any)}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition text-center space-y-3 ${
                    selectedSms === pack.id
                      ? 'border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-purple-300'
                  }`}
                >
                  <MessageSquare className="w-6 h-6 mx-auto text-purple-600" />
                  <div className="font-bold text-sm text-slate-800 dark:text-white">{pack.count}</div>
                  <div className="text-xs font-bold text-purple-700 dark:text-purple-400">{pack.price}</div>
                </div>
              ))}
            </div>

            <div className="text-center">
              <button
                onClick={() => alert('انتقال به درگاه پرداخت جهت شارژ پیامک')}
                className="px-8 py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md transition active:scale-95"
              >
                شارژ آنلاین اعتبار پیامک
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-slate-400">در حال بارگذاری صفحه خرید پکیج…</div>}>
      <PricingContent />
    </Suspense>
  );
}

