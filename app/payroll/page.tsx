'use client';
import Link from 'next/link';
import { LayoutDashboard, ListChecks, FilePlus2, Copy, Factory, Users, HandCoins, Wallet, CheckCircle2, Circle, ArrowLeft } from 'lucide-react';
import { PageHeader, Card, Table, td, Empty, Loading, Notice, useApi, useWorkshops, periodLabel } from '@/components/payroll/ui';
import { rial } from '@/lib/payroll';

export default function PayrollDashboard() {
  const workshops = useWorkshops();
  const runs = useApi<any[]>('/api/payroll/runs', []);
  const advances = useApi<any[]>('/api/payroll/advances?status=PENDING', []);
  const loading = workshops.loading || runs.loading;
  const error = workshops.error || runs.error;
  const personnel = workshops.data.reduce((t, w) => t + w.personnelCount, 0);
  const last = runs.data[0];
  const steps = [
    { done: workshops.data.length > 0, title: 'ثبت کارگاه', text: 'کد کارگاه، کارفرما و نرخ حق بیمه را ثبت کنید.', href: '/payroll/workshops/new' },
    { done: personnel > 0, title: 'ثبت حکم حقوقی پرسنل', text: 'پرسنل حضور و غیاب را به کارگاه وصل و مزد و مزایا را تعیین کنید.', href: '/payroll/personnel' },
    { done: runs.data.length > 0, title: 'ثبت اولین لیست حقوق', text: 'کارکرد ماه را وارد کنید تا فیش‌ها محاسبه شوند.', href: '/payroll/salary/new' },
  ];
  const actions = [
    { href: '/payroll/salary', icon: ListChecks, title: 'لیست حقوق‌ها', text: 'مشاهده، چاپ فیش و حذف لیست‌های ثبت‌شده' },
    { href: '/payroll/salary/new', icon: FilePlus2, title: 'ثبت عملیات حقوق جدید', text: 'محاسبه حقوق یک ماه برای پرسنل کارگاه' },
    { href: '/payroll/salary/new?fill=1', icon: Copy, title: 'ثبت مشابه ماه قبل', text: 'کارکرد و اضافه‌کاری از آخرین ماه ثبت‌شده پر می‌شود' },
  ];
  const kpis = [
    { label: 'کارگاه‌ها', value: workshops.data.length.toLocaleString('fa-IR'), icon: Factory, href: '/payroll/workshops' },
    { label: 'پرسنل دارای حکم', value: personnel.toLocaleString('fa-IR'), icon: Users, href: '/payroll/personnel' },
    { label: 'مساعده در انتظار', value: advances.data.length.toLocaleString('fa-IR'), icon: HandCoins, href: '/payroll/advances' },
    { label: last ? `خالص پرداختی ${periodLabel(last.year, last.month)}` : 'خالص پرداختی آخرین ماه', value: last ? rial(last.net) : '—', unit: last ? 'ریال' : '', icon: Wallet, href: last ? `/payroll/salary/${last.id}` : '/payroll/salary' },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="داشبورد حقوق و دستمزد" icon={LayoutDashboard} description="محاسبه حقوق، بیمه، مالیات، مساعده و اقساط وام بر اساس پرسنل سامانه حضور و غیاب." />
      {error && <Notice tone="error">{error}</Notice>}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(k => (
          <Link key={k.label} href={k.href} className="group bg-surface dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm hover:border-purple-300 dark:hover:border-purple-800 transition-colors">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold leading-5">{k.label}</span>
              <span className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0"><k.icon className="w-[18px] h-[18px]" aria-hidden="true" /></span>
            </div>
            <div className="mt-3 text-xl sm:text-2xl font-black text-slate-900 dark:text-white truncate">{loading ? '…' : k.value}{k.unit && <span className="text-[11px] font-bold text-slate-500 mr-1">{k.unit}</span>}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {actions.map(a => (
          <Link key={a.href} href={a.href} className="group relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-purple-700 to-indigo-700 text-white shadow-lg shadow-purple-900/20 hover:-translate-y-0.5 transition-transform focus-visible:ring-4 focus-visible:ring-purple-300">
            <span aria-hidden="true" className="absolute -left-8 -bottom-10 w-32 h-32 rounded-full bg-white/10" />
            <a.icon className="w-7 h-7 opacity-90" aria-hidden="true" />
            <h2 className="mt-4 font-black text-base">{a.title}</h2>
            <p className="mt-1.5 text-xs text-white/80 leading-6">{a.text}</p>
            <ArrowLeft className="absolute left-5 top-6 w-5 h-5 opacity-70 group-hover:-translate-x-1 transition-transform" aria-hidden="true" />
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <Card title="آخرین لیست‌های حقوق" className="xl:col-span-8" actions={<Link href="/payroll/salary" className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:underline">مشاهده همه</Link>}>
          {loading ? <Loading /> : runs.data.length === 0 ? <Empty title="هنوز لیست حقوقی ثبت نشده است">پس از ثبت کارگاه و احکام حقوقی، از «ثبت عملیات حقوق جدید» شروع کنید.</Empty> : (
            <Table head={['کارگاه', 'دوره', 'پرسنل', 'جمع ناخالص', 'خالص پرداختی', '']}>
              {runs.data.slice(0, 6).map(r => (
                <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className={td}>{r.workshop.name}</td>
                  <td className={td}>{periodLabel(r.year, r.month)}</td>
                  <td className={td}>{r.personnelCount}</td>
                  <td className={td}>{rial(r.gross)}</td>
                  <td className={`${td} font-bold text-emerald-700 dark:text-emerald-300`}>{rial(r.net)}</td>
                  <td className={td}><Link href={`/payroll/salary/${r.id}`} className="font-bold text-purple-700 dark:text-purple-300 hover:underline">فیش‌ها</Link></td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
        <Card title="راه‌اندازی حقوق و دستمزد" description="سه گام تا اولین فیش حقوقی" className="xl:col-span-4">
          <ol className="space-y-3">
            {steps.map((s, i) => (
              <li key={s.title}>
                <Link href={s.href} className="flex gap-3 rounded-2xl p-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                  {s.done ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-label="انجام شده" /> : <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" aria-label="انجام نشده" />}
                  <span>
                    <span className={`block text-sm font-bold ${s.done ? 'text-slate-500 line-through decoration-slate-300' : 'text-slate-800 dark:text-slate-100'}`}>{i + 1}. {s.title}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1 leading-5">{s.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
