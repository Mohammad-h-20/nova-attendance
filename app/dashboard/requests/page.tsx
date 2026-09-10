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
  AlertCircle
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { RequestItem } from '@/lib/types';

function RequestsContent() {
  const searchParams = useSearchParams();
  const [activeStatus, setActiveStatus] = useState<string>('همه');
  const [fromDate, setFromDate] = useState('1405-06-01');
  const [toDate, setToDate] = useState('1405-06-31');
  const [selectedType, setSelectedType] = useState('همه');
  const [selectedGroup, setSelectedGroup] = useState('همه');
  const [selectedPersonnel, setSelectedPersonnel] = useState('همه');

  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Request Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [newPersonnelId, setNewPersonnelId] = useState('');
  const [newType, setNewType] = useState('مرخصی استحقاقی');
  const [newStartDate, setNewStartDate] = useState('1405-06-20');
  const [newEndDate, setNewEndDate] = useState('1405-06-21');
  const [newStartTime, setNewStartTime] = useState('08:00');
  const [newEndTime, setNewEndTime] = useState('16:30');
  const [newReason, setNewReason] = useState('');

  const requestTypes = [
    'همه',
    'مرخصی استحقاقی',
    'مرخصی ساعتی',
    'مرخصی استعلاجی',
    'مرخصی بدون حقوق',
    'ماموریت',
    'اضافه کار',
    'تردد دستی',
    'جابجایی شیفت'
  ];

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
    fetch('/api/personnel').then(r => r.json()).then(d => {
      if (d.success) {
        setPersonnelList(d.data);
        if (d.data.length > 0) setNewPersonnelId(d.data[0].id);
      }
    });
    fetch('/api/groups').then(r => r.json()).then(d => {
      if (d.success) setGroups(d.data);
    });
  }, []);

  useEffect(() => {
    const statusParam = searchParams.get('status');
    if (statusParam) setActiveStatus(statusParam);
  }, [searchParams]);

  useEffect(() => {
    fetchRequests();
  }, [activeStatus, selectedType, selectedPersonnel]);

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
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personnelId: newPersonnelId,
          type: newType,
          startDate: newStartDate,
          endDate: newEndDate,
          startTime: newStartTime,
          endTime: newEndTime,
          reason: newReason
        })
      });
      const data = await res.json();
      if (data.success) {
        setModalOpen(false);
        fetchRequests();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(requests.map(r => ({
      'نام پرسنل': r.personnelName,
      'کد پرسنلی': r.personnelCode,
      'نوع درخواست': r.type,
      'وضعیت': r.status,
      'زمان شروع': `${r.startDate} ${r.startTime || ''}`,
      'زمان پایان': `${r.endDate} ${r.endTime || ''}`,
      'تاریخ ثبت': r.submitDate,
      'دلیل': r.reason || ''
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'درخواست‌ها');
    XLSX.writeFile(wb, `لیست_درخواست‌ها.xlsx`);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Buttons */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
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
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت درخواست جدید</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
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
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">از تاریخ</label>
            <input
              type="text"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-mono font-bold text-center"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">تا تاریخ</label>
            <input
              type="text"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-mono font-bold text-center"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">نوع</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-bold"
            >
              {requestTypes.map((t, idx) => (
                <option key={idx} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">گروه</label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-bold"
            >
              <option value="همه">همه</option>
              {groups.map((g) => (
                <option key={g.id} value={g.name}>{g.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">پرسنل</label>
            <select
              value={selectedPersonnel}
              onChange={(e) => setSelectedPersonnel(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-bold"
            >
              <option value="همه">همه</option>
              {personnelList.map((p) => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
              ))}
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

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3.5 px-4 font-bold">نام پرسنل</th>
                <th className="py-3.5 px-4 font-bold">نوع درخواست</th>
                <th className="py-3.5 px-4 font-bold">زمان شروع</th>
                <th className="py-3.5 px-4 font-bold">زمان پایان</th>
                <th className="py-3.5 px-4 font-bold">تاریخ ثبت</th>
                <th className="py-3.5 px-4 font-bold text-center">وضعیت</th>
                <th className="py-3.5 px-4 font-bold text-center w-36">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 dark:text-white">{req.personnelName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">کد: {req.personnelCode}</div>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-purple-700 dark:text-purple-300">
                    {req.type}
                  </td>
                  <td className="py-3.5 px-4 font-mono">
                    {req.startDate} {req.startTime && <span className="text-slate-400">({req.startTime})</span>}
                  </td>
                  <td className="py-3.5 px-4 font-mono">
                    {req.endDate} {req.endTime && <span className="text-slate-400">({req.endTime})</span>}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-500">
                    {req.submitDate}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      req.status === 'تایید شده'
                        ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : req.status === 'رد شده'
                        ? 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        : 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                    }`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    {req.status === 'در دست بررسی' ? (
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleUpdateStatus(req.id, 'تایید شده')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] flex items-center gap-1 shadow-sm"
                        >
                          <Check className="w-3 h-3" />
                          <span>تایید</span>
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(req.id, 'رد شده')}
                          className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] flex items-center gap-1 shadow-sm"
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
              {requests.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Clock className="w-10 h-10 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    <div className="font-bold text-slate-600 dark:text-slate-300 text-sm">هیچ درخواستی ثبت نشده است</div>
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

      {/* New Request Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <span className="font-bold text-sm text-slate-900 dark:text-white">ثبت درخواست جدید</span>
              <button onClick={() => setModalOpen(false)} className="text-slate-400">✕</button>
            </div>

            {personnelList.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300 font-bold">
                  برای ثبت درخواست، ابتدا باید پرسنل در سیستم ثبت شده باشد.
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
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">پرسنل</label>
                  <select
                    value={newPersonnelId}
                    onChange={(e) => setNewPersonnelId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border font-bold"
                  >
                    {personnelList.map((p) => (
                      <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.personnelCode})</option>
                    ))}
                  </select>
                </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">نوع درخواست</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border font-bold"
                >
                  {requestTypes.filter(t => t !== 'همه').map((t, i) => (
                    <option key={i} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">از تاریخ</label>
                  <input
                    type="text"
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border text-center font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">تا تاریخ</label>
                  <input
                    type="text"
                    value={newEndDate}
                    onChange={(e) => setNewEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border text-center font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">ساعت شروع</label>
                  <input
                    type="time"
                    value={newStartTime}
                    onChange={(e) => setNewStartTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border text-center font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">ساعت پایان</label>
                  <input
                    type="time"
                    value={newEndTime}
                    onChange={(e) => setNewEndTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border text-center font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">علت یا توضیحات</label>
                <textarea
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  placeholder="توضیحات درخواست..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold shadow-md"
                >
                  ثبت درخواست در سامانه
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
