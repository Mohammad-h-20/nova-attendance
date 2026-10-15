'use client';

import React, { useState } from 'react';
import {
  Globe,
  Key,
  Copy,
  CheckCircle2,
  Code2
} from 'lucide-react';

export default function WebServicePage() {
  const [apiKey, setApiKey] = useState('nova_live_sec_993882716301982736152');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="bg-surface dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-400 mb-1">تنظیمات کسب و کار / وب‌سرویس</div>
        <h1 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Globe className="w-5 h-5 text-purple-600" />
          <span>وب‌سرویس و API یکپارچه‌سازی سامانه</span>
        </h1>
      </div>

      <div className="bg-surface dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            توکن اختصاصی سازمان (Bearer Token)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={apiKey}
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-mono dir-ltr text-left select-all"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'کپی شد' : 'کپی کلید'}</span>
            </button>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
            <Code2 className="w-4 h-4 text-purple-600" />
            <span>نمونه فراخوانی لاگ ترددها با cURL</span>
          </div>
          <pre className="p-3 rounded-xl bg-slate-900 text-emerald-400 text-[11px] font-mono dir-ltr overflow-x-auto">
{`curl -X GET "http://localhost:3000/api/attendance?date=1405-06-19" \\
  -H "Authorization: Bearer ${apiKey}"`}
          </pre>
        </div>
      </div>
    </div>
  );
}
