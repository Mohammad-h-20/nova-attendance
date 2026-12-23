'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { LicenseInfo } from '@/lib/types';
import { readApiResponse } from '@/lib/api-response';
import { Lock, ShieldAlert, Key, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

export default function LicenseGuard({ children }: { children: React.ReactNode }) {
  const [license, setLicense] = useState<LicenseInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [activationKey, setActivationKey] = useState('');
  const [activating, setActivating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // 1. Anti-copy and code protection handlers
  useEffect(() => {
    // Disable right click
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j')) ||
        (e.ctrlKey && (e.key === 'U' || e.key === 'u' || e.key === 'S' || e.key === 's'))
      ) {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // 2. Fetch license status
  const checkLicense = async (background = false) => {
    if (!background) setLoading(true);
    try {
      const res = await fetch('/api/license?refresh=1', { cache: 'no-store' });
      const data = await readApiResponse(res);
      if (data.success && data.data) {
        setLicense(data.data);
      } else {
        setLicense({ isActive: false });
      }
    } catch (error:any) {
      setLicense({ isActive: false, status:'UNAVAILABLE', message:error.message || 'ارتباط با سرور اعتبارسنجی برقرار نشد.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkLicense();
    const timer = setInterval(() => checkLicense(true), 30000);
    const onFocus = () => checkLicense(true);
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(timer); window.removeEventListener('focus', onFocus); };
  }, []);

  // 3. Handle key activation
  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setActivating(true);

    try {
      const res = await fetch('/api/license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: activationKey.trim() })
      });
      const d = await readApiResponse(res);
      if (d.success) {
        setSuccessMsg('لایسنس با موفقیت فعال شد!');
        setLicense(d.data);
      } else {
        setErrorMsg(d.error || 'کلید لایسنس نامعتبر است');
      }
    } catch (error:any) {
      setErrorMsg(error.message || 'خطا در برقراری ارتباط با سرور اعتبارسنجی');
    } finally {
      setActivating(false);
    }
  };

  if (loading) {
    return (
      <div role="status" className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 text-xs font-bold text-slate-500">
        در حال بررسی اعتبار لایسنس سامانه حضورک…
      </div>
    );
  }

  // If unlicensed or expired, show Lock Screen
  if (!license || !license.isActive) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 selection:bg-purple-600" dir="rtl">
        <div className="max-w-md w-full bg-slate-800 rounded-3xl p-8 border border-slate-700 shadow-2xl space-y-6 text-center animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-black text-white">{license?.status === 'DISABLED' ? 'لایسنس توسط مدیر غیرفعال شده است' : license?.status === 'UNAVAILABLE' ? 'ارتباط با مرکز لایسنس برقرار نیست' : 'سامانه نیازمند لایسنس فعال است'}</h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              {license?.message || 'برای دسترسی به سامانه حضورک، کلید صادرشده توسط مرکز لایسنس را وارد کنید.'}
            </p>
          </div>

          <button type="button" onClick={() => checkLicense()} className="w-full rounded-xl border border-slate-600 py-3 text-sm flex justify-center gap-2"><RefreshCw size={16} />بررسی دوباره وضعیت</button>
          <Link href="/license-management" className="block text-sm text-purple-300 underline">ورود به کنسول مدیریت لایسنس</Link>
          <form onSubmit={handleActivate} className="space-y-4 text-right">
            <div>
              <label htmlFor="license-key-input" className="block text-xs font-bold text-slate-300 mb-1.5">کلید لایسنس معتبر</label>
              <textarea
                id="license-key-input"
                value={activationKey}
                onChange={(e) => setActivationKey(e.target.value)}
                placeholder="کلید لایسنس صادرشده را وارد کنید…"
                rows={3}
                spellCheck={false}
                dir="ltr"
                required
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-purple-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 text-left"
              />
            </div>

            {errorMsg && (
              <div role="alert" className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div role="status" className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={activating}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl font-bold text-xs shadow-lg shadow-purple-600/30 active:scale-95 transition-colors flex items-center justify-center gap-2"
            >
              <Key className="w-4 h-4" />
              <span>{activating ? 'در حال فعال‌سازی…' : 'فعال‌سازی لایسنس سازمان'}</span>
            </button>
          </form>

          <div className="pt-2 text-[11px] text-slate-500 border-t border-slate-700/60">
            پشتیبانی و خرید لایسنس تجاری: ۰۲۱-۹۱۰۰۸۸۸۸
          </div>
        </div>
      </div>
    );
  }

  // Active License - Render children with protected application shell
  return (
    <div className="protected-app min-h-screen">
      {children}
    </div>
  );
}
