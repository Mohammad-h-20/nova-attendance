'use client';
import React, { Suspense, useEffect, useState } from 'react';
import { LayoutDashboard, Factory, Users, Calculator, HandCoins, Landmark, Settings, FileBarChart, CalendarClock, Headphones } from 'lucide-react';
import SessionGuard from '@/components/SessionGuard';
import LicenseGuard from '@/components/LicenseGuard';
import PersianDigits from '@/components/PersianDigits';
import Sidebar, { type MenuItem } from '@/components/Sidebar';
import DashboardHeader from '@/components/DashboardHeader';

const payrollMenu: MenuItem[] = [
  { id: 'payroll-home', title: 'داشبورد حقوق', icon: LayoutDashboard, href: '/payroll' },
  { id: 'payroll-workshops', title: 'کارگاه', icon: Factory, submenus: [
    { title: 'لیست کارگاه‌ها', href: '/payroll/workshops' },
    { title: 'ثبت کارگاه جدید', href: '/payroll/workshops/new' },
  ] },
  { id: 'payroll-personnel', title: 'پرسنل', icon: Users, submenus: [
    { title: 'لیست پرسنل و احکام', href: '/payroll/personnel' },
    { title: 'ثبت حکم حقوقی گروهی', href: '/payroll/personnel?group=1' },
    { title: 'ثبت پرسنل جدید', href: '/dashboard/personnel/new' },
  ] },
  { id: 'payroll-salary', title: 'عملیات حقوق', icon: Calculator, submenus: [
    { title: 'لیست حقوق', href: '/payroll/salary' },
    { title: 'ثبت حقوق جدید', href: '/payroll/salary/new' },
    { title: 'ثبت مشابه ماه قبل', href: '/payroll/salary/new?fill=1' },
  ] },
  { id: 'payroll-advances', title: 'مساعده', icon: HandCoins, href: '/payroll/advances' },
  { id: 'payroll-loans', title: 'وام', icon: Landmark, submenus: [
    { title: 'لیست وام‌ها', href: '/payroll/loans' },
    { title: 'ثبت وام جدید', href: '/payroll/loans/new' },
  ] },
  { id: 'payroll-settings', title: 'تنظیمات', icon: Settings, submenus: [
    { title: 'لیست قراردادها', href: '/payroll/contracts' },
    { title: 'ثبت قرارداد دلخواه', href: '/payroll/contracts/new' },
    { title: 'پایه حقوق و مالیات', href: '/payroll/settings/general' },
    { title: 'عوامل حقوقی', href: '/payroll/settings/factors' },
    { title: 'تنظیمات عیدی', href: '/payroll/settings/eidi' },
    { title: 'تنظیمات حق سنوات', href: '/payroll/settings/sanavat' },
    { title: 'تنظیمات چاپ', href: '/payroll/settings/print' },
    { title: 'پشتیبان‌گیری', href: '/payroll/settings/backup' },
  ] },
  { id: 'payroll-report', title: 'گزارش جامع', icon: FileBarChart, href: '/payroll/report' },
  { id: 'payroll-attendance', title: 'حضور و غیاب', icon: CalendarClock, href: '/dashboard' },
  { id: 'payroll-support', title: 'پشتیبانی', icon: Headphones, href: '/dashboard/support' },
];
const moduleOf = (href: string) => href.startsWith('/payroll') ? 'payroll' : href.startsWith('/dashboard/personnel') ? 'personnel' : null;

export default function PayrollLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  // Escape closes the topmost modal via its labelled close button (same as the attendance panel).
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
            <Sidebar isOpen={open} onClose={() => setOpen(false)} items={payrollMenu} home="/payroll" subtitle="حقوق و دستمزد" footer="سامانه حقوق و دستمزد حضورک" moduleOf={moduleOf} />
          </Suspense>
          <div className="flex-1 flex flex-col lg:mr-64 transition-colors">
            <DashboardHeader onToggleSidebar={() => setOpen(!open)} title="سامانه حقوق و دستمزد" />
            <main id="main-content" className="dashboard-content payroll-content min-w-0 flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">{children}</main>
          </div>
        </div>
      </PersianDigits></LicenseGuard>
    </SessionGuard>
  );
}
