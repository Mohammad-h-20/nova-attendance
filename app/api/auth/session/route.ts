import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { database } from '@/lib/database';
import { checkOrigin, createSession, currentUser, sessionCookie, tokenHash } from '@/lib/auth';
import {isSecureRequest} from '@/lib/request-origin';
import { verifyPassword } from '@/lib/passwords';
const attempts=new Map<string,{count:number,until:number}>();
export async function GET(){
  try{const user=await currentUser();if(!user)return NextResponse.json({success:false},{status:401});const {person,...data}=user;return NextResponse.json({success:true,data},{headers:{'Cache-Control':'no-store'}});}
  catch{return NextResponse.json({success:false,error:'پایگاه داده در دسترس نیست.'},{status:503});}
}
export async function POST(req:Request){
  if(!checkOrigin(req))return NextResponse.json({success:false},{status:403});
  try{
    const body=await req.json(),username=String(body.username||'').trim(),password=String(body.password||'');
    if(username.length>100||password.length>256)return NextResponse.json({success:false},{status:400});
    const key=username.toLowerCase(),prior=attempts.get(key);
    if(prior&&prior.until>Date.now()&&prior.count>=5)return NextResponse.json({success:false,error:'تلاش‌های ورود زیاد است؛ ۱۵ دقیقه بعد دوباره تلاش کنید.'},{status:429});
    const user=await database().userAccount.findUnique({where:{username}});
    if(!user||!user.active||!verifyPassword(password,user.passwordHash)){
      attempts.set(key,{count:prior&&prior.until>Date.now()?prior.count+1:1,until:Date.now()+900000});
      return NextResponse.json({success:false,error:'نام کاربری یا رمز ورود نادرست است.'},{status:401});
    }
    attempts.delete(key);
    const token=await createSession(user.id);
    const memberships=user.personnelId?await database().inboxMember.count({where:{personnelId:user.personnelId,active:true}}):0;
    const person=user.personnelId?await database().personnel.findUnique({where:{id:user.personnelId}}):null;
    const roles=person?await database().role.findMany({where:{mobile:person.phone}}):[];
    const dashboardAccess=user.systemAdmin||memberships>0||roles.some(r=>(r.permissions as any[]).some(p=>p.view===true));
    const result=NextResponse.json({success:true,data:{systemAdmin:user.systemAdmin,personnelId:user.personnelId,dashboardAccess}});
    result.cookies.set(sessionCookie,token,{httpOnly:true,sameSite:'strict',secure:isSecureRequest(req),path:'/',maxAge:8*3600});return result;
  }catch{return NextResponse.json({success:false,error:'ورود ناموفق بود؛ اتصال پایگاه داده را بررسی کنید.'},{status:503});}
}
export async function DELETE(req:Request){
  if(!checkOrigin(req))return NextResponse.json({success:false},{status:403});
  const token=cookies().get(sessionCookie)?.value;
  if(token)await database().session.deleteMany({where:{id:tokenHash(token)}});
  const result=NextResponse.json({success:true});result.cookies.set(sessionCookie,'',{path:'/',maxAge:0});return result;
}
