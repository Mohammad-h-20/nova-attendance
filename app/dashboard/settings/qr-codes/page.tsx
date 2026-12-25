'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  QrCode, Building2, Download, Printer, RefreshCw, 
  MapPin, ShieldCheck, CheckCircle2, ArrowRight 
} from 'lucide-react';
import { Workplace } from '@/lib/types';
import QRCode from 'react-qr-code';

export default function QrCodesPage() {
  const [workplaces, setWorkplaces] = useState<Workplace[]>([]);
  const [selectedWp, setSelectedWp] = useState<string>('');
  const [qrType, setQrType] = useState<'CHECK_IN' | 'CHECK_OUT'>('CHECK_IN');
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
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://hozourak.com';
    const code = `${origin}/portal?action=scan&type=${qrType}&wp=${selectedWp || 'HQ'}&t=${Date.now().toString(36).toUpperCase()}`;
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
            className="whitespace-nowrap px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            مشاهده پورتال موبایل پرسنل
          </Link>
          <button
            onClick={handlePrint}
            className="flex whitespace-nowrap items-center gap-1.5 px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 transition"
          >
            <Printer className="w-4 h-4" />
            <span>چاپ پوستر QR</span>
          </button>
        </div>
      </div>

      {/* Control Card */}
      <div className="bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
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
                onClick={() => setQrType('CHECK_IN')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                  qrType === 'CHECK_IN'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                ثبت ورود (Entrance)
              </button>
              <button
                type="button"
                onClick={() => setQrType('CHECK_OUT')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                  qrType === 'CHECK_OUT'
                    ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-700 dark:text-rose-300'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                ثبت خروج (Exit)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Printable QR Display Poster */}
      <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-8 shadow-lg max-w-lg mx-auto text-center space-y-6 print:border-none print:shadow-none">
        <div className="space-y-1">
          <div className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 rounded-full text-xs font-black">
            سامانه حضور و غیاب هوشمند حضورک
          </div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white pt-1">
            {qrType === 'CHECK_IN' ? 'ورود پرسنل به سازمان' : 'خروج پرسنل از سازمان'}
          </h2>
          <p className="text-xs text-slate-500 flex items-center justify-center gap-1">
            <Building2 className="w-3.5 h-3.5 text-purple-600" />
            <span>{currentWorkplace?.name || 'دفتر مرکزی'}</span>
          </p>
        </div>

        {/* QR Simulation Box */}
        <div className="w-full p-3 sm:p-6 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 inline-block">
          <div className="w-full max-w-64 aspect-square mx-auto bg-white p-4 rounded-xl shadow-inner flex flex-col items-center justify-center relative">
            <QRCode 
              value={token} 
              size={256}
              style={{ height: "auto", maxWidth: "100%", width: "100%" }}
              viewBox={`0 0 256 256`}
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-10 h-10 rounded-xl bg-purple-700 text-white font-extrabold flex items-center justify-center text-sm shadow-lg border-2 border-white">
                حضورک
              </div>
            </div>
          </div>
          <div className="font-mono text-[11px] text-slate-500 mt-3 break-all dir-ltr">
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
