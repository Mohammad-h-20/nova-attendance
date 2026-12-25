'use client';

import RequestAssignee from '@/components/RequestAssignee';
import BulkReviewBar from '@/components/BulkReviewBar';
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
import { today, faDisplay } from '@/lib/request-rules';
import { ALL_REQUEST_TYPES, REQUEST_TYPES_BY_CATEGORY } from '@/lib/policy-rules';
import MissionNeedsField from '@/components/MissionNeedsField';
import TimePicker from '@/components/TimePicker';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';

function RequestsContent() {
  const searchParams = useSearchParams();
  const [activeStatus, setActiveStatus] = useState<string>('همه');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedType, setSelectedType] = useState('همه');
  const [selectedPersonnel, setSelectedPersonnel] = useState('همه');
  const [sortOrder, setSortOrder] = useState<'submit-desc' | 'submit-asc' | 'start-desc' | 'start-asc'>('submit-desc');

  const [checked,setChecked]=useState<string[]>([]);
  const [reviewer,setReviewer]=useState<any>(null);
  useEffect(()=>{fetch('/api/auth/session').then(r=>r.json()).then(d=>{if(d.success)setReviewer(d.data)})},[]);
  useEffect(()=>setChecked([]),[activeStatus,fromDate,toDate,selectedType,selectedPersonnel,sortOrder]);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [workplaces, setWorkplaces] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Request Modal State (Cascading Dropdowns)
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('مرخصی');
  const [selectedRequestName, setSelectedRequestName] = useState<string>('مرخصی استحقاقی روزانه');

  // Sub-options mapping (shared with WorkPolicy rules)
  const categorySubTypes = REQUEST_TYPES_BY_CATEGORY;

  // Form Fields
  const [targetPersonnelId, setTargetPersonnelId] = useState('');
  const [reqStartDate, setReqStartDate] = useState(today);
  const [reqEndDate, setReqEndDate] = useState(today);
  const [reqStartTime, setReqStartTime] = useState('08:00');
  const [reqEndTime, setReqEndTime] = useState('16:30');
  const [reqWorkplaceId, setReqWorkplaceId] = useState('');
  const [reqProjectId, setReqProjectId] = useState('');
  const [reqTargetShiftId, setReqTargetShiftId] = useState('');
  const [reqSwapPersonnelId, setReqSwapPersonnelId] = useState('');
  const [reqTrafficType, setReqTrafficType] = useState<'CHECK_IN' | 'CHECK_OUT'>('CHECK_IN');
  const [reqDestination, setReqDestination] = useState('');
  const [reqReplacement, setReqReplacement] = useState('');
  const [reqReason, setReqReason] = useState('');
  const [coordinationNeeds, setCoordinationNeeds] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  useEffect(()=>setChecked([]),[assigneeFilter]);
  useEffect(()=>setChecked(v=>v.filter(id=>requests.some(r=>r.id===id&&r.status==='در دست بررسی'))),[requests]);
  const [review, setReview] = useState<{ item: RequestItem; status?: 'تایید شده' | 'رد شده'; coordination?: boolean } | null>(null);
  useEffect(() => {
    if (!modalOpen && !review) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        setReview(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen, review]);
  const [reviewComment, setReviewComment] = useState('');
  const [managerApproval, setManagerApproval] = useState(false);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      let url = `/api/requests?`;
      if (activeStatus !== 'همه') url += `status=${encodeURIComponent(activeStatus)}&`;
      if (selectedPersonnel !== 'همه') url += `personnelId=${encodeURIComponent(selectedPersonnel)}&`;
      if (selectedType !== 'همه') url += `type=${encodeURIComponent(selectedType)}&`;

      if (fromDate) url += `fromDate=${fromDate}&`;
      if (toDate) url += `toDate=${toDate}&`;
      if (assigneeFilter) url += `assignedToId=${assigneeFilter}&`;
      const res = await fetch(url, { cache: 'no-store' });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setRequests(data.data);
    } catch (e) {
      setError('ارتباط با سرور ناموفق بود.');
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
          if (d.data.length > 0) setTargetPersonnelId(searchParams.get('personnelId') || d.data[0].id);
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

    fetch('/api/projects')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.data)) {
          setProjects(d.data);
          if (d.data.length > 0) setReqProjectId(d.data[0].id);
        }
      });

    fetch('/api/shifts')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.data)) {
          setShifts(d.data);
          if (d.data.length > 0) setReqTargetShiftId(d.data[0].id);
        }
      });
  }, []);

  useEffect(() => {
    const statusParam = searchParams.get('status');
    setActiveStatus(statusParam || 'همه');
    setSelectedPersonnel(searchParams.get('personnelId') || 'همه');
    const person = searchParams.get('personnelId');
    if (person) setTargetPersonnelId(person);
  }, [searchParams]);

  useEffect(() => {
    fetchRequests();
  }, [activeStatus, selectedType, selectedPersonnel, fromDate, toDate, assigneeFilter]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    const subList = categorySubTypes[cat] || [];
    setSelectedRequestName(subList[0] || '');
  };

  const handleUpdateStatus = (id: string, status: 'تایید شده' | 'رد شده') => {
    const item = requests.find(r => r.id === id);
    if (item) { setReview({ item, status }); setReviewComment(''); setManagerApproval(false); setError(''); }
  };
  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault(); if (!review || reviewSaving) return;
    setReviewSaving(true); setError('');
    try {
      const result = await fetch('/api/requests', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(review.coordination
        ? { id: review.item.id, coordinationStatus: 'READY', coordinationComment: reviewComment }
        : { id: review.item.id, status: review.status, managerApproval, reviewComment }) }).then(r => r.json());
      if (!result.success) throw new Error(result.error);
      setReview(null); fetchRequests();
    } catch (e: any) { setError(e.message || 'ثبت بررسی ناموفق بود.'); }
    finally { setReviewSaving(false); }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const selectedWp = workplaces.find((w) => w.id === reqWorkplaceId);
      const isProjectReq = selectedRequestName === 'تردد دستی پروژه';
      const isShiftMoveReq = selectedRequestName === 'جابجایی شیفت';
      const isShiftSwapReq = selectedRequestName === 'تعویض شیفت';
      const isOffsetReq = selectedRequestName === 'تهاتر';
      const isTrafficReq = selectedCategory === 'تردد';
      const isHourlyReq = selectedRequestName.includes('ساعتی') || selectedCategory === 'اضافه کاری' || isOffsetReq;

      const payload: any = {
        personnelId: targetPersonnelId,
        type: selectedRequestName,
        reason: reqReason || 'ثبت سیستمی درخواست'
      };

      if (selectedCategory === 'ماموریت') { payload.destination = reqDestination; payload.coordinationNeeds = coordinationNeeds; }
      if (isTrafficReq) {
        payload.trafficType = reqTrafficType;
        payload.startDate = reqStartDate;
        payload.endDate = reqStartDate;
        payload.startTime = reqStartTime;
        payload.workplaceId = reqWorkplaceId;
        payload.workplaceName = selectedWp?.name || 'دفتر مرکزی';
        if (isProjectReq) payload.projectId = reqProjectId;
      } else if (isHourlyReq) {
        payload.startDate = reqStartDate;
        payload.endDate = reqStartDate;
        payload.startTime = reqStartTime;
        payload.endTime = reqEndTime;
        if (selectedCategory === 'ماموریت') payload.destination = reqDestination;
      } else {
        payload.startDate = reqStartDate;
        payload.endDate = reqEndDate;
        if (selectedCategory === 'ماموریت') payload.destination = reqDestination;
        if (selectedCategory === 'مرخصی') payload.replacementName = reqReplacement;
        if (isShiftMoveReq) payload.targetShiftId = reqTargetShiftId;
        if (isShiftSwapReq) payload.swapPersonnelId = reqSwapPersonnelId;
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
      setError('ارتباط با سرور ناموفق بود.');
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
        'دلیل': r.reason || '',
        'مقصد': r.destination || '',
        'مسئول': r.assignedToName || '',
        'نیازهای هماهنگی': r.coordinationNeeds || '',
        'هماهنگی': r.coordinationStatus === 'READY' ? 'آماده' : r.coordinationStatus === 'PENDING' ? 'در انتظار' : '',
        'مدت (دقیقه)': r.durationMinutes ?? '',
        'مجوز مدیر': r.approvalReason || ''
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

  const mayReview=(req:RequestItem)=>reviewer&&(reviewer.systemAdmin||((reviewer.inboxReviewer||reviewer.permissions?.some((p:any)=>p.module==='requests'&&p.edit))&&req.assignedToId===reviewer.personnelId));
  const selectable=sortedRequests.filter(r=>r.status==='در دست بررسی'&&mayReview(r));
  const notified=requests.find(r=>r.id===searchParams.get('requestId'));
  const isHourly = selectedRequestName.includes('ساعتی') || selectedCategory === 'اضافه کاری' || selectedCategory === 'تهاتر';
  const isTraffic = selectedCategory === 'تردد';
  const isProjectTraffic = selectedRequestName === 'تردد دستی پروژه';
  const isShiftMove = selectedRequestName === 'جابجایی شیفت';
  const isShiftSwap = selectedRequestName === 'تعویض شیفت';

  return (
    <div className="space-y-6">
      {error && !review && <p role="alert" className="rounded-xl bg-rose-50 text-rose-700 p-4 text-sm">{error}</p>}
      {/* Top Header & Action Buttons */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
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
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>دانلود اکسل</span>
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت درخواست جدید</span>
          </button>
        </div>
      </div>

      <label className="block text-sm max-w-sm space-y-2"><span>کارتابل مسئول</span><select className="form-control" value={assigneeFilter} onChange={e => setAssigneeFilter(e.target.value)}><option value="">همه مسئولان</option>{personnelList.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select></label>
      {/* Status Filter Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 bg-surface dark:bg-slate-900 rounded-2xl p-1.5 gap-2">
        <button
          onClick={() => setActiveStatus('همه')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            activeStatus === 'همه'
              ? 'bg-purple-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          درخواستها (همه)
        </button>

        <button
          onClick={() => setActiveStatus('در دست بررسی')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            activeStatus === 'در دست بررسی'
              ? 'bg-amber-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          در دست بررسی
        </button>

        <button
          onClick={() => setActiveStatus('تایید شده')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            activeStatus === 'تایید شده'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          تایید شده
        </button>

        <button
          onClick={() => setActiveStatus('رد شده')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            activeStatus === 'رد شده'
              ? 'bg-rose-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          رد شده
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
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
              {ALL_REQUEST_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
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

      <BulkReviewBar items={requests} ids={checked} clear={()=>setChecked([])} refresh={fetchRequests}/>
      {notified&&<section className="surface-card space-y-3 border-purple-300 dark:border-purple-700"><h2 className="font-bold">درخواست ارجاع‌شده — {notified.personnelName}</h2><p>{notified.type} · {notified.startDate} تا {notified.endDate} · {notified.status}</p><p>{notified.reason}</p>{notified.destination&&<p>مقصد: {notified.destination}</p>}{notified.coordinationNeeds&&<p>نیازها: {notified.coordinationNeeds}</p>}{notified.status==='در دست بررسی'&&mayReview(notified)&&<div className="flex gap-3"><button className="btn-primary" onClick={()=>handleUpdateStatus(notified.id,'تایید شده')}>تأیید</button><button onClick={()=>handleUpdateStatus(notified.id,'رد شده')}>رد</button></div>}</section>}
      {/* Requests Table */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="p-3"><input type="checkbox" aria-label="انتخاب همه درخواست‌های قابل بررسی" disabled={loading||!selectable.length} ref={el=>{if(el)el.indeterminate=checked.length>0&&!selectable.every(r=>checked.includes(r.id));}} checked={selectable.length>0&&selectable.every(r=>checked.includes(r.id))} onChange={e=>setChecked(e.target.checked?selectable.map(r=>r.id):[])} /></th><th className="py-3.5 px-4 font-bold">نام پرسنل</th>
                <th className="py-3.5 px-4 font-bold">نوع درخواست</th>
                <th className="py-3.5 px-4 font-bold">زمان شروع / تاریخ</th>
                <th className="py-3.5 px-4 font-bold">زمان پایان</th>
                <th className="py-3.5 px-4 font-bold">تاریخ ثبت</th>
                <th className="py-3.5 px-4 font-bold">توضیحات / محل کار</th>
                <th className="py-3.5 px-3 font-bold text-center whitespace-nowrap">وضعیت</th>
                <th className="py-3.5 px-3 font-bold text-center whitespace-nowrap">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {sortedRequests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-3">{req.status==='در دست بررسی'&&mayReview(req)&&<input type="checkbox" aria-label={`انتخاب درخواست ${req.personnelName} ${req.startDate}`} checked={checked.includes(req.id)} onChange={e=>setChecked(v=>e.target.checked?[...v,req.id]:v.filter(id=>id!==req.id))}/>}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 dark:text-white whitespace-nowrap">{req.personnelName}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">کد: {faDisplay(req.personnelCode)}</div>
                  </td>
                  <td className="py-3.5 px-4 font-bold">
                    <span
                      className={`inline-block whitespace-nowrap px-2.5 py-1 rounded-lg text-[11px] ${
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
                  <td className="py-3.5 px-4 font-bold whitespace-nowrap">
                    {faDisplay(req.startDate)}
                    {req.startTime && (
                      <span className="block text-purple-700 dark:text-purple-300">{faDisplay(req.startTime)}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-bold whitespace-nowrap">
                    {req.type === 'تردد دستی' ? (
                      <span className="text-slate-400">-</span>
                    ) : (
                      <>
                        {faDisplay(req.endDate)}
                        {req.endTime && (
                          <span className="block text-purple-700 dark:text-purple-300">{faDisplay(req.endTime)}</span>
                        )}
                      </>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
                    {faDisplay(req.submitDate)}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 min-w-[240px] max-w-sm whitespace-normal leading-6">
                    {req.workplaceName && <span className="font-bold text-slate-800 dark:text-white block truncate">محل: {req.workplaceName}</span>}
                    {req.projectName && <p className="font-bold text-purple-700 dark:text-purple-300">پروژه: {req.projectName}</p>}
                    {req.targetShiftName && <p className="font-bold text-indigo-700 dark:text-indigo-300">شیفت مقصد: {req.targetShiftName}</p>}
                    {req.swapPersonnelName && <p className="font-bold text-indigo-700 dark:text-indigo-300">تعویض با: {req.swapPersonnelName}</p>}
                    {req.reason || '-'}
                    {req.destination && <p>مقصد: {req.destination}</p>}
                    {req.coordinationNeeds && <p>نیازها: {req.coordinationNeeds}</p>}
                    {req.assignedToName && <p className="text-purple-700 dark:text-purple-300">مسئول: {req.assignedToName}</p>}
                    {req.status==='در دست بررسی'&&(reviewer?.systemAdmin||reviewer?.permissions?.some((p:any)=>p.module==='settings'&&p.edit))&&<RequestAssignee id={req.id} type={req.type} current={req.assignedToId} onUpdated={fetchRequests}/>}
                    {req.durationMinutes != null && <p>مدت: {faDisplay(req.durationMinutes)} دقیقه</p>}
                    {req.requiresManagerApproval && <p className="text-amber-700 dark:text-amber-300">مجوز مدیر: {req.approvalReason}</p>}
                    {req.coordinationStatus && <p>هماهنگی: {req.coordinationStatus === 'READY' ? 'امکانات آماده است' : 'در انتظار آماده‌سازی'}</p>}
                    {req.coordinationComment && <p>نتیجه هماهنگی: {req.coordinationComment}</p>}
                    {req.reviewComment && <p>نظر بررسی‌کننده: {req.reviewComment}</p>}
                  </td>
                  <td className="py-3.5 px-3 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center whitespace-nowrap px-2.5 py-1 rounded-full text-[11px] leading-5 font-bold ${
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
                  <td className="py-3.5 px-3 text-center whitespace-nowrap">
                    {req.status === 'در دست بررسی' && mayReview(req) ? (
                      <div className="flex flex-nowrap items-center justify-center gap-1.5 w-max mx-auto">
                        <button
                          onClick={() => handleUpdateStatus(req.id, 'تایید شده')}
                          className="h-8 min-h-8 shrink-0 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] inline-flex items-center justify-center gap-1 transition active:scale-95"
                        >
                          <Check className="w-3 h-3" />
                          <span>تایید</span>
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(req.id, 'رد شده')}
                          className="h-8 min-h-8 shrink-0 px-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold text-[11px] inline-flex items-center justify-center gap-1 transition active:scale-95"
                        >
                          <X className="w-3 h-3" />
                          <span>رد</span>
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap"><span className="text-[11px] text-slate-500 font-medium">{req.status==='در دست بررسی'?'در انتظار مسئول':'بررسی شده'}</span>{req.type.includes('ماموریت') && req.status === 'تایید شده' && req.coordinationStatus !== 'READY' && <button className="h-8 min-h-8 px-2.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-[11px] font-bold whitespace-nowrap" onClick={() => { setReview({ item: req, coordination: true }); setReviewComment(''); setError(''); }}>ثبت آماده‌سازی</button>}</div>
                    )}
                  </td>
                </tr>
              ))}
              {sortedRequests.length === 0 && !loading && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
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
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-request-title"
            onClick={(e) => e.stopPropagation()}
            className="bg-surface dark:bg-slate-800 rounded-3xl p-6 md:p-8 max-w-xl w-full max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl border border-slate-200 dark:border-slate-700 space-y-6"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <h2 id="new-request-title" className="font-black text-base text-slate-900 dark:text-white">ثبت درخواست جدید</h2>
              <button
                type="button"
                aria-label="بستن فرم ثبت درخواست"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                ✕
              </button>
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
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 font-bold text-slate-800 dark:text-white focus:border-purple-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
                    >
                      <option value="مرخصی">مرخصی</option>
                      <option value="ماموریت">ماموریت</option>
                      <option value="اضافه کاری">اضافه کاری</option>
                      <option value="تردد">تردد</option>
                      <option value="شیفت و تعطیلی">شیفت و تعطیلی</option>
                      <option value="تهاتر">تهاتر</option>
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
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700 border-2 border-purple-600 dark:border-purple-500 font-bold text-slate-800 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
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
                          className="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-800 border font-bold"
                        >
                          {workplaces.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name} ({w.city})
                            </option>
                          ))}
                        </select>
                      </div>

                      {isProjectTraffic && (
                        <div className="sm:col-span-2">
                          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                            پروژه <span className="text-rose-500">*</span>
                          </label>
                          <select
                            required
                            value={reqProjectId}
                            onChange={(e) => setReqProjectId(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-800 border font-bold"
                          >
                            <option value="">انتخاب پروژه</option>
                            {projects.map((prj) => (
                              <option key={prj.id} value={prj.id}>
                                {prj.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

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
                                ? 'bg-emerald-700 text-white shadow-sm'
                                : 'bg-surface dark:bg-slate-800 text-slate-600 border'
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
                                ? 'bg-rose-700 text-white shadow-sm'
                                : 'bg-surface dark:bg-slate-800 text-slate-600 border'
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
                          inputClass="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-800 border text-center font-bold dark:text-white"
                        />
                      </div>

                      {/* Pure 24-Hour Selector without AM/PM */}
                      <TimePicker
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
                        inputClass="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-700 border text-center font-bold dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TimePicker
                        label="ساعت شروع (۲۴ ساعته)"
                        value={reqStartTime}
                        onChange={setReqStartTime}
                      />
                      <TimePicker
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
                          className="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-700 border"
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
                          inputClass="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-700 border text-center font-bold dark:text-white"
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
                          inputClass="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-700 border text-center font-bold dark:text-white"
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
                          className="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-700 border"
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
                          className="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-700 border"
                        />
                      </div>
                    )}

                    {isShiftMove && (
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          شیفت مقصد <span className="text-rose-500">*</span>
                        </label>
                        <select
                          required
                          value={reqTargetShiftId}
                          onChange={(e) => setReqTargetShiftId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-700 border font-bold"
                        >
                          <option value="">انتخاب شیفت مقصد</option>
                          {shifts.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({s.startTime} تا {s.endTime})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {isShiftSwap && (
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          همکار برای تعویض شیفت <span className="text-rose-500">*</span>
                        </label>
                        <select
                          required
                          value={reqSwapPersonnelId}
                          onChange={(e) => setReqSwapPersonnelId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-surface dark:bg-slate-700 border font-bold"
                        >
                          <option value="">انتخاب همکار</option>
                          {personnelList
                            .filter((p) => p.id !== targetPersonnelId && p.status === 'ACTIVE')
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.firstName} {p.lastName} ({p.personnelCode})
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {selectedCategory === 'ماموریت' && <MissionNeedsField value={coordinationNeeds} onChange={setCoordinationNeeds} />}
                {selectedCategory === 'اضافه کاری' && <p className="text-xs leading-6 text-amber-800 dark:text-amber-200 rounded-xl p-3 bg-amber-50 dark:bg-amber-950/40">هر روز را جداگانه ثبت کنید. مجموع اضافه‌کاری روزانه و ماهانه در سرور بررسی و در صورت عبور از سقف، مجوز مدیر لازم می‌شود.</p>}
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
                    {submitting ? 'در حال ثبت…' : 'ثبت'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {review && <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"><form onSubmit={submitReview} role="dialog" aria-modal="true" aria-labelledby="review-title" className="surface-card w-full max-w-lg space-y-4 max-h-[90dvh] overflow-y-auto">
        <h2 id="review-title" className="font-bold">{review.coordination ? 'ثبت نتیجه هماهنگی مأموریت' : `${review.status === 'تایید شده' ? 'تأیید' : 'رد'} درخواست`}</h2>
        <p className="text-sm">{review.item.personnelName} · {review.item.type}</p>
        {review.item.approvalReason && <p className="text-sm text-amber-700 dark:text-amber-300">{review.item.approvalReason}</p>}
        {!review.coordination && review.status === 'تایید شده' && (review.item.type.includes('اضافه') || review.item.requiresManagerApproval) && <label className="flex items-start gap-3 text-sm leading-7"><input type="checkbox" checked={managerApproval} onChange={e => setManagerApproval(e.target.checked)} className="mt-1" /><span>مجوز مالک سازمان برای عبور از سقف سیاست کاری را تأیید می‌کنم.</span></label>}
        <label className="block text-sm space-y-2"><span>{review.coordination ? 'امکانات آماده‌شده و نتیجه هماهنگی' : 'توضیحات بررسی'}</span><textarea required={review.coordination} className="form-control" rows={3} value={reviewComment} onChange={e => setReviewComment(e.target.value)} /></label>
        {error && <p role="alert" className="text-rose-700 dark:text-rose-300 text-sm">{error}</p>}
        <div className="flex gap-3"><button disabled={reviewSaving} className="btn-primary">{reviewSaving ? 'در حال ثبت…' : 'ثبت نتیجه'}</button><button type="button" onClick={() => { setReview(null); setError(''); }} className="px-4 rounded-xl border">انصراف</button></div>
      </form></div>}
    </div>
  );
}

export default function RequestsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">در حال بارگذاری صفحه درخواست‌ها…</div>}>
      <RequestsContent />
    </Suspense>
  );
}
