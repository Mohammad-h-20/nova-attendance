'use client';

export default function MissionNeedsField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="block space-y-2 text-xs font-bold text-slate-700 dark:text-slate-200">
      <span>نیازهای هماهنگی مأموریت</span>
      <textarea value={value} onChange={e => onChange(e.target.value)} rows={3}
        placeholder="خودرو و راننده، تجهیزات، هدیه، اقامت یا سایر اقلام مورد نیاز؛ در صورت نداشتن نیاز خالی بگذارید."
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 font-normal leading-6 dark:border-slate-700 dark:bg-slate-800" />
      <span className="block text-slate-500 font-normal leading-5">درخواست به مسئول هماهنگی ارجاع می‌شود؛ تأیید مأموریت و آماده‌سازی امکانات جداگانه پیگیری می‌شوند.</span>
    </label>
  );
}
