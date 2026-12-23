'use client';
import BrandMark from '@/components/BrandMark';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTheme } from '@/components/ThemeProvider';
import { Sun, Moon, Menu, X, ArrowLeft, ShieldCheck, ChevronDown } from 'lucide-react';

export default function LandingHeader() {
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productDropdown, setProductDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-surface/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div className="flex items-center gap-1 sm:gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/25 group-hover:scale-105 transition-transform">
                <span className="text-white font-extrabold text-2xl tracking-tighter"><BrandMark className="w-full h-full"/></span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black bg-gradient-to-r from-purple-700 to-indigo-600 dark:from-purple-400 dark:to-indigo-300 bg-clip-text text-transparent">
                  حضورک
                </span>
                <span className="hidden sm:block text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  سامانه ابری حضور و غیاب و منابع انسانی
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden xl:flex items-center gap-8">
            {/* Products Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProductDropdown(!productDropdown)}
                onMouseEnter={() => setProductDropdown(true)}
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-purple-400 transition-colors py-2"
              >
                <span>محصولات</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {productDropdown && (
                <div 
                  onMouseLeave={() => setProductDropdown(false)}
                  className="absolute top-full right-0 w-72 bg-surface dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-3 px-2 animate-in fade-in slide-in-from-top-2"
                >
                  <Link href="/dashboard" className="flex items-start gap-3 p-3 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-700/50 transition-colors">
                    <div className="w-9 h-9 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center font-bold">🎯</div>
                    <div>
                      <div className="text-sm font-bold text-slate-800 dark:text-white">حضور و غیاب آنلاین</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">ثبت با GPS، وای‌فای و دستگاه</div>
                    </div>
                  </Link>

                  <Link href="/#pillars" className="flex items-start gap-3 p-3 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-700/50 transition-colors">
                    <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 flex items-center justify-center font-bold">📋</div>
                    <div>
                      <div className="text-sm font-bold text-slate-800 dark:text-white">امور اداری و پرسنلی</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">مدارک، قراردادها و پرونده هویتی</div>
                    </div>
                  </Link>

                  <Link href="/#pillars" className="flex items-start gap-3 p-3 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-700/50 transition-colors">
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold">👥</div>
                    <div>
                      <div className="text-sm font-bold text-slate-800 dark:text-white">مدیریت منابع انسانی</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">نظام 5S، ارزیابی، آنبوردینگ</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link href="/#features" className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
              ویژگی‌ها
            </Link>

            <Link href="/#faq" className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
              سوالات متداول
            </Link>

            <Link href="/#contact" className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
              تماس با ما
            </Link>
          </nav>

          {/* Action Buttons & Theme Switch */}
          <div className="flex items-center gap-1 sm:gap-3">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="تغییر تم"
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-purple-600" />}
            </button>

            {/* Login / Register */}
            <Link
              href="/auth/login"
              className="hidden lg:inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-bold text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
            >
              ورود به سامانه
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 px-2 sm:px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-800 hover:to-indigo-700 shadow-md shadow-purple-600/20 hover:shadow-purple-600/30 active:scale-95 transition-colors"
            >
              <span className="hidden sm:inline">ورود به پنل کارگزینی</span><span className="sm:hidden">ورود به پنل</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>

            {/* Mobile Hamburger */}
            <button
              aria-label="منوی سایت" aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-surface dark:bg-slate-900 px-4 pt-4 pb-6 space-y-3">
          <Link
            href="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-bold text-purple-600 bg-purple-50 dark:bg-purple-950"
          >
            ورود مستقیم به پنل حضور و غیاب
          </Link>
          <Link
            href="/#pillars"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            ۳ ستون اصلی (اداری، کارگزینی، منابع انسانی)
          </Link>
          <Link
            href="/#contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            تماس با ما
          </Link>
          <div className="pt-2 flex gap-2">
            <Link
              href="/auth/login"
              className="flex-1 text-center py-2.5 rounded-xl border border-purple-300 dark:border-purple-800 text-sm font-bold text-purple-600"
            >
              ورود
            </Link>
            <Link
              href="/auth/register"
              className="flex-1 text-center py-2.5 rounded-xl bg-purple-600 text-white text-sm font-bold"
            >
              ثبت نام
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
