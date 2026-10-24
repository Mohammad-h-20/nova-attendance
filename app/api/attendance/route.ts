import { NextResponse } from 'next/server';
import { parseWorkplaceQr } from '@/lib/workplace-qr';
import { requireAccess,allowed,inScope,checkOrigin } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { dataStore } from '@/lib/store';
import { database,transaction } from '@/lib/database';
import { normalizeDate,validDate,timeMinutes,today } from '@/lib/request-rules';
export async function GET(req:Request){
 const actor=await requireAccess();if(actor instanceof NextResponse)return actor;
 const denied=await requireActiveLicense();if(denied)return denied;
 try{const q=new URL(req.url).searchParams;const permitted=new Set((await dataStore.getPersonnel()).filter(p=>inScope(actor,p)).map(p=>p.id));let logs=(await dataStore.getAttendanceLogs()).filter(l=>permitted.has(l.personnelId));
 if(!allowed(actor,'attendance')&&!allowed(actor,'reports'))logs=logs.filter(l=>l.personnelId===actor.personnelId);
 if(q.get('date'))logs=logs.filter(l=>normalizeDate(l.date)===normalizeDate(q.get('date')));
 if(q.get('personnelId'))logs=logs.filter(l=>l.personnelId===q.get('personnelId'));
 logs.sort((a,b)=>(normalizeDate(a.date)+' '+a.time).localeCompare(normalizeDate(b.date)+' '+b.time));
 return NextResponse.json({success:true,data:logs},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({success:false,error:'دریافت ترددها ناموفق بود.'},{status:503});}
}
export async function POST(req:Request){
 const actor=await requireAccess();if(actor instanceof NextResponse)return actor;
 if(!checkOrigin(req))return NextResponse.json({success:false},{status:403});
 const denied=await requireActiveLicense();if(denied)return denied;
 try{
 const body=await req.json(),target=(await dataStore.getPersonnel()).find(p=>p.id===(actor.systemAdmin?body.personnelId:actor.personnelId));
 if(!target||target.status!=='ACTIVE')throw Error('پرسنل فعال یافت نشد.');
 if(body.personnelId&&body.personnelId!==target.id)throw Error('ثبت تردد برای شخص دیگر مجاز نیست.');
 if(!['CHECK_IN','CHECK_OUT'].includes(body.type))throw Error('نوع تردد معتبر نیست.');
 if(body.qrCode!==undefined&&(typeof body.qrCode!=='string'||body.qrCode.length>4096||parseWorkplaceQr(body.qrCode,target.workplaceId)!==body.type))throw Error('بارکد با نوع تردد مطابقت ندارد.');
 const date=actor.systemAdmin&&body.date?normalizeDate(body.date):today(),time=actor.systemAdmin&&body.time?body.time:new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Tehran',hour:'2-digit',minute:'2-digit'});
 if(!validDate(date))throw Error('تاریخ معتبر نیست.');timeMinutes(time);
 const created=await transaction(async()=>{
  let method='MANUAL',verified2FA='NONE';
  if(!actor.systemAdmin){
   const grant=typeof body.verificationGrant==='string'?await database().verificationGrant.findUnique({where:{id:body.verificationGrant}}):null;
   if(!grant||!['FACE','BIOMETRIC'].includes(grant.method)||grant.userId!==actor.id||grant.consumedAt||grant.expiresAt.getTime()<=Date.now())throw Error('تأیید هویت معتبر لازم است؛ دوباره بررسی کنید.');
   if(target.authGps){const place=await database().workplace.findUnique({where:{id:target.workplaceId||''}});if(!place||!Number.isFinite(body.latitude)||!Number.isFinite(body.longitude))throw Error('موقعیت معتبر و محل کار تخصیص‌یافته لازم است.');
    const rad=Math.PI/180,dlat=(body.latitude-place.latitude)*rad,dlon=(body.longitude-place.longitude)*rad,a=Math.sin(dlat/2)**2+Math.cos(place.latitude*rad)*Math.cos(body.latitude*rad)*Math.sin(dlon/2)**2;
    if(6371000*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))>place.radiusMeters)throw Error('خارج از محدودهٔ مجاز محل کار هستید.');
   }
   await database().verificationGrant.update({where:{id:grant.id},data:{consumedAt:new Date()}});verified2FA=grant.method;method=target.authGps?'GPS':'QR_CODE';
  }
  return dataStore.addAttendanceLog({personnelId:target.id,personnelName:`${target.firstName} ${target.lastName}`,personnelCode:target.personnelCode,date,time,type:body.type,method,verified2FA,workplaceId:target.workplaceId,workplaceName:target.workplaceName,status:'ON_TIME',latitude:body.latitude,longitude:body.longitude,details:'ثبت تردد با حساب شخصی'});
 });return NextResponse.json({success:true,data:created},{status:201});
 }catch(e:any){return NextResponse.json({success:false,error:e.message},{status:400});}
}
async function change(req:Request,remove:boolean){
 const actor=await requireAccess();if(actor instanceof NextResponse)return actor;
 if(!actor.systemAdmin||!checkOrigin(req))return NextResponse.json({success:false,error:'فقط مالک سازمان مجاز به اصلاح تردد است.'},{status:403});
 try{const body=await req.json(),reason=String(body.reason||'').trim();if(reason.length<3||reason.length>1000)throw Error('دلیل اصلاح را وارد کنید.');
 const data=await transaction(async()=>{
  const current=await database().attendanceLog.findUnique({where:{id:body.id}});if(!current||current.deletedAt)throw Error('تردد فعال یافت نشد.');
  if(body.expected&&['date','time','type'].some(k=>(current as any)[k]!==body.expected[k]))throw Error('تردد توسط فرد دیگری تغییر کرده؛ گزارش را تازه‌سازی کنید.');
  const patch:any=remove?{deletedAt:new Date().toISOString()}:{date:normalizeDate(body.date),time:body.time,type:body.type};
  if(!remove){if(!validDate(patch.date)||!['CHECK_IN','CHECK_OUT'].includes(patch.type))throw Error('تاریخ یا نوع معتبر نیست.');timeMinutes(patch.time);}
  const updated=await database().attendanceLog.update({where:{id:current.id},data:patch});
  await database().auditEvent.create({data:{entity:'attendance',entityId:current.id,action:remove?'DELETE':'EDIT',userId:actor.id,actorName:actor.name,actorRole:actor.role,reason,before:current as any,after:updated as any}});
  return updated;
 });return NextResponse.json({success:true,data});
 }catch(e:any){return NextResponse.json({success:false,error:e.message},{status:400});}
}
export const PATCH=(req:Request)=>change(req,false);
export const DELETE=(req:Request)=>change(req,true);
