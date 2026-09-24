'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Smartphone,
  QrCode,
  MapPin,
  Camera,
  Mic,
  CheckCircle2,
  AlertCircle,
  Clock,
  Calendar,
  User,
  ShieldCheck,
  Send,
  Palmtree,
  Briefcase,
  ArrowRight,
  LogOut,
  RefreshCw,
  Sparkles,
  Check
} from 'lucide-react';
import { Personnel } from '@/lib/types';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import { Scanner } from '@yudiel/react-qr-scanner';

// نرمال‌سازی نوع تردد: QRهای قدیمی ENTRANCE/EXIT و QRهای جدید CHECK_IN/CHECK_OUT را یکسان می‌کند
// تا پوسترهای چاپ‌شده قبلی هم همچنان معتبر بمانند
function normalizeTrafficType(raw: string | null | undefined): 'CHECK_IN' | 'CHECK_OUT' | null {
  if (!raw) return null;
  const v = raw.trim().toUpperCase();
  if (v === 'CHECK_IN' || v === 'ENTRANCE' || v === 'ENTRY' || v === 'IN' || v === 'ورود') return 'CHECK_IN';
  if (v === 'CHECK_OUT' || v === 'EXIT' || v === 'OUT' || v === 'خروج') return 'CHECK_OUT';
  return null;
}

// استخراج نوع تردد از مقدار اسکن‌شده (URL کامل یا فقط کد نوع)
function extractTrafficTypeFromScan(value: string | null | undefined): 'CHECK_IN' | 'CHECK_OUT' | null {
  if (!value) return null;
  try {
    // حالت ۱: URL مثل /portal?action=scan&type=EXIT&wp=... یا type=CHECK_OUT
    const m = value.match(/[?&]type=([^&]+)/i);
    if (m) {
      const normalized = normalizeTrafficType(decodeURIComponent(m[1]));
      if (normalized) return normalized;
    }
    // حالت ۲: خود مقدار فقط کد است (ENTRANCE / EXIT / CHECK_IN / CHECK_OUT)
    const direct = normalizeTrafficType(value);
    if (direct) return direct;
  } catch {
    // ignore
  }
  // حالت ۳ (سازگاری عقب‌رو): جستجوی زیررشته‌ای در کل متن اسکن‌شده
  const vu = value.toUpperCase();
  if (vu.includes('CHECK_OUT') || vu.includes('EXIT')) return 'CHECK_OUT';
  if (vu.includes('CHECK_IN') || vu.includes('ENTRANCE')) return 'CHECK_IN';
  return null;
}

export default function MobilePortalPage() {
  const [personnelList, setPersonnelList] = useState<Personnel[]>([]);
  const [selectedPersonnel, setSelectedPersonnel] = useState<Personnel | null>(null);
  const [reqDate, setReqDate] = useState('1405-06-20');
  const [activeTab, setActiveTab] = useState<'ATTENDANCE' | 'MANUAL_TRAFFIC' | 'REQUESTS' | 'MESSAGES' | 'SUMMARY'>('ATTENDANCE');

  // 2FA state
  const [authMethod2FA, setAuthMethod2FA] = useState<'NONE' | 'FACE' | 'VOICE'>('FACE');
  const [isScanningFace, setIsScanningFace] = useState(false);
  const [faceVerified, setFaceVerified] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [voiceVerified, setVoiceVerified] = useState(false);

  // QR Scanning
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [qrScanningType, setQrScanningType] = useState<'CHECK_IN' | 'CHECK_OUT'>('CHECK_IN');
  const [scanResult, setScanResult] = useState<string | null>(null);

  // GPS state
  const [gpsStatus, setGpsStatus] = useState<'CHECKING' | 'IN_RANGE' | 'OUT_OF_RANGE'>('IN_RANGE');
  const [distance, setDistance] = useState(18); // 18 meters from workplace

  // Request form state
  const [reqType, setReqType] = useState<string>('مرخصی ساعتی');
  const [reqReason, setReqReason] = useState('');
  const [reqStartTime, setReqStartTime] = useState('09:00');
  const [reqEndTime, setReqEndTime] = useState('12:00');
  const [reqSubmitted, setReqSubmitted] = useState(false);

  // Manual Traffic state (Item 17)
  const [manualTrafficType, setManualTrafficType] = useState<'CHECK_IN' | 'CHECK_OUT'>('CHECK_IN');
  const [manualDate, setManualDate] = useState('1405-06-20');
  const [manualTime, setManualTime] = useState('08:30');
  const [manualWorkplace, setManualWorkplace] = useState('دفتر مرکزی');
  const [manualReason, setManualReason] = useState('');
  const [manualSubmitted, setManualSubmitted] = useState(false);

  // Organizational Messages state (Item 17)
  const [messages, setMessages] = useState([
    {
      id: 1,
      title: 'اطلاعیه تعطیلی رسمی',
      sender: 'مدیریت اداری و منابع انسانی',
      date: '1405/06/07',
      text: 'به اطلاع کلیه همکاران گرامی می‌رساند روز یکشنبه ۸ شهریور به مناسبت میلاد رسول اکرم و امام جعفر صادق (ع) تعطیل رسمی می‌باشد.',
      important: true,
      read: false
    },
    {
      id: 2,
      title: 'ثبت تردد در سامانه جدید ابری',
      sender: 'واحد کارگزینی و فناوری',
      date: '1405/06/01',
      text: 'سامانه ابری حضور و غیاب حضورک فعال گردید. در صورت نیاز به ثبت تردد فراموش‌شده می‌توانید از تب "تردد دستی" درخواست خود را ثبت نمایید.',
      important: false,
      read: false
    },
    {
      id: 3,
      title: 'تغییر ساعات کاری پایان فصل تابستان',
      sender: 'معاونت اداری و مالی',
      date: '1405/05/28',
      text: 'ساعات کاری شرکت از ابتدای مهرماه از ساعت ۰۸:۰۰ الی ۱۶:۳۰ مطابق روال اداری مصوب برقرار خواهد بود.',
      important: false,
      read: true
    }
  ]);

  useEffect(() => {
    fetch('/api/personnel')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.length > 0) {
          setPersonnelList(data.data);
          setSelectedPersonnel(data.data[0]);
        }
      });
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && selectedPersonnel) {
      const params = new URLSearchParams(window.location.search);
      const action = params.get('action');
      const type = normalizeTrafficType(params.get('type'));
      
      if (action === 'scan' && type) {
         window.history.replaceState({}, '', '/portal');
         
         if (authMethod2FA === 'FACE' && !faceVerified) {
           alert('اسکن موفقیت آمیز بود، اما ابتدا باید احراز هویت چهره (Face 2FA) را انجام دهید و سپس دوباره اسکن کنید.');
         } else if (authMethod2FA === 'VOICE' && !voiceVerified) {
           alert('اسکن موفقیت آمیز بود، اما ابتدا باید احراز هویت صوتی (Voice 2FA) را انجام دهید.');
         } else {
           // We can't call handleRecordAttendance here since it's defined later, 
           // we'll just duplicate its logic briefly for the initial scan.
           const now = new Date();
           const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
           fetch('/api/attendance', {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({
               personnelId: selectedPersonnel.id,
               date: new Date().toLocaleDateString('fa-IR-u-nu-latn', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-'),
               time: timeStr,
               type,
               method: 'QR_CODE',
               verified2FA: authMethod2FA,
               details: `ثبت تردد موفق با اسکن بارکد واقعی (لینک)`
             })
           }).then(res => res.json()).then(data => {
             if (data.success) {
               setScanResult(`تردد ${type === 'CHECK_IN' ? 'ورود' : 'خروج'} با موفقیت در ساعت ${timeStr} ثبت گردید.`);
               setTimeout(() => setScanResult(null), 4000);
             }
           });
         }
      }
    }
  }, [selectedPersonnel, faceVerified, voiceVerified, authMethod2FA]);

  // Simulate Face Scan
  const startFaceScan = () => {
    setIsScanningFace(true);
    setFaceVerified(false);
    setTimeout(() => {
      setIsScanningFace(false);
      setFaceVerified(true);
    }, 2500);
  };

  // Simulate Voice Scan
  const startVoiceScan = () => {
    setIsListeningVoice(true);
    setVoiceVerified(false);
    setTimeout(() => {
      setIsListeningVoice(false);
      setVoiceVerified(true);
    }, 2500);
  };

  // Submit attendance via QR or GPS
  const handleRecordAttendance = async (type: 'CHECK_IN' | 'CHECK_OUT') => {
    if (!selectedPersonnel) return;

    // Check 2FA
    if (authMethod2FA === 'FACE' && !faceVerified) {
      alert('لطفاً ابتدا احراز هویت چهره (Face 2FA) را انجام دهید.');
      return;
    }
    if (authMethod2FA === 'VOICE' && !voiceVerified) {
      alert('لطفاً ابتدا احراز هویت صوتی (Voice 2FA) را انجام دهید.');
      return;
    }

    try {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personnelId: selectedPersonnel.id,
          date: new Date().toLocaleDateString('fa-IR-u-nu-latn', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-'),
          time: timeStr,
          type,
          method: 'QR_CODE',
          verified2FA: authMethod2FA,
          details: `ثبت تردد موفق از طریق پورتال وب موبایل (تایید هویت دو مرحله‌ای: ${authMethod2FA})`
        })
      });
      const data = await res.json();
      if (data.success) {
        setScanResult(`تردد ${type === 'CHECK_IN' ? 'ورود' : 'خروج'} با موفقیت در ساعت ${timeStr} ثبت گردید.`);
        setIsQrScannerOpen(false);
        setTimeout(() => setScanResult(null), 4000);
      }
    } catch (err) {
      alert('خطا در ثبت تردد');
    }
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPersonnel) return;
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personnelId: selectedPersonnel.id,
          personnelName: `${selectedPersonnel.firstName} ${selectedPersonnel.lastName}`,
          personnelCode: selectedPersonnel.personnelCode,
          type: reqType,
          startDate: reqDate,
          endDate: reqDate,
          startTime: reqStartTime,
          endTime: reqEndTime,
          trafficType: reqType === 'تردد دستی' ? manualTrafficType : undefined,
          reason: reqReason,
          status: 'در دست بررسی'
        })
      });
      const data = await res.json();
      if (data.success) {
        setReqSubmitted(true);
        setReqReason('');
        setTimeout(() => setReqSubmitted(false), 3000);
      }
    } catch (err) {
      alert('خطا در ثبت درخواست');
    }
  };

  const handleManualTrafficSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPersonnel) return;
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personnelId: selectedPersonnel.id,
          personnelName: `${selectedPersonnel.firstName} ${selectedPersonnel.lastName}`,
          personnelCode: selectedPersonnel.personnelCode,
          type: 'تردد دستی',
          trafficType: manualTrafficType,
          startDate: manualDate,
          endDate: manualDate,
          startTime: manualTime,
          workplaceName: manualWorkplace,
          reason: manualReason || 'فراموشی ثبت تردد در موعد مقرر',
          status: 'در دست بررسی'
        })
      });
      const data = await res.json();
      if (data.success) {
        setManualSubmitted(true);
        setManualReason('');
        setTimeout(() => setManualSubmitted(false), 4000);
      } else {
        alert(data.error || 'خطا در ثبت تردد دستی');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور جهت ثبت تردد دستی');
    }
  };

  const toggleMessageRead = (id: number) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, read: !m.read } : m));
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col items-center justify-start py-4 px-3 sm:px-4" dir="rtl">
      
      {/* Mobile Shell Container */}
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col min-h-[92vh]">
        
        {/* Top App Bar */}
        <div className="bg-gradient-to-r from-purple-700 to-indigo-700 p-4 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center font-black text-base shadow-sm">
              نـ
            </div>
            <div>
              <h1 className="font-bold text-sm">پورتال موبایل پرسنل</h1>
              <p className="text-[11px] text-purple-200">سامانه حضور و غیاب ابری حضورک</p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="text-[11px] px-2.5 py-1 bg-white/15 hover:bg-white/25 rounded-xl font-bold transition flex items-center gap-1"
          >
            <span>پنل ادمین</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Personnel Profile Header & Switcher */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold flex items-center justify-center text-sm border-2 border-purple-200 dark:border-purple-800">
              {selectedPersonnel?.firstName ? selectedPersonnel.firstName[0] : 'U'}
            </div>
            <div>
              <select
                value={selectedPersonnel?.id || ''}
                onChange={(e) => {
                  const p = personnelList.find(item => item.id === e.target.value);
                  if (p) setSelectedPersonnel(p);
                }}
                className="font-bold text-xs bg-transparent border-none focus:outline-none cursor-pointer text-slate-800 dark:text-white"
              >
                {personnelList.map(p => (
                  <option key={p.id} value={p.id} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white">
                    {p.firstName} {p.lastName} ({p.jobTitle})
                  </option>
                ))}
              </select>
              <div className="text-[10px] text-slate-500 font-medium">
                کد پرسنلی: {selectedPersonnel?.personnelCode} | محل: {selectedPersonnel?.workplaceName || 'دفتر مرکزی'}
              </div>
            </div>
          </div>

          <div className="text-left">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              شیفت فعال
            </span>
          </div>
        </div>

        {/* Global Notification */}
        {scanResult && (
          <div className="m-3 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-emerald-800 dark:text-emerald-200 rounded-2xl text-xs flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{scanResult}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-center overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('ATTENDANCE')}
            className={`flex-1 py-3 px-1 border-b-2 transition whitespace-nowrap ${
              activeTab === 'ATTENDANCE'
                ? 'border-purple-600 text-purple-700 dark:text-purple-300 bg-purple-50/40 dark:bg-purple-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            ثبت هوشمند
          </button>

          <button
            onClick={() => setActiveTab('REQUESTS')}
            className={`flex-1 py-3 px-1 border-b-2 transition whitespace-nowrap ${
              activeTab === 'REQUESTS'
                ? 'border-purple-600 text-purple-700 dark:text-purple-300 bg-purple-50/40 dark:bg-purple-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            درخواست‌ها
          </button>
          <button
            onClick={() => setActiveTab('MESSAGES')}
            className={`flex-1 py-3 px-1 border-b-2 transition whitespace-nowrap relative ${
              activeTab === 'MESSAGES'
                ? 'border-purple-600 text-purple-700 dark:text-purple-300 bg-purple-50/40 dark:bg-purple-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <span>پیام‌ها</span>
            {messages.some((m) => !m.read) && (
              <span className="w-1.5 h-1.5 bg-rose-500 rounded-full inline-block mr-1 align-top" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('SUMMARY')}
            className={`flex-1 py-3 px-1 border-b-2 transition whitespace-nowrap ${
              activeTab === 'SUMMARY'
                ? 'border-purple-600 text-purple-700 dark:text-purple-300 bg-purple-50/40 dark:bg-purple-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            کارکرد ماه
          </button>
        </div>

        {/* Tab 1: ثبت تردد هوشمند (QR + GPS + 2FA) */}
        {activeTab === 'ATTENDANCE' && (
          <div className="p-4 space-y-4 flex-1 overflow-y-auto">
            {/* GPS Radius Check Status */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-500" />
                <span className="font-semibold">محدوده مجاز GPS:</span>
              </div>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                در شعاع مجاز ({distance} متر)
              </span>
            </div>

            {/* 2FA Mode Switcher & Verification Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/30 dark:to-indigo-950/30 border border-purple-200/80 dark:border-purple-900/50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900 dark:text-purple-200">
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                  <span>احراز هویت دومرحله‌ای (2FA)</span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => { setAuthMethod2FA('FACE'); setFaceVerified(false); }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold transition ${
                      authMethod2FA === 'FACE' ? 'bg-purple-700 text-white shadow-sm' : 'bg-white dark:bg-slate-800 text-slate-600'
                    }`}
                  >
                    چهره‌سنجی
                  </button>
                  <button
                    onClick={() => { setAuthMethod2FA('VOICE'); setVoiceVerified(false); }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold transition ${
                      authMethod2FA === 'VOICE' ? 'bg-purple-700 text-white shadow-sm' : 'bg-white dark:bg-slate-800 text-slate-600'
                    }`}
                  >
                    تشخیص صدا
                  </button>
                </div>
              </div>

              {/* Face 2FA Screen */}
              {authMethod2FA === 'FACE' && (
                <div className="text-center space-y-2 pt-1">
                  <div className="w-24 h-24 mx-auto rounded-2xl border-2 border-dashed border-purple-400 dark:border-purple-600 flex flex-col items-center justify-center bg-white/70 dark:bg-slate-900/70 relative overflow-hidden">
                    {isScanningFace ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-purple-900/20">
                        <div className="w-full h-1 bg-purple-500 animate-bounce" />
                        <span className="text-[10px] text-purple-700 font-bold mt-2">اسکن چهره...</span>
                      </div>
                    ) : faceVerified ? (
                      <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                    ) : (
                      <Camera className="w-8 h-8 text-purple-400" />
                    )}
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={startFaceScan}
                      disabled={isScanningFace}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold transition shadow-sm ${
                        faceVerified
                          ? 'bg-emerald-600 text-white'
                          : 'bg-purple-700 text-white hover:bg-purple-800'
                      }`}
                    >
                      {isScanningFace ? 'در حال پایش هویت...' : faceVerified ? 'چهره با موفقیت تایید شد ✓' : 'اسکن زنده چهره'}
                    </button>
                  </div>
                </div>
              )}

              {/* Voice 2FA Screen */}
              {authMethod2FA === 'VOICE' && (
                <div className="text-center space-y-2 pt-1">
                  <div className="w-24 h-24 mx-auto rounded-2xl border-2 border-dashed border-indigo-400 dark:border-indigo-600 flex flex-col items-center justify-center bg-white/70 dark:bg-slate-900/70 relative overflow-hidden">
                    {isListeningVoice ? (
                      <div className="flex items-center gap-1">
                        <span className="w-1 h-6 bg-indigo-500 animate-pulse" />
                        <span className="w-1 h-10 bg-indigo-600 animate-pulse" />
                        <span className="w-1 h-4 bg-indigo-500 animate-pulse" />
                      </div>
                    ) : voiceVerified ? (
                      <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                    ) : (
                      <Mic className="w-8 h-8 text-indigo-400" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={startVoiceScan}
                    disabled={isListeningVoice}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition shadow-sm ${
                      voiceVerified
                        ? 'bg-emerald-600 text-white'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {isListeningVoice ? 'در حال شنیدن و تطبیق صوت...' : voiceVerified ? 'تطبیق صوتی تایید شد ✓' : 'بیان جمله تایید هویت'}
                  </button>
                </div>
              )}
            </div>

            {/* Attendance Buttons: ورود و خروج */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setQrScanningType('CHECK_IN');
                  setIsQrScannerOpen(true);
                }}
                className="p-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-emerald-600/20 active:scale-95 transition flex flex-col items-center gap-2"
              >
                <QrCode className="w-6 h-6" />
                <span>ثبت ورود پرسنل</span>
                <span className="text-[10px] text-emerald-100 font-normal">اسکن QR بارکد ورود</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQrScanningType('CHECK_OUT');
                  setIsQrScannerOpen(true);
                }}
                className="p-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-rose-600/20 active:scale-95 transition flex flex-col items-center gap-2"
              >
                <LogOut className="w-6 h-6" />
                <span>ثبت خروج پرسنل</span>
                <span className="text-[10px] text-rose-100 font-normal">اسکن QR بارکد خروج</span>
              </button>
            </div>

            {/* Quick simulated direct check-in */}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => handleRecordAttendance('CHECK_IN')}
                className="text-xs text-purple-600 dark:text-purple-400 hover:underline font-bold"
              >
                ثبت مستقیم بدون اسکن دوربین (موقعیت مکانی تایید شده)
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: ثبت تردد دستی (فراموش شده - Item 17) */}
        {activeTab === 'MANUAL_TRAFFIC' && (
          <div className="p-4 space-y-4 flex-1 overflow-y-auto">
            {manualSubmitted && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 rounded-2xl text-xs flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>درخواست تردد دستی شما برای بررسی و تایید به کارتابل مدیر ارسال شد.</span>
              </div>
            )}

            <form onSubmit={handleManualTrafficSubmit} className="space-y-3.5 text-xs">
              <div className="p-3 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 rounded-2xl text-[11px] text-purple-900 dark:text-purple-200">
                در صورتی که به هر دلیل ورود یا خروج خود را با دستگاه یا اسکنر ثبت نکرده‌اید، این فرم را تکمیل کنید تا پس از تایید مدیریت در کارکرد شما اعمال شود.
              </div>

              {/* نوع تردد: ورود یا خروج */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نوع تردد
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setManualTrafficType('CHECK_IN')}
                    className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition ${
                      manualTrafficType === 'CHECK_IN'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 border'
                    }`}
                  >
                    <span>ثبت ورود</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualTrafficType('CHECK_OUT')}
                    className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition ${
                      manualTrafficType === 'CHECK_OUT'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 border'
                    }`}
                  >
                    <span>ثبت خروج</span>
                  </button>
                </div>
              </div>

              {/* تاریخ تردد */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  تاریخ تردد
                </label>
                <input
                  type="text"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-center font-bold"
                />
              </div>

              {/* ساعت تردد خالص ۲۴ ساعته */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ساعت تردد (۲۴ ساعته بدون AM/PM)
                </label>
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2 justify-center" dir="ltr">
                  {/* چپ: ساعت */}
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">ساعت</span>
                    <select
                      value={manualTime.split(':')[0] || '08'}
                      onChange={(e) => setManualTime(`${e.target.value.padStart(2, '0')}:${manualTime.split(':')[1] || '00'}`)}
                      className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-2 py-1 text-xs font-bold text-purple-700 dark:text-purple-300 text-center"
                      title="ساعت (۰۰ تا ۲۳)"
                    >
                      {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>

                  <span className="font-black text-slate-400">:</span>

                  {/* راست: دقیقه */}
                  <div className="flex items-center gap-1">
                    <select
                      value={manualTime.split(':')[1] || '00'}
                      onChange={(e) => setManualTime(`${manualTime.split(':')[0] || '08'}:${e.target.value.padStart(2, '0')}`)}
                      className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-2 py-1 text-xs font-bold text-purple-700 dark:text-purple-300 text-center"
                      title="دقیقه (۰۰ تا ۵۹)"
                    >
                      {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">دقیقه</span>
                  </div>
                </div>
              </div>

              {/* محل کار */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  محل کار
                </label>
                <input
                  type="text"
                  value={manualWorkplace}
                  onChange={(e) => setManualWorkplace(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                />
              </div>

              {/* علت عدم ثبت */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  علت عدم ثبت در موعد *
                </label>
                <textarea
                  required
                  rows={2}
                  value={manualReason}
                  onChange={(e) => setManualReason(e.target.value)}
                  placeholder="مثال: فراموشی ثبت به دلیل جلسه اضطراری..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl shadow-md transition flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
                ارسال تردد دستی به مدیریت
              </button>
            </form>
          </div>
        )}

        {/* Tab 3: درخواست مرخصی / ماموریت */}
        {activeTab === 'REQUESTS' && (
          <div className="p-4 space-y-4 flex-1 overflow-y-auto">
            {reqSubmitted && (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>درخواست شما با موفقیت ثبت شد و برای مدیریت منابع انسانی ارسال گردید.</span>
              </div>
            )}

            <form onSubmit={handleSubmitRequest} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نوع درخواست
                </label>
                <select
                  value={reqType}
                  onChange={(e: any) => setReqType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                >
                  <option value="مرخصی ساعتی">مرخصی ساعتی</option>
                  <option value="مرخصی روزانه">مرخصی روزانه</option>
                  <option value="ماموریت ساعتی">ماموریت ساعتی</option>
                  <option value="ماموریت روزانه">ماموریت روزانه</option>
                  <option value="تردد دستی">تردد دستی</option>
                  <option value="اضافه کاری">اضافه کاری</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  تاریخ درخواست
                </label>
                <DatePicker
                  value={reqDate}
                  onChange={(date: any) => setReqDate(date?.format('YYYY-MM-DD') || '')}
                  calendar={persian}
                  locale={persian_fa}
                  calendarPosition="bottom-right"
                  inputClass="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-center font-bold dark:text-white"
                />
              </div>

              {reqType === 'تردد دستی' && (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    نوع تردد
                  </label>
                  <select
                    value={manualTrafficType}
                    onChange={(e: any) => setManualTrafficType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                  >
                    <option value="CHECK_IN">ورود</option>
                    <option value="CHECK_OUT">خروج</option>
                  </select>
                </div>
              )}

              {(reqType.includes('ساعتی') || reqType === 'اضافه کاری') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">از ساعت (۲۴ ساعته)</label>
                    <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1.5 justify-center" dir="ltr">
                      {/* چپ: ساعت */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-bold text-slate-500">ساعت</span>
                        <select
                          value={reqStartTime.split(':')[0] || '09'}
                          onChange={(e) => setReqStartTime(`${e.target.value.padStart(2, '0')}:${reqStartTime.split(':')[1] || '00'}`)}
                          className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded px-1.5 py-0.5 text-xs font-bold text-purple-700 dark:text-purple-300 text-center"
                          title="ساعت (۰۰ تا ۲۳)"
                        >
                          {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map(h => (
                            <option key={h} value={h}>{h}</option>
                          ))}
                        </select>
                      </div>

                      <span className="font-bold text-slate-400">:</span>

                      {/* راست: دقیقه */}
                      <div className="flex items-center gap-1">
                        <select
                          value={reqStartTime.split(':')[1] || '00'}
                          onChange={(e) => setReqStartTime(`${reqStartTime.split(':')[0] || '09'}:${e.target.value.padStart(2, '0')}`)}
                          className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded px-1.5 py-0.5 text-xs font-bold text-purple-700 dark:text-purple-300 text-center"
                          title="دقیقه (۰۰ تا ۵۹)"
                        >
                          {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(m => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                        <span className="text-[10px] font-bold text-slate-500">دقیقه</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">تا ساعت (۲۴ ساعته)</label>
                    <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1.5 justify-center" dir="ltr">
                      {/* چپ: ساعت */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-bold text-slate-500">ساعت</span>
                        <select
                          value={reqEndTime.split(':')[0] || '12'}
                          onChange={(e) => setReqEndTime(`${e.target.value.padStart(2, '0')}:${reqEndTime.split(':')[1] || '00'}`)}
                          className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded px-1.5 py-0.5 text-xs font-bold text-purple-700 dark:text-purple-300 text-center"
                          title="ساعت (۰۰ تا ۲۳)"
                        >
                          {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map(h => (
                            <option key={h} value={h}>{h}</option>
                          ))}
                        </select>
                      </div>

                      <span className="font-bold text-slate-400">:</span>

                      {/* راست: دقیقه */}
                      <div className="flex items-center gap-1">
                        <select
                          value={reqEndTime.split(':')[1] || '00'}
                          onChange={(e) => setReqEndTime(`${reqEndTime.split(':')[0] || '12'}:${e.target.value.padStart(2, '0')}`)}
                          className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded px-1.5 py-0.5 text-xs font-bold text-purple-700 dark:text-purple-300 text-center"
                          title="دقیقه (۰۰ تا ۵۹)"
                        >
                          {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(m => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                        <span className="text-[10px] font-bold text-slate-500">دقیقه</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {reqType === 'تردد دستی' && (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">ساعت تردد (۲۴ ساعته)</label>
                  <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1.5 justify-center" dir="ltr">
                    {/* چپ: ساعت */}
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold text-slate-500">ساعت</span>
                      <select
                        value={reqStartTime.split(':')[0] || '09'}
                        onChange={(e) => setReqStartTime(`${e.target.value.padStart(2, '0')}:${reqStartTime.split(':')[1] || '00'}`)}
                        className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded px-1.5 py-0.5 text-xs font-bold text-purple-700 dark:text-purple-300 text-center"
                        title="ساعت (۰۰ تا ۲۳)"
                      >
                        {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map(h => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>
                    </div>

                    <span className="font-bold text-slate-400">:</span>

                    {/* راست: دقیقه */}
                    <div className="flex items-center gap-1">
                      <select
                        value={reqStartTime.split(':')[1] || '00'}
                        onChange={(e) => setReqStartTime(`${reqStartTime.split(':')[0] || '09'}:${e.target.value.padStart(2, '0')}`)}
                        className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded px-1.5 py-0.5 text-xs font-bold text-purple-700 dark:text-purple-300 text-center"
                        title="دقیقه (۰۰ تا ۵۹)"
                      >
                        {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <span className="text-[10px] font-bold text-slate-500">دقیقه</span>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  علت یا شرح درخواست *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reqReason}
                  onChange={(e) => setReqReason(e.target.value)}
                  placeholder="توضیحات و دلایل کاری یا شخصی..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl resize-none"
                />
              </div>

              {reqType.includes('ماموریت') && (
                <div>
                  <label className="flex items-center gap-2 cursor-pointer p-3 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 text-indigo-600 rounded" 
                      onChange={(e) => {
                        if (e.target.checked) {
                          setReqReason(prev => prev + '\n(نیاز به هماهنگی نقلیه سازمان)');
                        } else {
                          setReqReason(prev => prev.replace('\n(نیاز به هماهنگی نقلیه سازمان)', ''));
                        }
                      }}
                    />
                    <span className="text-indigo-900 dark:text-indigo-200 font-bold text-xs">
                      نیاز به هماهنگی وسیله نقلیه (نقلیه سازمان)
                    </span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl shadow-md transition flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                ارسال درخواست به مدیریت
              </button>
            </form>
          </div>
        )}

        {/* Tab 4: پیام‌های سازمانی (Item 17) */}
        {activeTab === 'MESSAGES' && (
          <div className="p-4 space-y-3 flex-1 overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
              <span className="font-bold text-slate-800 dark:text-white">صندوق پیام‌ها و اعلانات سازمانی</span>
              <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold">
                {messages.filter((m) => !m.read).length} پیام جدید
              </span>
            </div>

            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => toggleMessageRead(msg.id)}
                  className={`p-3.5 rounded-2xl border transition cursor-pointer space-y-1.5 ${
                    !msg.read
                      ? 'bg-purple-50/70 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800 shadow-xs'
                      : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {!msg.read && <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0" />}
                      <span className="font-bold text-slate-900 dark:text-white text-xs">{msg.title}</span>
                    </div>
                    {msg.important && (
                      <span className="text-[9px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-full">
                        فوری و مهم
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {msg.text}
                  </p>
                  <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                    <span>ارسال‌کننده: {msg.sender}</span>
                    <span className="font-bold">{msg.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: کارکرد ماه */}
        {activeTab === 'SUMMARY' && (
          <div className="p-4 space-y-4 flex-1 overflow-y-auto text-xs">
            <div className="bg-purple-50 dark:bg-purple-950/40 p-4 rounded-2xl border border-purple-200 dark:border-purple-800 space-y-2">
              <span className="font-bold text-purple-900 dark:text-purple-200">خلاصه کارکرد شهریور ۱۴۰۵</span>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px]">ساعات حضور مفید:</span>
                  <span className="text-base font-black text-slate-800 dark:text-white">۱۶۲ ساعت</span>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px]">اضافه کاری:</span>
                  <span className="text-base font-black text-emerald-600">+ ۱۸ ساعت</span>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px]">کسر کار / تاخیر:</span>
                  <span className="text-base font-black text-rose-600">۰ ساعت</span>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px]">مانده مرخصی:</span>
                  <span className="text-base font-black text-indigo-600">۲۲ روز</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Status Bar */}
        <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 text-center flex items-center justify-between">
          <span>حضورک نسخه وب اپلیکیشن (PWA)</span>
          <span className="text-emerald-600 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            ارتباط زنده با سرور
          </span>
        </div>

      </div>

      {/* QR Scanner Camera Overlay Modal */}
      {isQrScannerOpen && (
        <div className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-between p-6 text-white text-right">
          <div className="w-full max-w-sm flex items-center justify-between mt-10">
            <span className="font-bold text-sm">
              اسکن بارکد {qrScanningType === 'CHECK_IN' ? 'ورود' : 'خروج'}
            </span>
            <button
              onClick={() => setIsQrScannerOpen(false)}
              className="px-3 py-1 bg-white/20 rounded-xl text-xs"
            >
              انصراف
            </button>
          </div>

          <div className="w-full max-w-sm aspect-square border-2 border-emerald-400 rounded-3xl relative overflow-hidden flex items-center justify-center shadow-[0_0_50px_rgba(52,211,153,0.3)] bg-black">
            <Scanner
              onScan={(result) => {
                if (result && result.length > 0) {
                  const value = result[0].rawValue || '';
                  const scannedType = extractTrafficTypeFromScan(value);
                  if (scannedType && scannedType === qrScanningType) {
                    handleRecordAttendance(qrScanningType);
                  } else if (scannedType) {
                    // بارکد معتبر است اما برای دکمه دیگر (ورود/خروج اشتباه) است
                    alert(`بارکد اسکن‌شده مربوط به «${scannedType === 'CHECK_IN' ? 'ورود' : 'خروج'}» است ولی شما دکمه «${qrScanningType === 'CHECK_IN' ? 'ورود' : 'خروج'}» را انتخاب کرده‌اید.`);
                    setIsQrScannerOpen(false);
                  } else {
                     alert("بارکد اسکن شده مربوط به این نوع تردد نیست یا نامعتبر است.");
                     setIsQrScannerOpen(false);
                  }
                }
              }}
              styles={{ container: { width: '100%', height: '100%' } }}
            />
          </div>

          <div className="w-full max-w-sm space-y-3 text-center mb-10">
            <p className="text-xs text-emerald-200">
               دوربین را روی پوستر QR بگیرید
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
