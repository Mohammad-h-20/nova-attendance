'use client';

import React from 'react';
import { MessageSquare, Bell, Clock } from 'lucide-react';

export default function MessagesPage() {
  const messages = [
    {
      title: 'اطلاعیه تعطیلی رسمی',
      sender: 'مدیریت اداری',
      date: '1405/06/07',
      text: 'به اطلاع کلیه همکاران گرامی می‌رساند روز یکشنبه ۸ شهریور به مناسبت میلاد رسول اکرم و امام جعفر صادق (ع) تعطیل رسمی می‌باشد.'
    },
    {
      title: 'ثبت تردد در سامانه جدید',
      sender: 'واحد کارگزینی و فناوری',
      date: '1405/06/01',
      text: 'سامانه ابری حضور و غیاب حضورک فعال گردید. لطفاً نسبت به تایید موقعیت مکانی و دستگاه تلفن همراه خود اقدام فرمایید.'
    }
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-400 mb-1">سامانه / پیام‌ها و اعلانات</div>
        <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-purple-600" />
          <span>صندوق پیام‌ها و اطلاعیه‌های سازمانی</span>
        </h1>
      </div>

      <div className="space-y-4">
        {messages.map((m, idx) => (
          <div key={idx} className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-800 dark:text-white">{m.title}</span>
              <span className="text-[11px] font-bold text-slate-400">{m.date}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{m.text}</p>
            <div className="text-[11px] text-purple-600 dark:text-purple-400 font-bold pt-1">ارسال کننده: {m.sender}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
