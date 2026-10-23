'use client';
import BrandMark from '@/components/BrandMark';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Clock,
  Users,
  ShieldCheck,
  ArrowLeft,
  Lock,
  User,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

type PillarKey = 'ADMINISTRATIVE' | 'PERSONNEL' | 'HRM';

export default function LoginPage() {
  const router = useRouter();
  const [selectedPillar, setSelectedPillar] = useState<PillarKey>('PERSONNEL');
  const [selectedSubmodule, setSelectedSubmodule] = useState<string>('حضور و غیاب');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pillars = {
    ADMINISTRATIVE: {
      title: 'امور اداری',
      icon: FileText,
      color: 'blue',
      badge: 'اسناد و مدارک',
      submodules: ['مدارک', 'اطلاعات هویتی', 'قرارداد', 'پرونده پرسنلی']
    },
    PERSONNEL: {
      title: 'کارگزینی',
      icon: Clock,
      color: 'purple',
      badge: 'بخش فعال و آماده',
      submodules: ['حضور و غیاب', 'حقوق و دستمزد', 'آیین‌نامه داخلی']
    },
    HRM: {
      title: 'مدیریت منابع انسانی',
      icon: Users,
      color: 'emerald',
      badge: 'توسعه سازمانی',
      submodules: ['5S', 'ارزیابی عملکرد', 'جذب و استخدام', 'آنبوردینگ و آف‌بوردینگ']
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/session', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})});
      const result = await response.json().catch(() => null);
      if (!result) throw new Error(response.status >= 500
        ? 'سرور سایت در دسترس نیست؛ وضعیت اجرا و لاگ سرویس را در رانفلر بررسی کنید.'
        : 'پاسخ نامعتبر از سرور دریافت شد؛ دوباره تلاش کنید.');
      if(!response.ok || !result.success) throw new Error(result.error || 'ورود ناموفق بود.');
      router.push(result.data.dashboardAccess ? '/dashboard' : '/portal');
    } catch(error:any) { setError(error.message); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-100 via-purple-50/50 to-slate-50 dark:from-slate-950 dark:via-purple-950/20 dark:to-slate-900 flex items-center justify-center p-4">
      
      <div className="max-w-4xl w-full bg-surface dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        
        {/* Right side (RTL): 3 Pillars Selection Portal */}
        <div className="lg:col-span-6 p-6 sm:p-8 bg-slate-50/80 dark:bg-slate-850 dark:bg-slate-900/60 border-b lg:border-b-0 lg:border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          
          <div>
            {/* Top Logo */}
            <div className="flex items-center justify-between mb-8">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-purple-700 text-white font-black text-xl flex items-center justify-center shadow-md"><BrandMark className="w-full h-full"/></div>
                <span className="text-xl font-black text-slate-800 dark:text-white">حضورک</span>
              </Link>
              <Link
                href="/"
                className="text-xs font-semibold text-slate-500 hover:text-purple-600 flex items-center gap-1"
              >
                <span>بازگشت به سایت</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </Link>
            </div>

            <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">
              درگاه ورود یکپارچه سازمانی
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              بخش مورد نظر خود را جهت ورود به سامانه انتخاب نمایید:
            </p>

            {/* 3 Pillars Selector Cards */}
            <div className="space-y-3">
              {(Object.keys(pillars) as PillarKey[]).map((key) => {
                const p = pillars[key];
                const Icon = p.icon;
                const isSelected = selectedPillar === key;

                return (
                  <div
                    key={key}
                    onClick={() => {
                      setSelectedPillar(key);
                      setSelectedSubmodule(p.submodules[0]);
                    }}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-surface dark:bg-slate-800 border-purple-500 shadow-md shadow-purple-500/10 ring-1 ring-purple-500'
                        : 'bg-surface/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 hover:bg-surface dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          key === 'PERSONNEL'
                            ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                            : key === 'ADMINISTRATIVE'
                            ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                            : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                        }`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <span>{p.title}</span>
                            {key === 'PERSONNEL' && (
                              <span className="text-[10px] bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded font-black">
                                فعال 🎯
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {p.badge}
                          </div>
                        </div>
                      </div>
                      {isSelected && <CheckCircle className="w-5 h-5 text-purple-600" />}
                    </div>

                    {/* Submodules Badges */}
                    {isSelected && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 flex flex-wrap gap-1.5 animate-in fade-in">
                        {p.submodules.map((sub, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSubmodule(sub);
                            }}
                            className={`text-[11px] px-2.5 py-1 rounded-lg font-medium transition-all ${
                              selectedSubmodule === sub
                                ? 'bg-purple-600 text-white font-bold shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-purple-100 dark:hover:bg-purple-950'
                            }`}
                          >
                            {sub}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-600" />
            <span>ورود امن و دسترسی اختصاصی کاربران سازمان</span>
          </div>

        </div>

        {/* Left side (RTL): Login Credentials Form */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center">
          
          <div className="mb-6">
            <div className="inline-block px-3 py-1 rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-xs font-bold mb-2">
              بخش انتخابی: {pillars[selectedPillar].title} - {selectedSubmodule}
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              ورود به حساب کاربری
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              نام کاربری و رمز عبور خود را وارد نمایید
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                نام کاربری
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="username"
                  name="username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="مثال: mohammadi"
                  required
                  className="w-full pl-4 pr-10 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                />
                <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  رمز عبور
                </label>
                <a href="#" className="text-[11px] text-purple-600 dark:text-purple-400 hover:underline">
                  فراموشی رمز؟
                </a>
              </div>
              <div className="relative">
                <input
                  type="password"
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-4 pr-10 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all font-mono"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-slate-300 dark:border-slate-700"
                />
                <span className="text-xs text-slate-600 dark:text-slate-400">مرا به خاطر بسپار</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-800 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-purple-600/25 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span>در حال ورود به پنل...</span>
              ) : (
                <>
                  <span>ورود به {selectedSubmodule}</span>
                  <ArrowLeft className="w-4 h-4" />
                </>
              )}
            </button>

          </form>

          <div className="mt-8 text-center text-xs text-slate-500 dark:text-slate-400">
            حساب کاربری سازمانی ندارید؟{' '}
            <Link href="/auth/register" className="text-purple-600 dark:text-purple-400 font-bold hover:underline">
              راهنمای دریافت حساب
            </Link>
          </div>

        </div>

      </div>

    </div>
  );
}
