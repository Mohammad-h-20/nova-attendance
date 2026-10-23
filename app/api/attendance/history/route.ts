import { NextResponse } from 'next/server';
import { requireAccess } from '@/lib/auth';
import { database } from '@/lib/database';
export async function GET(req:Request){const actor=await requireAccess();if(actor instanceof NextResponse)return actor;if(!actor.systemAdmin)return NextResponse.json({success:false},{status:403});const id=new URL(req.url).searchParams.get('id');const data=await database().auditEvent.findMany({where:{entity:'attendance',...(id?{entityId:id}:{})},take:100,orderBy:{at:'desc'}});return NextResponse.json({success:true,data});}
