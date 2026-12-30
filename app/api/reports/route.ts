import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import { NextResponse } from 'next/server';
import { requireAccess,allowed,inScope } from '@/lib/auth';
import { attendanceSource } from '@/lib/attendance-source';
import { dataStore } from '@/lib/store';
import { reportDay,workReportMetrics,summarizeWorkDays,totalAttendance,dayNumber } from '@/lib/attendance-engine';

import { normalizeDate,validDate,currentMonthRange } from '@/lib/request-rules';
export async function GET(req:Request){
 const actor=await requireAccess();if(actor instanceof NextResponse)return actor;
 try{
 const q=new URL(req.url).searchParams,range=currentMonthRange(),from=normalizeDate(q.get('from')||range.from),to=normalizeDate(q.get('to')||range.to);
 if(!validDate(from)||!validDate(to)||to<from||dayNumber(to)-dayNumber(from)>1099)return NextResponse.json({success:false,error:'بازهٔ معتبر تا سه سال انتخاب کنید.'},{status:400});
 const allPeople=await dataStore.getPersonnel();
 let people=allPeople.filter(p=>inScope(actor,p));
 if(!allowed(actor,'reports'))people=people.filter(p=>p.id===actor.personnelId);
 if(q.get('personnelId'))people=people.filter(p=>p.id===q.get('personnelId'));
 if(q.get('groupId'))people=people.filter(p=>p.groupId===q.get('groupId'));
 const {logs,requests,holidays,forPerson}=await attendanceSource(allPeople);
 const workSummary=['work-summary','traffic'].includes(q.get('mode') || '');
 const summaries=people.map(person=>{
  const {rows,policy}=forPerson(person,from,to);
  const totals=totalAttendance(rows);
  const work=summarizeWorkDays(rows,holidays);
  return {id:person.id,name:`${person.firstName} ${person.lastName}`,code:person.personnelCode,
   totals:{...totals,equivalentDays:work.equivalentDays,combinedShortage:totals.shortage,...(workSummary?workReportMetrics(rows):{})},
   rows:workSummary ? rows.map(reportDay) : rows,policy};
 });
 const ids=new Set(people.map(p=>p.id));
 if(['leaves','leave-details'].includes(q.get('mode')||'')){
  for(const summary of summaries){
   const person=people.find(p=>p.id===summary.id)!,year=to.slice(0,4),month=to.slice(0,7),date=new DateObject({date:to,format:'YYYY-MM-DD',calendar:persian});
   const yearly=forPerson(person,year+'-01-01',new DateObject(date).toLastOfYear().format('YYYY-MM-DD')).rows;
   const monthly = yearly.filter(row => row.date.startsWith(month));
   const used = (days: typeof yearly) => totalAttendance(days).estehgaghiLeave;
   const policy = summary.policy;
   const monthlyUsed = used(monthly), yearlyUsed = used(yearly);
   const monthlyRemaining = policy ? policy.monthlyLeaveCapHours*60 + policy.monthlyLeaveCapMinutes - monthlyUsed : null;
   const yearlyRemaining = policy ? policy.yearlyLeaveCapHours*60 + policy.yearlyLeaveCapMinutes - yearlyUsed : null;
   const count = (period:string) => requests.filter(r => r.personnelId===summary.id &&
    ['تایید شده','تایید'].includes(r.status) && r.type.includes('استحقاقی') &&
    normalizeDate(r.startDate).slice(0,period.length)<=period &&
    normalizeDate(r.endDate||r.startDate).slice(0,period.length)>=period).length;
   Object.assign(summary.totals,{monthlyUsed,yearlyUsed,monthlyRemaining,yearlyRemaining,
    monthlyCount:count(month),yearlyCount:count(year)});
   Object.assign(summary,{balances:{year,month,monthlyUsed,yearlyUsed}});
  }
 }
 const leaves=requests.filter(r=>ids.has(r.personnelId)&&r.type.includes('مرخصی')&&normalizeDate(r.startDate)<=to&&normalizeDate(r.endDate||r.startDate)>=from);
 return NextResponse.json({success:true,data:{from,to,summaries,trafficRows:summaries.flatMap(s=>s.rows.filter(r=>r.hasTraffic)).sort((a,b)=>a.date.localeCompare(b.date)||a.personnelName.localeCompare(b.personnelName)),leaves,rawLogs:logs.filter(l=>ids.has(l.personnelId)&&normalizeDate(l.date)>=from&&normalizeDate(l.date)<=to).sort((a,b)=>(normalizeDate(a.date)+' '+a.time).localeCompare(normalizeDate(b.date)+' '+b.time)),canEdit:actor.systemAdmin}},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({success:false,error:'ساخت گزارش از پایگاه داده ناموفق بود.'},{status:503});}
}
