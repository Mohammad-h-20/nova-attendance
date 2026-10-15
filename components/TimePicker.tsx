'use client';

export default function TimePicker({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  const [hour = '08', minute = '00'] = value.split(':');
  return <fieldset className="min-w-0"><legend className="text-sm mb-2 text-slate-700 dark:text-slate-200">{label}</legend>
    <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800" dir="ltr">
      <select aria-label={`${label}، ساعت`} value={hour} onChange={e => onChange(`${e.target.value}:${minute}`)} className="min-w-0 w-full bg-transparent text-center text-sm rounded-lg text-slate-800 dark:text-slate-100">
        {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map(h => <option key={h} value={h} className="bg-surface dark:bg-slate-800">{h}</option>)}
      </select><span aria-hidden="true">:</span>
      <select aria-label={`${label}، دقیقه`} value={minute} onChange={e => onChange(`${hour}:${e.target.value}`)} className="min-w-0 w-full bg-transparent text-center text-sm rounded-lg text-slate-800 dark:text-slate-100">
        {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(m => <option key={m} value={m} className="bg-surface dark:bg-slate-800">{m}</option>)}
      </select>
    </div>
  </fieldset>;
}
