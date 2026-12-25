'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  MapPin,
  Wifi,
  Smartphone,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

// Dynamic import for WorkplaceMap (Leaflet requires window)
const WorkplaceMap = dynamic(() => import('@/components/WorkplaceMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-80 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-xs text-slate-400">
      در حال بارگذاری نقشه…
    </div>
  ),
});

export default function NewWorkplacePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [shape, setShape] = useState('دایره');
  const [radius, setRadius] = useState(100);
  const [latitude, setLatitude] = useState(35.6892);
  const [longitude, setLongitude] = useState(51.3890);
  const [searchAddressQuery, setSearchAddressQuery] = useState('');
  const [searching, setSearching] = useState(false);

  // WiFi BSSID section
  const [wifiList, setWifiList] = useState<string[]>([]);
  const [newWifi, setNewWifi] = useState('');
  const [showWifiInput, setShowWifiInput] = useState(false);

  // Devices section
  const [deviceList, setDeviceList] = useState<string[]>([]);
  const [newDevice, setNewDevice] = useState('');
  const [showDeviceInput, setShowDeviceInput] = useState(false);

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (editId) {
      fetch('/api/workplaces')
        .then(r => r.json())
        .then(data => {
          if (data.success && data.data) {
            const wp = data.data.find((w: any) => w.id === editId);
            if (wp) {
              setName(wp.name);
              setCity(wp.city);
              setAddress(wp.address);
              setShape(wp.shape || 'دایره');
              setRadius(wp.radiusMeters || 100);
              setLatitude(wp.latitude);
              setLongitude(wp.longitude);
              if (wp.wifiBssids) setWifiList(wp.wifiBssids);
              if (wp.devices) setDeviceList(wp.devices);
            }
          }
        });
    }
  }, [editId]);

  const handleSearchLocation = async () => {
    if (!searchAddressQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchAddressQuery)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        setLatitude(parseFloat(data[0].lat));
        setLongitude(parseFloat(data[0].lon));
        if (!address) setAddress(data[0].display_name);
      } else {
        alert('آدرسی با این مشخصات روی نقشه یافت نشد. لطفاً مستقیماً روی نقشه کلیک کنید.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSearching(false);
    }
  };

  const handleAddWifi = () => {
    if (newWifi.trim()) {
      setWifiList([...wifiList, newWifi.trim()]);
      setNewWifi('');
      setShowWifiInput(false);
    }
  };

  const handleAddDevice = () => {
    if (newDevice.trim()) {
      setDeviceList([...deviceList, newDevice.trim()]);
      setNewDevice('');
      setShowDeviceInput(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !city || !address) {
      alert('لطفاً نام محل کار، شهر و آدرس را وارد کنید');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/workplaces', {
        method: editId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editId || undefined,
          name,
          city,
          address,
          latitude,
          longitude,
          radiusMeters: radius,
          shape,
          wifiBssids: wifiList,
          devices: deviceList
        })
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(editId ? 'محل کار با موفقیت بروزرسانی شد!' : 'محل کار جدید با موفقیت در دیتابیس ثبت شد!');
        setTimeout(() => {
          router.push('/dashboard/workplaces');
        }, 1000);
      } else {
        alert(data.error || 'خطا در ثبت محل کار');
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
      
      {/* Top Header & Breadcrumb (کپی دقیق تصویر ۲) */}
      <div className="flex items-center justify-between bg-surface dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Link href="/dashboard/workplaces" className="text-xs text-slate-400 hover:text-purple-600">
            محل کار
          </Link>
          <span className="text-xs text-slate-400">/</span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            {editId ? 'ویرایش محل کار' : 'ثبت محل کار جدید'}
          </span>
        </div>
        <Link
          href="/dashboard/workplaces"
          className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 flex items-center gap-1"
        >
          <span>انصراف و بازگشت</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 rounded-2xl text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-8">
        
        {/* Row 1: Name, City, Address */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              نام محل کار <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="نام محل کار را وارد کنید"
              required
              className="w-full px-4 py-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              شهر <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="شهر را وارد کنید"
              required
              className="w-full px-4 py-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              آدرس <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="آدرس را وارد کنید"
              required
              className="w-full px-4 py-3 rounded-xl bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors"
            />
          </div>
        </div>

        {/* Section: موقعیت مکانی (تصویر ۲) */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-slate-800 dark:text-white font-bold text-sm">
            <MapPin className="w-4 h-4 text-purple-600" />
            <span>موقعیت مکانی</span>
          </div>

          {/* Controls above map */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                شکل هندسی محل کار
              </label>
              <select
                value={shape}
                onChange={(e) => setShape(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
              >
                <option value="دایره">دایره</option>
                <option value="چندضلعی">چندضلعی (پیشرفته)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                شعاع (متر):
              </label>
              <input
                type="number"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                min="10"
                max="5000"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                عرض جغرافیایی (Lat):
              </label>
              <input
                type="number"
                step="0.0001"
                value={latitude}
                onChange={(e) => setLatitude(parseFloat(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-purple-700 dark:text-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-600 dir-ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                طول جغرافیایی (Lng):
              </label>
              <input
                type="number"
                step="0.0001"
                value={longitude}
                onChange={(e) => setLongitude(parseFloat(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-purple-700 dark:text-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-600 dir-ltr"
              />
            </div>
          </div>

          {/* Search on map bar */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={searchAddressQuery}
              onChange={(e) => setSearchAddressQuery(e.target.value)}
              placeholder="آدرس مورد نظر را تایپ کنید (مثلاً: تهران، میدان ونک)..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
            <button
              type="button"
              onClick={handleSearchLocation}
              disabled={searching}
              className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{searching ? 'در حال جستجو…' : 'جستجو'}</span>
            </button>
          </div>

          {/* Leaflet Map */}
          <WorkplaceMap
            latitude={latitude}
            longitude={longitude}
            radius={radius}
            onLocationChange={(lat, lng) => {
              setLatitude(lat);
              setLongitude(lng);
            }}
          />
        </div>

        {/* Section: WiFi (BSSID) - کپی دقیق تصویر ۳ */}
        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
              <Wifi className="w-4 h-4 text-purple-600" />
              <span>WiFi (BSSID)</span>
            </span>
            <span className="text-[11px] bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-300 border border-sky-200 dark:border-sky-800 px-2 py-0.5 rounded-md font-bold">
              اختیاری
            </span>
          </div>

          {/* Blue Info Banner */}
          <div className="p-3.5 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/80 rounded-2xl text-xs text-sky-800 dark:text-sky-200 leading-relaxed flex items-center justify-between">
            <span>
              در صورتی که قصد دارید پرسنل صرفا در محدوده آنتن دهی مودم وای فای محل کارتان (بدون نیاز به اتصال به آن) تردد خود را ثبت کنند یک سیگنال wifi اضافه کنید.
            </span>
            <span className="text-purple-600 dark:text-purple-400 font-bold underline cursor-pointer shrink-0 mr-2">
              (آموزش)
            </span>
          </div>

          {/* Existing WiFi tags */}
          {wifiList.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {wifiList.map((bssid, idx) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-mono">
                  <span>{bssid}</span>
                  <button
                    type="button"
                    onClick={() => setWifiList(wifiList.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {showWifiInput ? (
            <div className="flex items-center gap-2 max-w-md pt-1">
              <input
                type="text"
                value={newWifi}
                onChange={(e) => setNewWifi(e.target.value)}
                placeholder="مثال: 00:14:22:01:23:45"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-mono dir-ltr"
              />
              <button
                type="button"
                onClick={handleAddWifi}
                className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold"
              >
                افزودن
              </button>
              <button
                type="button"
                onClick={() => setShowWifiInput(false)}
                className="px-3 py-2 text-slate-400 text-xs"
              >
                انصراف
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowWifiInput(true)}
              className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-purple-400 rounded-2xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-purple-600 flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن WiFi</span>
            </button>
          )}
        </div>

        {/* Section: دستگاه حضور و غیاب (تصویر ۳) */}
        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-purple-600" />
              <span>دستگاه حضور و غیاب</span>
            </span>
            <span className="text-[11px] bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-md font-bold">
              اختیاری
            </span>
          </div>

          {/* Green Info Banner */}
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 rounded-2xl text-xs text-emerald-800 dark:text-emerald-200 leading-relaxed flex items-center justify-between">
            <span>
              در صورتی که قصد دارید دستگاه حضور و غیاب خود را به حضورک متصل کنید، بر روی افزودن دستگاه کلیک کنید.
            </span>
            <span className="text-purple-600 dark:text-purple-400 font-bold underline cursor-pointer shrink-0 mr-2">
              (آموزش)
            </span>
          </div>

          {/* Existing Devices */}
          {deviceList.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {deviceList.map((dev, idx) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">
                  <span>{dev}</span>
                  <button
                    type="button"
                    onClick={() => setDeviceList(deviceList.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {showDeviceInput ? (
            <div className="flex items-center gap-2 max-w-md pt-1">
              <input
                type="text"
                value={newDevice}
                onChange={(e) => setNewDevice(e.target.value)}
                placeholder="نام یا مدل دستگاه (مثال: ZKTeco ورودی)"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs"
              />
              <button
                type="button"
                onClick={handleAddDevice}
                className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold"
              >
                افزودن
              </button>
              <button
                type="button"
                onClick={() => setShowDeviceInput(false)}
                className="px-3 py-2 text-slate-400 text-xs"
              >
                انصراف
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowDeviceInput(true)}
              className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-purple-400 rounded-2xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-purple-600 flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن دستگاه</span>
            </button>
          )}
        </div>

        {/* Purple Submit Button (همانند دکمه بنفش ثبت در پایین سمت چپ تصویر ۳) */}
        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-10 py-3 bg-purple-700 hover:bg-purple-800 text-white font-black text-sm rounded-2xl shadow-lg shadow-purple-600/25 active:scale-95 transition-colors disabled:opacity-50"
          >
            {saving ? 'در حال ثبت در دیتابیس…' : editId ? 'بروزرسانی محل کار' : 'ثبت محل کار'}
          </button>
        </div>

      </form>

    </div>
  );
}
