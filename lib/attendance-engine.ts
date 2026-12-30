import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import { normalizeDate, timeMinutes, today } from './request-rules';
import { classifyRequest, normalizeWorkPolicy } from './policy-rules';
import type { WorkPolicy } from './types';

type Interval = [number,number];
const count=(a:Interval[])=>a.reduce((s,[x,y])=>s+Math.max(0,y-x),0);
function union(a:Interval[]):Interval[]{const out:Interval[]=[];for(const [s,e]of [...a].sort((x,y)=>x[0]-y[0])){if(e<=s)continue;const last=out[out.length-1];if(last&&s<=last[1])last[1]=Math.max(last[1],e);else out.push([s,e]);}return out;}
const intersect=(a:Interval[],b:Interval[])=>union(a.flatMap(([s,e])=>b.map(([x,y])=>[Math.max(s,x),Math.min(e,y)] as Interval).filter(([x,y])=>y>x)));
export const dayNumber=(s:string)=>Math.floor(new DateObject({date:normalizeDate(s),format:'YYYY-MM-DD',calendar:persian}).toDate().getTime()/86400000);
export function dateDays(from:string,to:string){const d=new DateObject({date:from,format:'YYYY-MM-DD',calendar:persian});const days:string[]=[];for(let i=0;i<1100;i++){const s=d.format('YYYY-MM-DD');if(s>to)break;days.push(s);d.add(1,'day');}return days;}
const weekday=(s:string)=>new DateObject({date:s,format:'YYYY-MM-DD',calendar:persian}).weekDay.index;
const normalizedDay=(s:string)=>s.replace(/[\s‌]/g,'');
const months=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const monthIndex=(value:any)=>months.includes(value)?months.indexOf(value)+1:Number(value);
const weekdays=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنج‌شنبه','جمعه'];
function schedule(shift:any,day:string,holidays:any[]):Interval[]{
 if(!shift||holidays.some(h=>normalizeDate(h.date)===day))return [];
 let config:any={};try{config=JSON.parse(shift.calendarConfigJson||'{}')}catch{}
 const month=Number(day.slice(5,7));
 if(config.seasonalMode==='H1'&&month>6||config.seasonalMode==='H2'&&month<7)return [];
 if(config.seasonalMode==='CUSTOM'){const start=monthIndex(config.seasonalFromMonth),end=monthIndex(config.seasonalToMonth);if(start<=end?month<start||month>end:month<start&&month>end)return [];}
 const name=weekdays[weekday(day)],weekly=config.weeklySchedule?.find((w:any)=>normalizedDay(w.day)===normalizedDay(name));
 if(shift.type==='CUSTOM'){
   if(config.shiftYear&&String(config.shiftYear)!==day.slice(0,4))return [];
   if(Array.isArray(config.customDays)&&!config.customDays.includes(Number(day.slice(8))))return [];
 }else if(weekly ? !weekly.active : !shift.daysOfWeek?.some((s:string)=>normalizedDay(s)===normalizedDay(name)))return [];
 const ranges=[[weekly?.startTime||shift.startTime,weekly?.endTime||shift.endTime],...(weekly?.hasSecond??shift.hasSecondPeriod?[[weekly?.secondStartTime||shift.secondStartTime,weekly?.secondEndTime||shift.secondEndTime]]:[]),...(shift.hasThirdPeriod?[[shift.thirdStartTime,shift.thirdEndTime]]:[])];
 return union(ranges.filter(([a,b])=>a&&b).map(([a,b])=>{const start=timeMinutes(a),end=timeMinutes(b);return [start,end<=start?end+1440:end] as Interval;}));
}
export function dailyAttendance(input:{person:any,shifts:any[],logs:any[],requests:any[],holidays:any[],shiftRevisions?:any[],assignments?:any[],settings:any,policy?:WorkPolicy|null,allPersonnel?:any[],allRequests?:any[]},from:string,to:string){
 const {person,shifts,logs,requests,holidays,settings}=input;
 const policy=input.policy?normalizeWorkPolicy(input.policy):null;
 const allRequests=input.allRequests||requests;
 const ordered=logs.filter(l=>l.personnelId===person.id&&!l.deletedAt).map(l=>({...l,date:normalizeDate(l.date),time:normalizeDate(l.time)})).sort((a,b)=>(a.date+' '+a.time).localeCompare(b.date+' '+b.time));
 const pairs:{start:number,end:number,in:any,out:any}[]=[],incomplete:any[]=[];let pending:any;
 for(const l of ordered){let t:number;try{t=dayNumber(l.date)*1440+timeMinutes(l.time)}catch{incomplete.push(l);continue;}
  if(l.type==='CHECK_IN'){if(pending)incomplete.push(pending.log);pending={log:l,time:t};}
  else if(pending&&t>pending.time&&t-pending.time<=2160){pairs.push({start:pending.time,end:t,in:pending.log,out:l});pending=undefined;}else {if(pending)incomplete.push(pending.log);incomplete.push(l);pending=undefined;}
 }if(pending)incomplete.push(pending.log);
 const isApproved=(r:any)=>['تایید شده','تایید'].includes(r.status);
 const approved=requests.filter(r=>r.personnelId===person.id&&isApproved(r));
 const approvedSwaps=allRequests.filter(r=>isApproved(r)&&classifyRequest(r.type)?.key==='shiftSwap'&&(r.personnelId===person.id||r.swapPersonnelId===person.id));
 const shiftFor=(target:any,day:string)=>{
  const assigned=[...(input.assignments||[])].filter(r=>r.personnelId===target.id&&r.effectiveFrom<=day).sort((a,b)=>b.effectiveFrom.localeCompare(a.effectiveFrom)||(new Date(b.recordedAt||0).getTime()-new Date(a.recordedAt||0).getTime()))[0]?.value||target;
  let result=shifts.find(s=>s.id===assigned.shiftId);
  if(assigned.shiftId)result=[...(input.shiftRevisions||[])].filter(r=>r.shiftId===assigned.shiftId&&r.effectiveFrom<=day).sort((a,b)=>b.effectiveFrom.localeCompare(a.effectiveFrom)||(new Date(b.recordedAt||0).getTime()-new Date(a.recordedAt||0).getTime()))[0]?.value||result;
  if((assigned.shiftStartDate&&normalizeDate(assigned.shiftStartDate)>day)||(assigned.shiftEndDate&&normalizeDate(assigned.shiftEndDate)<day))result=undefined;
  return result;
 };
 let monthlyExtra:Record<string,number>={},yearlyExtra:Record<string,number>={};
 const hasYearlyOtCap=policy?.rules.overtime.yearlyCapMinutes!=null;
 // Include earlier days of the month (or year when a policy caps yearly overtime) so subranges cannot reset caps.
 const calculationFrom=hasYearlyOtCap?from.slice(0,4)+'-01-01':from.slice(0,7)+'-01';
 const rows=dateDays(calculationFrom,to).map(day=>{
  const base=dayNumber(day)*1440;
  let shift=shiftFor(person,day);
  const onDay=approved.filter(r=>normalizeDate(r.startDate)<=day&&normalizeDate(r.endDate||r.startDate)>=day);
  const shiftMove=[...onDay].filter(r=>classifyRequest(r.type)?.key==='shiftMove'&&r.targetShiftId).pop();
  if(shiftMove){const moved=shifts.find(s=>s.id===shiftMove.targetShiftId);if(moved)shift=moved;}
  const swap=[...approvedSwaps].filter(r=>normalizeDate(r.startDate)<=day&&normalizeDate(r.endDate||r.startDate)>=day).pop();
  if(swap){
   const otherId=swap.personnelId===person.id?swap.swapPersonnelId:swap.personnelId;
   const other=(input.allPersonnel||[]).find(p=>p.id===otherId);
   if(other)shift=shiftFor(other,day);
  }
  const personalOff=onDay.some(r=>classifyRequest(r.type)?.key==='offDay');
  const expected=personalOff?[]:schedule(shift,day,holidays),overnight=expected.some(([,e])=>e>1440),lastEnd=expected.length?Math.max(...expected.map(([,e])=>e)):1440;
  const ownPairs=pairs.filter(p=>{const start=p.start-base;return start>=0&&start<1440 || (overnight&&start>=1440&&start<lastEnd);}).filter(p=>{
   const prevDay=new DateObject({date:day,format:'YYYY-MM-DD',calendar:persian}).subtract(1,'day').format('YYYY-MM-DD');
   const prev=schedule(shift,prevDay,holidays);return !(p.start-base<1440 && prev.some(([,e])=>e>1440&&p.start-base<e-1440));
  });
  const actual=union(ownPairs.map(p=>[p.start-base,p.end-base]));
  const inside=intersect(actual,expected),breakTime=Math.max(0,Number(shift?.breakMinutes||0));
  const obligation=Math.max(0,count(expected)-breakTime),presence=Math.max(0,count(actual)-Math.min(breakTime,count(inside))),inShift=Math.max(0,count(inside)-Math.min(breakTime,count(inside)));
  function requestIntervals(type:string){return union(onDay.filter(r=>r.type.includes(type)).flatMap(r=>r.startTime&&r.endTime?[[timeMinutes(r.startTime),timeMinutes(r.endTime)] as Interval]:expected));}
  const leave=requestIntervals('مرخصی'),mission=union([...requestIntervals('ماموریت'),...requestIntervals('مأموریت')]);
  const credit=Math.max(0,count(union([...inside,...intersect(leave,expected),...intersect(mission,expected)]))-count(inside));
  const unpaidIntervals = union([...requestIntervals('بدون حقوق'), ...requestIntervals('بی‌حقوق')]);
  const covered = union([...inside, ...mission]);
  const scheduledUnpaid = intersect(unpaidIntervals, expected);
  const unpaidLeave = count(scheduledUnpaid) - count(intersect(scheduledUnpaid, covered));
  const first=actual[0]?.[0],last=actual[actual.length-1]?.[1];
  const graceDelay=Math.max(0,Number(shift?.allowedDelayMinutes||0)),graceEarly=Math.max(0,Number(shift?.allowedEarlyLeaveMinutes||0)),floating=Math.max(0,Number(shift?.floatingMinutes||0));
  const rawDelay=first!=null&&expected.length?Math.max(0,first-expected[0][0]):0;
  const compensated=Math.min(floating,rawDelay,Math.max(0,(last||0)-lastEnd));
  const earlyCompensated=first!=null&&last!=null&&expected.length?Math.min(Math.max(0,Number(shift?.floatingPreShiftMinutes||0)),Math.max(0,expected[0][0]-first),Math.max(0,lastEnd-last)):0;
  const delay=Math.max(0,rawDelay-graceDelay-compensated),early=last!=null&&expected.length?Math.max(0,lastEnd-last-graceEarly-earlyCompensated):0;
  const extra=Math.max(0,count(actual)-count(inside)-compensated-earlyCompensated);
  const requested=intersect(actual,requestIntervals('اضافه'));
  const requestedOutside=Math.max(0,count(requested)-count(intersect(requested,expected)));
  const explicitManager=onDay.some(r=>r.type.includes('اضافه')&&r.requiresManagerApproval&&r.reviewedBy);
  const month=day.slice(0,7),year=day.slice(0,4),prior=monthlyExtra[month]||0,priorYear=yearlyExtra[year]||0;
  let config:any={};try{config=JSON.parse(shift?.calendarConfigJson||'{}')}catch{}
  const shiftCap=config.dailyOvertimeLimitMinutes==null?Infinity:Math.max(0,Number(config.dailyOvertimeLimitMinutes));
  const policyOtMonth=policy?.rules.overtime.monthlyCapMinutes;
  const policyOtYear=policy?.rules.overtime.yearlyCapMinutes;
  const remainingMonth=Math.max(0,(policyOtMonth==null?Number(settings.monthlyOvertimeHours??100)*60:Math.min(Number(settings.monthlyOvertimeHours??100)*60,policyOtMonth))-prior);
  const remainingYear=policyOtYear==null?Infinity:Math.max(0,policyOtYear-priorYear);
  const allowable=shift?Math.min(extra,shiftCap,Number(settings.dailyOvertimeHours??2)*60,remainingMonth,remainingYear):0;
  const overtime=Math.min(extra,explicitManager?Math.max(allowable,requestedOutside):allowable);monthlyExtra[month]=prior+overtime;yearlyExtra[year]=priorYear+overtime;
  const excused= Math.min(obligation,credit),shortage=day>today()?0:!inside.length ? obligation-excused : Math.max(0,obligation-inShift-excused-Math.min(rawDelay,graceDelay)-compensated-earlyCompensated-(last!=null?Math.min(Math.max(0,lastEnd-last),graceEarly):0));
  const missing=incomplete.filter(l=>l.date===day).length;
  return {hasTraffic:ordered.some(log=>log.date===day),date:day,dayOfWeek:weekdays[weekday(day)],personnelId:person.id,personnelName:`${person.firstName} ${person.lastName}`,personnelCode:person.personnelCode,shiftName:personalOff?'روز تعطیل':shift?.name||'شیفت تخصیص نیافته',presence,inShift,obligation,delay,earlyLeave:early,shortage,excused,extra,overtime,offset:0,mission:Math.min(obligation,count(intersect(mission,expected))),leave:Math.min(obligation,count(intersect(leave,expected))),estehgaghiLeave:Math.min(obligation,count(intersect(requestIntervals('استحقاقی'),expected))),estelajiLeave:Math.min(obligation,count(intersect(requestIntervals('استعلاجی'),expected))),unpaidLeave,workingDays:presence>0?1:0,incomplete:missing,absence:!inside.length&&!excused&&day<=today()?obligation:0,checkIn:ownPairs[0]?.in.time||'',checkOut:ownPairs[ownPairs.length-1]?.out.time||''};
 });
 // Apply monthly offset (تهاتر): manual approved requests first, then automatic mode up to monthly cap.
 const monthsSet=Array.from(new Set(rows.map(r=>r.date.slice(0,7))));
 for(const month of monthsSet){
  const monthRows=rows.filter(r=>r.date.startsWith(month));
  const offsetRule=policy?.rules.offset.byYear[month.slice(0,4)];
  const cap=offsetRule?.monthlyCapMinutes==null?Infinity:Math.max(0,offsetRule.monthlyCapMinutes);
  let remainingCap=cap;
  const applyAmount=(targetMinutes:number,preferDay?:string)=>{
   const left=Math.min(targetMinutes,remainingCap);
   if(left<=0)return;
   const shortagePool=monthRows.reduce((s,r)=>s+r.shortage,0);
   const extraPool=monthRows.reduce((s,r)=>s+r.extra,0);
   const usable=Math.min(left,shortagePool,extraPool);
   if(usable<=0)return;
   let sLeft=usable,eLeft=usable;
   const sOrder=preferDay?[...monthRows.filter(r=>r.date===preferDay),...monthRows.filter(r=>r.date!==preferDay)]:monthRows;
   for(const r of sOrder){if(sLeft<=0)break;const take=Math.min(r.shortage,sLeft);r.shortage-=take;r.offset+=take;sLeft-=take;}
   for(const r of monthRows){if(eLeft<=0)break;const take=Math.min(r.extra,eLeft);r.extra-=take;if(r.overtime>r.extra)r.overtime=r.extra;eLeft-=take;}
   remainingCap-=usable;
  };
  for(const req of approved.filter(r=>classifyRequest(r.type)?.key==='offset'&&normalizeDate(r.startDate).startsWith(month))){
   const mins=req.durationMinutes!=null?Math.max(0,req.durationMinutes):req.startTime&&req.endTime?Math.max(0,timeMinutes(req.endTime)-timeMinutes(req.startTime)):0;
   applyAmount(mins,normalizeDate(req.startDate));
  }
  if(offsetRule?.autoOffsetEnabled)applyAmount(remainingCap);
 }
 return rows.filter(r=>r.date>=from);
}
export function totalAttendance(rows:ReturnType<typeof dailyAttendance>){const keys=['presence','inShift','obligation','delay','earlyLeave','shortage','extra','overtime','offset','mission','leave','estehgaghiLeave','estelajiLeave','unpaidLeave','workingDays','incomplete','absence'] as const;return Object.fromEntries(keys.map(k=>[k,rows.reduce((sum,r)=>sum+r[k],0)])) as Record<typeof keys[number],number>;}

const hoursPerWorkday = 7.33;

export function summarizeWorkDays(
 rows: ReadonlyArray<{date:string; dayOfWeek:string; presence:number; obligation?:number; excused?:number}>,
 holidays: ReadonlyArray<{date:string}>,
) {
 const asOf = today();
 const holidayDates = new Set(holidays.map(({date}) => normalizeDate(date)));
 const months = new Map<string,{calendarDays:number; scheduledDays:number; elapsedDays:number; presence:number; excused:number; hasObligation:boolean}>();
 for (const row of rows) {
  const key = row.date.slice(0,7);
  const month = months.get(key) ?? {calendarDays:0,scheduledDays:0,elapsedDays:0,presence:0,excused:0,hasObligation:false};
  month.calendarDays++;
  month.presence += row.presence;
  if (row.dayOfWeek !== 'جمعه' && !holidayDates.has(row.date)) {
   month.scheduledDays++;
   if (row.date <= asOf) {
    month.elapsedDays++;
    month.excused += row.excused ?? 0;
    month.hasObligation ||= (row.obligation ?? 0) > 0;
   }
  }
  months.set(key,month);
 }
 const minutesPerDay = hoursPerWorkday * 60;
 return Array.from(months.values()).reduce((total,month) => {
  const threshold = Math.ceil(month.scheduledDays * minutesPerDay);
  if (month.scheduledDays > 0 && month.presence >= threshold) total.equivalentDays += month.calendarDays;
  else total.equivalentDays += month.presence / minutesPerDay;
  if (month.hasObligation) {
   total.shortage += Math.max(0, Math.ceil(month.elapsedDays * minutesPerDay) - month.presence - month.excused);
  }
  return total;
 },{equivalentDays:0,shortage:0});
}

export function reportDay(row: ReturnType<typeof dailyAttendance>[number]) {
 const absence = row.absence ? row.shortage : 0;
 return {
  ...row,
  combinedShortage: row.shortage,
  shortage: row.shortage - absence,
  absence,
  extra: Math.max(0, row.extra - row.overtime),
 };
}

// A complete absence and a short shift are separate columns in the work report.
export function workReportMetrics(rows: ReturnType<typeof dailyAttendance>) {
 let shortage = 0, absence = 0, extra = 0, workingDays = 0;
 for (const row of rows) {
  if (row.presence > 0) workingDays++;
  if (row.absence) absence += row.shortage;
  else shortage += row.shortage;
  extra += Math.max(0, row.extra - row.overtime);
 }
 return { shortage, absence, extra, workingDays };
}

export function payrollAttendance(rows: ReturnType<typeof dailyAttendance>) {
 const metrics = workReportMetrics(rows);
 let unpaidDays = 0, shortageMinutes = metrics.shortage, overtimeMinutes = 0;
 for (const row of rows) {
  overtimeMinutes += row.overtime;
  if (row.incomplete) {
   if (!row.absence) shortageMinutes -= row.shortage;
   continue;
  }
  if (!row.obligation) continue;
  const unpaid = Math.min(row.excused, row.unpaidLeave);
  if ((row.absence && row.shortage === row.obligation) || unpaid >= row.obligation) unpaidDays++;
  else shortageMinutes += unpaid + (row.absence ? row.shortage : 0);
 }
 const allAbsent = unpaidDays > 0 && rows.every(row => !row.presence && !row.incomplete &&
  (!row.obligation || row.shortage === row.obligation || row.unpaidLeave >= row.obligation));
 return { workDays: allAbsent ? 0 : rows.length - unpaidDays, overtimeHours: overtimeMinutes / 60, shortageMinutes };
}
