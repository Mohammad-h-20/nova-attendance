'use client';

import { modules,normalizePermissions,moduleLabel } from '@/lib/permissions';
import React, { useState, useEffect } from 'react';
import { RolePermission, ModulePermission } from '@/lib/types';
import { 
  ShieldCheck, Plus, Search, RotateCcw, Trash2, Edit3, 
  CheckSquare, Square, Users, Phone, Calendar, Briefcase, 
  Check, AlertCircle, X, ShieldAlert 
} from 'lucide-react';

const DEFAULT_MODULES = modules.map(m=>m[0]);

export default function RolesPage() {
  const [activeTab, setActiveTab] = useState<'PRIMARY' | 'SUBSTITUTE'>('PRIMARY');
  const [groups,setGroups]=useState<any[]>([]);
  const [roles, setRoles] = useState<RolePermission[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [filterMobile, setFilterMobile] = useState('');
  const [filterTitle, setFilterTitle] = useState('');
  const [filterExpiry, setFilterExpiry] = useState('');
  const [filterGroup, setFilterGroup] = useState('');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formType, setFormType] = useState<'PRIMARY' | 'SUBSTITUTE'>('PRIMARY');
  const [formMobile, setFormMobile] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formExpiry, setFormExpiry] = useState('');
  const [formGroup, setFormGroup] = useState('');
  const [permissions, setPermissions] = useState<ModulePermission[]>(
    DEFAULT_MODULES.map(m => ({ module: m, view: true, edit: false, delete: false }))
  );
  const [editRoleId, setEditRoleId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/roles');
      const data = await res.json();
      if (data.success && data.roles) {
        setRoles(data.roles);setGroups(data.groups||[]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePerm = (index: number, key: 'view' | 'edit' | 'delete') => {
    const updated = [...permissions];
    updated[index][key] = !updated[index][key];
    // If edit or delete is true, auto enable view
    if ((key === 'edit' || key === 'delete') && updated[index][key]) {
      updated[index].view = true;
    }
    // If view is disabled, auto disable edit and delete
    if (key === 'view' && !updated[index].view) {
      updated[index].edit = false;
      updated[index].delete = false;
    }
    setPermissions(updated);
  };

  const handleToggleRowAll = (index: number) => {
    const updated = [...permissions];
    const row = updated[index];
    const allActive = row.view && row.edit && row.delete;
    row.view = !allActive;
    row.edit = !allActive;
    row.delete = !allActive;
    setPermissions(updated);
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formMobile || !formTitle) {
      setErrorMsg('شماره همراه کاربر و نام دسترسی الزامی است.');
      return;
    }

    setSaving(true);
    try {
      const payload: any = {
        type: formType,
        mobile: formMobile.trim(),
        title: formTitle.trim(),
        expiresAt: formExpiry || null,
        groupName: formGroup || null,
        permissions
      };
      
      if (editRoleId) {
        payload.id = editRoleId;
      }

      const res = await fetch('/api/roles', {
        method: editRoleId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        // Reset form
        setFormMobile('');
        setFormTitle('');
        setFormExpiry('');
        setFormGroup('');
        setEditRoleId(null);
        setPermissions(DEFAULT_MODULES.map(m => ({ module: m, view: true, edit: false, delete: false })));
        fetchRoles();
      } else {
        setErrorMsg(data.error || 'خطا در ثبت دسترسی');
      }
    } catch (err) {
      setErrorMsg('خطا در برقراری ارتباط با سرور');
    } finally {
      setSaving(false);
    }
  };

  const handleEditRole = (role: RolePermission) => {
    setEditRoleId(role.id);
    setFormType(role.type as 'PRIMARY' | 'SUBSTITUTE');
    setFormMobile(role.mobile);
    setFormTitle(role.title);
    setFormExpiry(role.expiresAt || '');
    setFormGroup(role.groupName || '');
    if (role.permissions) {
      // Merge with default modules in case some are missing
      const mergedPermissions = DEFAULT_MODULES.map(m => {
        const existing = normalizePermissions(role.permissions).find(p => p.module === m);
        return existing ? existing : { module: m, view: false, edit: false, delete: false };
      });
      setPermissions(mergedPermissions);
    }
    setIsModalOpen(true);
  };

  const handleDeleteRole = async (id: string) => {
    if (!confirm('آیا از حذف این نقش و سطح دسترسی اطمینان دارید؟')) return;
    try {
      const res = await fetch(`/api/roles?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setRoles(roles.filter(r => r.id !== id));
      }
    } catch (err) {
      alert('خطا در حذف دسترسی');
    }
  };

  const handleResetFilters = () => {
    setFilterMobile('');
    setFilterTitle('');
    setFilterExpiry('');
    setFilterGroup('');
  };

  // Filtered roles based on active tab and search criteria
  const filteredRoles = roles.filter(r => {
    if (r.type !== activeTab) return false;
    if (filterMobile && !r.mobile.includes(filterMobile)) return false;
    if (filterTitle && !r.title.toLowerCase().includes(filterTitle.toLowerCase())) return false;
    if (filterExpiry && (!r.expiresAt || !r.expiresAt.includes(filterExpiry))) return false;
    if (filterGroup && (!r.groupName || !r.groupName.includes(filterGroup))) return false;
    return true;
  });

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto" dir="rtl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            نقش ها و دسترسی ها
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            تعریف و تفکیک سطوح دسترسی اصلی و جانشین کاربران به ماژول‌های سامانه (مشاهده، ثبت، ویرایش و حذف)
          </p>
        </div>

        <button
          onClick={() => {
            setEditRoleId(null);
            setFormMobile('');
            setFormTitle('');
            setFormExpiry('');
            setFormGroup('');
            setPermissions(DEFAULT_MODULES.map(m => ({ module: m, view: true, edit: false, delete: false })));
            setFormType(activeTab);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 px-4 py-2.5 bg-purple-700 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-500/20 transition active:scale-95"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          افزودن دسترسی جدید
        </button>
      </div>

      {/* Tabs (سطح دسترسی / دسترسی جانشین) مطابق تصویر ۲ */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-8 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('PRIMARY')}
          className={`pb-3 border-b-2 transition flex items-center gap-2 ${
            activeTab === 'PRIMARY'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          سطح دسترسی
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300">
            {roles.filter(r => r.type === 'PRIMARY').length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('SUBSTITUTE')}
          className={`pb-3 border-b-2 transition flex items-center gap-2 ${
            activeTab === 'SUBSTITUTE'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          <Users className="w-4 h-4" />
          دسترسی جانشین
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {roles.filter(r => r.type === 'SUBSTITUTE').length}
          </span>
        </button>
      </div>

      {/* Filter / Search Card (مطابق تصویر ۲) */}
      <div className="bg-surface dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
              شماره همراه کاربر
            </label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                placeholder="مثال: 0912..."
                value={filterMobile}
                onChange={(e) => setFilterMobile(e.target.value)}
                className="w-full pr-8 pl-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
              نام دسترسی
            </label>
            <div className="relative">
              <Briefcase className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                placeholder="عنوان دسترسی یا نقش..."
                value={filterTitle}
                onChange={(e) => setFilterTitle(e.target.value)}
                className="w-full pr-8 pl-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
              اتمام دسترسی
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                placeholder="مثال: 1405/12/29"
                value={filterExpiry}
                onChange={(e) => setFilterExpiry(e.target.value)}
                className="w-full pr-8 pl-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
              گروه شغلی
            </label>
            <input
              type="text"
              placeholder="مثال: منابع انسانی، مالی..."
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Action Buttons for Filter */}
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1.5 px-3.5 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            حذف فیلتر
          </button>
          <button
            onClick={() => {}}
            className="flex whitespace-nowrap items-center gap-1.5 px-4 py-1.5 bg-purple-600 text-white rounded-xl text-xs font-semibold hover:bg-purple-700 transition"
          >
            <Search className="w-3.5 h-3.5" />
            جستجو
          </button>
        </div>
      </div>

      {/* Roles List Table */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white">
            فهرست دسترسی‌های تعریف شده ({activeTab === 'PRIMARY' ? 'سطح دسترسی اصلی' : 'دسترسی‌های جانشین'})
          </h2>
          <span className="text-xs text-slate-400">تعداد: {filteredRoles.length} مورد</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">در حال دریافت اطلاعات نقش‌ها…</div>
        ) : filteredRoles.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <p className="text-xs text-slate-500">هیچ نقشی با این مشخصات یافت نشد.</p>
            <button
              onClick={() => {
                setEditRoleId(null);
                setFormMobile('');
                setFormTitle('');
                setFormExpiry('');
                setFormGroup('');
                setPermissions(DEFAULT_MODULES.map(m => ({ module: m, view: true, edit: false, delete: false })));
                setFormType(activeTab);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 text-xs font-bold rounded-lg hover:bg-purple-100"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              تعریف اولین دسترسی
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3.5">ردیف</th>
                  <th className="p-3.5">نام دسترسی / سمت</th>
                  <th className="p-3.5">شماره همراه کاربر</th>
                  <th className="p-3.5">گروه شغلی</th>
                  <th className="p-3.5">اتمام دسترسی</th>
                  <th className="p-3.5">ماژول‌های مجاز</th>
                  <th className="p-3.5 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredRoles.map((role, idx) => {
                  const allowedModulesCount = role.permissions?.filter(p => p.view).length || 0;
                  return (
                    <tr key={role.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition">
                      <td className="p-3.5 text-slate-400">{idx + 1}</td>
                      <td className="p-3.5 font-bold text-slate-800 dark:text-white min-w-[12rem]">
                        <div className="flex items-center gap-2"><span aria-hidden="true" className="w-2 h-2 shrink-0 rounded-full bg-emerald-500" />{role.title}</div>
                        {(role as any).unmatched&&<span className="block text-xs font-medium text-amber-700 dark:text-amber-300 mt-1 leading-5">بدون حساب متناظر؛ شمارهٔ همراه نقش را بررسی کنید.</span>}
                      </td>
                      <td className="p-3.5 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap text-right" dir="ltr">{role.mobile}</td>
                      <td className="p-3.5 text-slate-600 dark:text-slate-300">{role.groupName || 'عمومی'}</td>
                      <td className="p-3.5 text-slate-600 dark:text-slate-300">
                        {role.expiresAt ? (
                          <span className="px-2 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-md font-bold text-[11px]">
                            {role.expiresAt}
                          </span>
                        ) : (
                          <span className="text-slate-400">نامحدود</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span className="whitespace-nowrap px-2 py-0.5 bg-purple-50 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 font-semibold rounded-md">
                          {allowedModulesCount} از {DEFAULT_MODULES.length.toLocaleString('fa-IR')} ماژول
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button aria-label="ویرایش نقش"
                            onClick={() => handleEditRole(role)}
                            className="p-1.5 text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-lg transition"
                            title="ویرایش نقش"
                          >
                            <Edit3 className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button aria-label="حذف نقش"
                            onClick={() => handleDeleteRole(role.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
                            title="حذف نقش"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for Creating New Role with Matrix Table (تصویر ۲) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div role="dialog" aria-modal="true" className="bg-surface dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden text-right max-h-[90vh] flex flex-col" dir="rtl">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-800 dark:text-white text-base">تعریف نقش و سطح دسترسی جدید</h2>
                  <p className="text-xs text-slate-400">تخصیص دقیق اختیارات مشاهده، ایجاد، ویرایش و حذف ماژول‌ها به کاربر</p>
                </div>
              </div>
              <button aria-label="بستن" 
                onClick={() => setIsModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleCreateRole} className="p-6 overflow-y-auto space-y-5 flex-1">
              {errorMsg && (
                <div className="p-3 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Type Selection */}
              <div className="flex items-center gap-6 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">نوع دسترسی:</span>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-200">
                  <input
                    type="radio"
                    name="roleType"
                    checked={formType === 'PRIMARY'}
                    onChange={() => setFormType('PRIMARY')}
                    className="w-4 h-4 text-purple-600"
                  />
                  سطح دسترسی اصلی
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-200">
                  <input
                    type="radio"
                    name="roleType"
                    checked={formType === 'SUBSTITUTE'}
                    onChange={() => setFormType('SUBSTITUTE')}
                    className="w-4 h-4 text-purple-600"
                  />
                  دسترسی جانشین (موقت/نیابتی)
                </label>
              </div>

              {/* Form inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    شماره همراه کاربر *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="09120000000"
                    value={formMobile}
                    onChange={(e) => setFormMobile(e.target.value)}
                    dir="ltr"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    نام دسترسی / عنوان نقش *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: مدیر منابع انسانی"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    تاریخ اتمام دسترسی (اختیاری)
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: 1405/12/29"
                    value={formExpiry}
                    onChange={(e) => setFormExpiry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    گروه شغلی مربوطه
                  </label>
                  <select value={formGroup} onChange={e=>setFormGroup(e.target.value)} className="form-control"><option value="">تمام سازمان</option>{groups.map(g=><option key={g.id} value={g.name}>{g.name}</option>)}</select>
                </div>
              </div>

              {/* Permissions Matrix Table (مطابق تصویر ۲) */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-800 p-3 font-bold text-xs text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                  <span>ماتریس اختیارات ماژول‌های سامانه</span>
                  <span className="text-[11px] text-slate-400 font-normal">برای هر بخش مجوزهای مورد نیاز را فعال کنید</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-100/60 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="p-3 w-12 text-center">ردیف</th>
                        <th className="p-3">نام ماژول / بخش سامانه</th>
                        <th className="p-3 text-center">دسترسی مشاهده</th>
                        <th className="p-3 text-center">دسترسی ثبت و ویرایش</th>
                        <th className="p-3 text-center">دسترسی حذف</th>
                        <th className="p-3 text-center">انتخاب همه</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {permissions.map((perm, idx) => {
                        const isAll = perm.view && perm.edit && perm.delete;
                        return (
                          <tr key={moduleLabel(perm.module)} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition">
                            <td className="p-3 text-center text-slate-400">{idx + 1}</td>
                            <td className="p-3 font-semibold text-slate-700 dark:text-slate-200">
                              {moduleLabel(perm.module)}
                            </td>
                            <td className="p-3 text-center">
                              <input
                                type="checkbox"
                                checked={perm.view}
                                onChange={() => handleTogglePerm(idx, 'view')}
                                className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 cursor-pointer"
                              />
                            </td>
                            <td className="p-3 text-center">
                              <input
                                type="checkbox"
                                checked={perm.edit}
                                onChange={() => handleTogglePerm(idx, 'edit')}
                                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
                              />
                            </td>
                            <td className="p-3 text-center">
                              <input
                                type="checkbox"
                                checked={perm.delete}
                                onChange={() => handleTogglePerm(idx, 'delete')}
                                className="w-4 h-4 text-rose-600 rounded focus:ring-rose-500 cursor-pointer"
                              />
                            </td>
                            <td className="p-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleRowAll(idx)}
                                className={`text-[11px] px-2 py-0.5 rounded font-semibold transition ${
                                  isAll
                                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-200'
                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                }`}
                              >
                                {isAll ? 'لغو همه' : 'همه'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-500/20 transition disabled:opacity-50"
                >
                  {saving ? 'در حال ذخیره‌سازی…' : 'ذخیره و تایید دسترسی'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
