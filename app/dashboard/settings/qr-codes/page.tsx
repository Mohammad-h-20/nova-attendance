'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  QrCode, Building2, Download, Printer, RefreshCw, 
  MapPin, ShieldCheck, CheckCircle2, ArrowRight 
} from 'lucide-react';
import { Workplace } from '@/lib/types';

export default function QrCodesPage() {
  const [workplaces, setWorkplaces] = useState<Workplace[]>([]);
  const [selectedWp, setSelectedWp] = useState<string>('');
  const [qrType, setQrType] = useState<'ENTRANCE' | 'EXIT'>('ENTRANCE');
  const [token, setToken] = useState<string>('');
  const [timestamp, setTimestamp] = useState<string>('');

  useEffect(() => {
    fetch('/api/workplaces')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.length > 0) {
          setWorkplaces(data.data);
          setSelectedWp(data.data[0].id);
        }
      });
  }, []);

  const generateToken = () => {
    const wp = workplaces.find(w => w.id === selectedWp);
    const code = `NOVA-QR-${qrType}-${selectedWp || 'HQ'}-${Date.now().toString(36).toUpperCase()}`;
    setToken(code);
    setTimestamp(new Date().toLocaleTimeString('fa-IR'));
  };

  useEffect(() => {
    if (selectedWp || workplaces.length > 0) {
      generateToken();
    }
  }, [selectedWp, qrType]);

  const handlePrint = () => {
    window.print();
  };

  const currentWorkplace = workplaces.find(w => w.id === selectedWp);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <QrCode className="w-6 h-6 text-purple-700 dark:text-purple-400" />
            <span>کدهای QR هوشمند تردد و ورود/خروج</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            تولید بارکدهای امن جهت نصب در ورودی سازمان و اسکن توسط پرسنل از طریق پورتال موبایل
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/portal"
            target="_blank"
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl hover:bg-slate-200 transition"
          >
            مشاهده پورتال موبایل پرسنل
          </Link>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 transition"
          >
            <Printer className="w-4 h-4" />
            <span>چاپ پوستر QR</span>
          </button>
        </div>
      </div>

      {/* Control Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              انتخاب محل کار
            </label>
            <select
              value={selectedWp}
              onChange={(e) => setSelectedWp(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
            >
              {workplaces.map(w => (
                <option key={w.id} value={w.id}>{w.name} ({w.address})</option>
              ))}
              {workplaces.length === 0 && <option value="">محل کاری یافت نشد</option>}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              نوع گیت ورود یا خروج
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setQrType('ENTRANCE')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                  qrType === 'ENTRANCE'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'
                }`}
              >
                ثبت ورود (Entrance)
              </button>
              <button
                type="button"
                onClick={() => setQrType('EXIT')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                  qrType === 'EXIT'
                    ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-700 dark:text-rose-300'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'
                }`}
              >
                ثبت خروج (Exit)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Printable QR Display Poster */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-lg max-w-lg mx-auto text-center space-y-6 print:border-none print:shadow-none">
        <div className="space-y-1">
          <div className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 rounded-full text-xs font-black">
            سامانه حضور و غیاب هوشمند نوا
          </div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white pt-1">
            {qrType === 'ENTRANCE' ? 'ورود پرسنل به سازمان' : 'خروج پرسنل از سازمان'}
          </h2>
          <p className="text-xs text-slate-500 flex items-center justify-center gap-1">
            <Building2 className="w-3.5 h-3.5 text-purple-600" />
            <span>{currentWorkplace?.name || 'دفتر مرکزی'}</span>
          </p>
        </div>

        {/* QR Simulation Box */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 inline-block">
          <div className="w-64 h-64 mx-auto bg-white p-4 rounded-xl shadow-inner flex flex-col items-center justify-center relative">
            {/* SVG Real QR Matrix representation */}
            <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900">
              <rect width="100" height="100" fill="white" />
              {/* Corner squares */}
              <rect x="5" y="5" width="26" height="26" fill="currentColor" />
              <rect x="8" y="8" width="20" height="20" fill="white" />
              <rect x="11" y="11" width="14" height="14" fill="currentColor" />

              <rect x="69" y="5" width="26" height="26" fill="currentColor" />
              <rect x="72" y="8" width="20" height="20" fill="white" />
              <rect x="75" y="11" width="14" height="14" fill="currentColor" />

              <rect x="5" y="69" width="26" height="26" fill="currentColor" />
              <rect x="8" y="72" width="20" height="20" fill="white" />
              <rect x="11" y="75" width="14" height="14" fill="currentColor" />

              {/* Data dots pattern */}
              <rect x="36" y="10" width="8" height="8" fill="currentColor" />
              <rect x="48" y="10" width="8" height="8" fill="currentColor" />
              <rect x="36" y="22" width="8" height="8" fill="currentColor" />
              <rect x="52" y="26" width="6" height="6" fill="currentColor" />
              <rect x="10" y="38" width="8" height="8" fill="currentColor" />
              <rect x="22" y="42" width="6" height="6" fill="currentColor" />
              <rect x="36" y="38" width="12" height="12" fill="currentColor" />
              <rect x="56" y="40" width="8" height="8" fill="currentColor" />
              <rect x="70" y="38" width="8" height="8" fill="currentColor" />
              <rect x="84" y="44" width="8" height="8" fill="currentColor" />
              <rect x="40" y="56" width="8" height="8" fill="currentColor" />
              <rect x="54" y="56" width="8" height="8" fill="currentColor" />
              <rect x="68" y="58" width="10" height="10" fill="currentColor" />
              <rect x="82" y="60" width="6" height="6" fill="currentColor" />
              <rect x="38" y="72" width="8" height="8" fill="currentColor" />
              <rect x="52" y="74" width="8" height="8" fill="currentColor" />
              <rect x="68" y="76" width="8" height="8" fill="currentColor" />
              <rect x="82" y="74" width="8" height="8" fill="currentColor" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-10 h-10 rounded-xl bg-purple-700 text-white font-extrabold flex items-center justify-center text-sm shadow-lg border-2 border-white">
                نوا
              </div>
            </div>
          </div>
          <div className="font-mono text-[11px] text-slate-500 mt-3 dir-ltr">
            {token}
          </div>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
          <p>دوربین گوشی خود را در پورتال پرسنل مقابل بارکد فوق بگیرید.</p>
          <p className="text-[11px] text-slate-400">تردد شما با تایید موقعیت مکانی و چهره‌سنجی هوشمند ثبت خواهد شد.</p>
        </div>

        <div className="pt-2 flex items-center justify-center gap-2">
          <button
            onClick={generateToken}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-purple-700 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950 rounded-lg transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            تولید مجدد کلید
          </button>
        </div>
      </div>
    </div>
  );
}
