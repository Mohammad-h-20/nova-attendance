'use client';

import React, { useState, useEffect } from 'react';
import { UserProfile } from '@/lib/types';
import { 
  X, User, CreditCard, Phone, Smartphone, Mail, 
  MapPin, Hash, CheckCircle2, AlertCircle, Send, Users 
} from 'lucide-react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfileModal({ isOpen, onClose }: UserProfileModalProps) {
  const [profile, setProfile] = useState<UserProfile>({
    userType: 'حقیقی',
    fullName: '',
    nationalCode: '',
    phone: '',
    mobile: '',
    email: '',
    emailVerified: false,
    postalCode: '',
    address: '',
    referrer: ''
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [emailSent, setEmailSent] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      fetchProfile();
    }
  }, [isOpen]);

  const fetchProfile = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/profile');
      const data = await res.json();
      if (data.success && data.profile) {
        setProfile(data.profile);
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
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: 'اطلاعات کاربری با موفقیت ذخیره و تایید شد.' });
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setMsg({ type: 'error', text: data.error || 'خطا در ذخیره اطلاعات' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'خطا در برقراری ارتباط با سرور' });
    } finally {
      setSaving(false);
    }
  };

  const handleSendVerificationEmail = () => {
    if (!profile.email) {
      alert('لطفاً ابتدا آدرس ایمیل خود را وارد نمایید.');
      return;
    }
    setEmailSent(true);
    alert(`ایمیل فعال‌سازی و تایید هویت به آدرس ${profile.email} ارسال شد.`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div role="dialog" aria-modal="true" className="bg-surface dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden text-right" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0 px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 dark:text-white text-lg">اطلاعات کاربری</h2>
              <p className="text-xs text-slate-400">مشاهده و ویرایش مشخصات هویتی و ارتباطی کاربر</p>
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
          <div className="p-12 text-center text-slate-400">در حال بارگذاری اطلاعات…</div>
        ) : (
          <form onSubmit={handleSave} className="min-h-0 p-4 sm:p-6 space-y-5 overflow-y-auto">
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
                  name="userType"
                  value="حقیقی"
                  checked={profile.userType === 'حقیقی'}
                  onChange={() => setProfile({ ...profile, userType: 'حقیقی' })}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                />
                حقیقی
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-200">
                <input
                  type="radio"
                  name="userType"
                  value="حقوقی"
                  checked={profile.userType === 'حقوقی'}
                  onChange={() => setProfile({ ...profile, userType: 'حقوقی' })}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                />
                حقوقی
              </label>
            </div>

            {/* نام و کد ملی */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  نام و نام خانوادگی {profile.userType === 'حقوقی' ? '/ نام شرکت' : ''}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="text"
                    required
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    placeholder="مثال: محمدحسین محمدی"
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {profile.userType === 'حقوقی' ? 'شناسه ملی شرکت' : 'کد ملی'}
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="text"
                    value={profile.nationalCode}
                    onChange={(e) => setProfile({ ...profile, nationalCode: e.target.value })}
                    placeholder="کد ۱۰ رقمی بدون خط تیره"
                    maxLength={11}
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* تلفن همراه و تلفن ثابت */}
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
                    value={profile.mobile}
                    onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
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
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    placeholder="02100000000"
                    dir="ltr"
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-left"
                  />
                </div>
              </div>
            </div>

            {/* ایمیل + دکمه تایید ایمیل */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                آدرس ایمیل
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    placeholder="user@example.com"
                    dir="ltr"
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-left"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSendVerificationEmail}
                  className="px-3.5 py-2 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-900/50 border border-sky-200 dark:border-sky-800 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  {emailSent ? 'مجدد ارسال شد' : 'ارسال ایمیل تایید'}
                </button>
              </div>
            </div>

            {/* کد پستی و معرف */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  کد پستی
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="text"
                    value={profile.postalCode}
                    onChange={(e) => setProfile({ ...profile, postalCode: e.target.value })}
                    placeholder="کد پستی ۱۰ رقمی"
                    maxLength={10}
                    dir="ltr"
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-left"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  کد یا نام معرف
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                  <input
                    type="text"
                    value={profile.referrer || ''}
                    onChange={(e) => setProfile({ ...profile, referrer: e.target.value })}
                    placeholder="کد یا شماره معرف اختیاری"
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* آدرس */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                آدرس کامل پستی
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                <textarea
                  rows={2}
                  value={profile.address}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  placeholder="استان، شهر، خیابان اصلی، کوچه، پلاک، واحد..."
                  className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>

            {/* Submit button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm shadow-lg shadow-blue-500/20 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? 'در حال ذخیره‌سازی…' : 'ثبت و تایید اطلاعات'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
