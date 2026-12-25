'use client';
import SessionGuard from '@/components/SessionGuard';
import PersianDigits from '@/components/PersianDigits';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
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

  useEffect(() => {
    if (!quickHelpOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickHelpOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickHelpOpen]);

  // Escape closes the topmost modal on every page via its labelled close button.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const dialogs = document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]');
      dialogs[dialogs.length - 1]?.querySelector<HTMLButtonElement>('button[aria-label^="بستن"]')?.click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <SessionGuard>
      <LicenseGuard><PersianDigits>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors">
          <a href="#main-content" className="skip-link">رفتن به محتوای صفحه</a>

          <Suspense fallback={null}>
            <Sidebar
              isOpen={mobileSidebarOpen}
              onClose={() => setMobileSidebarOpen(false)}
            />
          </Suspense>

          <div className="flex-1 flex flex-col lg:mr-64 transition-colors">
            <DashboardHeader
              onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              title="سامانه حضور و غیاب و منابع انسانی"
            />

            <main id="main-content" className="dashboard-content min-w-0 flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">
              {children}
            </main>
          </div>

          <div className="hidden sm:block fixed bottom-6 left-6 z-40">
            <button
              type="button"
              onClick={() => setQuickHelpOpen(!quickHelpOpen)}
              aria-label="پشتیبانی آنلاین و راهنما"
              aria-expanded={quickHelpOpen}
              className="w-12 h-12 p-3 bg-gradient-to-tr from-purple-800 to-indigo-700 text-white rounded-full shadow-xl shadow-purple-900/30 hover:scale-105 active:scale-95 transition-transform flex items-center justify-center"
              title="پشتیبانی آنلاین و راهنما"
            >
              <MessageSquareText className="w-5 h-5" aria-hidden="true" />
            </button>

            {quickHelpOpen && (
              <div
                role="dialog"
                aria-modal="false"
                aria-labelledby="quick-help-title"
                className="absolute bottom-16 left-0 w-[min(20rem,calc(100vw-3rem))] bg-surface dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span id="quick-help-title" className="font-bold text-sm text-slate-800 dark:text-slate-100">
                    پشتیبانی آنلاین حضورک
                  </span>
                  <button
                    type="button"
                    aria-label="بستن پنجره پشتیبانی"
                    onClick={() => setQuickHelpOpen(false)}
                    className="p-2 -m-1 rounded-lg text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                  سوالی در خصوص راه‌اندازی شیفت‌ها، ثبت محل کار روی نقشه یا محاسبه کارکرد دارید؟ از صفحه پشتیبانی تیکت ثبت کنید یا تماس بگیرید.
                </p>
                <div className="mt-4 space-y-2">
                  <a
                    href="tel:02191008888"
                    className="block text-center py-2.5 px-4 rounded-xl bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-100 dark:hover:bg-purple-900/70 transition-colors"
                  >
                    تماس با شماره ۰۲۱-۹۱۰۰۸۸۸۸
                  </a>
                  <Link
                    href="/dashboard/support"
                    onClick={() => setQuickHelpOpen(false)}
                    className="block w-full text-center py-2.5 px-4 rounded-xl bg-purple-700 text-white text-xs font-bold hover:bg-purple-800 transition-colors"
                  >
                    رفتن به صفحه پشتیبانی و تیکت
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </PersianDigits></LicenseGuard>
    </SessionGuard>
  );
}
