'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  Users,
  FileSpreadsheet,
  Clock,
  Settings,
  MessageSquare,
  Headphones,
  ShoppingCart,
  Smartphone,
  X,
  ChevronLeft
} from 'lucide-react';

interface SubmenuItem {
  title: string;
  href: string;
}

interface MenuItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  submenus?: SubmenuItem[];
}

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    title: 'داشبورد',
    icon: LayoutDashboard,
    href: '/dashboard'
  },
  {
    id: 'workplace',
    title: 'محل کار',
    icon: Building2,
    submenus: [
      { title: 'لیست محل کار', href: '/dashboard/workplaces' },
      { title: 'افزودن محل کار', href: '/dashboard/workplaces/new' }
    ]
  },
  {
    id: 'shifts',
    title: 'شیفت‌ها',
    icon: CalendarDays,
    submenus: [
      { title: 'لیست شیفت‌ها', href: '/dashboard/shifts' },
      { title: 'تعریف شیفت', href: '/dashboard/shifts?create=1' }
    ]
  },
  {
    id: 'personnel',
    title: 'پرسنل',
    icon: Users,
    submenus: [
      { title: 'لیست پرسنل', href: '/dashboard/personnel' },
      { title: 'افزودن پرسنل', href: '/dashboard/personnel/new' }
    ]
  },
  {
    id: 'reports',
    title: 'گزارشات',
    icon: FileSpreadsheet,
    submenus: [
      { title: 'کارکرد', href: '/dashboard/reports/work-summary' },
      { title: 'تردد', href: '/dashboard/reports/traffic' },
      { title: 'مرخصی', href: '/dashboard/reports/leaves' },
      { title: 'جزئیات مرخصی', href: '/dashboard/reports/leave-details' },
      { title: 'پروژه', href: '/dashboard/reports/projects' },
      { title: 'رهگیری', href: '/dashboard/reports/tracking' },
      { title: 'تردد ناقص', href: '/dashboard/reports/incomplete' }
    ]
  },
  {
    id: 'requests',
    title: 'درخواست‌ها',
    icon: Clock,
    submenus: [
      { title: 'درخواستها', href: '/dashboard/requests' },
      { title: 'در دست بررسی', href: '/dashboard/requests?status=در دست بررسی' },
      { title: 'تایید شده', href: '/dashboard/requests?status=تایید شده' },
      { title: 'رد شده', href: '/dashboard/requests?status=رد شده' }
    ]
  },
  {
    id: 'settings',
    title: 'تنظیمات کسب و کار',
    icon: Settings,
    submenus: [
      { title: 'نقش‌ها و دسترسی‌ها', href: '/dashboard/roles' },
      { title: 'کدهای QR تردد', href: '/dashboard/settings/qr-codes' },
      { title: 'تعطیلات', href: '/dashboard/settings/holidays' },
      { title: 'لیست سیاست کاری', href: '/dashboard/settings/work-policies' },
      { title: 'ثبت سیاست کاری', href: '/dashboard/settings/work-policies/new' },
      { title: 'لیست گروه‌ها', href: '/dashboard/settings/groups' },
      { title: 'گروه جدید', href: '/dashboard/settings/groups?new=1' },
      { title: 'لیست پروژه‌ها', href: '/dashboard/settings/projects' },
      { title: 'پروژه جدید', href: '/dashboard/settings/projects?new=1' },
      { title: 'دستگاه‌ها', href: '/dashboard/settings/devices' },
      { title: 'پنل پیامک', href: '/dashboard/settings/sms' },
      { title: 'تنظیمات درخواست', href: '/dashboard/settings/request-settings' },
      { title: 'وب سرویس', href: '/dashboard/settings/webservice' }
    ]
  },
  {
    id: 'portal',
    title: 'پورتال موبایل',
    icon: Smartphone,
    href: '/portal'
  },
  {
    id: 'messages',
    title: 'پیام',
    icon: MessageSquare,
    href: '/dashboard/messages'
  },
  {
    id: 'support',
    title: 'پشتیبانی',
    icon: Headphones,
    href: '/dashboard/support'
  },
  {
    id: 'pricing',
    title: 'خرید پکیج',
    icon: ShoppingCart,
    submenus: [
      { title: 'تعرفه ها', href: '/pricing?tab=plans' },
      { title: 'سوابق خرید', href: '/pricing?tab=history' },
      { title: 'پرسنل اضافه', href: '/pricing?tab=extra-personnel' },
      { title: 'فضای ذخیره‌سازی', href: '/pricing?tab=storage' },
      { title: 'ماژول رهگیری', href: '/pricing?tab=tracking' },
      { title: 'ماژول API', href: '/pricing?tab=api' },
      { title: 'پنل پیامک', href: '/pricing?tab=sms' }
    ]
  }
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [activeSubmenuId, setActiveSubmenuId] = useState<string | null>(null);

  const activeItem = menuItems.find(m => m.id === activeSubmenuId);

  const handleMenuClick = (item: MenuItem) => {
    if (item.submenus && item.submenus.length > 0) {
      if (activeSubmenuId === item.id) {
        setActiveSubmenuId(null);
      } else {
        setActiveSubmenuId(item.id);
      }
    } else if (item.href) {
      setActiveSubmenuId(null);
      if (onClose) onClose();
      router.push(item.href);
    }
  };

  const handleCloseAll = () => {
    setActiveSubmenuId(null);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Backdrop for mobile or when flyout is open */}
      {(isOpen || activeSubmenuId) && (
        <div
          onClick={handleCloseAll}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 transition-opacity"
        />
      )}

      <div className={`fixed inset-y-0 right-0 z-40 flex transition-transform duration-200 lg:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        
        {/* Primary Icon Sidebar (Rightmost in RTL) */}
        <div className="w-16 md:w-20 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col items-center py-4 h-full z-20 shadow-sm">
          
          {/* Brand Nova Logo */}
          <Link 
            href="/dashboard" 
            onClick={handleCloseAll}
            className="mb-6 flex flex-col items-center group"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-xl shadow-md shadow-purple-600/20 group-hover:scale-105 transition-transform">
              نـ
            </div>
            <span className="text-[11px] font-black text-purple-700 dark:text-purple-400 mt-1">
              حضورک
            </span>
          </Link>

          {/* Scrollable Navigation Icons */}
          <div className="flex-1 w-full overflow-y-auto overflow-x-hidden space-y-1.5 px-2 py-1 scrollbar-none">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isSelected = activeSubmenuId === item.id || (item.href && pathname === item.href);

              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuClick(item)}
                  title={item.title}
                  className={`w-full flex flex-col items-center justify-center p-2 rounded-2xl text-[10px] font-medium transition-all group relative ${
                    isSelected
                      ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-purple-600 dark:hover:text-purple-400'
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-1 transition-transform group-hover:scale-110 ${isSelected ? 'text-purple-700 dark:text-purple-400 stroke-[2.5]' : ''}`} />
                  <span className="text-center truncate w-full text-[9px] leading-tight">
                    {item.title}
                  </span>

                  {/* Submenu indicator caret */}
                  {item.submenus && (
                    <ChevronLeft className={`w-2.5 h-2.5 absolute left-1 opacity-0 group-hover:opacity-100 transition-opacity ${isSelected ? 'opacity-100 text-purple-600' : 'text-slate-400'}`} />
                  )}
                </button>
              );
            })}
          </div>

        </div>

        {/* Secondary Collapsible Flyout Drawer (RTL: to the left of the icon bar) */}
        {activeSubmenuId && activeItem?.submenus && (
          <div className="w-56 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col h-full z-10 animate-in slide-in-from-right-3 duration-150 shadow-2xl">
            
            {/* Header of Drawer */}
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {activeItem.title}
              </span>
              <button
                onClick={() => setActiveSubmenuId(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="بستن منو"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Submenu List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {activeItem.submenus.map((sub, index) => {
                const isSubActive = pathname === sub.href;
                return (
                  <Link
                    key={index}
                    href={sub.href}
                    onClick={handleCloseAll}
                    className={`block px-3 py-2.5 rounded-xl text-xs transition-all ${
                      isSubActive
                        ? 'bg-purple-100/70 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-bold border-r-2 border-purple-600'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-purple-700 dark:hover:text-purple-300'
                    }`}
                  >
                    {sub.title}
                  </Link>
                );
              })}
            </div>

          </div>
        )}

      </div>
    </>
  );
}
