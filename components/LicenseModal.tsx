"use client";
import Link from 'next/link';
import { ShieldCheck, X, ArrowUpRight } from 'lucide-react';

export default function LicenseModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"><div role="dialog" aria-modal="true" aria-labelledby="legacy-license-title" className="surface-card max-w-md w-full space-y-4"><div className="flex justify-between items-center"><h2 id="legacy-license-title" className="font-bold flex items-center gap-2"><ShieldCheck size={20} />مدیریت مرکزی لایسنس‌ها</h2><button onClick={onClose} aria-label="بستن"><X size={18} /></button></div><p className="text-sm leading-7 text-slate-500 dark:text-slate-400">صدور، تغییر اعتبار، وضعیت نصب‌ها و تاریخچه عملیات به کنسول مستقل منتقل شده است.</p><Link href="/license-management" onClick={onClose} className="license-primary flex justify-center items-center gap-2">ورود به کنسول<ArrowUpRight size={17} /></Link></div></div>;
}
