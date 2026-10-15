'use client';

import React, { useState } from 'react';
import {
  Headphones,
  Phone,
  Mail,
  MessageCircle,
  FileQuestion,
  Send,
  Ticket,
  CheckCircle2,
  Clock,
  AlertCircle,
  Paperclip,
  Sparkles
} from 'lucide-react';

interface SupportTicket {
  id: string;
  trackingCode: string;
  subject: string;
  category: string;
  priority: 'عادی' | 'مهم' | 'فوری';
  status: 'در حال بررسی' | 'پاسخ داده شده' | 'بسته شده';
  date: string;
  lastReply?: string;
}

export default function SupportPage() {
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('گزارش باگ و خطا');
  const [priority, setPriority] = useState<'عادی' | 'مهم' | 'فوری'>('عادی');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [tickets, setTickets] = useState<SupportTicket[]>([
    {
      id: '1',
      trackingCode: 'TK-84920',
      subject: 'درخواست افزودن فیلد کد پستی در پرونده پرسنلی',
      category: 'درخواست امکانات جدید',
      priority: 'عادی',
      status: 'پاسخ داده شده',
      date: '۱۴۰۵/۰۶/۱۵',
      lastReply: 'با سلام، فیلدهای سفارشی سازمانی در نسخه جدید در بخش پرسنل فعال گردید.'
    },
    {
      id: '2',
      trackingCode: 'TK-84931',
      subject: 'عدم تطابق ساعت تردد در مرورگر سافاری',
      category: 'گزارش باگ و خطا',
      priority: 'فوری',
      status: 'در حال بررسی',
      date: '۱۴۰۵/۰۶/۱۸'
    }
  ]);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    const newTicket: SupportTicket = {
      id: String(Date.now()),
      trackingCode: `TK-${Math.floor(10000 + Math.random() * 90000)}`,
      subject,
      category,
      priority,
      status: 'در حال بررسی',
      date: '۱۴۰۵/۰۶/۱۹'
    };

    setTickets([newTicket, ...tickets]);
    setSubject('');
    setMessage('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12" dir="rtl">
      
      {/* Header */}
      <div className="bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400 mb-1">سامانه / پشتیبانی</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Headphones className="w-5 h-5 text-purple-600" />
            <span>مرکز پشتیبانی و خدمات پس از فروش حضورک</span>
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="w-4 h-4" />
          <span>تیم پشتیبانی فعال و آنلاین</span>
        </div>
      </div>

      {/* Quick Contact Cards (با اصلاح جهت تلفن 021 به صورت LTR) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-surface dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 mx-auto flex items-center justify-center font-bold">
            <Phone className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">تماس تلفنی</h3>
          <p className="text-xs text-slate-400">پاسخگویی شنبه تا چهارشنبه ۸ الی ۲۰</p>
          <div dir="ltr" className="font-bold text-purple-700 dark:text-purple-300 text-base tracking-wider inline-block">
            ۰۲۱ - ۹۱۰۰۸۸۸۸
          </div>
        </div>

        <div className="bg-surface dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 mx-auto flex items-center justify-center font-bold">
            <MessageCircle className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">پشتیبانی آنلاین</h3>
          <p className="text-xs text-slate-400">پیام‌رسان بله و ایتا</p>
          <div className="font-bold text-slate-700 dark:text-slate-200 text-xs font-mono">
            @NovaAttendanceSupport
          </div>
        </div>

        <div className="bg-surface dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-600 mx-auto flex items-center justify-center font-bold">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">ایمیل پشتیبانی</h3>
          <p className="text-xs text-slate-400">پاسخ فنی کمتر از ۲ ساعت</p>
          <div className="text-purple-700 dark:text-purple-300 text-xs font-bold font-mono">
            support@nova-system.ir
          </div>
        </div>
      </div>

      {/* Developer Ticket System (مورد ۲۰: ثبت تیکت به توسعه‌دهنده) */}
      <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-6 shadow-sm">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Ticket className="w-5 h-5 text-purple-600" />
              <span>ثبت تیکت مستقیم به تیم توسعه‌دهنده حضورک</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              جهت گزارش باگ، پیشنهاد امکانات جدید یا درخواست‌های فنی ویژه سازمان، پیام خود را مستقیماً برای تیم فنی ارسال کنید.
            </p>
          </div>
          <div className="text-[11px] font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950 px-3 py-1 rounded-xl">
            میانگین زمان پاسخ: ۱ ساعت
          </div>
        </div>

        {submitted && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5" />
            <span>تیکت شما با موفقیت ثبت شد و به کارشناس توسعه‌دهنده ارجاع داده شد.</span>
          </div>
        )}

        <form onSubmit={handleSubmitTicket} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                موضوع تیکت *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="مثال: مشکل در گزارش‌گیری تردد ناقص یا درخواست ماژول جدید..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                دسته‌بندی درخواست
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
              >
                <option value="گزارش باگ و خطا">گزارش باگ و خطا</option>
                <option value="درخواست امکانات جدید">درخواست امکانات جدید</option>
                <option value="بهبود ظاهر و تجربه کاربری">بهبود ظاهر و تجربه کاربری</option>
                <option value="مشاوره فنی و وب‌سرویس">مشاوره فنی و وب‌سرویس</option>
                <option value="ارتقای پکیج و لایسنس">ارتقای پکیج و لایسنس</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                اولویت رسیدگی
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['عادی', 'مهم', 'فوری'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2 rounded-xl font-bold text-center transition-all ${
                      priority === p
                        ? p === 'فوری'
                          ? 'bg-rose-700 text-white shadow-sm'
                          : p === 'مهم'
                          ? 'bg-amber-700 text-white shadow-sm'
                          : 'bg-purple-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                فایل ضمیمه یا اسکرین‌شات (اختیاری)
              </label>
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer text-slate-500 hover:text-purple-600">
                <Paperclip className="w-4 h-4" />
                <span className="text-[11px]">انتخاب فایل تصویر باگ یا لاگ خطا (حداکثر ۵ مگابایت)</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              شرح کامل پیام / گزارش *
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="لطفاً جزییات دقیق باگ یا پیشنهاد خود را بنویسید تا تیم توسعه در اسرع وقت اقدام نمایند..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold shadow-md shadow-purple-600/20 active:scale-95 transition-all flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>ارسال تیکت به توسعه‌دهنده</span>
            </button>
          </div>
        </form>

        {/* Tickets History Table */}
        <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-sm text-slate-800 dark:text-white mb-3">
            سوابق تیکت‌های ارسالی سازمان
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-right whitespace-nowrap">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4">کد پیگیری</th>
                  <th className="py-3 px-4">موضوع</th>
                  <th className="py-3 px-4">دسته‌بندی</th>
                  <th className="py-3 px-4">اولویت</th>
                  <th className="py-3 px-4">تاریخ ثبت</th>
                  <th className="py-3 px-4">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-purple-700 dark:text-purple-300 font-mono">
                      {t.trackingCode}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {t.subject}
                      {t.lastReply && (
                        <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-normal mt-0.5">
                          آخرین پاسخ: {t.lastReply}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{t.category}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                        t.priority === 'فوری'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          : t.priority === 'مهم'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{t.date}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                        t.status === 'پاسخ داده شده'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
