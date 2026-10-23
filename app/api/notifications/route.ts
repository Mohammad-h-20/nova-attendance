import { NextResponse } from 'next/server';
import { requireAccess,checkOrigin } from '@/lib/auth';
import { database } from '@/lib/database';
export async function GET(){const user=await requireAccess();if(user instanceof NextResponse)return user;const data=await database().notification.findMany({where:{userId:user.id},orderBy:{createdAt:'desc'},take:50});return NextResponse.json({success:true,data},{headers:{'Cache-Control':'no-store'}});}
export async function PATCH(req:Request){const user=await requireAccess();if(user instanceof NextResponse)return user;if(!checkOrigin(req))return NextResponse.json({success:false},{status:403});const body=await req.json();await database().notification.updateMany({where:{id:body.id,userId:user.id},data:{readAt:new Date()}});return NextResponse.json({success:true});}
