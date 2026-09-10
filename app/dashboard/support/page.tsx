'use client';

import React from 'react';
import { Headphones, Phone, Mail, MessageCircle, FileQuestion } from 'lucide-react';

export default function SupportPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-400 mb-1">سامانه / پشتیبانی</div>
        <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Headphones className="w-5 h-5 text-purple-600" />
          <span>مرکز پشتیبانی و خدمات پس از فروش</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 mx-auto flex items-center justify-center font-bold">
            <Phone className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">تماس تلفنی</h3>
          <p className="text-xs text-slate-400">پاسخگویی ۸ الی ۲۰</p>
          <div className="font-mono font-bold text-purple-700 dark:text-purple-300 dir-ltr text-sm">
            ۰۲۱ - ۹۱۰۰۸۸۸۸
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 mx-auto flex items-center justify-center font-bold">
            <MessageCircle className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">پشتیبانی آنلاین</h3>
          <p className="text-xs text-slate-400">پیام‌رسان بله و ایتا</p>
          <div className="font-bold text-slate-700 dark:text-slate-200 text-xs">
            @NovaSupport
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-600 mx-auto flex items-center justify-center font-bold">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">ایمیل پشتیبانی</h3>
          <p className="text-xs text-slate-400">پاسخ کمتر از ۲ ساعت</p>
          <div className="font-mono text-purple-700 dark:text-purple-300 text-xs font-bold">
            support@nova.ir
          </div>
        </div>
      </div>
    </div>
  );
}
