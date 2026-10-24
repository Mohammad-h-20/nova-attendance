import {NextResponse} from 'next/server';
import {requireAccess} from '@/lib/auth';
import {database} from '@/lib/database';
import {passkeyOrigin,passkeyOptions,finishPasskey} from '@/lib/passkeys';
export const runtime='nodejs';
export async function POST(req:Request){
 const actor=await requireAccess();if(actor instanceof NextResponse)return actor;
 try{
  if(!actor.personnelId||!actor.person)throw Error('برای تأیید دستگاه با حساب پرسنلی وارد شوید.');
  const {origin,rpId}=passkeyOrigin(req);
  if(Number(req.headers.get('content-length'))>100000)return NextResponse.json({success:false,error:'پاسخ دستگاه بیش از حد بزرگ است.'},{status:413});
  const body=await req.json();
  let data:any;
  if(body.action==='STATUS')data=await database().passkeyCredential.findMany({where:{userId:actor.id,rpId},select:{id:true,createdAt:true}});
  else if(body.action==='REMOVE'){
   if(typeof body.id!=='string')throw Error('شناسه کلید معتبر نیست.');
   await database().passkeyCredential.deleteMany({where:{id:body.id,userId:actor.id,rpId}});data={removed:true};
  }else if(['REGISTER_OPTIONS','AUTHENTICATE_OPTIONS'].includes(body.action)){
   data=await passkeyOptions({id:actor.id,username:actor.username},origin,rpId,body.action==='REGISTER_OPTIONS'?'REGISTER':'AUTHENTICATE');
  }else if(['REGISTER_VERIFY','AUTHENTICATE_VERIFY'].includes(body.action)){
   if(typeof body.challengeId!=='string'||!body.response||JSON.stringify(body.response).length>80000)throw Error('پاسخ دستگاه معتبر نیست.');
   data=await finishPasskey(actor.id,origin,rpId,body.action==='REGISTER_VERIFY'?'REGISTER':'AUTHENTICATE',body.challengeId,body.response);
  }else throw Error('عملیات معتبر نیست.');
  return NextResponse.json({success:true,data},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({success:false,error:'تأیید دستگاه انجام نشد. با حساب پرسنلی و نشانی HTTPS وارد شوید؛ درخواست منقضی‌شده یا کلید نامعتبر را دوباره ایجاد کنید.'},{status:400});}
}
