'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Users2,
  Plus,
  Trash2,
  CheckCircle2,
  X,
  Edit2
} from 'lucide-react';
import { DepartmentGroup } from '@/lib/types';

function GroupsContent() {
  const searchParams = useSearchParams();
  const [groups, setGroups] = useState<DepartmentGroup[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [editGroupId, setEditGroupId] = useState<string | null>(null);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/groups');
      const data = await res.json();
      if (data.success) {
        setGroups(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
    if (searchParams.get('new') === '1') {
      setEditGroupId(null);
      setName('');
      setDescription('');
      setModalOpen(true);
    }
  }, [searchParams]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const payload: any = { name, description };
      if (editGroupId) payload.id = editGroupId;

      const res = await fetch('/api/groups', {
        method: editGroupId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setEditGroupId(null);
        setName('');
        setDescription('');
        setModalOpen(false);
        fetchGroups();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenEdit = (grp: DepartmentGroup) => {
    setEditGroupId(grp.id);
    setName(grp.name);
    setDescription(grp.description || '');
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این گروه اطمینان دارید؟')) return;
    try {
      const res = await fetch(`/api/groups?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchGroups();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">تنظیمات کسب و کار / لیست گروه‌ها</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Users2 className="w-5 h-5 text-purple-600" />
            <span>مدیریت گروه‌ها و دپارتمان‌های سازمانی</span>
          </h1>
        </div>

        <button
          onClick={() => {
            setEditGroupId(null);
            setName('');
            setDescription('');
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>گروه جدید</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {groups.map((grp) => (
          <div
            key={grp.id}
            className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold mb-3">
                <Users2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">{grp.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {grp.description || 'بدون توضیحات تکمیلی'}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>تاریخ ایجاد: {grp.createdAt}</span>
              <div className="flex items-center gap-1.5">
                <button aria-label="ویرایش گروه"
                  onClick={() => handleOpenEdit(grp)}
                  className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg transition-colors"
                  title="ویرایش گروه"
                >
                  <Edit2 className="w-4 h-4" aria-hidden="true" />
                </button>
                <button aria-label="حذف گروه"
                  onClick={() => handleDelete(grp.id)}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition-colors"
                  title="حذف گروه"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {groups.length === 0 && !loading && (
        <div className="bg-surface dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800">
          <Users2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">هیچ گروه سازمانی ثبت نشده است</p>
          <button
            onClick={() => {
              setEditGroupId(null);
              setName('');
              setDescription('');
              setModalOpen(true);
            }}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>اولین گروه را ثبت کنید</span>
          </button>
        </div>
      )}

      {/* Modal گروه جدید */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" className="bg-surface dark:bg-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                {editGroupId ? 'ویرایش گروه سازمانی' : 'تعریف گروه سازمانی جدید'}
              </span>
              <button aria-label="بستن" onClick={() => setModalOpen(false)} className="text-slate-400">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نام گروه / دپارتمان <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: واحد تضمین کیفیت یا بازاریابی"
                  required
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">توضیحات</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="شرح وظایف یا توضیحات گروه..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold shadow-md"
                >
                  {editGroupId ? 'ویرایش گروه' : 'ثبت گروه'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default function GroupsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">در حال بارگذاری گروه‌ها…</div>}>
      <GroupsContent />
    </Suspense>
  );
}
