'use client';
import SessionGuard from '@/components/SessionGuard';

import React, { useState, Suspense } from 'react';
import Sidebar from '@/components/Sidebar';
import DashboardHeader from '@/components/DashboardHeader';
import LicenseGuard from '@/components/LicenseGuard';
import { MessageSquareText } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [quickHelpOpen, setQuickHelpOpen] = useState(false);

  return (
    <SessionGuard><LicenseGuard>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors">
      
      <a href="#main-content" className="skip-link">رفتن به محتوای صفحه</a>
      {/* Sidebar */}
      <Suspense fallback={null}><Sidebar
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      /></Suspense>

      {/* Main Content Area (offset by right sidebar in RTL) */}
      <div className="flex-1 flex flex-col lg:mr-64 transition-all">
        
        {/* Top Header */}
        <DashboardHeader
          onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          title="سامانه حضور و غیاب و منابع انسانی"
        />

        {/* Page Body */}
        <main id="main-content" className="dashboard-content min-w-0 flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>

      </div>

      {/* Floating Quick Help / Support Widget in Bottom Left (Nova / حضورک) */}
      <div className="hidden sm:block fixed bottom-6 left-6 z-40">
        <button
          onClick={() => setQuickHelpOpen(!quickHelpOpen)}
          className="w-13 h-13 p-3.5 bg-gradient-to-tr from-purple-800 to-indigo-700 text-white rounded-full shadow-xl shadow-purple-900/30 hover:scale-110 active:scale-95 transition-all flex items-center justify-center group"
          title="پشتیبانی آنلاین و راهنما"
        >
          <MessageSquareText className="w-6 h-6" />
        </button>

        {quickHelpOpen && (
          <div className="absolute bottom-16 left-0 w-[min(20rem,calc(100vw-3rem))] bg-surface dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 animate-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="font-bold text-sm text-slate-800 dark:text-slate-100">پشتیبانی آنلاین حضورک</span>
              <button
                onClick={() => setQuickHelpOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
              سوالی در خصوص راه‌اندازی شیفت‌ها، ثبت محل کار روی نقشه یا محاسبه کارکرد دارید؟ همکاران ما آماده راهنمایی شما هستند.
            </p>
            <div className="mt-4 space-y-2">
              <a
                href="tel:02191008888"
                className="block text-center py-2 px-4 rounded-xl bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-100 transition-colors"
              >
                تماس با شماره ۰۲۱-۹۱۰۰۸۸۸۸
              </a>
              <button
                onClick={() => alert('گفتگوی زنده با پشتیبان در حال اتصال...')}
                className="w-full text-center py-2 px-4 rounded-xl bg-purple-700 text-white text-xs font-bold hover:bg-purple-800 transition-colors"
              >
                شروع چت آنلاین
              </button>
            </div>
          </div>
        )}
      </div>

      </div>
    </LicenseGuard></SessionGuard>
  );
}
