'use client';
import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Users, Search, FileSignature, UserPlus, Stamp, Save } from 'lucide-react';
import { PageHeader, Card, Table, td, Empty, Loading, Notice, Modal, Field, MoneyInput, WorkshopSelect, PersianDate, LinkButton, btnMain, btnSecondary, btnIcon, api, useApi, useWorkshops } from '@/components/payroll/ui';
import { payrollDetailFields, salaryFields, rial } from '@/lib/payroll';

type Salary = Record<string, number | ''>;
interface Row { id: string; firstName: string; lastName: string; personnelCode: string; nationalCode: string; phone: string; jobTitle: string; status: string; groupName: string | null; profile: any }
const blankSalary = (): Salary => Object.fromEntries(salaryFields.map(([k]) => [k, ''])) as Salary;

function PersonnelPayroll() {
  const params = useSearchParams(), router = useRouter();
  async function importDecrees(file:File) {
    try {
      const XLSX=await import('xlsx');
      const book=XLSX.read(await file.arrayBuffer());
      const importRows=XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]],{raw:false});
      if(!confirm('کارگاه و مبالغ حکم برای '+importRows.length+' ردیف ثبت شود؟')) return;
      await api('/api/payroll/profiles',{method:'PUT',body:{importRows}});
      saved('احکام حقوقی ثبت شدند.');
    } catch(e:any) {setMessage({tone:'error',text:e.message})}
  }
  async function exportDecrees() {
    const XLSX=await import('xlsx');
    const book=XLSX.utils.book_new();
    const rows=list.map(person=>({
      'کد پرسنلی':person.personnelCode,'کد کارگاه':workshops.data.find(w=>w.id===person.profile?.workshopId)?.code??'',
      ...Object.fromEntries(salaryFields.map(([key,label])=>[label,person.profile?.[key]??'']))
    }));
    XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet(rows),'احکام');
    XLSX.writeFile(book,'decrees.xlsx');
  }
  const groupMode = params.get('group') === '1';
  const workshops = useWorkshops();
  const [filter, setFilter] = useState('');
  const people = useApi<Row[]>(`/api/payroll/profiles${filter ? `?workshopId=${filter}` : ''}`, []);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<Row | null>(null);
  const [groupOpen, setGroupOpen] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const workshopName = (id?: string | null) => workshops.data.find(w => w.id === id)?.name;
  const list = useMemo(() => {
    const q = query.trim();
    return people.data.filter(p => !q || `${p.firstName} ${p.lastName} ${p.personnelCode} ${p.nationalCode}`.includes(q));
  }, [people.data, query]);
  useEffect(() => setSelected(new Set()), [filter, groupMode]);
  const toggle = (id: string) => setSelected(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allChecked = list.length > 0 && list.every(p => selected.has(p.id));
  const saved = (text: string) => { setMessage({ tone: 'success', text }); setEditing(null); setGroupOpen(false); setSelected(new Set()); people.reload(); workshops.reload(); };

  return (
    <div className="space-y-6">
      <PageHeader section="پرسنل" title={groupMode ? 'ثبت حکم حقوقی گروهی' : 'لیست پرسنل و احکام حقوقی'} icon={Users}
        description="پرسنل از سامانه حضور و غیاب خوانده می‌شوند؛ در اینجا کارگاه، مزد و مزایا و اطلاعات بیمه‌ای هر نفر را تعیین کنید."
        actions={<>
          {groupMode ? <button type="button" onClick={() => router.push('/payroll/personnel')} className={btnSecondary}>بازگشت به لیست</button>
            : <button type="button" onClick={() => router.push('/payroll/personnel?group=1')} className={btnSecondary}><Stamp className="w-4 h-4" aria-hidden="true" />ثبت حکم حقوقی گروهی</button>}
          <button type="button" className={btnSecondary} disabled={!list.length} onClick={exportDecrees}>الگوی احکام</button>
          <label className={btnSecondary+' cursor-pointer focus-within:ring-2'}>ورود احکام از اکسل<input type="file" className="sr-only" accept=".xlsx" onChange={e=>{const file=e.target.files?.[0]; if(file) void importDecrees(file); e.target.value=''}}/></label>
          <LinkButton href="/dashboard/personnel/new"  primary><UserPlus className="w-4 h-4" aria-hidden="true" />ثبت پرسنل جدید</LinkButton>
        </>} />
      {(message || people.error) && <Notice tone={message?.tone || 'error'}>{message?.text || people.error}</Notice>}
      {groupMode && <Notice>پرسنل مورد نظر را تیک بزنید و «ثبت حکم برای انتخاب‌شده‌ها» را بزنید. فقط مبالغی که پر کنید روی پرونده‌ها اعمال می‌شود.</Notice>}
      {!workshops.loading && workshops.data.length === 0 && <Notice tone="warn">ابتدا یک کارگاه ثبت کنید. <Link href="/payroll/workshops/new" className="font-black underline">ثبت کارگاه</Link></Notice>}

      <Card>
        <div className="flex flex-col md:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden="true" />
            <input type="search" aria-label="جستجوی پرسنل" placeholder="جستجو با نام، کد پرسنلی یا کد ملی" value={query} onChange={e => setQuery(e.target.value)} className="form-control pr-10" />
          </div>
          <div className="md:w-72">
            <select aria-label="فیلتر کارگاه" value={filter} onChange={e => setFilter(e.target.value)} className="form-control font-bold">
              <option value="">همه پرسنل</option>
              <option value="none">بدون کارگاه / بدون حکم</option>
              {workshops.data.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          {groupMode && <button type="button" disabled={!selected.size} onClick={() => setGroupOpen(true)} className={btnMain}><Stamp className="w-4 h-4" aria-hidden="true" />ثبت حکم برای {selected.size.toLocaleString('fa-IR')} نفر</button>}
        </div>
        {people.loading ? <Loading /> : list.length === 0 ? <Empty title="پرسنلی یافت نشد">پرسنل را از بخش حضور و غیاب ثبت کنید یا فیلتر را تغییر دهید.</Empty> : (
          <Table head={[
            ...(groupMode ? [<input key="all" type="checkbox" aria-label="انتخاب همه" checked={allChecked} onChange={() => setSelected(allChecked ? new Set() : new Set(list.map(p => p.id)))} className="w-4 h-4 accent-purple-700" />] : []),
            '#', 'وضعیت', 'کد پرسنلی', 'نام و نام خانوادگی', 'کد ملی', 'کارگاه', 'مزد روزانه', 'عملیات']}>
            {list.map((p, i) => (
              <tr key={p.id} className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${selected.has(p.id) ? 'bg-purple-50/60 dark:bg-purple-950/30' : ''}`}>
                {groupMode && <td className={td}><input type="checkbox" aria-label={`انتخاب ${p.firstName} ${p.lastName}`} checked={selected.has(p.id)} onChange={() => toggle(p.id)} className="w-4 h-4 accent-purple-700" /></td>}
                <td className={td}>{i + 1}</td>
                <td className={td}><span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold ${p.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>{p.status === 'ACTIVE' ? 'فعال' : 'غیرفعال'}</span></td>
                <td className={`${td} font-bold`}>{p.personnelCode}</td>
                <td className={`${td} font-bold`}>{p.firstName} {p.lastName}<span className="block text-[11px] font-normal text-slate-500 mt-0.5">{p.jobTitle}</span></td>
                <td className={td}>{p.nationalCode}</td>
                <td className={td}>{workshopName(p.profile?.workshopId) || <span className="text-amber-600 dark:text-amber-400 font-bold">تعیین نشده</span>}</td>
                <td className={td}>{p.profile?.dailyWage ? `${rial(p.profile.dailyWage)} ریال` : '—'}</td>
                <td className={td}><button type="button" onClick={() => setEditing(p)} className={btnIcon} aria-label={`پرونده حقوقی ${p.firstName} ${p.lastName}`} title="پرونده حقوقی و حکم"><FileSignature className="w-4 h-4" /></button></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {editing && <ProfileModal row={editing} workshops={workshops.data} onClose={() => setEditing(null)} onSaved={() => saved(`پرونده حقوقی ${editing.firstName} ${editing.lastName} ذخیره شد.`)} />}
      {groupOpen && <GroupModal ids={Array.from(selected)} workshops={workshops.data} onClose={() => setGroupOpen(false)} onSaved={n => saved(`حکم حقوقی برای ${n.toLocaleString('fa-IR')} نفر ثبت شد.`)} />}
    </div>
  );
}

function SalaryInputs({ salary, setSalary }: { salary: Salary; setSalary: (s: Salary) => void }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {salaryFields.map(([key, label]) => <Field key={key} label={label}>{id => <MoneyInput id={id} value={salary[key]} onChange={v => setSalary({ ...salary, [key]: v })} />}</Field>)}
    </div>
  );
}

function ProfileModal({ row, workshops, onClose, onSaved }: { row: Row; workshops: any[]; onClose: () => void; onSaved: () => void }) {
  const p = row.profile || {};
  const [workshopId, setWorkshopId] = useState<string>(p.workshopId || '');
  const [salary, setSalary] = useState<Salary>(() => Object.fromEntries(salaryFields.map(([k]) => [k, p[k] ?? ''])) as Salary);
  const [details, setDetails] = useState<Record<string, string>>(() => ({ ...(p.details || {}) }));
  const [tab, setTab] = useState<'salary' | 'details'>('salary');
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api('/api/payroll/profiles', { method: 'PUT', body: { personnelIds: [row.id], workshopId: workshopId || null, salary, details } }); onSaved(); }
    catch (err: any) { setError(err.message); setBusy(false); }
  };
  const tabClass = (t: string) => `px-4 py-2 rounded-xl text-xs font-bold transition-colors ${tab === t ? 'bg-surface dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`;
  return (
    <Modal title={`پرونده حقوقی ${row.firstName} ${row.lastName}`} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-5">
        {error && <Notice tone="error">{error}</Notice>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 text-xs">
          <div><span className="text-slate-500">کد پرسنلی: </span><b>{row.personnelCode}</b></div>
          <div><span className="text-slate-500">کد ملی: </span><b>{row.nationalCode}</b></div>
          <div><span className="text-slate-500">موبایل: </span><b>{row.phone}</b></div>
        </div>
        <Field label="کارگاه" required>{id => <WorkshopSelect id={id} workshops={workshops} value={workshopId} onChange={setWorkshopId} required />}</Field>
        <div role="tablist" aria-label="بخش‌های پرونده" className="inline-flex gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800">
          <button type="button" role="tab" aria-selected={tab === 'salary'} onClick={() => setTab('salary')} className={tabClass('salary')}>حکم حقوقی</button>
          <button type="button" role="tab" aria-selected={tab === 'details'} onClick={() => setTab('details')} className={tabClass('details')}>اطلاعات بیمه و استخدام</button>
        </div>
        {tab === 'salary' ? <SalaryInputs salary={salary} setSalary={setSalary} /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {payrollDetailFields.map(([key, label, options]) => (
              <Field key={key} label={label} className={key === 'address' ? 'sm:col-span-2 lg:col-span-3' : ''}>
                {id => options ? (
                  <select id={id} value={details[key] || ''} onChange={e => setDetails({ ...details, [key]: e.target.value })} className="form-control"><option value="">انتخاب کنید</option>{options.map(o => <option key={o}>{o}</option>)}</select>
                ) : key.endsWith('Date') ? <PersianDate id={id} value={details[key] || ''} onChange={v => setDetails({ ...details, [key]: v })} />
                  : <input id={id} maxLength={key === 'address' ? 400 : 100} value={details[key] || ''} onChange={e => setDetails({ ...details, [key]: e.target.value })} className="form-control" />}
              </Field>
            ))}
          </div>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={btnSecondary}>انصراف</button>
          <button type="submit" disabled={busy} className={btnMain}><Save className="w-4 h-4" aria-hidden="true" />{busy ? 'در حال ذخیره…' : 'ذخیره پرونده'}</button>
        </div>
      </form>
    </Modal>
  );
}

function GroupModal({ ids, workshops, onClose, onSaved }: { ids: string[]; workshops: any[]; onClose: () => void; onSaved: (n: number) => void }) {
  const [workshopId, setWorkshopId] = useState('');
  const [salary, setSalary] = useState<Salary>(blankSalary);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try { const r = await api<{ updated: number }>('/api/payroll/profiles', { method: 'PUT', body: { personnelIds: ids, ...(workshopId ? { workshopId } : {}), salary } }); onSaved(r.updated); }
    catch (err: any) { setError(err.message); setBusy(false); }
  };
  return (
    <Modal title={`حکم حقوقی گروهی برای ${ids.length.toLocaleString('fa-IR')} نفر`} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-5">
        {error && <Notice tone="error">{error}</Notice>}
        <Field label="انتقال به کارگاه" hint="خالی بماند تا کارگاه فعلی هر نفر حفظ شود.">{id => <WorkshopSelect id={id} workshops={workshops} value={workshopId} onChange={setWorkshopId} allowAll="بدون تغییر" />}</Field>
        <SalaryInputs salary={salary} setSalary={setSalary} />
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={btnSecondary}>انصراف</button>
          <button type="submit" disabled={busy} className={btnMain}><Stamp className="w-4 h-4" aria-hidden="true" />{busy ? 'در حال ثبت…' : 'ثبت حکم گروهی'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Page() { return <Suspense fallback={<Loading />}><PersonnelPayroll /></Suspense>; }
