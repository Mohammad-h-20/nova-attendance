'use client';

import NotificationBell from '@/components/NotificationBell';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useTheme } from '@/components/ThemeProvider';
import {
  Sun,
  Palette,
  Moon,
  PhoneCall,
  Video,
  ChevronDown,
  User,
  LogOut,
  Settings,
  Menu,
  CreditCard,
  KeyRound,
  ShieldCheck,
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
  const [userProfileModalOpen, setUserProfileModalOpen] = useState(false);
  const [financialModalOpen, setFinancialModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setSupportModalOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (profileOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [profileOpen]);

  return (
    <>
      <header className="min-h-16 bg-surface dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-2 sm:px-4 md:px-6 flex items-center justify-between z-30 sticky top-0 transition-colors">
        <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="منوی ناوبری"
            className="lg:hidden shrink-0 p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="منوی ناوبری"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex items-center gap-2">
            <span className="truncate text-xs sm:text-base font-bold text-slate-800 dark:text-slate-100">
              {title}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'تغییر به تم روشن' : 'تغییر به تم تیره'}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="تغییر حالت شب و روز"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-purple-600" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSupportModalOpen(true)}
            aria-label="پشتیبانی و تماس"
            className="p-2 rounded-xl text-purple-700 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50 transition-colors border border-purple-100 dark:border-purple-900"
            title="پشتیبانی و تماس"
          >
            <PhoneCall className="w-4 h-4" aria-hidden="true" />
          </button>

          <NotificationBell />

          <Link
            href="/dashboard/support"
            className="hidden xl:inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-sm transition-colors"
          >
            <Video className="w-3.5 h-3.5" aria-hidden="true" />
            <span>راهنما و پشتیبانی</span>
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-label="منوی حساب مدیر سامانه"
              aria-expanded={profileOpen}
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              <span className="hidden md:inline">مدیر سامانه</span>
              <span className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold text-xs">
                <User className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            {profileOpen && (
              <div
                role="menu"
                aria-label="گزینه‌های حساب کاربری"
                className="absolute left-0 mt-2 w-56 bg-surface dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50"
              >
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-800 dark:text-white">مدیر سیستم</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">مدیر ارشد سامانه حضورک</div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setUserProfileModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-right transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-blue-500" aria-hidden="true" />
                  <span>اطلاعات کاربری (پروفایل)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setFinancialModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-right transition-colors"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                  <span>اطلاعات مالی و فاکتور</span>
                </button>

                <Link
                  href="/dashboard/roles"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5 text-purple-500" aria-hidden="true" />
                  <span>نقش‌ها و سطوح دسترسی</span>
                </Link>

                <Link
                  href="/dashboard/settings/appearance"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                >
                  <Palette className="w-4 h-4 text-purple-600 dark:text-purple-300" aria-hidden="true" />
                  <span>تنظیمات ظاهری</span>
                </Link>

                <Link
                  href="/license-management"
                  onClick={() => setProfileOpen(false)}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                  <span>مدیریت مرکزی لایسنس‌ها</span>
                </Link>

                <div className="border-t border-slate-100 dark:border-slate-700 my-1" />

                <Link
                  href="/dashboard/settings/work-policies"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  <span>تنظیمات سیستم</span>
                </Link>

                <button
                  type="button"
                  onClick={async () => {
                    await fetch('/api/auth/session', { method: 'DELETE' });
                    window.location.assign('/auth/login');
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-right"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                  <span>خروج از پنل</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {supportModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSupportModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-modal-title"
            onClick={e => e.stopPropagation()}
            className="bg-surface dark:bg-slate-800 rounded-3xl p-4 sm:p-6 max-w-md w-full max-h-[90dvh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
                <PhoneCall className="w-5 h-5" aria-hidden="true" />
                <span id="support-modal-title" className="font-bold text-base">
                  پشتیبانی و تماس با حضورک
                </span>
              </div>
              <button
                type="button"
                aria-label="بستن پنجره پشتیبانی"
                onClick={() => setSupportModalOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="py-4 space-y-3 text-sm">
              <div className="p-3 bg-purple-50 dark:bg-purple-950/50 rounded-xl flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">تلفن پشتیبانی مرکزی:</span>
                <span dir="ltr" className="font-bold text-purple-700 dark:text-purple-300 report-number">
                  ۰۲۱ - ۹۱۰۰۸۸۸۸
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">پشتیبانی تلگرام / بله:</span>
                <span dir="ltr" className="font-bold text-slate-800 dark:text-slate-200 font-latin">
                  @HozurakSupport
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">ساعات پاسخگویی:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">شنبه تا پنج‌شنبه ۸ الی ۲۰</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSupportModalOpen(false)}
              className="btn-primary w-full"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      )}

      <UserProfileModal isOpen={userProfileModalOpen} onClose={() => setUserProfileModalOpen(false)} />
      <FinancialInfoModal isOpen={financialModalOpen} onClose={() => setFinancialModalOpen(false)} />
    </>
  );
}
