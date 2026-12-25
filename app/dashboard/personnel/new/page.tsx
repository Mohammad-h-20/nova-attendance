'use client';

import PersonnelPhotoInput from '@/components/PersonnelPhotoInput';
import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Lock,
  Phone,
  CreditCard,
  Building2,
  Briefcase,
  Calendar,
  MapPin,
  Wifi,
  Smartphone,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Sliders,
  Settings2,
  Wrench,
  X
} from 'lucide-react';
import { Workplace, Shift, WorkPolicy, DepartmentGroup, CustomFieldDefinition } from '@/lib/types';

export default function NewPersonnelPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');

  // Dropdown data
  const [workplaces, setWorkplaces] = useState<Workplace[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [policies, setPolicies] = useState<WorkPolicy[]>([]);
  const [groups, setGroups] = useState<DepartmentGroup[]>([]);
  const [customFieldDefs, setCustomFieldDefs] = useState<CustomFieldDefinition[]>([]);

  // 1. حساب کاربری
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState(editId ? '' : '123456');

  // 2. اطلاعات پرسنلی
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nationalCode, setNationalCode] = useState('');
  const [nationalCodeError, setNationalCodeError] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');
  const [photoFile,setPhotoFile]=useState<File|null>(null);

  // 3. اطلاعات شغلی
  const [personnelCode, setPersonnelCode] = useState(`100${Math.floor(Math.random() * 90) + 10}`);
  const [workplaceId, setWorkplaceId] = useState('');
  const [workPolicyId, setWorkPolicyId] = useState('');
  const [groupId, setGroupId] = useState('');
  const [jobTitle, setJobTitle] = useState('');

  // 4. کشوی اطلاعات شیفت
  const [shiftDrawerOpen, setShiftDrawerOpen] = useState(true);
  const [shiftId, setShiftId] = useState('');
  const [shiftStartDate, setShiftStartDate] = useState('1405/01/01');
  const [shiftEndDate, setShiftEndDate] = useState('1405/12/29');

  // 5. روش‌های تردد
  const [authGps, setAuthGps] = useState(true);
  const [authWifi, setAuthWifi] = useState(false);
  const [authDeviceLimit, setAuthDeviceLimit] = useState(true);

  // 6. مقادیر فیلدهای سفارشی (Item 12)
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, any>>({});
  
  // Custom Field Creator Modal
  const [customFieldModalOpen, setCustomFieldModalOpen] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<'TEXT' | 'NUMBER' | 'DROPDOWN' | 'BOOLEAN'>('TEXT');
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [newFieldOptions, setNewFieldOptions] = useState('');

  const [fieldSaving, setFieldSaving] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    // Load existing workplaces, shifts, policies, groups, and custom fields
    Promise.all([
      fetch('/api/workplaces').then(r => r.json()),
      fetch('/api/shifts').then(r => r.json()),
      fetch('/api/policies').then(r => r.json()),
      fetch('/api/groups').then(r => r.json()),
      fetch('/api/custom-fields').then(r => r.json()),
      editId ? fetch('/api/personnel').then(r => r.json()) : Promise.resolve(null)
    ]).then(([wpRes, shRes, polRes, grpRes, cfRes, pRes]) => {
      if (wpRes.success && wpRes.data) {
        setWorkplaces(wpRes.data);
        if (wpRes.data.length > 0 && !editId) setWorkplaceId(wpRes.data[0].id);
      }
      if (shRes.success && shRes.data) {
        setShifts(shRes.data);
        if (shRes.data.length > 0 && !editId) setShiftId(shRes.data[0].id);
      }
      if (polRes.success && polRes.data) {
        setPolicies(polRes.data);
        if (polRes.data.length > 0 && !editId) setWorkPolicyId(polRes.data[0].id);
      }
      if (grpRes.success && grpRes.data) {
        setGroups(grpRes.data);
        if (grpRes.data.length > 0 && !editId) setGroupId(grpRes.data[0].id);
      }
      if (cfRes.success && cfRes.customFields) {
        setCustomFieldDefs(cfRes.customFields);
      }
      if (pRes && pRes.success && pRes.data) {
        const p = pRes.data.find((x: any) => x.id === editId);
        if (p) {
          setUsername(p.username);
          setFirstName(p.firstName);
          setLastName(p.lastName);
          setNationalCode(p.nationalCode);
          setPhone(p.phone || '');
          setAvatar(p.avatar || '');
          setShiftId(p.shiftId || '');
          setWorkPolicyId(p.workPolicyId || '');
          setShiftStartDate(p.shiftStartDate || '');
          setShiftEndDate(p.shiftEndDate || '');
          setPersonnelCode(p.personnelCode);
          if (p.workplaceId) setWorkplaceId(p.workplaceId);
          if (p.groupId) setGroupId(p.groupId);
          if (p.jobTitle) setJobTitle(p.jobTitle);
          setAuthGps(p.authGps ?? true);
          setAuthWifi(p.authWifi ?? false);
          setAuthDeviceLimit(p.authDeviceLimit ?? true);
          if (p.customFields) setCustomFieldValues(p.customFields);
        }
      }
    });
  }, [editId]);

  // Enter key navigation handler (مورد ۱۱: فشردن اینتر فوکوس را به فیلد بعدی منتقل کند)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter') {
      const target = e.target as HTMLElement;
      if (target.tagName === 'TEXTAREA' || (target as HTMLInputElement).type === 'submit') {
        return;
      }
      e.preventDefault();
      const form = e.currentTarget;
      const elements = Array.from(
        form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
          'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])'
        )
      );
      const index = elements.indexOf(target as any);
      if (index > -1 && index + 1 < elements.length) {
        elements[index + 1].focus();
      }
    }
  };

  // Check national code for duplicates (مورد ۶)
  const handleNationalCodeBlur = async () => {
    if (nationalCode.trim().length >= 10) {
      try {
        const res = await fetch(`/api/personnel/by-national-code?code=${nationalCode.trim()}`);
        const data = await res.json();
        if (data.success && data.personnel && data.personnel.id !== editId) {
          setNationalCodeError(`هشدار: پرسنلی با نام ${data.personnel.firstName} ${data.personnel.lastName} و کد پرسنلی ${data.personnel.personnelCode} قبلاً با این کد ملی ثبت شده است!`);
        } else {
          setNationalCodeError('');
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAddCustomField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFieldLabel.trim() || fieldSaving) return;
    setFieldSaving(true); setFieldError('');

    try {
      const optionsArray = newFieldType === 'DROPDOWN' && newFieldOptions.trim()
        ? newFieldOptions.split(/[,،]/).map(o => o.trim()).filter(Boolean)
        : undefined;

      const res = await fetch('/api/custom-fields', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: newFieldLabel.trim(),
          type: newFieldType,
          required: newFieldRequired,
          options: optionsArray
        })
      });
      const data = await res.json();
      if (data.success && data.field) {
        setCustomFieldDefs(previous => [...previous, data.field]);
        setTimeout(() => document.getElementById(`custom-${data.field.id}`)?.focus(), 100);
        setCustomFieldModalOpen(false);
        setNewFieldLabel('');
        setNewFieldOptions('');
        setNewFieldRequired(false);
        setNewFieldType('TEXT');
      } else { setFieldError(data.error || 'ذخیره فیلد ناموفق بود.'); }
    } catch (err) {
      setFieldError('خطا در افزودن فیلد سفارشی؛ اتصال را بررسی کنید.');
    } finally { setFieldSaving(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (workplaces.length === 0 || shifts.length === 0) {
      alert('هشدار پیش‌نیاز: برای ثبت پرسنل، باید حداقل یک محل کار و یک شیفت در سیستم تعریف شده باشد.');
      return;
    }

    if (!firstName || !lastName || !nationalCode || !phone) {
      alert('لطفاً تمام فیلدهای ستاره‌دار الزامی را تکمیل کنید');
      return;
    }

    // Removed custom fields check per user request

    setSaving(true);
    try {
      let photoToken:string|undefined;
      if(photoFile){const form=new FormData();form.set('file',photoFile);const response=await fetch('/api/personnel/photo',{method:'POST',body:form});const result=await response.json();if(!response.ok){alert(result.error||'بررسی عکس ناموفق بود.');return;}photoToken=result.photoToken;}
      const res = await fetch('/api/personnel', {
        method: editId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editId || undefined,
          username: username || `user_${nationalCode}`,
          password: password || undefined,
          firstName,
          lastName,
          nationalCode,
          phone,
          avatar,
          photoToken,
          personnelCode,
          workplaceId,
          workPolicyId,
          groupId,
          jobTitle: jobTitle || 'کارشناس',
          shiftId,
          shiftStartDate,
          shiftEndDate,
          authGps,
          authWifi,
          authDeviceLimit,
          customFields: customFieldValues
        })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(editId ? 'اطلاعات پرسنل با موفقیت بروزرسانی شد!' : 'پرسنل جدید با موفقیت در پایگاه داده ثبت شد!');
        setTimeout(() => {
          router.push('/dashboard/personnel');
        }, 1200);
      } else {
        alert(data.error || 'خطا در ثبت پرسنل');
      }
    } catch (e) {
      alert('خطا در ثبت اطلاعات پرسنل');
    } finally {
      setSaving(false);
    }
  };

  const hasPrerequisites = workplaces.length > 0 && shifts.length > 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <User className="w-6 h-6 text-purple-700 dark:text-purple-400" />
            <span>{editId ? 'ویرایش اطلاعات پرسنل' : 'تعریف پرسنل جدید'}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            ثبت اطلاعات شناسنامه‌ای، شغلی، انتساب شیفت کاری و روش‌های مجاز احراز هویت
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCustomFieldModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 border border-purple-200 dark:border-purple-800 rounded-xl shadow-sm transition-colors"
            title="تعریف و مدیریت فیلدهای سفارشی سازمانی"
          >
            <Wrench className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>سفارشی‌سازی فیلدها</span>
          </button>
          <Link
            href="/dashboard/personnel"
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به لیست پرسنل</span>
          </Link>
        </div>
      </div>

      {/* Prerequisite Alert Banner (مورد ۳: پیش‌نیازهای محل کار و شیفت) */}
      {!hasPrerequisites && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl space-y-2 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>پیش‌نیازهای ثبت پرسنل تکمیل نشده است</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            برای انتساب صحیح پرسنل، تعریف حداقل یک «محل کار» و یک «شیفت کاری» الزامی است. لطفاً ابتدا مراحل زیر را تکمیل نمایید:
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            {workplaces.length === 0 && (
              <Link
                href="/dashboard/workplaces/new"
                className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-lg transition text-xs flex items-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5" />
                تعریف محل کار
              </Link>
            )}
            {shifts.length === 0 && (
              <Link
                href="/dashboard/shifts?create=1"
                className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-lg transition text-xs flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                تعریف شیفت کاری
              </Link>
            )}
          </div>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5" />
          <span>{success}</span>
        </div>
      )}

      <form 
        onSubmit={handleSubmit} 
        onKeyDown={handleKeyDown}
        className="space-y-6"
      >
        
        {/* ۱. اطلاعات حساب کاربری */}
        <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Lock className="w-4 h-4 text-purple-600" />
            <span>۱. حساب کاربری (ورود به پورتال موبایل و پنل)</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                نام کاربری (پیش‌فرض کد ملی پرسنل)
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="اختیاری - در صورت خالی ماندن از کد ملی استفاده می‌شود"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                کلمه عبور
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="رمز عبور ورود به سامانه"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>
        </div>

        {/* ۲. اطلاعات هویتی و پرسنلی */}
        <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <User className="w-4 h-4 text-purple-600" />
            <span>۲. مشخصات هویتی و فردی</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                نام <span className="text-rose-700 dark:text-rose-300">*</span>
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="مثال: علی"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                نام خانوادگی <span className="text-rose-700 dark:text-rose-300">*</span>
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="مثال: رضایی"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                کد ملی ۱۰ رقمی <span className="text-rose-700 dark:text-rose-300">*</span>
              </label>
              <input
                type="text"
                required
                value={nationalCode}
                onChange={(e) => setNationalCode(e.target.value)}
                onBlur={handleNationalCodeBlur}
                maxLength={10}
                placeholder="۰۰۱۲۳۴۵۶۷۸"
                dir="ltr"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-center focus:outline-none focus:ring-1 focus:ring-purple-600 tracking-wider"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                شماره تلفن همراه <span className="text-rose-700 dark:text-rose-300">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="۰۹۱۲۰۰۰۰۰۰۰"
                dir="ltr"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-center focus:outline-none focus:ring-1 focus:ring-purple-600 tracking-wider"
              />
            </div>
          </div>

          {nationalCodeError && (
            <div className="p-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{nationalCodeError}</span>
            </div>
          )}
        </div>

        {/* ۳. اطلاعات سازمانی و شغلی */}
        <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Briefcase className="w-4 h-4 text-purple-600" />
            <span>۳. مشخصات شغلی و واحد سازمانی</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                کد پرسنلی اختصاصی <span className="text-rose-700 dark:text-rose-300">*</span>
              </label>
              <input
                type="text"
                required
                value={personnelCode}
                onChange={(e) => setPersonnelCode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-center font-bold focus:outline-none focus:ring-1 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                محل کار مجاز <span className="text-rose-700 dark:text-rose-300">*</span>
              </label>
              <select
                value={workplaceId}
                onChange={(e) => setWorkplaceId(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-600"
              >
                {workplaces.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
                {workplaces.length === 0 && <option value="">هیچ محل کاری تعریف نشده است</option>}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                عنوان شغلی / سمت
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="مثال: مدیر فنی، کارشناس فروش..."
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                گروه سازمانی
              </label>
              <select
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-600"
              >
                <option value="">عمومی / فاقد گروه</option>
                {groups.map(g => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                سیاست کاری و مرخصی
              </label>
              <select
                value={workPolicyId}
                onChange={(e) => setWorkPolicyId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-600"
              >
                {policies.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
                {policies.length === 0 && <option value="">سیاست پیش‌فرض سیستم</option>}
              </select>
            </div>
          </div>
        </div>

        {/* ۴. کشوی انتساب شیفت */}
        <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShiftDrawerOpen(!shiftDrawerOpen)}
            className="w-full p-6 flex items-center justify-between text-right"
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600" />
              <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                ۴. انتساب شیفت کاری و تقویم حضور <span className="text-rose-700 dark:text-rose-300">*</span>
              </h2>
            </div>
            {shiftDrawerOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>

          {shiftDrawerOpen && (
            <div className="px-6 pb-6 pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  انتخاب شیفت کاری <span className="text-rose-700 dark:text-rose-300">*</span>
                </label>
                <select
                  value={shiftId}
                  onChange={(e) => setShiftId(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-600"
                >
                  {shifts.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.startTime} تا {s.endTime})</option>
                  ))}
                  {shifts.length === 0 && <option value="">هیچ شیفتی تعریف نشده است</option>}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  تاریخ شروع اعمال شیفت
                </label>
                <input
                  type="text"
                  value={shiftStartDate}
                  onChange={(e) => setShiftStartDate(e.target.value)}
                  placeholder="1405/01/01"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-center"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  تاریخ پایان اعمال شیفت
                </label>
                <input
                  type="text"
                  value={shiftEndDate}
                  onChange={(e) => setShiftEndDate(e.target.value)}
                  placeholder="1405/12/29"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-center"
                />
              </div>
            </div>
          )}
        </div>

        {/* ۵. روش‌های مجاز احراز هویت */}
        <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Smartphone className="w-4 h-4 text-purple-600" />
            <span>۵. روش‌های مجاز ثبت تردد توسط پرسنل</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={authGps}
                onChange={(e) => setAuthGps(e.target.checked)}
                className="w-4 h-4 text-purple-600 rounded"
              />
              <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">موقعیت مکانی (GPS)</span>
            </label>

            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={authWifi}
                onChange={(e) => setAuthWifi(e.target.checked)}
                className="w-4 h-4 text-purple-600 rounded"
              />
              <Wifi className="w-4 h-4 text-sky-500 shrink-0" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">وای‌فای سازمانی (BSSID)</span>
            </label>

            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={authDeviceLimit}
                onChange={(e) => setAuthDeviceLimit(e.target.checked)}
                className="w-4 h-4 text-purple-600 rounded"
              />
              <Smartphone className="w-4 h-4 text-purple-500 shrink-0" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">محدودیت تک‌دستگاه مجاز</span>
            </label>
          </div>
        </div>



        <section className="surface-card space-y-4" aria-labelledby="custom-fields-title">
          <div className="flex flex-wrap justify-between items-center gap-3"><h2 id="custom-fields-title" className="font-bold text-sm flex items-center gap-2"><Sliders size={18} className="text-purple-600" />۶. اطلاعات اختصاصی پرسنل</h2><button type="button" onClick={() => { setFieldError(''); setCustomFieldModalOpen(true); }} className="text-purple-700 dark:text-purple-300 text-xs font-bold flex items-center gap-1"><Plus size={16} />افزودن فیلد</button></div>
          {customFieldDefs.length === 0 && <p className="text-sm text-slate-500 leading-7">هنوز فیلد اختصاصی تعریف نشده است. فیلدهای جدید به انتهای همین بخش اضافه می‌شوند.</p>}
          <div className="grid sm:grid-cols-2 gap-4">{customFieldDefs.map(field => <label key={field.id} htmlFor={`custom-${field.id}`} className="block space-y-2 text-xs font-bold text-slate-700 dark:text-slate-200">
            <span className="flex items-center justify-between gap-3"><span>{field.label}</span><button type="button" aria-label={`حذف فیلد ${field.label}`} className="text-rose-700 dark:text-rose-300 text-xs" onClick={async()=>{if(!window.confirm('این فیلد از فرم‌های فعال حذف می‌شود؛ اطلاعات قبلی حفظ خواهد شد.'))return;const r=await fetch('/api/custom-fields?id='+field.id,{method:'DELETE'});const d=await r.json();if(d.success)setCustomFieldDefs(v=>v.filter(f=>f.id!==field.id));else setFieldError(d.error)}}>حذف فیلد</button>{field.required && <span className="text-rose-700 dark:text-rose-300"> *</span>}</span>
            {field.type === 'BOOLEAN' ? <select id={`custom-${field.id}`} required={field.required} className="form-control" value={customFieldValues[field.id] === undefined ? '' : String(customFieldValues[field.id])} onChange={e => setCustomFieldValues(v => ({ ...v, [field.id]: e.target.value === '' ? undefined : e.target.value === 'true' }))}><option value="">انتخاب کنید</option><option value="true">بله</option><option value="false">خیر</option></select>
              : field.type === 'DROPDOWN' ? <select id={`custom-${field.id}`} required={field.required} className="form-control" value={customFieldValues[field.id] ?? ''} onChange={e => setCustomFieldValues(v => ({ ...v, [field.id]: e.target.value }))}><option value="">انتخاب کنید</option>{field.options?.map(option => <option key={option} value={option}>{option}</option>)}</select>
              : <input id={`custom-${field.id}`} required={field.required} type={field.type === 'NUMBER' ? 'number' : 'text'} step={field.type === 'NUMBER' ? 'any' : undefined} className="form-control" value={customFieldValues[field.id] ?? ''} onChange={e => { const value = e.target.value; setCustomFieldValues(v => ({ ...v, [field.id]: field.type === 'NUMBER' && value !== '' ? Number(value) : value })); }} />}
          </label>)}</div>
        </section>

        <PersonnelPhotoInput current={avatar} onChange={setPhotoFile}/>
        {/* دکمه نهایی ثبت پرسنل */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving || !hasPrerequisites}
            className="px-8 py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-600/20 active:scale-95 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? 'در حال ثبت…' : editId ? 'بروزرسانی اطلاعات' : 'ثبت نهایی و ایجاد پرونده'}
          </button>
        </div>
      </form>

      {/* Modal for Creating Dynamic Custom Field */}
      {customFieldModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 overflow-y-auto flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" className="bg-surface dark:bg-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 text-right" dir="rtl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-purple-600" />
                تعریف فیلد اختصاصی جدید
              </h3>
              <button aria-label="بستن" onClick={() => setCustomFieldModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddCustomField} className="space-y-4">
              {fieldError && <p role="alert" className="text-xs text-rose-700 bg-rose-50 rounded-xl p-3">{fieldError}</p>}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان فیلد *
                </label>
                <input
                  type="text"
                  required
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  placeholder="مثال: شماره بیمه، مدرک تحصیلی، نام پدر..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نوع فیلد
                </label>
                <select
                  value={newFieldType}
                  onChange={(e: any) => setNewFieldType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs"
                >
                  <option value="TEXT">متنی (Text)</option>
                  <option value="NUMBER">عددی (Number)</option>
                  <option value="DROPDOWN">لیست انتخابی کشویی (Dropdown)</option>
                  <option value="BOOLEAN">بله / خیر (Checkbox)</option>
                </select>
              </div>

              {newFieldType === 'DROPDOWN' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    گزینه‌های انتخابی (با کاما جدا کنید)
                  </label>
                  <input
                    type="text"
                    required
                    value={newFieldOptions}
                    onChange={(e) => setNewFieldOptions(e.target.value)}
                    placeholder="دیپلم, کارشناسی, کارشناسی ارشد, دکتری"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={newFieldRequired}
                  onChange={(e) => setNewFieldRequired(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded"
                />
                <span className="text-xs text-slate-700 dark:text-slate-300 font-bold">تکمیل این فیلد الزامی است</span>
              </label>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCustomFieldModalOpen(false)}
                  className="px-4 py-2 border rounded-xl text-xs text-slate-500"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={fieldSaving} className="px-5 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold hover:bg-purple-800 shadow-md"
                >
                  {fieldSaving ? 'در حال ذخیره…' : 'ذخیره فیلد'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
