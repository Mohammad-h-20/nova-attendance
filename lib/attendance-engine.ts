import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import { normalizeDate, timeMinutes, today } from './request-rules';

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
export function dailyAttendance(input:{person:any,shifts:any[],logs:any[],requests:any[],holidays:any[],shiftRevisions?:any[],assignments?:any[],settings:any},from:string,to:string){
 const {person,shifts,logs,requests,holidays,settings}=input;
 const ordered=logs.filter(l=>l.personnelId===person.id&&!l.deletedAt).map(l=>({...l,date:normalizeDate(l.date),time:normalizeDate(l.time)})).sort((a,b)=>(a.date+' '+a.time).localeCompare(b.date+' '+b.time));
 const pairs:{start:number,end:number,in:any,out:any}[]=[],incomplete:any[]=[];let pending:any;
 for(const l of ordered){let t:number;try{t=dayNumber(l.date)*1440+timeMinutes(l.time)}catch{incomplete.push(l);continue;}
  if(l.type==='CHECK_IN'){if(pending)incomplete.push(pending.log);pending={log:l,time:t};}
  else if(pending&&t>pending.time&&t-pending.time<=2160){pairs.push({start:pending.time,end:t,in:pending.log,out:l});pending=undefined;}else {if(pending)incomplete.push(pending.log);incomplete.push(l);pending=undefined;}
 }if(pending)incomplete.push(pending.log);
 const approved=requests.filter(r=>r.personnelId===person.id&&['تایید شده','تایید'].includes(r.status));
 let monthlyExtra:Record<string,number>={};
 // Include earlier days of the month so a subrange cannot reset the monthly overtime cap.
 const calculationFrom=from.slice(0,7)+'-01';
 const rows=dateDays(calculationFrom,to).map(day=>{
   const base=dayNumber(day)*1440;
   const assigned=[...(input.assignments||[])].filter(r=>r.personnelId===person.id&&r.effectiveFrom<=day).sort((a,b)=>b.effectiveFrom.localeCompare(a.effectiveFrom)||(new Date(b.recordedAt||0).getTime()-new Date(a.recordedAt||0).getTime()))[0]?.value||person;
   let shift=shifts.find(s=>s.id===assigned.shiftId);
   if(assigned.shiftId)shift=[...(input.shiftRevisions||[])].filter(r=>r.shiftId===assigned.shiftId&&r.effectiveFrom<=day).sort((a,b)=>b.effectiveFrom.localeCompare(a.effectiveFrom)||(new Date(b.recordedAt||0).getTime()-new Date(a.recordedAt||0).getTime()))[0]?.value||shift;
   if((assigned.shiftStartDate&&normalizeDate(assigned.shiftStartDate)>day)||(assigned.shiftEndDate&&normalizeDate(assigned.shiftEndDate)<day))shift=undefined;
   const expected=schedule(shift,day,holidays),overnight=expected.some(([,e])=>e>1440),lastEnd=expected.length?Math.max(...expected.map(([,e])=>e)):1440;
   const ownPairs=pairs.filter(p=>{const start=p.start-base;return start>=0&&start<1440 || (overnight&&start>=1440&&start<lastEnd);}).filter(p=>{
    const prevDay=new DateObject({date:day,format:'YYYY-MM-DD',calendar:persian}).subtract(1,'day').format('YYYY-MM-DD');
    const prev=schedule(shift,prevDay,holidays);return !(p.start-base<1440 && prev.some(([,e])=>e>1440&&p.start-base<e-1440));
   });
   const actual=union(ownPairs.map(p=>[p.start-base,p.end-base]));
   const inside=intersect(actual,expected),breakTime=Math.max(0,Number(shift?.breakMinutes||0));
   const obligation=Math.max(0,count(expected)-breakTime),presence=Math.max(0,count(actual)-Math.min(breakTime,count(inside))),inShift=Math.max(0,count(inside)-Math.min(breakTime,count(inside)));
   const onDay=approved.filter(r=>normalizeDate(r.startDate)<=day&&normalizeDate(r.endDate||r.startDate)>=day);
   function requestIntervals(type:string){return union(onDay.filter(r=>r.type.includes(type)).flatMap(r=>r.startTime&&r.endTime?[[timeMinutes(r.startTime),timeMinutes(r.endTime)] as Interval]:expected));}
   const leave=requestIntervals('مرخصی'),mission=requestIntervals('ماموریت');
   const credit=Math.max(0,count(union([...inside,...intersect(leave,expected),...intersect(mission,expected)]))-count(inside));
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
   const month=day.slice(0,7),prior=monthlyExtra[month]||0;
   let config:any={};try{config=JSON.parse(shift?.calendarConfigJson||'{}')}catch{}
   const shiftCap=config.dailyOvertimeLimitMinutes==null?Infinity:Math.max(0,Number(config.dailyOvertimeLimitMinutes));
   const allowable=shift?Math.min(extra,shiftCap,Number(settings.dailyOvertimeHours??2)*60,Math.max(0,Number(settings.monthlyOvertimeHours??100)*60-prior)):0;
   const overtime=Math.min(extra,explicitManager?Math.max(allowable,requestedOutside):allowable);monthlyExtra[month]=prior+overtime;
   const excused= Math.min(obligation,credit),shortage=day>today()?0:Math.max(0,obligation-inShift-excused-Math.min(rawDelay,graceDelay)-compensated-earlyCompensated-(last!=null?Math.min(Math.max(0,lastEnd-last),graceEarly):0));
   const missing=incomplete.filter(l=>l.date===day).length;
   return {hasTraffic:ordered.some(log=>log.date===day),date:day,dayOfWeek:weekdays[weekday(day)],personnelId:person.id,personnelName:`${person.firstName} ${person.lastName}`,personnelCode:person.personnelCode,shiftName:shift?.name||'شیفت تخصیص نیافته',presence,inShift,obligation,delay,earlyLeave:early,shortage,extra,overtime,mission:Math.min(obligation,count(intersect(mission,expected))),leave:Math.min(obligation,count(intersect(leave,expected))),estehgaghiLeave:count(intersect(requestIntervals('استحقاقی'),expected)),estelajiLeave:count(intersect(requestIntervals('استعلاجی'),expected)),unpaidLeave:count(intersect(requestIntervals('بدون حقوق'),expected)),workingDays:presence>0?1:0,incomplete:missing,absence:!actual.length&&!excused&&day<=today()?obligation:0,checkIn:ownPairs[0]?.in.time||'',checkOut:ownPairs[ownPairs.length-1]?.out.time||''};
 });
 return rows.filter(r=>r.date>=from);
}
export function totalAttendance(rows:ReturnType<typeof dailyAttendance>){const keys=['presence','inShift','obligation','delay','earlyLeave','shortage','extra','overtime','mission','leave','estehgaghiLeave','estelajiLeave','unpaidLeave','workingDays','incomplete','absence'] as const;return Object.fromEntries(keys.map(k=>[k,rows.reduce((sum,r)=>sum+r[k],0)])) as Record<typeof keys[number],number>;}

const minutesPerWorkday = 7 * 60 + 20;

export function equivalentWorkDays(
 rows: ReadonlyArray<{date:string; dayOfWeek:string; presence:number}>,
 holidays: ReadonlyArray<{date:string}>,
) {
 const holidayDates = new Set(holidays.map(({date}) => normalizeDate(date)));
 const months = new Map<string,{calendarDays:number; requiredMinutes:number; presence:number}>();
 for (const row of rows) {
  const key = row.date.slice(0,7);
  const month = months.get(key) ?? {calendarDays:0,requiredMinutes:0,presence:0};
  month.calendarDays++;
  month.presence += row.presence;
  if (row.dayOfWeek !== 'جمعه' && !holidayDates.has(row.date)) month.requiredMinutes += minutesPerWorkday;
  months.set(key,month);
 }
 return Array.from(months.values()).reduce((total,month) => {
  if (month.presence <= 0) return total;
  if (month.requiredMinutes > 0 && month.presence >= month.requiredMinutes) return total + month.calendarDays;
  return total + month.presence / minutesPerWorkday;
 },0);
}