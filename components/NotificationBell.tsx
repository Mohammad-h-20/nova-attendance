'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const load = () =>
    fetch('/api/notifications', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setItems(d.data);
          setError(false);
        } else {
          setError(true);
        }
      })
      .catch(() => setError(true));

  useEffect(() => {
    load();
    const id = setInterval(load, 30000);
    window.addEventListener('focus', load);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', load);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const count = items.filter(n => !n.readAt && !n.resolved).length;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={`اعلان‌ها، ${count.toLocaleString('fa-IR')} خوانده‌نشده`}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          if (!open) load();
        }}
        className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <Bell size={18} aria-hidden="true" />
        {count > 0 && (
          <span
            aria-live="polite"
            className="absolute top-0.5 right-0.5 bg-rose-700 text-white text-[10px] rounded-full px-1 min-w-4 leading-4 text-center font-bold report-number"
          >
            {count.toLocaleString('fa-IR')}
          </span>
        )}
      </button>
      {open && (
        <section
          aria-label="اعلان‌های من"
          className="fixed top-16 left-4 right-4 sm:absolute sm:top-auto sm:right-auto sm:left-0 mt-2 sm:w-80 max-h-[70dvh] overflow-y-auto overscroll-contain rounded-2xl bg-surface border border-slate-200 dark:border-slate-700 shadow-xl z-50 p-3"
        >
          <h2 className="font-bold text-sm p-2">اعلان‌های کارتابل</h2>
          {error ? (
            <p role="alert" className="p-3 text-xs text-rose-700 dark:text-rose-300">
              دریافت اعلان‌ها ناموفق بود. دوباره تلاش کنید.
            </p>
          ) : !items.length ? (
            <p className="p-3 text-xs text-slate-500">اعلانی ندارید.</p>
          ) : (
            items.map(n => (
              <Link
                key={n.id}
                href={`/dashboard/requests?requestId=${encodeURIComponent(n.requestId)}`}
                onClick={() => {
                  fetch('/api/notifications', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: n.id }),
                  }).then(load);
                  setOpen(false);
                }}
                className={`block p-3 rounded-xl text-xs leading-6 transition-colors ${
                  !n.readAt && !n.resolved
                    ? 'bg-purple-50 dark:bg-purple-950/40'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <strong>{n.title}</strong>
                <span className="block text-slate-500">
                  {n.resolved ? 'بررسی شده' : 'برای مشاهدهٔ درخواست بزنید'} ·{' '}
                  {new Date(n.createdAt).toLocaleDateString('fa-IR')}
                </span>
              </Link>
            ))
          )}
        </section>
      )}
    </div>
  );
}
