'use client';
import {useEffect,useState} from 'react';
import {currentMonthRange} from '@/lib/request-rules';
const items=[['workingDays','روز کارکرد معتبر'],['presence','حضور واقعی'],['obligation','موظفی'],['delay','تأخیر'],['earlyLeave','تعجیل'],['shortage','کسری کار'],['extra','مازاد حضور'],['overtime','اضافه‌کاری مجاز'],['leave','مرخصی'],['mission','مأموریت'],['incomplete','تردد ناقص']];
export default function MonthlySummary({personnelId,revision=0}:{personnelId:string,revision?:number}){
 const [data,setData]=useState<any>(null),[error,setError]=useState('');const range=currentMonthRange();
 useEffect(()=>{setData(null);setError('');fetch(`/api/reports?personnelId=${encodeURIComponent(personnelId)}&from=${range.from}&to=${range.to}`,{cache:'no-store'}).then(r=>r.json()).then(d=>{if(!d.success)throw Error(d.error);setData(d.data.summaries[0]?.totals||{})}).catch(e=>setError(e.message))},[personnelId,revision]);
 return <section className="space-y-4"><h2 className="font-bold">خلاصه سوابق ماه جاری</h2><p className="text-xs text-slate-500">{range.from} تا {range.to} · محاسبه بر اساس شیفت و تردد واقعی</p>{error?<p role="alert">{error}</p>:!data?<p role="status">در حال محاسبه…</p>:<div className="grid grid-cols-2 gap-3">{items.map(([key,label])=>{const value=Number(data[key]||0),text=['workingDays','incomplete'].includes(key)?value.toLocaleString('fa-IR'):`${Math.floor(value/60).toLocaleString('fa-IR')}:${String(value%60).padStart(2,'0')}`;return <div key={key} className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-4 border border-slate-200 dark:border-slate-700"><span className="text-xs leading-6 text-slate-500">{label}</span><strong dir="ltr" className="block text-2xl mt-3 text-purple-700 dark:text-purple-300">{text}</strong></div>})}</div>}</section>;
}
