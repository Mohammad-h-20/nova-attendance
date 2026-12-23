'use client';

import React from 'react';
import Link from 'next/link';
import LandingHeader from '@/components/LandingHeader';
import {
  Clock,
  MapPin,
  Wifi,
  Smartphone,
  Calendar,
  FileCheck,
  Award,
  Users2,
  FileText,
  BadgePercent,
  CheckCircle2,
  ArrowLeft,
  Briefcase,
  Layers,
  Sparkles,
  ShieldCheck,
  BarChart3,
  Building,
  HelpCircle,
  Phone,
  Mail
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <LandingHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
        {/* Glow decorative blur */}
        <div className="absolute top-1/4 right-1/2 translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/15 dark:bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-72 h-72 bg-indigo-500/15 dark:bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-50 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs font-bold animate-in fade-in slide-in-from-bottom-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>نسل نوین سامانه‌های منابع انسانی و ثبت تردد آنلاین</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight sm:leading-snug">
              مدیریت هوشمند تردد و پرسنل،
              <span className="block bg-gradient-to-r from-purple-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                ساده‌تر، دقیق‌تر و بدون مرز
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              سامانه ابری مدیریت هوشمند حضور و غیاب و کارگزینی حضورک با قابلیت تعریف شیفت‌های پیچیده، ثبت تردد بر پایه موقعیت جغرافیایی GPS، سیگنال وای‌فای و دستگاه‌های هوشمند بیومتریک.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-800 hover:to-indigo-700 text-white font-black text-base shadow-xl shadow-purple-600/25 hover:shadow-purple-600/35 active:scale-95 transition-colors"
              >
                <span>ورود به سامانه حضور و غیاب</span>
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <Link
                href="/auth/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-surface dark:bg-slate-900 border-2 border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-slate-800 text-purple-700 dark:text-purple-300 font-bold text-base transition-colors"
              >
                <span>ثبت‌نام رایگان سازمان</span>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>۱۴ روز نسخه آزمایشی رایگان</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>اتصال به دیتابیس اختصاصی PostgreSQL</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>سازگار با انواع دستگاه‌های ساعت‌زن</span>
              </div>
            </div>

          </div>

          {/* Interactive Preview Mockup */}
          <div className="mt-14 relative rounded-3xl p-2 bg-gradient-to-b from-purple-400/20 via-slate-200/40 dark:via-slate-800/40 to-transparent shadow-2xl">
            <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden p-4 md:p-6 shadow-inner">
              
              {/* Fake Window Controls */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <div className="text-xs font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-4 py-1 rounded-full border border-purple-200 dark:border-purple-800">
                  سامانه مدیریت هوشمند حضور و غیاب حضورک
                </div>
                <div className="text-xs font-bold text-purple-600 dark:text-purple-300">سامانه فعال</div>
              </div>

              {/* Mini Dashboard Preview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60">
                  <div className="text-xs font-bold text-blue-700 dark:text-blue-300">پرسنل کل</div>
                  <div className="text-2xl font-black text-blue-900 dark:text-blue-100 mt-2">۵ نفر</div>
                </div>
                <div className="p-4 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/60">
                  <div className="text-xs font-bold text-purple-700 dark:text-purple-300">حاضرین امروز</div>
                  <div className="text-2xl font-black text-purple-900 dark:text-purple-100 mt-2">۳ نفر</div>
                </div>
                <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/60">
                  <div className="text-xs font-bold text-rose-700 dark:text-rose-300">غایبین</div>
                  <div className="text-2xl font-black text-rose-900 dark:text-rose-100 mt-2">۱ نفر</div>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/60">
                  <div className="text-xs font-bold text-amber-700 dark:text-amber-300">در مرخصی</div>
                  <div className="text-2xl font-black text-amber-900 dark:text-amber-100 mt-2">۱ نفر</div>
                </div>
              </div>

              <div className="text-center">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 text-sm font-bold text-purple-600 dark:text-purple-400 hover:text-purple-800"
                >
                  <span>مشاهده پنل واقعی و اجرای زنده سامانه</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* 3 Pillars Section (ستون‌های اصلی سه‌گانه) */}
      <section id="pillars" className="py-20 bg-surface dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-xs font-bold text-purple-600 dark:text-purple-300 dark:text-purple-400 tracking-wider uppercase bg-purple-50 dark:bg-purple-950/80 px-3 py-1 rounded-full">
              معماری یکپارچه سازمانی
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
              سه رکن اساسی مدیریت منابع و پرسنل
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              سامانه ما تمام نیازهای سرمایه انسانی شما را در سه دپارتمان تخصصی اداری، کارگزینی و منابع انسانی پوشش می‌دهد:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Pillar 1: اداری */}
            <div className="rounded-3xl p-6 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:shadow-xl transition-colors flex flex-col justify-between group">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <FileText className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  ۱. امور اداری
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                  مدیریت متمرکز و الکترونیکی اسناد و قراردادها بدون نیاز به بایگانی‌های حجیم کاغذی.
                </p>

                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    <span>مدارک و بایگانی اسناد</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    <span>اطلاعات هویتی و پرسنلی</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    <span>قراردادهای کاری و تعهدنامه‌ها</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    <span>مدارک تحصیلی و ضمانت‌ها</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-700 text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center justify-between">
                <span>بخش تکمیلی اداری</span>
                <span>آماده توسعه</span>
              </div>
            </div>

            {/* Pillar 2: کارگزینی (Active Core!) */}
            <div className="rounded-3xl p-6 bg-gradient-to-b from-purple-50 via-white to-purple-50/40 dark:from-purple-950/40 dark:via-slate-800 dark:to-purple-950/20 border-2 border-purple-500/80 shadow-xl shadow-purple-500/10 flex flex-col justify-between group relative overflow-hidden">
              <div className="absolute top-3 left-3 bg-purple-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase">
                🎯 تمرکز فعلی و فعال
              </div>

              <div>
                <div className="w-14 h-14 rounded-2xl bg-purple-700 text-white flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-lg shadow-purple-600/30">
                  <Clock className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  ۲. امور کارگزینی
                </h3>
                <p className="text-xs text-purple-700 dark:text-purple-300 font-medium mb-6 leading-relaxed">
                  موتور پیشرفته حضور و غیاب هوشمند با شیفت‌های چندگانه، ردیابی لوکیشن و اعتبارسنجی وای‌فای.
                </p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-surface dark:bg-slate-800 border border-purple-200 dark:border-purple-800 text-xs font-black text-purple-800 dark:text-purple-300 shadow-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-600 animate-ping" />
                      <span>حضور و غیاب هوشمند (کامل)</span>
                    </div>
                    <span className="text-[10px] bg-purple-100 dark:bg-purple-900 px-2 py-0.5 rounded text-purple-700 dark:text-purple-300">فعال</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    <span>محاسبه حقوق و دستمزد</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    <span>آیین‌نامه و قوانین داخلی</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-purple-200 dark:border-purple-800">
                <Link
                  href="/dashboard"
                  className="w-full py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-md shadow-purple-600/20"
                >
                  <span>ورود مستقیم به پنل حضور و غیاب</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Pillar 3: منابع انسانی */}
            <div className="rounded-3xl p-6 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:shadow-xl transition-colors flex flex-col justify-between group">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Users2 className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  ۳. مدیریت منابع انسانی
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                  توسعه استعدادها، بهبود مستمر، استانداردسازی محیط کار و پایش بهره‌وری سازمان.
                </p>

                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>نظام آراستگی ۵S سازمانی</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>ارزیابی ۳۶۰ درجه عملکرد</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>جذب و استخدام نخبگان</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>آنبوردینگ و آف‌بوردینگ پرسنل</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-700 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-between">
                <span>ماژول توسعه منابع انسانی</span>
                <span>فاز بعدی</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Features Showcase Section */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
              امکانات کلیدی ماژول حضور و غیاب
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              تمام ابزارهای مورد نیاز برای نظارت دقیق بر تردد بدون تقلب، در هر زمان و مکان
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div className="p-6 rounded-3xl bg-surface dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-600 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center mb-4 font-black">
                <MapPin className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                ثبت تردد با موقعیت مکانی (GPS)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                تعیین شعاع مجاز تردد روی نقشه تعاملی برای شعبات مختلف سازمان با اعتبارسنجی دقیق فاصله پرسنل.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-surface dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-600 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center mb-4 font-black">
                <Wifi className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                اعتبارسنجی با سیگنال وای‌فای (BSSID)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                حتی بدون نیاز به اتصال به اینترنت، دستگاه حضور پرسنل را صرفاً در محدوده پوشش امواج مودم تایید می‌کند.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-surface dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-600 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center mb-4 font-black">
                <Smartphone className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                قفل سخت‌افزاری دستگاه (Device Lock)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                جلوگیری از تقلب با محدودسازی ثبت تردد هر پرسنل صرفاً به یک تلفن همراه اختصاصی تایید شده.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-surface dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-600 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center mb-4 font-black">
                <Calendar className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                شیفت‌های ساده و تقویمی سفارشی
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                پشتیبانی از شیفت‌های اداری ثابت، دوشیفت روزانه، چرخشی، شب‌کاری و پروژه‌ای با زمان شناوری مجاز.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-surface dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-600 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mb-4 font-black">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                ۷ گزارش جامع با خروجی اکسل
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                گزارش کارکرد، تردد، مانده مرخصی، پروژه‌ها، رهگیری زنده، تردد ناقص و تاخیرات به صورت تفکیک‌شده.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-surface dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-600 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-600 flex items-center justify-center mb-4 font-black">
                <Building className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                اتصال مستقیم به دستگاه‌های ساعت‌زن
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                همگام‌سازی لحظه‌ای با انواع دستگاه‌های تشخیص چهره، اثر انگشت و کارت‌خوان‌های شبکه.
              </p>
            </div>

          </div>

        </div>
      </section>


      {/* FAQ & Contact */}
      <section id="faq" className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white">سوالات متداول</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">پاسخ سریع به متداول‌ترین پرسش‌های مدیران و کارشناسان منابع انسانی</p>
          </div>

          <div className="space-y-4 text-sm">
            <div className="p-5 rounded-2xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <h5 className="font-bold text-slate-900 dark:text-white mb-2">
                آیا ثبت تردد نیاز به نصب دستگاه ساعت‌زن گران‌قیمت دارد؟
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                خیر! پرسنل می‌توانند با تلفن همراه خود و با استفاده از مکان‌یاب GPS یا اتصال به سیگنال وای‌فای شرکت تردد خود را ثبت نمایند. در صورت تمایل نیز اتصال به دستگاه‌های فیزیکی پشتیبانی می‌شود.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <h5 className="font-bold text-slate-900 dark:text-white mb-2">
                چگونه از ثبت تردد جعلی یا فرستادن لوکیشن ساختگی جلوگیری می‌شود؟
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                سامانه مجهز به الگوریتم‌های تشخیص Mock Location و قفل شناسه سخت‌افزاری دستگاه بوده و همچنین تطبیق همزمان مک‌آدرس وای‌فای (BSSID) مانع از هرگونه ثبت تردد غیرمجاز می‌گردد.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <h5 className="font-bold text-slate-900 dark:text-white mb-2">
                آیا اطلاعات در پایگاه داده PostgreSQL سازمان به صورت امن ذخیره می‌شود؟
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                بله، کلیه داده‌ها در بستر امن PostgreSQL با رمزنگاری پیشرفته ذخیره شده و امکان بک‌آپ‌گیری روزانه و اتصال محلی نیز فراهم است.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-purple-600 text-white font-extrabold flex items-center justify-center">نـ</div>
                <span className="text-xl font-black text-white">حضورک</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                سامانه جامع مدیریت تردد، شیفت، مرخصی و کارگزینی مدرن سازمانی.
              </p>
            </div>

            <div>
              <h6 className="text-sm font-bold text-white mb-4">بخش‌های سامانه</h6>
              <ul className="space-y-2 text-xs">
                <li><Link href="/dashboard" className="hover:text-purple-400">داشبورد حضور و غیاب</Link></li>
                <li><Link href="/dashboard/workplaces" className="hover:text-purple-400">مدیریت محل‌های کار</Link></li>
                <li><Link href="/dashboard/shifts" className="hover:text-purple-400">تعریف شیفت‌های کاری</Link></li>
                <li><Link href="/dashboard/reports/work-summary" className="hover:text-purple-400">گزارشات کارکرد پرسنل</Link></li>
              </ul>
            </div>

            <div>
              <h6 className="text-sm font-bold text-white mb-4">۳ ستون اصلی</h6>
              <ul className="space-y-2 text-xs">
                <li><span className="text-slate-400">امور اداری و مدارک</span></li>
                <li><span className="text-purple-400 font-bold">کارگزینی و تردد (فعال)</span></li>
                <li><span className="text-slate-400">مدیریت منابع انسانی و ۵S</span></li>
              </ul>
            </div>

            <div>
              <h6 className="text-sm font-bold text-white mb-4">تماس و پشتیبانی</h6>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-purple-400" aria-hidden="true" />
                  <span dir="ltr" className="report-number">۰۲۱ - ۹۱۰۰۸۸۸۸</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-purple-400" aria-hidden="true" />
                  <span className="font-latin">support@hozurak.ir</span>
                </div>
              </div>
            </div>

          </div>

          <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500">
            تمامی حقوق مادی و معنوی برای سامانه جامع حضور و غیاب و منابع انسانی محفوظ است © ۱۴۰۵
          </div>
        </div>
      </footer>

    </div>
  );
}
