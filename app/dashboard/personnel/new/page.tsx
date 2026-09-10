'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
  CheckCircle2
} from 'lucide-react';
import { Workplace, Shift, WorkPolicy, DepartmentGroup } from '@/lib/types';

export default function NewPersonnelPage() {
  const router = useRouter();

  // Dropdown data
  const [workplaces, setWorkplaces] = useState<Workplace[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [policies, setPolicies] = useState<WorkPolicy[]>([]);
  const [groups, setGroups] = useState<DepartmentGroup[]>([]);

  // 1. حساب کاربری
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('123456');

  // 2. اطلاعات پرسنلی
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nationalCode, setNationalCode] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');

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

  // 5. روش‌های تردد (Checkboxes)
  const [authGps, setAuthGps] = useState(true);
  const [authWifi, setAuthWifi] = useState(false);
  const [authDeviceLimit, setAuthDeviceLimit] = useState(true);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    // Load existing workplaces, shifts, policies, groups
    Promise.all([
      fetch('/api/workplaces').then(r => r.json()),
      fetch('/api/shifts').then(r => r.json()),
      fetch('/api/policies').then(r => r.json()),
      fetch('/api/groups').then(r => r.json())
    ]).then(([wpRes, shRes, polRes, grpRes]) => {
      if (wpRes.success && wpRes.data.length > 0) {
        setWorkplaces(wpRes.data);
        setWorkplaceId(wpRes.data[0].id);
      }
      if (shRes.success && shRes.data.length > 0) {
        setShifts(shRes.data);
        setShiftId(shRes.data[0].id);
      }
      if (polRes.success && polRes.data.length > 0) {
        setPolicies(polRes.data);
        setWorkPolicyId(polRes.data[0].id);
      }
      if (grpRes.success && grpRes.data.length > 0) {
        setGroups(grpRes.data);
        setGroupId(grpRes.data[0].id);
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !nationalCode || !phone) {
      alert('لطفاً تمام فیلدهای ستاره‌دار الزامی را تکمیل کنید');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/personnel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username || `user_${nationalCode}`,
          password,
          firstName,
          lastName,
          nationalCode,
          phone,
          avatar,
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
          authDeviceLimit
        })
      });

      const data = await res.json();
      if (data.success) {
        setSuccess('پرسنل با موفقیت در سیستم ثبت گردید!');
        setTimeout(() => {
          router.push('/dashboard/personnel');
        }, 1000);
      } else {
        alert(data.error || 'خطا در ثبت پرسنل');
      }
    } catch (e) {
      console.error(e);
      alert('خطا در ارتباط با سرور');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Breadcrumb */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Link href="/dashboard/personnel" className="text-xs text-slate-400 hover:text-purple-600">
            پرسنل
          </Link>
          <span className="text-xs text-slate-400">/</span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            افزودن پرسنل جدید
          </span>
        </div>
        <Link
          href="/dashboard/personnel"
          className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 flex items-center gap-1"
        >
          <span>انصراف و بازگشت</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 rounded-2xl text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* بخش ۱: حساب کاربری سامانه */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            <Lock className="w-4 h-4 text-purple-600" />
            <span>اطلاعات حساب کاربری و احراز هویت پرسنل</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                نام کاربری جهت ورود پرسنل
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="مثال: ali.rezai (در صورت خالی بودن کدملی تنظیم می‌شود)"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                کلمه عبور پرسنل
              </label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="حداقل ۶ کاراکتر"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* بخش ۲: اطلاعات پرسنلی و هویتی */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            <User className="w-4 h-4 text-purple-600" />
            <span>اطلاعات فردی پرسنل</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                نام <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="مثال: علی"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                نام خانوادگی <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="مثال: رضایی"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                کد ملی <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={nationalCode}
                onChange={(e) => setNationalCode(e.target.value)}
                placeholder="۱۰ رقم بدون خط تیره"
                maxLength={10}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                شماره موبایل <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0912..."
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              عکس پرسنلی (اختیاری)
            </label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-400">
                <Upload className="w-6 h-6" />
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={() => alert('عکس پرسنلی انتخاب شد')}
                className="text-xs text-slate-500"
              />
            </div>
          </div>
        </div>

        {/* بخش ۳: اطلاعات شغلی و سازمانی */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            <Briefcase className="w-4 h-4 text-purple-600" />
            <span>اطلاعات شغلی و سازمانی</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                کد پرسنلی <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={personnelCode}
                onChange={(e) => setPersonnelCode(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-purple-700 dark:text-purple-300"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  محل کار
                </label>
                {workplaces.length === 0 && (
                  <Link href="/dashboard/workplaces/new" className="text-[10px] text-purple-600 hover:underline">
                    + ثبت محل کار
                  </Link>
                )}
              </div>
              <select
                value={workplaceId}
                onChange={(e) => setWorkplaceId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                <option value="">{workplaces.length > 0 ? 'انتخاب محل کار...' : 'محل کاری ثبت نشده (اختیاری)'}</option>
                {workplaces.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  سیاست کاری
                </label>
                {policies.length === 0 && (
                  <Link href="/dashboard/settings/work-policies/new" className="text-[10px] text-purple-600 hover:underline">
                    + ثبت سیاست
                  </Link>
                )}
              </div>
              <select
                value={workPolicyId}
                onChange={(e) => setWorkPolicyId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                <option value="">{policies.length > 0 ? 'انتخاب سیاست کاری...' : 'سیاست پیش‌فرض'}</option>
                {policies.map((pol) => (
                  <option key={pol.id} value={pol.id}>{pol.name}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  گروه شغلی
                </label>
                {groups.length === 0 && (
                  <Link href="/dashboard/settings/groups" className="text-[10px] text-purple-600 hover:underline">
                    + گروه جدید
                  </Link>
                )}
              </div>
              <select
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                <option value="">{groups.length > 0 ? 'انتخاب گروه شغلی...' : 'عمومی'}</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                عنوان شغلی
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="مثال: کارشناس ارشد مالی"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              />
            </div>
          </div>
        </div>

        {/* بخش ۴: اطلاعات شیفت (به شکل کشوی بازشونده درخواستی کاربر) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => setShiftDrawerOpen(!shiftDrawerOpen)}
            className="w-full p-6 flex items-center justify-between bg-purple-50/50 dark:bg-purple-950/20 hover:bg-purple-50 transition-colors"
          >
            <div className="flex items-center gap-2 font-bold text-sm text-purple-900 dark:text-purple-200">
              <Calendar className="w-4 h-4 text-purple-600" />
              <span>کشوی تخصیص شیفت کاری و بازه زمانی</span>
            </div>
            {shiftDrawerOpen ? <ChevronUp className="w-5 h-5 text-purple-600" /> : <ChevronDown className="w-5 h-5 text-purple-600" />}
          </button>

          {shiftDrawerOpen && (
            <div className="p-6 border-t border-purple-100 dark:border-slate-800 space-y-4 animate-in slide-in-from-top-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      انتخاب شیفت کاری
                    </label>
                    {shifts.length === 0 && (
                      <Link href="/dashboard/shifts?create=1" className="text-[10px] text-purple-600 hover:underline">
                        + تعریف شیفت
                      </Link>
                    )}
                  </div>
                  <select
                    value={shiftId}
                    onChange={(e) => setShiftId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                  >
                    <option value="">{shifts.length > 0 ? 'انتخاب شیفت کاری...' : 'شیفتی ثبت نشده (اختیاری)'}</option>
                    {shifts.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.startTime} الی {s.endTime})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    تاریخ شروع شیفت
                  </label>
                  <input
                    type="text"
                    value={shiftStartDate}
                    onChange={(e) => setShiftStartDate(e.target.value)}
                    placeholder="1405/01/01"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-center"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    تاریخ پایان شیفت
                  </label>
                  <input
                    type="text"
                    value={shiftEndDate}
                    onChange={(e) => setShiftEndDate(e.target.value)}
                    placeholder="1405/12/29"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-center"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* بخش ۵: روش‌های مجاز ثبت تردد (چک‌باکس‌های درخواستی کاربر) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">روش‌های مجاز ثبت تردد و سیاست‌های امنیتی</h4>
            <p className="text-xs text-slate-400 mt-1">روش‌هایی که این پرسنل اجازه دارد ورود و خروج خود را ثبت نماید را تیک بزنید:</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* روش ۱: موقعیت مکانی GPS */}
            <label className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
              authGps ? 'border-purple-600 bg-purple-50/50 dark:bg-purple-950/30' : 'border-slate-200 dark:border-slate-700'
            }`}>
              <input
                type="checkbox"
                checked={authGps}
                onChange={(e) => setAuthGps(e.target.checked)}
                className="w-4 h-4 mt-1 rounded text-purple-600"
              />
              <div>
                <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900 dark:text-white">
                  <MapPin className="w-4 h-4 text-emerald-500" />
                  <span>موقعیت مکانی (GPS)</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  ثبت تردد با موقعیت جغرافیایی و شعاع مجاز تعریف‌شده برای محل کار.
                </p>
              </div>
            </label>

            {/* روش ۲: سیگنال وای‌فای */}
            <label className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
              authWifi ? 'border-purple-600 bg-purple-50/50 dark:bg-purple-950/30' : 'border-slate-200 dark:border-slate-700'
            }`}>
              <input
                type="checkbox"
                checked={authWifi}
                onChange={(e) => setAuthWifi(e.target.checked)}
                className="w-4 h-4 mt-1 rounded text-purple-600"
              />
              <div>
                <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900 dark:text-white">
                  <Wifi className="w-4 h-4 text-sky-500" />
                  <span>سیگنال وای‌فای (BSSID)</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  ثبت تردد در صورت حضور در محدوده آنتن‌دهی مودم‌های تایید شده شرکت.
                </p>
              </div>
            </label>

            {/* روش ۳: محدود کردن دستگاه */}
            <label className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
              authDeviceLimit ? 'border-purple-600 bg-purple-50/50 dark:bg-purple-950/30' : 'border-slate-200 dark:border-slate-700'
            }`}>
              <input
                type="checkbox"
                checked={authDeviceLimit}
                onChange={(e) => setAuthDeviceLimit(e.target.checked)}
                className="w-4 h-4 mt-1 rounded text-purple-600"
              />
              <div>
                <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900 dark:text-white">
                  <Smartphone className="w-4 h-4 text-purple-600" />
                  <span>محدود کردن دستگاه تردد (Device Lock)</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  قفل سخت‌افزاری بر روی گوشی همراه اختصاصی کاربر برای ممانعت از تقلب.
                </p>
              </div>
            </label>

          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-10 py-3.5 bg-purple-700 hover:bg-purple-800 text-white font-black text-sm rounded-2xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all disabled:opacity-50"
          >
            {saving ? 'در حال ثبت در دیتابیس...' : 'ثبت نهایی پرسنل'}
          </button>
        </div>

      </form>

    </div>
  );
}
