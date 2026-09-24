'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Clock,
  Plus,
  Download,
  Filter,
  Check,
  X,
  CheckCircle2,
  AlertCircle,
  Building2,
  Calendar,
  UserCheck,
  FileSpreadsheet,
  LogIn,
  LogOut
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { RequestItem } from '@/lib/types';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';

// Custom 24-Hour Pure Selector (No browser AM/PM)
function Pure24HourPicker({
  value,
  onChange,
  label
}: {
  value: string;
  onChange: (val: string) => void;
  label?: string;
}) {
  const parts = (value || '08:00').split(':');
  const h = parts[0] || '08';
  const m = parts[1] || '00';

  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

  return (
    <div>
      {label && <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">{label}</label>}
      <div className="flex items-center justify-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5" dir="ltr">
        {/* ستون اول سمت چپ: ساعت ۰۰ تا ۲۳ */}
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">ساعت</span>
          <select
            value={h}
            onChange={(e) => onChange(`${e.target.value.padStart(2, '0')}:${m}`)}
            className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-2 py-1 font-bold text-purple-700 dark:text-purple-300 cursor-pointer focus:outline-none text-xs text-center"
            title="ساعت (۰۰ تا ۲۳)"
          >
            {hours.map((hr) => (
              <option key={hr} value={hr} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white">
                {hr}
              </option>
            ))}
          </select>
        </div>

        <span className="font-bold text-slate-400">:</span>

        {/* ستون دوم سمت راست: دقیقه ۰۰ تا ۵۹ */}
        <div className="flex items-center gap-1">
          <select
            value={m}
            onChange={(e) => onChange(`${h}:${e.target.value.padStart(2, '0')}`)}
            className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-2 py-1 font-bold text-purple-700 dark:text-purple-300 cursor-pointer focus:outline-none text-xs text-center"
            title="دقیقه (۰۰ تا ۵۹)"
          >
            {minutes.map((min) => (
              <option key={min} value={min} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white">
                {min}
              </option>
            ))}
          </select>
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">دقیقه</span>
        </div>
      </div>
    </div>
  );
}

function RequestsContent() {
  const searchParams = useSearchParams();
  const [activeStatus, setActiveStatus] = useState<string>('همه');
  const [fromDate, setFromDate] = useState('1405-06-01');
  const [toDate, setToDate] = useState('1405-06-31');
  const [selectedType, setSelectedType] = useState('همه');
  const [selectedPersonnel, setSelectedPersonnel] = useState('همه');
  const [sortOrder, setSortOrder] = useState<'submit-desc' | 'submit-asc' | 'start-desc' | 'start-asc'>('submit-desc');

  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [workplaces, setWorkplaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Request Modal State (Cascading Dropdowns matching Image 3)
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'مرخصی' | 'ماموریت' | 'تردد' | 'اضافه کاری'>('مرخصی');
  const [selectedRequestName, setSelectedRequestName] = useState<string>('مرخصی استحقاقی روزانه');

  // Sub-options mapping
  const categorySubTypes: Record<string, string[]> = {
    'مرخصی': [
      'مرخصی استحقاقی روزانه',
      'مرخصی استحقاقی ساعتی',
      'مرخصی استعلاجی',
      'مرخصی بدون حقوق'
    ],
    'ماموریت': [
      'ماموریت ساعتی',
      'ماموریت روزانه'
    ],
    'تردد': [
      'ثبت تردد فراموش شده (دستی)'
    ],
    'اضافه کاری': [
      'اضافه کاری ساعتی',
      'اضافه کاری روزانه'
    ]
  };

  // Form Fields
  const [targetPersonnelId, setTargetPersonnelId] = useState('');
  const [reqStartDate, setReqStartDate] = useState('1405-06-20');
  const [reqEndDate, setReqEndDate] = useState('1405-06-21');
  const [reqStartTime, setReqStartTime] = useState('08:00');
  const [reqEndTime, setReqEndTime] = useState('16:30');
  const [reqWorkplaceId, setReqWorkplaceId] = useState('');
  const [reqTrafficType, setReqTrafficType] = useState<'CHECK_IN' | 'CHECK_OUT'>('CHECK_IN');
  const [reqDestination, setReqDestination] = useState('');
  const [reqReplacement, setReqReplacement] = useState('');
  const [reqReason, setReqReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      let url = `/api/requests?`;
      if (activeStatus !== 'همه') url += `status=${encodeURIComponent(activeStatus)}&`;
      if (selectedPersonnel !== 'همه') url += `personnelId=${encodeURIComponent(selectedPersonnel)}&`;
      if (selectedType !== 'همه') url += `type=${encodeURIComponent(selectedType)}&`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setRequests(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/personnel')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setPersonnelList(d.data);
          if (d.data.length > 0) setTargetPersonnelId(d.data[0].id);
        }
      });

    fetch('/api/workplaces')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setWorkplaces(d.data);
          if (d.data.length > 0) setReqWorkplaceId(d.data[0].id);
        }
      });
  }, []);

  useEffect(() => {
    const statusParam = searchParams.get('status');
    if (statusParam) setActiveStatus(statusParam);
  }, [searchParams]);

  useEffect(() => {
    fetchRequests();
  }, [activeStatus, selectedType, selectedPersonnel]);

  const handleCategoryChange = (cat: 'مرخصی' | 'ماموریت' | 'تردد' | 'اضافه کاری') => {
    setSelectedCategory(cat);
    const subList = categorySubTypes[cat] || [];
    setSelectedRequestName(subList[0] || '');
  };

  const handleUpdateStatus = async (id: string, newStatus: 'تایید شده' | 'رد شده') => {
    try {
      const res = await fetch('/api/requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        fetchRequests();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const selectedWp = workplaces.find((w) => w.id === reqWorkplaceId);
      const payload: any = {
        personnelId: targetPersonnelId,
        type: selectedCategory === 'تردد' ? 'تردد دستی' : selectedRequestName,
        reason: reqReason || 'ثبت سیستمی درخواست'
      };

      if (selectedCategory === 'تردد') {
        payload.trafficType = reqTrafficType;
        payload.startDate = reqStartDate;
        payload.endDate = reqStartDate;
        payload.startTime = reqStartTime;
        payload.workplaceId = reqWorkplaceId;
        payload.workplaceName = selectedWp?.name || 'دفتر مرکزی';
      } else if (selectedRequestName.includes('ساعتی')) {
        payload.startDate = reqStartDate;
        payload.endDate = reqStartDate;
        payload.startTime = reqStartTime;
        payload.endTime = reqEndTime;
        if (selectedCategory === 'ماموریت') payload.destination = reqDestination;
      } else {
        // Daily leave or mission
        payload.startDate = reqStartDate;
        payload.endDate = reqEndDate;
        if (selectedCategory === 'ماموریت') payload.destination = reqDestination;
        if (selectedCategory === 'مرخصی') payload.replacementName = reqReplacement;
      }

      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setModalOpen(false);
        setReqReason('');
        fetchRequests();
      } else {
        alert(data.error || 'خطا در ثبت درخواست');
      }
    } catch (e) {
      console.error(e);
      alert('خطا در برقراری ارتباط با سرور');
    } finally {
      setSubmitting(false);
    }
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(
      sortedRequests.map((r) => ({
        'نام پرسنل': r.personnelName,
        'کد پرسنلی': r.personnelCode,
        'نوع درخواست': r.type,
        'وضعیت': r.status,
        'زمان شروع': `${r.startDate} ${r.startTime || ''}`,
        'زمان پایان': `${r.endDate} ${r.endTime || ''}`,
        'تاریخ ثبت': r.submitDate,
        'محل کار / تردد': r.workplaceName || (r.trafficType ? (r.trafficType === 'CHECK_IN' ? 'ورود' : 'خروج') : ''),
        'دلیل': r.reason || ''
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'درخواست‌ها');
    XLSX.writeFile(wb, `لیست_درخواست‌ها.xlsx`);
  };

  const sortedRequests = [...requests].sort((a, b) => {
    if (sortOrder === 'start-desc') return (b.startDate || '').localeCompare(a.startDate || '');
    if (sortOrder === 'start-asc') return (a.startDate || '').localeCompare(b.startDate || '');
    if (sortOrder === 'submit-asc') return (a.submitDate || '').localeCompare(b.submitDate || '');
    return (b.submitDate || '').localeCompare(a.submitDate || '');
  });

  const isHourly = selectedRequestName.includes('ساعتی');
  const isTraffic = selectedCategory === 'تردد';

  return (
    <div className="space-y-6">
      {/* Top Header & Action Buttons */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="text-xs text-slate-400 mb-1">درخواست‌ها / مدیریت کارتابل</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-600" />
            <span>مدیریت و تایید درخواست‌های پرسنل</span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportExcel}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>دانلود اکسل</span>
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت درخواست جدید</span>
          </button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl p-1.5 gap-2">
        <button
          onClick={() => setActiveStatus('همه')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeStatus === 'همه'
              ? 'bg-purple-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          درخواستها (همه)
        </button>

        <button
          onClick={() => setActiveStatus('در دست بررسی')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeStatus === 'در دست بررسی'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          در دست بررسی
        </button>

        <button
          onClick={() => setActiveStatus('تایید شده')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeStatus === 'تایید شده'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          تایید شده
        </button>

        <button
          onClick={() => setActiveStatus('رد شده')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeStatus === 'رد شده'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          رد شده
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">از تاریخ</label>
            <DatePicker
              value={fromDate}
              onChange={(date: any) => setFromDate(date?.format('YYYY-MM-DD') || '')}
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              inputClass="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-purple-600 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">تا تاریخ</label>
            <DatePicker
              value={toDate}
              onChange={(date: any) => setToDate(date?.format('YYYY-MM-DD') || '')}
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              inputClass="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-purple-600 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">پرسنل</label>
            <select
              value={selectedPersonnel}
              onChange={(e) => setSelectedPersonnel(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-bold"
            >
              <option value="همه">همه پرسنل</option>
              {personnelList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName} ({p.personnelCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">نوع درخواست</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-bold"
            >
              <option value="همه">همه انواع</option>
              <option value="مرخصی استحقاقی روزانه">مرخصی استحقاقی روزانه</option>
              <option value="مرخصی استحقاقی ساعتی">مرخصی استحقاقی ساعتی</option>
              <option value="مرخصی استعلاجی">مرخصی استعلاجی</option>
              <option value="مرخصی بدون حقوق">مرخصی بدون حقوق</option>
              <option value="ماموریت ساعتی">ماموریت ساعتی</option>
              <option value="ماموریت روزانه">ماموریت روزانه</option>
              <option value="تردد دستی">تردد دستی</option>
              <option value="اضافه کاری ساعتی">اضافه کاری ساعتی</option>
              <option value="اضافه کاری روزانه">اضافه کاری روزانه</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">مرتب‌سازی</label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-bold"
            >
              <option value="submit-desc">تاریخ ثبت: جدیدترین اول</option>
              <option value="submit-asc">تاریخ ثبت: قدیمی‌ترین اول</option>
              <option value="start-desc">تاریخ شروع: جدیدترین اول</option>
              <option value="start-asc">تاریخ شروع: قدیمی‌ترین اول</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={fetchRequests}
            className="px-8 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            <span>فیلتر</span>
          </button>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3.5 px-4 font-bold">نام پرسنل</th>
                <th className="py-3.5 px-4 font-bold">نوع درخواست</th>
                <th className="py-3.5 px-4 font-bold">زمان شروع / تاریخ</th>
                <th className="py-3.5 px-4 font-bold">زمان پایان</th>
                <th className="py-3.5 px-4 font-bold">تاریخ ثبت</th>
                <th className="py-3.5 px-4 font-bold">توضیحات / محل کار</th>
                <th className="py-3.5 px-4 font-bold text-center">وضعیت</th>
                <th className="py-3.5 px-4 font-bold text-center w-36">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {sortedRequests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 dark:text-white">{req.personnelName}</div>
                    <div className="text-[10px] text-slate-400">کد: {req.personnelCode}</div>
                  </td>
                  <td className="py-3.5 px-4 font-bold">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-lg text-[11px] ${
                        req.type === 'تردد دستی'
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                          : req.type.includes('ماموریت')
                          ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                          : req.type.includes('اضافه')
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                      }`}
                    >
                      {req.type}
                      {req.trafficType && (
                        <span className="mr-1 text-[10px] opacity-80">
                          ({req.trafficType === 'CHECK_IN' ? 'ورود' : 'خروج'})
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold">
                    {req.startDate}{' '}
                    {req.startTime && (
                      <span className="text-purple-700 dark:text-purple-300 mr-1">({req.startTime})</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-bold">
                    {req.type === 'تردد دستی' ? (
                      <span className="text-slate-400">-</span>
                    ) : (
                      <>
                        {req.endDate}{' '}
                        {req.endTime && (
                          <span className="text-purple-700 dark:text-purple-300 mr-1">({req.endTime})</span>
                        )}
                      </>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 font-medium">
                    {req.submitDate}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-[200px] truncate">
                    {req.workplaceName && <span className="font-bold text-slate-800 dark:text-white block truncate">محل: {req.workplaceName}</span>}
                    {req.reason || '-'}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        req.status === 'تایید شده'
                          ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : req.status === 'رد شده'
                          ? 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                          : 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    {req.status === 'در دست بررسی' ? (
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleUpdateStatus(req.id, 'تایید شده')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] flex items-center gap-1 shadow-sm transition active:scale-95"
                        >
                          <Check className="w-3 h-3" />
                          <span>تایید</span>
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(req.id, 'رد شده')}
                          className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] flex items-center gap-1 shadow-sm transition active:scale-95"
                        >
                          <X className="w-3 h-3" />
                          <span>رد</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-medium">بررسی شده</span>
                    )}
                  </td>
                </tr>
              ))}
              {sortedRequests.length === 0 && !loading && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Clock className="w-10 h-10 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    <div className="font-bold text-slate-600 dark:text-slate-300 text-sm">
                      هیچ درخواستی ثبت نشده است
                    </div>
                    <button
                      onClick={() => setModalOpen(true)}
                      className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span>ثبت اولین درخواست</span>
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Request Modal (Matching Image 3 Exactly) */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-8 max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 space-y-6">
            
            {/* Modal Header: Title on Right, Close button on Left (RTL) */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <span className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1" onClick={() => setModalOpen(false)}>
                ✕
              </span>
              <h2 className="font-black text-base text-slate-900 dark:text-white">ثبت درخواست جدید</h2>
            </div>

            {personnelList.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300 font-bold">
                  برای ثبت درخواست، ابتدا باید حداقل یک پرسنل در سیستم ثبت شده باشد.
                </p>
                <a
                  href="/dashboard/personnel/new"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                  <span>ثبت پرسنل جدید</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handleCreateRequest} className="space-y-4 text-xs">
                
                {/* Two Cascading Dropdowns Matching Image 3: نوع درخواست (راست) و نام درخواست (چپ) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* نوع درخواست (مرخصی / ماموریت / تردد) */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      نوع درخواست
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => handleCategoryChange(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 font-bold text-slate-800 dark:text-white focus:border-purple-600 focus:outline-none"
                    >
                      <option value="مرخصی">مرخصی</option>
                      <option value="ماموریت">ماموریت</option>
                      <option value="تردد">تردد</option>
                      <option value="اضافه کاری">اضافه کاری</option>
                    </select>
                  </div>

                  {/* نام درخواست (استحقاقی، ساعتی، استعلاجی، بدون حقوق، تردد دستی) */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      نام درخواست
                    </label>
                    <select
                      value={selectedRequestName}
                      onChange={(e) => setSelectedRequestName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700 border-2 border-purple-600 dark:border-purple-500 font-bold text-slate-800 dark:text-white focus:outline-none"
                    >
                      {(categorySubTypes[selectedCategory] || []).map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Personnel Selection */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    پرسنل
                  </label>
                  <select
                    value={targetPersonnelId}
                    onChange={(e) => setTargetPersonnelId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 font-bold text-slate-800 dark:text-white"
                  >
                    {personnelList.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} ({p.personnelCode})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Conditional Fields based on Category & Request Name */}
                
                {/* 1. Manual Traffic Fields (Item 15) */}
                {isTraffic ? (
                  <div className="space-y-4 p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/60">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          محل کار
                        </label>
                        <select
                          value={reqWorkplaceId}
                          onChange={(e) => setReqWorkplaceId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border font-bold"
                        >
                          {workplaces.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name} ({w.city})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          نوع تردد
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setReqTrafficType('CHECK_IN')}
                            className={`flex-1 py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition ${
                              reqTrafficType === 'CHECK_IN'
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-white dark:bg-slate-800 text-slate-600 border'
                            }`}
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>ورود</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setReqTrafficType('CHECK_OUT')}
                            className={`flex-1 py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition ${
                              reqTrafficType === 'CHECK_OUT'
                                ? 'bg-rose-600 text-white shadow-sm'
                                : 'bg-white dark:bg-slate-800 text-slate-600 border'
                            }`}
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>خروج</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          تاریخ تردد
                        </label>
                        <DatePicker
                          value={reqStartDate}
                          onChange={(date: any) => setReqStartDate(date?.format('YYYY-MM-DD') || '')}
                          calendar={persian}
                          locale={persian_fa}
                          calendarPosition="bottom-right"
                          inputClass="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border text-center font-bold dark:text-white"
                        />
                      </div>

                      {/* Pure 24-Hour Selector without AM/PM */}
                      <Pure24HourPicker
                        label="ساعت تردد (۲۴ ساعته بدون AM/PM)"
                        value={reqStartTime}
                        onChange={setReqStartTime}
                      />
                    </div>
                  </div>
                ) : isHourly ? (
                  /* 2. Hourly Leave / Mission */
                  <div className="space-y-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        تاریخ
                      </label>
                      <DatePicker
                        value={reqStartDate}
                        onChange={(date: any) => setReqStartDate(date?.format('YYYY-MM-DD') || '')}
                        calendar={persian}
                        locale={persian_fa}
                        calendarPosition="bottom-right"
                        inputClass="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-700 border text-center font-bold dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Pure24HourPicker
                        label="ساعت شروع (۲۴ ساعته)"
                        value={reqStartTime}
                        onChange={setReqStartTime}
                      />
                      <Pure24HourPicker
                        label="ساعت پایان (۲۴ ساعته)"
                        value={reqEndTime}
                        onChange={setReqEndTime}
                      />
                    </div>

                    {selectedCategory === 'ماموریت' && (
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          مقصد ماموریت
                        </label>
                        <input
                          type="text"
                          value={reqDestination}
                          onChange={(e) => setReqDestination(e.target.value)}
                          placeholder="مثال: شرکت نفت، کارخانه البرز..."
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-700 border"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  /* 3. Daily Leave / Mission */
                  <div className="space-y-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          از تاریخ
                        </label>
                        <DatePicker
                          value={reqStartDate}
                          onChange={(date: any) => setReqStartDate(date?.format('YYYY-MM-DD') || '')}
                          calendar={persian}
                          locale={persian_fa}
                          calendarPosition="bottom-right"
                          inputClass="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-700 border text-center font-bold dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          تا تاریخ
                        </label>
                        <DatePicker
                          value={reqEndDate}
                          onChange={(date: any) => setReqEndDate(date?.format('YYYY-MM-DD') || '')}
                          calendar={persian}
                          locale={persian_fa}
                          calendarPosition="bottom-right"
                          inputClass="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-700 border text-center font-bold dark:text-white"
                        />
                      </div>
                    </div>

                    {selectedCategory === 'مرخصی' && (
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          همکار جانشین (اختیاری)
                        </label>
                        <input
                          type="text"
                          value={reqReplacement}
                          onChange={(e) => setReqReplacement(e.target.value)}
                          placeholder="نام و نام خانوادگی جانشین در مدت مرخصی"
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-700 border"
                        />
                      </div>
                    )}

                    {selectedCategory === 'ماموریت' && (
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          مقصد ماموریت
                        </label>
                        <input
                          type="text"
                          value={reqDestination}
                          onChange={(e) => setReqDestination(e.target.value)}
                          placeholder="شهر یا سازمان مقصد"
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-700 border"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Reason / Description */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    علت یا توضیحات
                  </label>
                  <textarea
                    value={reqReason}
                    onChange={(e) => setReqReason(e.target.value)}
                    placeholder="شرح و علت درخواست..."
                    rows={2}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 resize-none"
                  />
                </div>

                {/* Purple Submit Button Matching Image 3 */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-8 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold shadow-md shadow-purple-600/20 active:scale-95 transition flex items-center justify-center gap-2"
                  >
                    {submitting ? 'در حال ثبت...' : 'ثبت'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default function RequestsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">در حال بارگذاری صفحه درخواست‌ها...</div>}>
      <RequestsContent />
    </Suspense>
  );
}
