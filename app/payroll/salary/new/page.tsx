'use client';
import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calculator, ChevronLeft, ChevronRight, RefreshCw, Save, Check, Copy } from 'lucide-react';
import { PageHeader, Card, Field, Table, td, Notice, Loading, Empty, WorkshopSelect, YearSelect, MonthSelect, NumberInput, MoneyInput, btnMain, btnSecondary, api, useWorkshops, periodLabel } from '@/components/payroll/ui';
import { currentPersianMonth, rial, workFields, daysInMonth, eidiAmount, sanavatAmount, type SlipInputs, type PayrollSettings } from '@/lib/payroll';

interface Line {
  personnelId:string; personnelName:string; personnelCode:string; nationalCode:string;
  inputs:SlipInputs; attendanceInputs:Partial<SlipInputs>; dailyWage:number; result:any;
}
interface Draft {
  workshop:{id:string;name:string}; year:number; month:number; monthDays:number;
  saved:boolean; runId:string|null; revision:number; status:string; settings:PayrollSettings; lines:Line[];
}
const labels = {workDays:'روز پرداختی',overtimeHours:'اضافه‌کاری',shortageMinutes:'کسری کار',
  extraEarning:'سایر پرداخت',extraDeduction:'سایر کسورات',...workFields};
const sections = {
  work:['workDays','absenceDays','overtimeHours','shortageMinutes','missionDays','mealDays'],
  leave:['leaveDays','leaveMinutes','sickDays','unpaidDays'],
  money:['missionRate','mealRate','bonus','eidi','severance','extraEarning'],
  tax:['advances','loans','extraDeduction','manualTax'],
} as const;
const titles = {work:'کارکرد',leave:'مرخصی',money:'پرداخت‌ها',tax:'کسورات و مالیات'};
type Section = keyof typeof sections;
type Key = keyof SlipInputs;
const timeFields = new Set<Key>(['overtimeHours','shortageMinutes','leaveMinutes']);

const steps = ['انتخاب کارگاه و دوره', 'ورود کارکرد', 'بازبینی و ثبت'];

function NewSalary() {
  const params = useSearchParams(), router = useRouter();
  const [section,setSection] = useState<Section>(params.get('tab')==='tax'?'tax':'work');
  const [search,setSearch] = useState('');
  const [sorted,setSorted] = useState(false);
  const fill = params.get('fill') === '1';
  const workshops = useWorkshops();
  const now = currentPersianMonth();
  const [workshopId, setWorkshopId] = useState(params.get('workshop') || '');
  const [year, setYear] = useState<number | ''>(Number(params.get('year')) || now.year);
  const [month, setMonth] = useState<number | ''>(Number(params.get('month')) || now.month);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  useEffect(() => { if (!workshopId && workshops.data.length === 1) setWorkshopId(workshops.data[0].id); }, [workshops.data, workshopId]);

  const load = async () => {
    if (!workshopId) return setError('کارگاه را انتخاب کنید.');
    setBusy(true); setError('');
    try {
      const d = await api<Draft>(`/api/payroll/runs?draft=1&workshopId=${workshopId}&year=${year}&month=${month}${fill ? '&fill=1' : ''}`);
      if (d.status === "APPROVED") throw new Error("لیست تأیید شده است. ابتدا از بازبینی آن را بازگشایی کنید.");
      setDraft(d); setDirty(false); setStep(1);
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  useEffect(()=>{ if(params.get("edit")==="1" && workshopId) void load(); },[]);
  const body = (extra: object = {}) => ({ workshopId, year, month, revision:draft!.revision, lines: draft!.lines.map(l => ({ personnelId: l.personnelId, inputs: {...l.inputs, manualTax: l.inputs.manualTax ?? null} })), ...extra });
  const recalc = async () => {
    setBusy(true); setError('');
    try { setDraft(await api<Draft>('/api/payroll/runs', { body: body({ preview: true }) })); setDirty(false); return true; }
    catch (e: any) { setError(e.message); return false; } finally { setBusy(false); }
  };
  const save = async () => {
    setBusy(true); setError('');
    try { const run = await api<{ id: string }>('/api/payroll/runs', { body: body() }); router.push(`/payroll/salary/${run.id}`); }
    catch (e: any) { setError(e.message); setBusy(false); }
  };
  const updateLines = (edit:(line:Line)=>SlipInputs) => {
    setDraft(d=>d && {...d,lines:d.lines.map(line=>({...line,inputs:edit(line)}))});
    setDirty(true);
  };
  const importFile = async (file:File) => {
    setBusy(true); setError('');
    try {
      const XLSX = await import('xlsx');
      const book = XLSX.read(await file.arrayBuffer());
      const rows = XLSX.utils.sheet_to_json<Record<string,string>>(book.Sheets[book.SheetNames[0]],{raw:false});
      const changes = new Map<string,Partial<SlipInputs>>();
      for(const row of rows) {
        const code = String(row['کد پرسنلی']||'').trim();
        if(changes.has(code) || !draft?.lines.some(l=>l.personnelCode===code)) throw Error('کد تکراری یا نامعتبر در اکسل');
        const values:Partial<SlipInputs> = {};
        for(const key of Object.keys(labels) as Key[]) {
          const raw = row[labels[key]];
          if(raw==null || raw==='') continue;
          const value = Number(String(raw).replace(/[,٬]/g,'').replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))));
          if(!Number.isFinite(value)||value<0) throw Error('مقدار نامعتبر در ستون '+labels[key]);
          values[key]=value;
        }
        if(!Object.keys(values).length) throw Error('ستون‌های فایل با الگو سازگار نیستند.');
        changes.set(code,values);
      }
      if(!changes.size) throw Error('فایل خالی است.');
      updateLines(l=>({...l.inputs,...changes.get(l.personnelCode)}));
    } catch(e:any) {setError(e.message)} finally {setBusy(false)}
  };
  async function refreshAttendance() {
    if (!draft || !confirm('مقادیر کارکرد و مرخصی همه پرسنل از آخرین گزارش خوانده شوند؟')) return;
    setBusy(true);
    try {
      const current = await api<Draft>(`/api/payroll/runs?draft=1&workshopId=${workshopId}&year=${year}&month=${month}`);
      if (current.revision !== draft.revision) throw Error('لیست تغییر کرده است. دوباره بارگیری کنید.');
      const latest = new Map(current.lines.map(line=>[line.personnelId,line.attendanceInputs]));
      if (latest.size !== draft.lines.length || draft.lines.some(line=>!latest.has(line.personnelId)))
        throw Error('اعضای کارگاه تغییر کرده‌اند. لیست را دوباره بخوانید.');
      updateLines(l=>({...l.inputs,...latest.get(l.personnelId)}));
    } catch(e:any) {setError(e.message)} finally {setBusy(false)}
  }
  const template = async () => {
    const XLSX=await import('xlsx');
    const book=XLSX.utils.book_new();
    const rows=draft!.lines.map(l=>({'کد پرسنلی':l.personnelCode,...Object.fromEntries((Object.keys(labels) as Key[]).map(k=>[labels[k],l.inputs[k]??'']))}));
    XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet(rows),'کارکرد');
    XLSX.writeFile(book,'salary-input.xlsx');
  };
  const setInput = (i: number, key: keyof Line['inputs'], v: number | '') => {
    setDraft(d => d && { ...d, lines: d.lines.map((l, j) => j === i ? { ...l, inputs: { ...l.inputs, [key]: v === '' ? (key==='manualTax'?null:0) : v } } : l) });
    setDirty(true);
  };
  const totals = useMemo(() => (draft?.lines || []).reduce((t, l) => ({ gross: t.gross + l.result.gross, deductions: t.deductions + l.result.deductions, net: t.net + l.result.net, employer: t.employer + l.result.employerInsurance, insurance: t.insurance + l.result.deductionsBreakdown.employeeInsurance, tax: t.tax + l.result.deductionsBreakdown.tax }), { gross: 0, deductions: 0, net: 0, employer: 0, insurance: 0, tax: 0 }), [draft]);

  return (
    <div className="space-y-6">
      <PageHeader section="عملیات حقوق" title={fill ? 'ثبت حقوق مشابه ماه قبل' : 'ثبت عملیات حقوق جدید'} icon={fill ? Copy : Calculator}
        description={fill ? 'کارکرد و اضافه‌کاری از ترددهای همین ماه و سایر اقلام از آخرین لیست کارگاه خوانده می‌شوند.' : 'حقوق یک ماه را برای همه پرسنل فعال کارگاه محاسبه و ثبت کنید.'} />

      <ol className="grid grid-cols-3 gap-2" aria-label="مراحل ثبت حقوق">
        {steps.map((s, i) => (
          <li key={s} aria-current={step === i ? 'step' : undefined} className={`flex items-center gap-2 rounded-2xl border px-3 py-3 text-xs font-bold ${step === i ? 'border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/50 dark:text-purple-200' : step > i ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300' : 'border-slate-200 bg-surface text-slate-500 dark:border-slate-800 dark:bg-slate-900'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${step > i ? 'bg-emerald-600 text-white' : step === i ? 'bg-purple-700 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>{step > i ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : i + 1}</span>
            <span className="hidden sm:inline">{s}</span>
          </li>
        ))}
      </ol>
      {error && <Notice tone="error">{error}</Notice>}

      {step === 0 && (
        <Card title="کارگاه و دوره حقوق">
          {!workshops.loading && workshops.data.length === 0 ? <Empty title="هنوز کارگاهی ثبت نشده است"><Link href="/payroll/workshops/new" className="font-bold text-purple-700 hover:underline">ثبت کارگاه</Link></Empty> : (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <Field label="کارگاه" required className="sm:col-span-6">{id => <WorkshopSelect id={id} workshops={workshops.data} value={workshopId} onChange={setWorkshopId} required />}</Field>
              <Field label="سال" className="sm:col-span-2">{id => <YearSelect id={id} value={year} onChange={setYear} />}</Field>
              <Field label="ماه" className="sm:col-span-2">{id => <MonthSelect id={id} value={month} onChange={setMonth} />}</Field>
              <div className="sm:col-span-2"><button type="button" onClick={load} disabled={busy || !workshopId} className={`${btnMain} w-full py-3`}>{busy ? 'در حال دریافت…' : 'مرحله بعد'}<ChevronLeft className="w-4 h-4" aria-hidden="true" /></button></div>
            </div>
          )}
        </Card>
      )}

      {step === 1 && draft && (
        <Card title={`کارکرد ${periodLabel(draft.year, draft.month)} — ${draft.workshop.name}`} description={`ماه ${draft.monthDays} روزه است. مساعده‌های تأییدشده و اقساط وام این ماه خودکار کسر می‌شوند.`}
          actions={<button type="button" onClick={recalc} disabled={busy || !dirty} className={btnSecondary}><RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />محاسبه مجدد</button>}>
          {draft.saved && <div className="mb-4"><Notice tone="warn">حقوق این ماه قبلاً ثبت شده است؛ با ثبت دوباره، لیست قبلی جایگزین می‌شود.</Notice></div>}
          {draft.lines.length === 0 ? <Empty title="پرسنل فعالی در این کارگاه نیست"><Link href="/payroll/personnel" className="font-bold text-purple-700 hover:underline">از بخش پرسنل، کارگاه و حکم حقوقی را ثبت کنید</Link></Empty> : (
            <fieldset disabled={busy} className="space-y-4 min-w-0">
              <div className="flex flex-wrap gap-2">
                <Link href="/payroll/personnel" target="_blank" className={btnSecondary}>افزودن پرسنل به کارگاه</Link>
                <button className={btnSecondary} onClick={refreshAttendance}>دریافت اطلاعات از حضور و غیاب</button>
                <button className={btnSecondary} onClick={template}>الگوی اکسل</button>
                <label className={btnSecondary+' cursor-pointer focus-within:ring-2'}>ورود از اکسل<input type="file" accept=".xlsx" className="sr-only" onChange={e=>{const file=e.target.files?.[0]; if(file) void importFile(file); e.target.value=''}}/></label>
                <button className={btnSecondary} onClick={()=>setSorted(!sorted)}>{sorted?'ترتیب کد':'مرتب‌سازی نام'}</button>
              </div>
              <p className="text-xs leading-6">روز پرداختی را پس از کسر غیبت و مرخصی بدون حقوق وارد کنید. در اکسل، اضافه‌کاری به ساعت اعشاری و کسری و مرخصی ساعتی به دقیقه است.</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(titles) as Section[]).map(k=><button key={k} aria-pressed={section===k} className={section===k?btnMain:btnSecondary} onClick={()=>setSection(k)}>{titles[k]}</button>)}
                <input className="form-control max-w-xs" aria-label="جست‌وجوی پرسنل" placeholder="نام یا کد پرسنلی" value={search} onChange={e=>setSearch(e.target.value)}/>
              </div>
              {section==='money' && <div className="flex gap-2 flex-wrap">
                {(['eidi','severance'] as const).map(key=><button key={key} className={btnSecondary} onClick={()=>{
                  const fn=key==='eidi'?eidiAmount:sanavatAmount;
                  updateLines(l=>({...l.inputs,[key]:fn(l.dailyWage,l.inputs.workDays,draft.settings,336+daysInMonth(draft.year,12))}));
                }}>محاسبه سهم این ماه از {labels[key]} برای همه</button>)}
              </div>}
              <Table head={['پرسنل',...sections[section].map(k=>labels[k]),'خالص پیش‌نمایش']}>
                {draft.lines.map((l,i)=>({l,i})).filter(({l})=>(l.personnelName+' '+l.personnelCode).includes(search.trim()))
                  .sort((a,b)=>sorted?a.l.personnelName.localeCompare(b.l.personnelName,'fa'):a.i-b.i)
                  .map(({l,i})=><tr key={l.personnelId}>
                  <th scope="row" className={td}>{l.personnelName}<small className="block">{l.personnelCode}</small></th>
                  {sections[section].map(key=>{
                    const value=l.inputs[key]??0;
                    const minutes=Math.round(value*(key==='overtimeHours'?60:1));
                    const change=(n:number)=>setInput(i,key,key==='overtimeHours'?n/60:n);
                    const label=l.personnelName+' '+labels[key];
                    return <td key={key} className="p-2 min-w-[8rem]">
                      {timeFields.has(key)?<div className="flex items-center gap-1 min-w-36" dir="ltr">
                        <input type="number" className="form-control" aria-label={label+' ساعت'} min={0} value={Math.floor(minutes/60)} onChange={e=>change(Number(e.target.value)*60+minutes%60)}/>
                        <span>:</span>
                        <input type="number" className="form-control" aria-label={label+' دقیقه'} min={0} max={59} value={minutes%60} onChange={e=>change(minutes-minutes%60+Math.min(59,Math.max(0,Number(e.target.value))))}/>
                      </div>:<label><span className="sr-only">{label}</span>
                        {key.endsWith('Days')?<NumberInput value={value} max={draft.monthDays} onChange={v=>setInput(i,key,v)}/>:
                          <MoneyInput value={l.inputs[key]??''} placeholder={key==='manualTax'?'خودکار':'۰'} onChange={v=>setInput(i,key,v)}/>}
                      </label>}
                      {key==='manualTax' && <small>خودکار {dirty?'—':rial(l.result.automaticTax)}</small>}
                    </td>;
                  })}
                  <td className={td}>{dirty?'محاسبه مجدد':rial(l.result.net)}</td>
                </tr>)}
              </Table>
            </fieldset>
          )}
          <div className="flex flex-wrap justify-between gap-3 mt-5">
            <button type="button" onClick={() => setStep(0)} className={btnSecondary}><ChevronRight className="w-4 h-4" aria-hidden="true" />مرحله قبل</button>
            <button type="button" disabled={busy || !draft.lines.length} onClick={async () => { if (!dirty || await recalc()) setStep(2); }} className={btnMain}>بازبینی نهایی<ChevronLeft className="w-4 h-4" aria-hidden="true" /></button>
          </div>
        </Card>
      )}

      {step === 2 && draft && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[['جمع ناخالص', totals.gross], ['جمع کسورات', totals.deductions], ['خالص پرداختی', totals.net], ['حق بیمه کل (کارگر + کارفرما)', totals.insurance + totals.employer]].map(([label, v], i) => (
              <div key={label as string} className={`rounded-2xl border p-4 ${i === 2 ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40' : 'border-slate-200 bg-surface dark:border-slate-800 dark:bg-slate-900'}`}>
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{label}</div>
                <div className="mt-2 text-lg font-black text-slate-900 dark:text-white">{rial(v as number)} <span className="text-[11px] text-slate-500">ریال</span></div>
              </div>
            ))}
          </div>
          <Card title="جزئیات محاسبه" description={`${draft.workshop.name} — ${periodLabel(draft.year, draft.month)}`}>
            <Table head={['پرسنل', 'کارکرد', 'حقوق پایه', 'مزایا', 'اضافه‌کاری', 'ناخالص', 'بیمه سهم کارگر', 'مالیات', 'سایر کسورات', 'خالص']}
              footer={<tr><td className={td}>جمع</td><td className={td} colSpan={4}></td><td className={td}>{rial(totals.gross)}</td><td className={td}>{rial(totals.insurance)}</td><td className={td}>{rial(totals.tax)}</td><td className={td}></td><td className={`${td} text-emerald-700 dark:text-emerald-300`}>{rial(totals.net)}</td></tr>}>
              {draft.lines.map(l => {
                const e = l.result.earnings, d = l.result.deductionsBreakdown;
                return (
                  <tr key={l.personnelId}>
                    <td className={`${td} font-bold`}>{l.personnelName}</td>
                    <td className={td}>{l.result.workDays} روز</td>
                    <td className={td}>{rial(e.base + e.seniority)}</td>
                    <td className={td}>{rial(l.result.gross - e.base - e.seniority - e.overtime)}</td>
                    <td className={td}>{rial(e.overtime)}</td>
                    <td className={`${td} font-bold`}>{rial(l.result.gross)}</td>
                    <td className={td}>{rial(d.employeeInsurance)}</td>
                    <td className={td}>{rial(d.tax)}</td>
                    <td className={td}>{rial(l.result.deductions-d.tax-d.employeeInsurance)}</td>
                    <td className={`${td} font-black text-emerald-700 dark:text-emerald-300`}>{rial(l.result.net)}</td>
                  </tr>
                );
              })}
            </Table>
            <div className="flex flex-wrap justify-between gap-3 mt-5">
              <button type="button" onClick={() => setStep(1)} className={btnSecondary}><ChevronRight className="w-4 h-4" aria-hidden="true" />ویرایش جزئیات</button>
              <button type="button" onClick={save} disabled={busy} className={btnMain}><Save className="w-4 h-4" aria-hidden="true" />{busy ? 'در حال ثبت…' : draft.saved ? 'ذخیره اصلاحات' : 'ثبت برای تأیید'}</button>
            </div>
          </Card>
        </>
      )}
      {workshops.loading && step === 0 && <Loading />}
    </div>
  );
}

export default function Page() { return <Suspense fallback={<Loading />}><NewSalary /></Suspense>; }
