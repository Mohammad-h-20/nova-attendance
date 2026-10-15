'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTheme } from '@/components/ThemeProvider';
import {
  Sun,
  Palette,
  Moon,
  Bell,
  PhoneCall,
  Video,
  ChevronDown,
  User,
  LogOut,
  Settings,
  HelpCircle,
  Menu,
  CreditCard,
  KeyRound,
  ShieldCheck
} from 'lucide-react';
import UserProfileModal from '@/components/UserProfileModal';
import FinancialInfoModal from '@/components/FinancialInfoModal';


interface DashboardHeaderProps {
  onToggleSidebar?: () => void;
  title?: string;
}

export default function DashboardHeader({ onToggleSidebar, title = 'داشبورد' }: DashboardHeaderProps) {
  const { isDark, toggleTheme } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userProfileModalOpen, setUserProfileModalOpen] = useState(false);
  const [financialModalOpen, setFinancialModalOpen] = useState(false);


  return (
    <>
      <header className="min-h-16 bg-surface dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-2 sm:px-4 md:px-6 flex items-center justify-between z-30 sticky top-0 transition-colors">
        
        {/* Right side (RTL): Breadcrumb / Title & Mobile Menu Toggle */}
        <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-3">
          <button
            onClick={onToggleSidebar}
            aria-label="منوی ناوبری"
            className="lg:hidden shrink-0 p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="منوی ناوبری"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex items-center gap-2">
            <span className="truncate text-xs sm:text-base font-bold text-slate-800 dark:text-slate-100">
              {title}
            </span>
          </div>
        </div>

        {/* Left side (RTL): Actions, Video Tutorial, Notifications, Support, Dark Mode, Profile */}
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
          
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="تغییر تم"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="تغییر حالت شب و روز"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-purple-600" />}
          </button>

          {/* Support Phone Icon */}
          <div className="relative">
            <button
              onClick={() => setSupportModalOpen(true)}
              className="p-2 rounded-xl text-purple-700 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50 transition-colors border border-purple-100 dark:border-purple-900"
              title="پشتیبانی و تماس"
            >
              <PhoneCall className="w-4 h-4" />
            </button>
          </div>

          {/* Notification Bell with Badge */}
          <div className="relative">
            <button
              aria-label="اعلان‌ها" aria-expanded={notifOpen}
              onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
              title="اعلان‌ها"
            >
              <Bell className="w-4 h-4" />
            </button>

            {notifOpen && (
              <div className="fixed top-16 left-4 right-4 sm:absolute sm:top-auto sm:right-auto sm:left-0 mt-2 sm:w-80 bg-surface dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-3 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 pb-2 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">اعلان‌های سامانه</span>
                  <span className="text-[10px] text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full font-bold">۰ جدید</span>
                </div>
                <div className="p-6 text-center text-xs text-slate-400">
                  در حال حاضر اعلانی برای نمایش وجود ندارد.
                </div>
              </div>
            )}
          </div>

          {/* Purple Pill Button: ویدیو آموزش کار با پنل */}
          <Link
            href="#"
            className="hidden xl:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-sm transition-all active:scale-95"
          >
            <Video className="w-3.5 h-3.5" />
            <span>ویدیو آموزش کار با پنل</span>
          </Link>

          {/* User Profile dropdown */}
          <div className="relative">
            <button
              aria-label="مدیر سامانه" aria-expanded={profileOpen}
              onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
              className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden md:inline">مدیر سامانه</span>
              <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold text-xs">
                <User className="w-4 h-4" />
              </div>
            </button>

            {profileOpen && (
              <div className="absolute left-0 mt-2 w-56 bg-surface dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-800 dark:text-white">مدیر سیستم</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">مدیر ارشد سامانه حضورک</div>
                </div>

                {/* اطلاعات کاربری (تصویر ۱) */}
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    setUserProfileModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-right transition"
                >
                  <User className="w-3.5 h-3.5 text-blue-500" />
                  <span>اطلاعات کاربری (پروفایل)</span>
                </button>

                {/* اطلاعات مالی (تصویر ۳) */}
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    setFinancialModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-right transition"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-500" />
                  <span>اطلاعات مالی و فاکتور</span>
                </button>

                {/* نقش‌ها و دسترسی‌ها (تصویر ۲) */}
                <Link
                  href="/dashboard/roles"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition"
                >
                  <KeyRound className="w-3.5 h-3.5 text-purple-500" />
                  <span>نقش‌ها و سطوح دسترسی</span>
                </Link>

                <Link href="/dashboard/settings/appearance" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-4 py-3 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40"><Palette className="w-4 h-4 text-purple-600 dark:text-purple-300" /><span>تنظیمات ظاهری</span></Link>

                <Link href="/license-management" onClick={() => setProfileOpen(false)} className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40"><ShieldCheck className="w-3.5 h-3.5 text-amber-500" /><span>مدیریت مرکزی لایسنس‌ها</span></Link>

                <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>

                <Link
                  href="/dashboard/settings/work-policies"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-400" />
                  <span>تنظیمات سیستم</span>
                </Link>
                <Link
                  href="/"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                  <span>خروج از پنل</span>
                </Link>
              </div>
            )}
          </div>

        </div>

      </header>

      {/* Support Modal */}
      {supportModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface dark:bg-slate-800 rounded-3xl p-4 sm:p-6 max-w-md w-full max-h-[90dvh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
                <PhoneCall className="w-5 h-5" />
                <span className="font-bold text-base">پشتیبانی و تماس با حضورک</span>
              </div>
              <button
                onClick={() => setSupportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>
            <div className="py-4 space-y-3 text-sm">
              <div className="p-3 bg-purple-50 dark:bg-purple-950/50 rounded-xl flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">تلفن پشتیبانی مرکزی:</span>
                <span className="font-mono font-bold text-purple-700 dark:text-purple-300 dir-ltr">۰۲۱ - ۹۱۰۰۸۸۸۸</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">پشتیبانی تلگرام / بله:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">@NovaSupport</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">ساعات پاسخگویی:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">شنبه تا پنج‌شنبه ۸ الی ۲۰</span>
              </div>
            </div>
            <button
              onClick={() => setSupportModalOpen(false)}
              className="w-full py-2.5 bg-purple-700 text-white rounded-xl font-bold hover:bg-purple-800 transition-colors"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      )}

      {/* User Profile Modal (تصویر ۱) */}
      <UserProfileModal
        isOpen={userProfileModalOpen}
        onClose={() => setUserProfileModalOpen(false)}
      />

      {/* Financial Info Modal (تصویر ۳) */}
      <FinancialInfoModal
        isOpen={financialModalOpen}
        onClose={() => setFinancialModalOpen(false)}
      />

      {/* License Manager Modal */}
    </>
  );
}
