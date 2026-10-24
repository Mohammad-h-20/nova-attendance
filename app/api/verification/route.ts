import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { requireAccess,checkOrigin } from '@/lib/auth';
import { database } from '@/lib/database';
import { verificationService } from '@/lib/verification';
export async function POST(req:Request){
 const actor=await requireAccess();if(actor instanceof NextResponse)return actor;if(!checkOrigin(req))return NextResponse.json({success:false},{status:403});
 try{if(!actor.personnelId||!actor.person)throw Error('این حساب به پرسنل متصل نیست.');const form=await req.formData(),file=form.get('file'),method=String(form.get('method'));
 if(!(file instanceof File)||!file.size||file.size>5000000||method!=='FACE')throw Error('فقط بررسی تصویر پشتیبانی می‌شود.');let result:any;
 if(method==='FACE'){const photo=await database().personnelPhoto.findUnique({where:{personnelId:actor.personnelId}});if(!photo)throw Error('ابتدا مدیر باید عکس پرسنلی شما را ثبت کند.');result=await verificationService('/face',{image:Buffer.from(await file.arrayBuffer()).toString('base64'),reference:photo.embedding});}
 if(!result.matched)return NextResponse.json({success:false,error:'چهره با عکس پرسنلی مطابقت ندارد.'},{status:422});
 const id=randomBytes(32).toString('hex');await database().verificationGrant.create({data:{id,userId:actor.id,method,expiresAt:new Date(Date.now()+120000)}});
 return NextResponse.json({success:true,grant:id,expiresIn:120});
 }catch(e:any){return NextResponse.json({success:false,error:e.message||'سرویس بررسی هویت در دسترس نیست.'},{status:422});}
}
