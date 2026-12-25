'use client';
import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Save, Plus, Trash2, Gift, Hourglass, Printer, DatabaseBackup, SlidersHorizontal, Percent, Download } from 'lucide-react';
import { PageHeader, Card, Field, Notice, Loading, Empty, Table, td, MoneyInput, NumberInput, WorkshopSelect, btnMain, btnSecondary, btnDanger, api, useApi, useWorkshops } from '@/components/payroll/ui';
import { eidiAmount, sanavatAmount, rial, type PayrollSettings, type PayrollFactor } from '@/lib/payroll';

const sections: Record<string, { title: string; icon: any; description: string }> = {
  general: { title: 'پایه حقوق، بیمه و مالیات', icon: Percent, description: 'حداقل مزد، نرخ بیمه سهم کارگر و جدول پلکانی مالیات هر سال را مطابق بخشنامه‌ها به‌روز کنید.' },
  factors: { title: 'عوامل حقوقی', icon: SlidersHorizontal, description: 'مزایا یا کسورات ثابتی که هر ماه برای همه پرسنل کارگاه اعمال می‌شود.' },
  eidi: { title: 'تنظیمات عیدی و پاداش', icon: Gift, description: 'عیدی سالانه = مزد روزانه × روزهای عیدی، حداکثر تا سقف چند روز حداقل مزد؛ برای کار کمتر از یک سال به نسبت.' },
  sanavat: { title: 'تنظیمات حق سنوات', icon: Hourglass, description: 'حق سنوات = مزد روزانه × روز سنوات به ازای هر سال کار؛ برای کار کمتر از یک سال به نسبت.' },
  print: { title: 'تنظیمات چاپ', icon: Printer, description: 'آنچه روی فیش حقوقی چاپی نمایش داده می‌شود.' },
  backup: { title: 'پشتیبان‌گیری', icon: DatabaseBackup, description: 'دریافت فایل پشتیبان از همه داده‌های حقوق و دستمزد.' },
};

function SettingsPage({ section }: { section: string }) {
  const meta = sections[section];
  const workshops = useWorkshops();
  const [workshopId, setWorkshopId] = useState(useSearchParams().get('workshop') || '');
  useEffect(() => { if (!workshopId && workshops.data.length) setWorkshopId(workshops.data[0].id); }, [workshops.data, workshopId]);
  const loaded = useApi<{ settings: PayrollSettings } | null>(workshopId && section !== 'backup' ? `/api/payroll/settings?workshopId=${workshopId}` : null, null);
  const [s, setS] = useState<PayrollSettings | null>(null);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  useEffect(() => { setS(loaded.data?.settings || null); setMessage(null); }, [loaded.data]);
  if (!meta) return <Notice tone="error">این بخش تنظیمات وجود ندارد.</Notice>;
  const save = async (part: Partial<PayrollSettings>) => {
    setBusy(true); setMessage(null);
    try { setS(await api<PayrollSettings>('/api/payroll/settings', { method: 'PUT', body: { workshopId, settings: part } })); setMessage({ tone: 'success', text: 'تنظیمات ذخیره شد.' }); }
    catch (e: any) { setMessage({ tone: 'error', text: e.message }); } finally { setBusy(false); }
  };
  const header = <PageHeader section="تنظیمات" title={meta.title} icon={meta.icon} description={meta.description} />;
  if (section === 'backup') return <div className="space-y-6">{header}<Backup /></div>;
  return (
    <div className="space-y-6">
      {header}
      {!workshops.loading && !workshops.data.length ? <Card><Empty title="هنوز کارگاهی ثبت نشده است"><Link href="/payroll/workshops/new" className="font-bold text-purple-700 hover:underline">ثبت کارگاه</Link></Empty></Card> : <>
        <Card><div className="max-w-md"><Field label="کارگاه" hint="تنظیمات برای هر کارگاه جداگانه ذخیره می‌شود.">{id => <WorkshopSelect id={id} workshops={workshops.data} value={workshopId} onChange={setWorkshopId} />}</Field></div></Card>
        {(message || loaded.error) && <Notice tone={message?.tone || 'error'}>{message?.text || loaded.error}</Notice>}
        {loaded.loading || !s ? <Loading /> : (
          section === 'general' ? <General s={s} setS={setS} busy={busy} save={save} />
          : section === 'factors' ? <Factors s={s} setS={setS} busy={busy} save={save} />
          : section === 'eidi' || section === 'sanavat' ? <Bonus kind={section} s={s} setS={setS} busy={busy} save={save} workshopId={workshopId} />
          : <PrintSettings s={s} setS={setS} busy={busy} save={save} />
        )}
      </>}
    </div>
  );
}

type Props = { s: PayrollSettings; setS: (s: PayrollSettings) => void; busy: boolean; save: (part: Partial<PayrollSettings>) => void };
const SaveBar = ({ busy, onClick }: { busy: boolean; onClick: () => void }) => <div className="flex justify-end mt-5"><button type="button" onClick={onClick} disabled={busy} className={btnMain}><Save className="w-4 h-4" aria-hidden="true" />{busy ? 'در حال ذخیره…' : 'ذخیره تنظیمات'}</button></div>;
const n = (v: number | '') => v === '' ? 0 : v;

function General({ s, setS, busy, save }: Props) {
  const brackets = s.taxBrackets;
  const setBracket = (i: number, patch: object) => setS({ ...s, taxBrackets: brackets.map((b, j) => j === i ? { ...b, ...patch } : b) });
  return (
    <>
      <Card title="پایه‌های محاسبه">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Field label="حداقل مزد روزانه قانونی" hint="مبنای سقف عیدی">{id => <MoneyInput id={id} value={s.minDailyWage} onChange={v => setS({ ...s, minDailyWage: n(v) })} />}</Field>
          <Field label="ساعت کار روزانه" hint="برای نرخ ساعتی اضافه‌کاری (۴۴ ساعت در هفته ≈ ۷٫۳۳)">{id => <NumberInput id={id} step={0.01} max={24} value={s.hoursPerDay} onChange={v => setS({ ...s, hoursPerDay: n(v) })} />}</Field>
          <Field label="ضریب اضافه‌کاری" hint="طبق ماده ۵۹ قانون کار: ۱٫۴">{id => <NumberInput id={id} step={0.05} max={5} value={s.overtimeRate} onChange={v => setS({ ...s, overtimeRate: n(v) })} />}</Field>
          <Field label="نرخ بیمه سهم کارگر (درصد)">{id => <NumberInput id={id} step={0.5} max={100} value={s.employeeInsuranceRate} onChange={v => setS({ ...s, employeeInsuranceRate: n(v) })} />}</Field>
          <Field label="معافیت مالیاتی ماهانه">{id => <MoneyInput id={id} value={s.taxExemptMonthly} onChange={v => setS({ ...s, taxExemptMonthly: n(v) })} />}</Field>
        </div>
      </Card>
      <Card title="جدول پلکانی مالیات حقوق" description="هر ردیف: درآمد ماهانه تا سقف مشخص‌شده با نرخ آن ردیف. ردیف آخر بدون سقف است."
        actions={<button type="button" onClick={() => setS({ ...s, taxBrackets: [...brackets.slice(0, -1), { upTo: (brackets.at(-2)?.upTo || s.taxExemptMonthly) + 100000000, rate: brackets.at(-1)?.rate || 10 }, { upTo: null, rate: 30 }] })} className={btnSecondary}><Plus className="w-4 h-4" aria-hidden="true" />افزودن پله</button>}>
        <div className="space-y-3">
          {brackets.map((b, i) => (
            <div key={i} className="grid grid-cols-12 gap-3 items-end">
              <Field label={i === brackets.length - 1 ? 'مازاد بر سقف قبلی' : `پله ${i + 1} — تا سقف`} className="col-span-7 sm:col-span-8">{id => b.upTo === null ? <input id={id} disabled value="بدون سقف" className="form-control text-center" /> : <MoneyInput id={id} value={b.upTo} onChange={v => setBracket(i, { upTo: n(v) })} />}</Field>
              <Field label="نرخ (درصد)" className="col-span-3 sm:col-span-3">{id => <NumberInput id={id} max={100} value={b.rate} onChange={v => setBracket(i, { rate: n(v) })} />}</Field>
              <div className="col-span-2 sm:col-span-1 pb-1">{b.upTo !== null && brackets.length > 2 && <button type="button" onClick={() => setS({ ...s, taxBrackets: brackets.filter((_, j) => j !== i) })} className={btnDanger} aria-label={`حذف پله ${i + 1}`}><Trash2 className="w-4 h-4" /></button>}</div>
            </div>
          ))}
        </div>
        <SaveBar busy={busy} onClick={() => save({ minDailyWage: s.minDailyWage, hoursPerDay: s.hoursPerDay, overtimeRate: s.overtimeRate, employeeInsuranceRate: s.employeeInsuranceRate, taxExemptMonthly: s.taxExemptMonthly, taxBrackets: brackets })} />
      </Card>
    </>
  );
}

function Factors({ s, setS, busy, save }: Props) {
  const set = (i: number, patch: Partial<PayrollFactor>) => setS({ ...s, factors: s.factors.map((f, j) => j === i ? { ...f, ...patch } : f) });
  return (
    <Card title="لیست عوامل" actions={<button type="button" onClick={() => setS({ ...s, factors: [...s.factors, { id: `f${Date.now()}`, name: '', kind: 'EARNING', amount: 0, insurable: true, taxable: true }] })} className={btnSecondary}><Plus className="w-4 h-4" aria-hidden="true" />افزودن عامل</button>}>
      {!s.factors.length ? <Empty title="عاملی تعریف نشده است">مثال: «حق ایاب و ذهاب» به عنوان مزایا یا «صندوق رفاه» به عنوان کسورات.</Empty> : (
        <Table head={['#', 'نام', 'نوع', 'مبلغ ماهانه', 'مشمول بیمه', 'مشمول مالیات', '']}>
          {s.factors.map((f, i) => (
            <tr key={f.id}>
              <td className={td}>{i + 1}</td>
              <td className="px-2 py-2 min-w-[10rem]"><input aria-label="نام عامل" maxLength={80} value={f.name} onChange={e => set(i, { name: e.target.value })} className="form-control py-2" placeholder="نام عامل" /></td>
              <td className="px-2 py-2 min-w-[8rem]"><select aria-label="نوع عامل" value={f.kind} onChange={e => set(i, { kind: e.target.value as any })} className="form-control py-2"><option value="EARNING">مزایا</option><option value="DEDUCTION">کسورات</option></select></td>
              <td className="px-2 py-2 min-w-[10rem]"><MoneyInput value={f.amount} onChange={v => set(i, { amount: n(v) })} className="py-2" /></td>
              <td className={td}><input type="checkbox" aria-label="مشمول بیمه" disabled={f.kind === 'DEDUCTION'} checked={f.insurable} onChange={e => set(i, { insurable: e.target.checked })} className="w-4 h-4 accent-purple-700" /></td>
              <td className={td}><input type="checkbox" aria-label="مشمول مالیات" disabled={f.kind === 'DEDUCTION'} checked={f.taxable} onChange={e => set(i, { taxable: e.target.checked })} className="w-4 h-4 accent-purple-700" /></td>
              <td className={td}><button type="button" onClick={() => setS({ ...s, factors: s.factors.filter((_, j) => j !== i) })} className={btnDanger} aria-label={`حذف عامل ${f.name || i + 1}`}><Trash2 className="w-4 h-4" /></button></td>
            </tr>
          ))}
        </Table>
      )}
      <SaveBar busy={busy} onClick={() => save({ factors: s.factors.filter(f => f.name.trim()) })} />
    </Card>
  );
}

function Bonus({ kind, s, setS, busy, save, workshopId }: Props & { kind: 'eidi' | 'sanavat'; workshopId: string }) {
  const people = useApi<any[]>(`/api/payroll/profiles?workshopId=${workshopId}`, []);
  const [days, setDays] = useState<Record<string, number | ''>>({});
  const calc = (wage: number, worked: number) => kind === 'eidi' ? eidiAmount(wage, worked, s) : sanavatAmount(wage, worked, s);
  const total = people.data.reduce((t, p) => t + calc(p.profile?.dailyWage || 0, n(days[p.id] ?? 365)), 0);
  return (
    <>
      <Card title="پارامترها">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl">
          {kind === 'eidi' ? <>
            <Field label="روزهای عیدی" hint="حداقل قانونی: ۶۰ روز مزد">{id => <NumberInput id={id} max={365} value={s.eidi.days} onChange={v => setS({ ...s, eidi: { ...s.eidi, days: n(v) } })} />}</Field>
            <Field label="سقف (روز حداقل مزد)" hint="حداکثر قانونی: ۹۰ روز حداقل مزد">{id => <NumberInput id={id} max={365} value={s.eidi.capDays} onChange={v => setS({ ...s, eidi: { ...s.eidi, capDays: n(v) } })} />}</Field>
          </> : <Field label="روز سنوات به ازای هر سال" hint="قانونی: ۳۰ روز آخرین مزد">{id => <NumberInput id={id} max={365} value={s.sanavat.daysPerYear} onChange={v => setS({ ...s, sanavat: { daysPerYear: n(v) } })} />}</Field>}
        </div>
        <SaveBar busy={busy} onClick={() => save(kind === 'eidi' ? { eidi: s.eidi } : { sanavat: s.sanavat })} />
      </Card>
      <Card title={kind === 'eidi' ? 'محاسبه عیدی پرسنل' : 'محاسبه سنوات پرسنل'} description="روزهای کارکرد سال را برای هر نفر وارد کنید (پیش‌فرض: یک سال کامل). مبلغ را می‌توانید در «سایر پرداخت» حقوق اسفند ثبت کنید.">
        {people.loading ? <Loading /> : !people.data.length ? <Empty title="پرسنلی در این کارگاه نیست" /> : (
          <Table head={['پرسنل', 'مزد روزانه', 'روز کارکرد سال', kind === 'eidi' ? 'عیدی' : 'سنوات']}
            footer={<tr><td className={td} colSpan={3}>جمع</td><td className={td}>{rial(total)} ریال</td></tr>}>
            {people.data.map(p => (
              <tr key={p.id}>
                <td className={`${td} font-bold`}>{p.firstName} {p.lastName}</td>
                <td className={td}>{rial(p.profile?.dailyWage || 0)}</td>
                <td className="px-2 py-2 w-36"><NumberInput value={days[p.id] ?? 365} max={366} onChange={v => setDays({ ...days, [p.id]: v })} className="py-2" /></td>
                <td className={`${td} font-black text-emerald-700 dark:text-emerald-300`}>{rial(calc(p.profile?.dailyWage || 0, n(days[p.id] ?? 365)))}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}

function PrintSettings({ s, setS, busy, save }: Props) {
  const p = s.print;
  const set = (patch: Partial<PayrollSettings['print']>) => setS({ ...s, print: { ...p, ...patch } });
  return (
    <Card title="فیش حقوقی چاپی">
      <div className="space-y-5 max-w-2xl">
        <label className="flex items-center gap-3 text-sm font-bold text-slate-700 dark:text-slate-200"><input type="checkbox" checked={p.showLogo} onChange={e => set({ showLogo: e.target.checked })} className="w-4 h-4 accent-purple-700" />نمایش لوگوی کارگاه</label>
        <label className="flex items-center gap-3 text-sm font-bold text-slate-700 dark:text-slate-200"><input type="checkbox" checked={p.showEmployerShare} onChange={e => set({ showEmployerShare: e.target.checked })} className="w-4 h-4 accent-purple-700" />نمایش حق بیمه سهم کارفرما</label>
        <Field label="امضاها" hint="با | جدا کنید؛ مثال: امضای کارفرما|امضای کارمند">{id => <input id={id} maxLength={200} value={p.signatures} onChange={e => set({ signatures: e.target.value })} className="form-control" />}</Field>
        <Field label="متن پایین فیش">{id => <textarea id={id} rows={3} maxLength={500} value={p.footer} onChange={e => set({ footer: e.target.value })} className="form-control resize-y" />}</Field>
      </div>
      <SaveBar busy={busy} onClick={() => save({ print: p })} />
    </Card>
  );
}

function Backup() {
  return (
    <Card title="فایل پشتیبان حقوق و دستمزد">
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-7 max-w-2xl">فایل JSON شامل کارگاه‌ها، احکام حقوقی، لیست‌ها و فیش‌های حقوق، مساعده‌ها، وام‌ها و قراردادها است. پشتیبان کامل پایگاه داده (شامل حضور و غیاب) همچنان از تنظیمات سامانه گرفته می‌شود.</p>
      <a href="/api/payroll/backup" download className={`${btnMain} mt-5`}><Download className="w-4 h-4" aria-hidden="true" />دریافت فایل پشتیبان</a>
    </Card>
  );
}

export default function Page({ params }: { params: { section: string } }) {
  return <Suspense fallback={<Loading />}><SettingsPage section={params.section} /></Suspense>;
}
