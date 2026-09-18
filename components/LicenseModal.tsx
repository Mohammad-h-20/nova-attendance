'use client';

import React, { useState, useEffect } from 'react';
import { LicenseInfo } from '@/lib/types';
import { 
  X, ShieldCheck, Key, RefreshCw, Copy, Check, 
  AlertTriangle, Calendar, Building2, Users, Cpu 
} from 'lucide-react';

interface LicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LicenseModal({ isOpen, onClose }: LicenseModalProps) {
  const [license, setLicense] = useState<LicenseInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activationKey, setActivationKey] = useState<string>('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Generator form
  const [showGen, setShowGen] = useState<boolean>(false);
  const [genCompany, setGenCompany] = useState<string>('شرکت نمونه');
  const [genType, setGenType] = useState<'STANDARD' | 'GOLD' | 'ENTERPRISE'>('ENTERPRISE');
  const [genPersonnel, setGenPersonnel] = useState<number>(500);
  const [genDays, setGenDays] = useState<number>(365);
  const [masterKey, setMasterKey] = useState<string>('nova-admin-2026');
  const [generatedKey, setGeneratedKey] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      fetchLicense();
    }
  }, [isOpen]);

  const fetchLicense = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/license');
      const data = await res.json();
      if (data.success && data.license) {
        setLicense(data.license);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await fetch('/api/license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: activationKey.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: data.message || 'لایسنس با موفقیت فعال شد!' });
        fetchLicense();
        setActivationKey('');
      } else {
        setMsg({ type: 'error', text: data.error || 'کلید لایسنس نامعتبر است' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'خطا در برقراری ارتباط با سرور' });
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await fetch('/api/license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'GENERATE',
          masterKey,
          companyName: genCompany,
          licenseType: genType,
          maxPersonnel: genPersonnel,
          validDays: genDays
        })
      });
      const data = await res.json();
      if (data.success && data.licenseKey) {
        setGeneratedKey(data.licenseKey);
        setActivationKey(data.licenseKey);
      } else {
        setMsg({ type: 'error', text: data.error || 'خطا در ایجاد لایسنس' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'خطا در ارتباط با سرور' });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden text-right" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 dark:text-white text-lg">مدیریت لایسنس نرم‌افزار</h2>
              <p className="text-xs text-slate-400">بررسی وضعیت مجوز تجاری، تمدید و تولید کلید اختصاصی</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {msg && (
            <div className={`p-3 rounded-xl text-sm ${
              msg.type === 'success' 
                ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' 
                : 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
            }`}>
              {msg.text}
            </div>
          )}

          {/* Current License Card */}
          {loading ? (
            <div className="p-8 text-center text-slate-400">در حال دریافت وضعیت لایسنس...</div>
          ) : (
            <div className={`p-4 rounded-2xl border ${
              license?.isActive 
                ? 'bg-gradient-to-br from-indigo-900/10 via-blue-900/5 to-transparent border-indigo-200 dark:border-indigo-800/50' 
                : 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800/50'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${license?.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                  <span className="font-bold text-sm text-slate-800 dark:text-white">
                    وضعیت: {license?.isActive ? 'فعال و معتبر' : 'غیرفعال / منقضی شده'}
                  </span>
                </div>
                {license?.licenseType && (
                  <span className="text-xs px-2.5 py-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold rounded-lg">
                    نسخه {license.licenseType}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-500" />
                  <span>سازمان: {license?.companyName || 'نامشخص'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-500" />
                  <span>ظرفیت: {license?.maxPersonnel ? `${license.maxPersonnel} پرسنل` : 'نامحدود'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  <span>اعتبار تا: {license?.validUntil || 'نامحدود'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-indigo-500" />
                  <span>روزهای باقی‌مانده: {license?.remainingDays ?? 'نامحدود'} روز</span>
                </div>
              </div>
            </div>
          )}

          {/* Activate Key Section */}
          <form onSubmit={handleActivate} className="space-y-3 pt-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              فعال‌سازی یا تمدید لایسنس جدید
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={activationKey}
                onChange={(e) => setActivationKey(e.target.value)}
                placeholder="کلید لایسنس رمزنگاری شده را وارد کنید..."
                className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                dir="ltr"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition shrink-0 flex items-center gap-1.5"
              >
                <Key className="w-3.5 h-3.5" />
                ثبت لایسنس
              </button>
            </div>
          </form>

          {/* Toggle Generator Section */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowGen(!showGen)}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold flex items-center gap-1"
            >
              {showGen ? 'بستن ابزار تولید لایسنس مدیر' : 'ابزار سازنده / تولید لایسنس اختصاصی برای مشتریان'}
            </button>
          </div>

          {showGen && (
            <form onSubmit={handleGenerate} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3 animate-in fade-in">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
                تولید کلید لایسنس جدید (مخصوص مدیر فروش / توسعه‌دهنده)
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">نام سازمان خریدار</label>
                  <input
                    type="text"
                    required
                    value={genCompany}
                    onChange={(e) => setGenCompany(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">نوع پلن</label>
                  <select
                    value={genType}
                    onChange={(e: any) => setGenType(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  >
                    <option value="STANDARD">استاندارد (STANDARD)</option>
                    <option value="GOLD">طلایی (GOLD)</option>
                    <option value="ENTERPRISE">سازمانی (ENTERPRISE)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">حداکثر پرسنل مجاز</label>
                  <input
                    type="number"
                    value={genPersonnel}
                    onChange={(e) => setGenPersonnel(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">مدت اعتبار (روز)</label>
                  <input
                    type="number"
                    value={genDays}
                    onChange={(e) => setGenDays(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-1">کلید امنیتی مستر (Master Key)</label>
                <input
                  type="password"
                  value={masterKey}
                  onChange={(e) => setMasterKey(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-slate-800 hover:bg-slate-900 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition"
              >
                تولید کلید لایسنس
              </button>

              {generatedKey && (
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-slate-400">کلید تولید شده:</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(generatedKey)}
                      className="text-indigo-600 hover:text-indigo-700 text-xs flex items-center gap-1 font-semibold"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'کپی شد' : 'کپی کلید'}
                    </button>
                  </div>
                  <div className="text-[11px] font-mono break-all text-slate-700 dark:text-slate-200 select-all p-1 bg-slate-50 dark:bg-slate-800 rounded">
                    {generatedKey}
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
