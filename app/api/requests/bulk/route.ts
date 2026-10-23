import { NextResponse } from 'next/server';
import { requireAccess,checkOrigin } from '@/lib/auth';
import { reviewRequest } from '@/lib/reviews';
export async function POST(req:Request){
 const actor=await requireAccess();if(actor instanceof NextResponse)return actor;
 if(!checkOrigin(req))return NextResponse.json({success:false},{status:403});
 const body=await req.json();
 if(!Array.isArray(body.ids)||!body.ids.length||body.ids.length>100||body.ids.some((id:any)=>typeof id!=='string'))return NextResponse.json({success:false,error:'بین ۱ تا ۱۰۰ درخواست انتخاب کنید.'},{status:400});
 const results=[];
 for(const id of Array.from(new Set<string>(body.ids))){try{results.push(await reviewRequest(actor,id,body.status,String(body.reviewComment||''),body.managerApproval===true));}catch(error:any){results.push({id,success:false,message:error.message});}}
 return NextResponse.json({success:true,results});
}
