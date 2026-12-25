'use client';

import React, { useState } from 'react';
import {
  Smartphone,
  Plus,
  Radio,
  CheckCircle2,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { Device } from '@/lib/types';

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [ip, setIp] = useState('');
  const [port, setPort] = useState(4370);
  const [showAdd, setShowAdd] = useState(false);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/devices');
      const data = await res.json();
      if (data.success) {
        setDevices(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchDevices();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !ip) return;
    try {
      const res = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, ip, port })
      });
      const data = await res.json();
      if (data.success) {
        setName('');
        setIp('');
        setShowAdd(false);
        fetchDevices();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این دستگاه اطمینان دارید؟')) return;
    try {
      const res = await fetch(`/api/devices?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchDevices();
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
          <div className="text-xs text-slate-400 mb-1">تنظیمات کسب و کار / دستگاه‌ها</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-purple-600" />
            <span>مدیریت دستگاه‌های حضور و غیاب سخت‌افزاری</span>
          </h1>
        </div>

        <button
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>افزودن دستگاه جدید</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-surface dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in slide-in-from-top-2">
          <h3 className="font-bold text-xs text-slate-800 dark:text-white">مشخصات دستگاه ساعت‌زن</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">نام دستگاه</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: دستگاه چهره ورودی لابی"
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">آدرس IP دستگاه</label>
              <input
                type="text"
                value={ip}
                onChange={(e) => setIp(e.target.value)}
                placeholder="192.168.1.200"
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-mono text-center"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">پورت ارتباطی (پیش‌فرض ۴۳۷۰)</label>
              <input
                type="number"
                value={port}
                onChange={(e) => setPort(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-mono text-center"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 text-xs text-slate-400"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold shadow"
            >
              اتصال و ذخیره دستگاه
            </button>
          </div>
        </form>
      )}

      {/* Devices List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {devices.map((dev) => (
          <div
            key={dev.id}
            className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{dev.name}</h4>
                  <span className="text-xs text-slate-400 font-mono">مدل: {dev.model || 'ZKTeco'}</span>
                </div>
              </div>
              <span className="flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-600 border border-emerald-200">
                <Radio className="w-3 h-3 animate-pulse" />
                <span>متصل و آنلاین</span>
              </span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl grid grid-cols-2 gap-3 text-xs font-mono">
              <div>
                <span className="text-slate-400 block text-[11px] font-sans">آدرس IP:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{dev.ip}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px] font-sans">پورت شبکه:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{dev.port}</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs pt-2">
              <span className="text-slate-400 font-mono text-[11px]">سریال: {dev.serialNumber}</span>
              <button aria-label="حذف دستگاه"
                onClick={() => handleDelete(dev.id)}
                className="text-rose-500 hover:text-rose-700 p-1"
                title="حذف دستگاه"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {devices.length === 0 && !loading && (
        <div className="bg-surface dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800">
          <Smartphone className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">هیچ دستگاه ساعت‌زنی متصل نیست</p>
          <button
            onClick={() => setShowAdd(true)}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>افزودن اولین دستگاه ساعت‌زن</span>
          </button>
        </div>
      )}

    </div>
  );
}
