'use client';

import { today, currentMonthRange, normalizeDate } from '@/lib/request-rules';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Search,
  Download,
  Calendar,
  Layers,
  User
} from 'lucide-react';
import * as XLSX from 'xlsx';

export default function ProjectsReportPage() {
  const [activeTab, setActiveTab] = useState<'PROJECT_TRAFFIC' | 'BY_PERSONNEL' | 'BY_PROJECT'>('PROJECT_TRAFFIC');
  const [fromDate, setFromDate] = useState(() => currentMonthRange().from);
  const [toDate, setToDate] = useState(today);
  const [selectedProject, setSelectedProject] = useState('همه');
  const [selectedPersonnel, setSelectedPersonnel] = useState('همه');

  const [projects, setProjects] = useState<any[]>([]);
  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/projects').then(r => r.json()).then(d => {
      if (d.success) setProjects(d.data);
    });
    fetch('/api/personnel').then(r => r.json()).then(d => {
      if (d.success) setPersonnelList(d.data);
    });
  }, []);

  const generateReport = async () => {
    try {
      const res = await fetch('/api/attendance');
      const d = await res.json();
      if (d.success && Array.isArray(d.data)) {
        let filtered = d.data.filter((log: any) => {
          return (!fromDate || log.date >= fromDate) && (!toDate || log.date <= toDate);
        });

        if (selectedPersonnel !== 'همه') {
          filtered = filtered.filter((log: any) => log.personnelId === selectedPersonnel);
        }
        if (selectedProject !== 'همه') {
          filtered = filtered.filter((log: any) => log.projectName === selectedProject || log.projectId === selectedProject);
        } else {
          filtered = filtered.filter((log: any) => log.projectId || log.projectName);
        }

        const list = filtered.map((log: any) => ({
          date: log.date,
          time: log.time || '--:--',
          details: `ثبت تردد ${log.type === 'CHECK_OUT' ? 'خروج' : 'ورود'} پرسنل ${log.personnelName || ''} (${log.method === 'MANUAL' ? 'دستی' : log.method})`,
          personnel: log.personnelName,
          project: log.projectName || 'پروژه سازمانی'
        }));
        setRecords(list);
      } else {
        setRecords([]);
      }
    } catch {
      setRecords([]);
    }
  };

  useEffect(() => {
    generateReport();
  }, [activeTab, selectedProject, selectedPersonnel]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(records);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'تردد پروژه');
    XLSX.writeFile(wb, `گزارش_تردد_پروژه_${fromDate}.xlsx`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-400 mb-1">گزارشات / پروژه</div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-purple-600" />
            <span>گزارش تردد بر اساس پروژه‌ها</span>
          </h1>
        </div>

        <button
          onClick={exportExcel}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>دانلود اکسل گزارش</span>
        </button>
      </div>

      {/* Tabs (درخواستی کاربر: تردد پروژه | تردد به تفکیک پرسنل | تردد به تفکیک پروژه) */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-surface dark:bg-slate-900 rounded-2xl p-1.5 gap-2">
        <button
          onClick={() => setActiveTab('PROJECT_TRAFFIC')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'PROJECT_TRAFFIC'
              ? 'bg-purple-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          تردد پروژه
        </button>
        <button
          onClick={() => setActiveTab('BY_PERSONNEL')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'BY_PERSONNEL'
              ? 'bg-purple-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          تردد به تفکیک پرسنل
        </button>
        <button
          onClick={() => setActiveTab('BY_PROJECT')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'BY_PROJECT'
              ? 'bg-purple-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          تردد به تفکیک پروژه
        </button>
      </div>

      {/* Filter Bar (عناصر درخواستی: از تاریخ 1405-06-01، تا تاریخ 1405-06-19، پروژه، پرسنل، دکمه مشاهده گزارش) */}
      <div className="bg-surface dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          
          <div>
            <label htmlFor="project-fromDate" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              از تاریخ
            </label>
            <DatePicker
              id="project-fromDate"
              value={fromDate.replaceAll('-', '/')}
              onChange={(date: any) => setFromDate(normalizeDate(date?.format('YYYY-MM-DD')))}
              calendar={persian}
              locale={persian_fa}
              format="YYYY/MM/DD"
              calendarPosition="bottom-right"
              inputClass="form-control text-center font-bold"
            />
          </div>

          <div>
            <label htmlFor="project-toDate" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              تا تاریخ
            </label>
            <DatePicker
              id="project-toDate"
              value={toDate.replaceAll('-', '/')}
              onChange={(date: any) => setToDate(normalizeDate(date?.format('YYYY-MM-DD')))}
              calendar={persian}
              locale={persian_fa}
              format="YYYY/MM/DD"
              calendarPosition="bottom-right"
              inputClass="form-control text-center font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              پروژه
            </label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              <option value="همه">همه پروژه‌ها</option>
              {projects.map((prj) => (
                <option key={prj.id} value={prj.name}>{prj.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              پرسنل
            </label>
            <select
              value={selectedPersonnel}
              onChange={(e) => setSelectedPersonnel(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              <option value="همه">همه پرسنل</option>
              {personnelList.map((p) => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
              ))}
            </select>
          </div>

        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={generateReport}
            className="px-8 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs shadow-md shadow-purple-600/20 active:scale-95 transition-colors flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>مشاهده گزارش</span>
          </button>
        </div>
      </div>

      {/* Table (ستون‌های دقیق درخواستی: تاریخ | ساعت | جزئیات) */}
      <div className="bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-800/40">
                <th className="py-3.5 px-4 font-bold w-36">تاریخ</th>
                <th className="py-3.5 px-4 font-bold w-28">ساعت</th>
                <th className="py-3.5 px-4 font-bold">جزئیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-slate-400 font-sans">
                    هیچ داده ترددی برای پروژه‌های مشخص شده در این بازه زمانی یافت نشد.
                  </td>
                </tr>
              ) : (
                records.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{r.date}</td>
                    <td className="py-3.5 px-4 font-bold text-purple-700 dark:text-purple-300">{r.time}</td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 leading-relaxed">
                      <span className="font-bold text-purple-700 dark:text-purple-400 ml-1">[{r.project}]</span>
                      <span>{r.details}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
