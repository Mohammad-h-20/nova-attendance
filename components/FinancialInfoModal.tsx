'use client';

import React, { useState, useEffect } from 'react';
import { FinancialInfo } from '@/lib/types';
import { 
  X, BadgePercent, AlertCircle, Info, User, CreditCard, 
  Smartphone, Phone, MapPin, Hash, CheckCircle2 
} from 'lucide-react';

interface FinancialInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FinancialInfoModal({ isOpen, onClose }: FinancialInfoModalProps) {
  const [financial, setFinancial] = useState<FinancialInfo>({
    userType: 'حقیقی',
    fullName: '',
    nationalCode: '',
    mobile: '',
    province: '',
    county: '',
    city: '',
    postalCode: '',
    landlinePhone: '',
    address: '',
    isLocked: false
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchFinancialInfo();
    }
  }, [isOpen]);

  const fetchFinancialInfo = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/financial-info');
      const data = await res.json();
      if (data.success && data.financialInfo) {
        setFinancial(data.financialInfo);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/financial-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(financial)
      });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: 'اطلاعات مالی با موفقیت بروزرسانی شد.' });
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setMsg({ type: 'error', text: data.error || 'خطا در ذخیره اطلاعات مالی' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'خطا در برقراری ارتباط با سرور' });
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div role="dialog" aria-modal="true" className="bg-surface dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden text-right" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0 px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <BadgePercent className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 dark:text-white text-lg">اطلاعات مالی و فاکتور</h2>
              <p className="text-xs text-slate-400">اطلاعات ثبت شده جهت صدور فاکتور رسمی و امور مالیاتی استفاده خواهد شد</p>
            </div>
          </div>
          <button 
            type="button"
            aria-label="بستن"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="p-12 text-center text-slate-400">در حال بارگذاری اطلاعات مالی…</div>
        ) : (
          <form onSubmit={handleSave} className="min-h-0 p-4 sm:p-6 space-y-4 overflow-y-auto">
            {/* 2 Blue Informational Alerts (مطابق تصویر ۳) */}
            <div className="bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 rounded-xl p-3 flex items-start gap-2.5 text-blue-800 dark:text-blue-300 text-xs leading-relaxed">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                لطفاً توجه داشته باشید که نام و نام خانوادگی، کد ملی و سایر مشخصات درج شده در این بخش جهت صدور فاکتور رسمی و صورت‌حساب‌های مالی استفاده خواهد شد.
              </span>
            </div>

            <div className="bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 rounded-xl p-3 flex items-center gap-2.5 text-blue-800 dark:text-blue-300 text-xs">
              <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
              <span>شماره همراه ثبت شده باید به نام صاحب کد ملی باشد.</span>
            </div>

            {msg && (
              <div className={`p-3 rounded-xl text-sm flex items-center gap-2 ${
                msg.type === 'success' 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{msg.text}</span>
              </div>
            )}

            {/* نوع کاربر */}
            <div className="flex items-center gap-6 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">نوع کاربر:</span>
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-200">
                <input
                  type="radio"
                  name="finUserType"
                  value="حقیقی"
                  checked={financial.userType === 'حقیقی'}
                  onChange={() => setFinancial({ ...financial, userType: 'حقیقی' })}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                />
                حقیقی
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-200">
                <input
                  type="radio"
                  name="finUserType"
                  value="حقوقی"
                  checked={financial.userType === 'حقوقی'}
                  onChange={() => setFinancial({ ...financial, userType: 'حقوقی' })}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                />
                حقوقی
              </label>
            </div>

            {/* نام و کد ملی */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  نام و نام خانوادگی {financial.userType === 'حقوقی' ? '/ نام ثبتی شرکت' : ''}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="text"
                    required
                    value={financial.fullName}
                    onChange={(e) => setFinancial({ ...financial, fullName: e.target.value })}
                    placeholder="مثال: شرکت حضورک / محمدحسین محمدی"
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {financial.userType === 'حقوقی' ? 'شناسه ملی شرکت' : 'کد ملی'}
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="text"
                    required
                    value={financial.nationalCode}
                    onChange={(e) => setFinancial({ ...financial, nationalCode: e.target.value })}
                    placeholder="کد ۱۰ رقمی بدون فاصله"
                    maxLength={11}
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* شماره همراه و شماره تلفن ثابت */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  شماره تلفن همراه
                </label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="tel"
                    required
                    value={financial.mobile}
                    onChange={(e) => setFinancial({ ...financial, mobile: e.target.value })}
                    placeholder="09120000000"
                    dir="ltr"
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-left"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  شماره تلفن ثابت
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="tel"
                    value={financial.landlinePhone}
                    onChange={(e) => setFinancial({ ...financial, landlinePhone: e.target.value })}
                    placeholder="021..."
                    dir="ltr"
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-left"
                  />
                </div>
              </div>
            </div>

            {/* استان / شهرستان / شهر */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  استان
                </label>
                <input
                  type="text"
                  value={financial.province}
                  onChange={(e) => setFinancial({ ...financial, province: e.target.value })}
                  placeholder="مثال: تهران"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  شهرستان
                </label>
                <input
                  type="text"
                  value={financial.county}
                  onChange={(e) => setFinancial({ ...financial, county: e.target.value })}
                  placeholder="مثال: تهران"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  شهر
                </label>
                <input
                  type="text"
                  value={financial.city}
                  onChange={(e) => setFinancial({ ...financial, city: e.target.value })}
                  placeholder="مثال: تهران"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* کد پستی و آدرس */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                کد پستی
              </label>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                <input
                  type="text"
                  value={financial.postalCode}
                  onChange={(e) => setFinancial({ ...financial, postalCode: e.target.value })}
                  placeholder="کد پستی ۱۰ رقمی"
                  maxLength={10}
                  dir="ltr"
                  className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-left"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                آدرس کامل پستی
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                <textarea
                  rows={2}
                  value={financial.address}
                  onChange={(e) => setFinancial({ ...financial, address: e.target.value })}
                  placeholder="خیابان، پلاک، طبقه، واحد..."
                  className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>

            {/* Submit button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-sm shadow-lg shadow-emerald-500/20 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? 'در حال ذخیره‌سازی…' : 'ثبت و بروزرسانی اطلاعات مالی'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
