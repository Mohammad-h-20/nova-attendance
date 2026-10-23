type Snapshot={personnelName?:string;personnelCode?:string;date?:string;time?:string;type?:string};
type HistoryEvent={action:string;actorName:string;actorRole:string;at:string;reason:string;before?:Snapshot|null;after?:Snapshot|null};

function TrafficSnapshot({label,value}:{label:string;value?:Snapshot|null}){
 const type=value?.type==='CHECK_IN'?'ورود':value?.type==='CHECK_OUT'?'خروج':'نامشخص';
 return <section className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-3" aria-label={label}>
  <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">{label}</h3>
  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
   <div><dt className="text-xs text-slate-500 mb-1">تاریخ تردد</dt><dd dir="ltr" className="report-number text-right whitespace-nowrap">{value?.date?.replaceAll('-','/')||'نامشخص'}</dd></div>
   <div><dt className="text-xs text-slate-500 mb-1">ساعت تردد</dt><dd dir="ltr" className="report-number text-right whitespace-nowrap">{value?.time||'نامشخص'}</dd></div>
   <div><dt className="text-xs text-slate-500 mb-1">نوع تردد</dt><dd className="font-bold">{type}</dd></div>
  </dl>
 </section>;
}

export default function AttendanceHistoryEntry({event}:{event:HistoryEvent}){
 const removed=event.action==='DELETE',personnelName=event.before?.personnelName||event.after?.personnelName||'نامشخص',personnelCode=event.before?.personnelCode||event.after?.personnelCode||'نامشخص';
 return <article dir="rtl" className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-4 text-sm">
  <div className="flex flex-wrap justify-between items-start gap-3">
   <div className="min-w-0 space-y-1"><p className="font-bold break-words">پرسنل: {personnelName}</p><p className="text-xs text-slate-500">کد پرسنلی: <bdi className="report-number">{personnelCode}</bdi></p></div>
   <span className={`rounded-lg px-2 py-1 text-xs font-bold whitespace-nowrap ${removed?'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300':'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300'}`}>{removed?'حذف تردد':'ویرایش تردد'}</span>
  </div>
  <TrafficSnapshot label={removed?'تردد حذف‌شده':'قبل از ویرایش'} value={event.before||event.after}/>
  {!removed&&<TrafficSnapshot label="بعد از ویرایش" value={event.after}/>}
  <dl className="space-y-2 text-xs leading-6 border-t border-slate-200 dark:border-slate-700 pt-3">
   <div className="flex flex-wrap gap-x-2"><dt className="text-slate-500">انجام‌دهنده:</dt><dd>{event.actorName||'نامشخص'}</dd></div>
   <div className="flex flex-wrap gap-x-2"><dt className="text-slate-500">سطح دسترسی:</dt><dd>{event.actorRole||'نامشخص'}</dd></div>
   <div className="flex flex-wrap gap-x-2"><dt className="text-slate-500">زمان ثبت تغییر:</dt><dd>{new Date(event.at).toLocaleString('fa-IR',{timeZone:'Asia/Tehran'})}</dd></div>
   <div><dt className="text-slate-500">دلیل:</dt><dd className="whitespace-pre-wrap break-words">{event.reason||'ثبت نشده'}</dd></div>
  </dl>
 </article>;
}
