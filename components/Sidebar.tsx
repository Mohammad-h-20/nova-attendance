'use client';
import BrandMark from '@/components/BrandMark';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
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
  Wallet,
  X,
  ChevronLeft
} from 'lucide-react';

export interface SubmenuItem {
  title: string;
  href: string;
}

export interface MenuItem {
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
      { title: 'تنظیمات ظاهری', href: '/dashboard/settings/appearance' },
      { title: 'مدیریت مرکزی لایسنس‌ها', href: '/license-management' },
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
    id: 'payroll',
    title: 'حقوق و دستمزد',
    icon: Wallet,
    href: '/payroll'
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
  /** Another module (e.g. payroll) passes its own menu, home link, caption and permission module per link. */
  items?: MenuItem[];
  home?: string;
  subtitle?: string;
  footer?: string;
  moduleOf?: (href: string) => string | null;
}

export default function Sidebar({ isOpen, onClose, items = menuItems, home = '/dashboard', subtitle = 'مدیریت حضور و منابع انسانی', footer = 'سامانه مدیریت حضور و غیاب', moduleOf }: SidebarProps) {
  const pathname = usePathname();
  const [account,setAccount]=useState<any>(null);
  useEffect(()=>{fetch('/api/auth/session').then(r=>r.json()).then(d=>{if(d.success)setAccount(d.data)})},[]);
  const canHref=(href:string)=>{
    if(!account)return false;if(account.systemAdmin)return true;
    if(href.startsWith('/portal')||href.startsWith('/pricing'))return true;
    const module=moduleOf?.(href)||(href.startsWith('/payroll')?'payroll':href.includes('/roles')?'access':href.includes('/settings')?'settings':href.includes('/personnel')?'personnel':href.includes('/workplaces')?'workplaces':href.includes('/shifts')?'shifts':href.includes('/requests')?'requests':href.includes('/reports')?'reports':'dashboard');
    return module==='requests'&&account.inboxReviewer||account.permissions.some((p:any)=>p.module===module&&p.view);
  };
  const visibleItems=items.map(item=>({...item,submenus:item.submenus?.filter(sub=>canHref(sub.href))})).filter(item=>item.href?canHref(item.href):!!item.submenus?.length);
  const search = useSearchParams();
  const [expanded, setExpanded] = useState<string | null>(null);
  const matches = (href: string) => {
    const [path, query] = href.split('?');
    if (pathname !== path) return false;
    if (!query) return search.toString() === '';
    return Array.from(new URLSearchParams(query).entries()).every(([key, value]) => search.get(key) === value);
  };
  useEffect(() => {
    const current = items.find(item => item.submenus?.some(sub => sub.href.split('?')[0] === pathname));
    setExpanded(current?.id || null);
  }, [pathname, items]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', close);
    if (isOpen) document.getElementById('sidebar-close')?.focus();
    return () => window.removeEventListener('keydown', close);
  }, [isOpen, onClose]);
  return <>
    {isOpen && <button aria-label="بستن منوی کناری" onClick={onClose} className="fixed inset-0 bg-slate-950/50 z-40 lg:hidden" />}
    <aside aria-label="منوی اصلی" className={`app-sidebar fixed inset-y-0 right-0 z-40 w-64 max-w-[85vw] bg-surface dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col transition-transform lg:translate-x-0 ${isOpen ? 'translate-x-0 visible' : 'translate-x-full invisible lg:visible'}`}>
      <div className="h-20 px-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 shrink-0"><Link href={home} onClick={onClose} className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-purple-700 text-white font-black flex items-center justify-center"><BrandMark className="w-full h-full"/></div><div><strong className="block text-lg">حضورک</strong><span className="text-[11px] text-slate-500">{subtitle}</span></div></Link><button id="sidebar-close" aria-label="بستن منو" onClick={onClose} className="lg:hidden p-2"><X size={18} /></button></div>
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">{visibleItems.map(item => {
        const Icon = item.icon;
        const active = item.href ? matches(item.href) : item.submenus?.some(sub => matches(sub.href));
        const style = `w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${active ? 'bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-200 font-bold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`;
        return <div key={item.id}>{item.href ? <Link href={item.href} onClick={onClose} aria-current={active ? 'page' : undefined} className={style}><Icon className="w-[18px] h-[18px] shrink-0" /><span>{item.title}</span></Link>
          : <><button aria-expanded={expanded === item.id} aria-controls={`menu-${item.id}`} onClick={() => setExpanded(expanded === item.id ? null : item.id)} className={style}><Icon className="w-[18px] h-[18px] shrink-0" /><span className="flex-1 text-right">{item.title}</span><ChevronLeft className={`w-4 h-4 transition-transform ${expanded === item.id ? '-rotate-90' : ''}`} /></button>
          {expanded === item.id && <div id={`menu-${item.id}`} className="mr-5 pr-3 my-2 border-r border-slate-200 dark:border-slate-700 space-y-1">{item.submenus?.map(sub => <Link key={sub.href} href={sub.href} onClick={onClose} aria-current={matches(sub.href) ? 'page' : undefined} className={`block px-3 py-2.5 rounded-lg text-xs leading-5 ${matches(sub.href) ? 'bg-purple-50 text-purple-800 dark:bg-purple-950 dark:text-purple-200 font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>{sub.title}</Link>)}</div>}</>}
        </div>;
      })}</nav>
      <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">{footer}</div>
    </aside>
  </>;
}
