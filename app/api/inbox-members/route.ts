import { NextResponse } from 'next/server';
import { requireAccess,allowed,checkOrigin } from '@/lib/auth';
import { database,transaction } from '@/lib/database';
import { dataStore } from '@/lib/store';
import { notifyRequest } from '@/lib/reviews';
import { requestInboxCategory } from '@/lib/policy-rules';
const validCategories=['LEAVE','OVERTIME','MISSION','TRAFFIC','SHIFT','OFFSET'];
export async function GET(){const actor=await requireAccess();if(actor instanceof NextResponse)return actor;const data=await database().inboxMember.findMany({where:actor.systemAdmin?{}:{active:true}});const people=await dataStore.getPersonnel();return NextResponse.json({success:true,data:data.map(m=>({...m,personnelName:people.find(p=>p.id===m.personnelId)?`${people.find(p=>p.id===m.personnelId)!.firstName} ${people.find(p=>p.id===m.personnelId)!.lastName}`:'پرسنل'}))});}
export async function POST(req:Request){
 const actor=await requireAccess('settings','edit');if(actor instanceof NextResponse)return actor;
 if(!checkOrigin(req))return NextResponse.json({success:false},{status:403});
 try{
  const body=await req.json();if(!validCategories.includes(body.category))throw Error('دسته معتبر نیست.');
  const person=await database().personnel.findUnique({where:{id:body.personnelId}}),account=await database().userAccount.findUnique({where:{personnelId:body.personnelId}});
  if(!person||!account||!account.active)throw Error('حساب فعال پرسنلی لازم است.');
  const data=await transaction(async()=>{
    if(body.isDefault)await database().inboxMember.updateMany({where:{category:body.category},data:{isDefault:false}});
    if(body.active===false){
      const pending=(await database().request.findMany({where:{assignedToId:body.personnelId,status:'در دست بررسی'}})).filter(r=>requestInboxCategory(r.type)===body.category);
      if(pending.length){
        const replacement=await database().inboxMember.findFirst({where:{personnelId:body.replacementId||'',category:body.category,active:true}});
        if(!replacement||replacement.personnelId===body.personnelId)throw Error('برای درخواست‌های باز، مسئول جایگزین فعال انتخاب کنید.');
        const target=await database().personnel.findUniqueOrThrow({where:{id:replacement.personnelId}});
        for(const item of pending){const updated=await dataStore.updateRequest(item.id,{assignedToId:target.id,assignedToName:`${target.firstName} ${target.lastName}`});await database().notification.updateMany({where:{requestId:item.id},data:{resolved:true}});await notifyRequest(updated);await database().auditEvent.create({data:{entity:'request',entityId:item.id,action:'REASSIGNED',userId:actor.id,actorName:actor.name,actorRole:actor.role,reason:'تغییر مسئول کارتابل',before:item as any,after:updated as any}});}
      }
    }
    return database().inboxMember.upsert({where:{personnelId_category:{personnelId:body.personnelId,category:body.category}},create:{personnelId:body.personnelId,category:body.category,active:body.active!==false,isDefault:body.isDefault===true},update:{active:body.active!==false,isDefault:body.isDefault===true}});
  });return NextResponse.json({success:true,data});
 }catch(e:any){return NextResponse.json({success:false,error:e.message},{status:400});}
}
