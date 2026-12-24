import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import { NextResponse } from 'next/server';
import { requireAccess,allowed,inScope } from '@/lib/auth';
import { database } from '@/lib/database';
import { dataStore } from '@/lib/store';
import { dailyAttendance,summarizeWorkDays,totalAttendance,dayNumber } from '@/lib/attendance-engine';
import { normalizeWorkPolicy } from '@/lib/policy-rules';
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
 const [logs,requests,shifts,holidays,settings,rawPolicies,shiftRevisions,assignments]=await Promise.all([dataStore.getAttendanceLogs(),dataStore.getRequests(),dataStore.getShifts(),dataStore.getHolidays(),dataStore.getRequestSettings(),dataStore.getWorkPolicies(),database().shiftRevision.findMany(),database().shiftAssignmentRevision.findMany()]);
 const policies=rawPolicies.map(normalizeWorkPolicy);
 const workSummary=q.get('mode')==='work-summary';
 const summaries=people.map(person=>{const policy=policies.find(p=>p.id===person.workPolicyId)||null;const rows=dailyAttendance({person,logs,requests,shifts,holidays,settings,shiftRevisions,assignments,policy,allPersonnel:allPeople,allRequests:requests},from,to);const work=summarizeWorkDays(rows,holidays);return {id:person.id,name:`${person.firstName} ${person.lastName}`,code:person.personnelCode,totals:{...totalAttendance(rows),equivalentDays:work.equivalentDays,...(workSummary?{shortage:work.shortage}:{})},rows,policy};});
 const ids=new Set(people.map(p=>p.id));
 if(['leaves','leave-details'].includes(q.get('mode')||'')){
  for(const summary of summaries){
   const person=people.find(p=>p.id===summary.id)!,year=to.slice(0,4),month=to.slice(0,7),date=new DateObject({date:to,format:'YYYY-MM-DD',calendar:persian});
   const yearly=dailyAttendance({person,logs,requests,shifts,holidays,settings,shiftRevisions,assignments,policy:summary.policy,allPersonnel:allPeople,allRequests:requests},year+'-01-01',new DateObject(date).toLastOfYear().format('YYYY-MM-DD'));
   (summary as any).balances={year,month,yearlyUsed:totalAttendance(yearly).leave,monthlyUsed:totalAttendance(yearly.filter(r=>r.date.startsWith(month))).leave};
  }
 }
 const leaves=requests.filter(r=>ids.has(r.personnelId)&&r.type.includes('مرخصی')&&normalizeDate(r.startDate)<=to&&normalizeDate(r.endDate||r.startDate)>=from);
 return NextResponse.json({success:true,data:{from,to,summaries,trafficRows:summaries.flatMap(s=>s.rows.filter(r=>r.hasTraffic)).sort((a,b)=>a.date.localeCompare(b.date)||a.personnelName.localeCompare(b.personnelName)),leaves,rawLogs:logs.filter(l=>ids.has(l.personnelId)&&normalizeDate(l.date)>=from&&normalizeDate(l.date)<=to).sort((a,b)=>(normalizeDate(a.date)+' '+a.time).localeCompare(normalizeDate(b.date)+' '+b.time)),canEdit:actor.systemAdmin}},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({success:false,error:'ساخت گزارش از پایگاه داده ناموفق بود.'},{status:503});}
}
