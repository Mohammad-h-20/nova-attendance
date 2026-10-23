import { NextResponse } from 'next/server';
import { requireAccess,checkOrigin } from '@/lib/auth';
import { database } from '@/lib/database';
import { isTheme,validCustom } from '@/lib/theme';
export async function GET(){const actor=await requireAccess();if(actor instanceof NextResponse)return actor;const value=await database().userPreference.findUnique({where:{userId:actor.id}});return NextResponse.json({success:true,data:value?.value||null},{headers:{'Cache-Control':'no-store'}});}
export async function PUT(req:Request){const actor=await requireAccess();if(actor instanceof NextResponse)return actor;if(!checkOrigin(req))return NextResponse.json({success:false},{status:403});const body=await req.json();if(!isTheme(body.theme)||(body.theme==='custom'&&!validCustom(body.custom)))return NextResponse.json({success:false,error:'رنگ یا تم معتبر نیست.'},{status:400});const value={theme:body.theme,custom:validCustom(body.custom)?body.custom:null};await database().userPreference.upsert({where:{userId:actor.id},create:{userId:actor.id,value},update:{value}});return NextResponse.json({success:true});}
