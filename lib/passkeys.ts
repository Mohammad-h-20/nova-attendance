import {randomBytes} from 'node:crypto';
import {generateRegistrationOptions,verifyRegistrationResponse,generateAuthenticationOptions,verifyAuthenticationResponse} from '@simplewebauthn/server';
import type {AuthenticatorTransportFuture} from '@simplewebauthn/server';
import {database,transaction} from './database';
import {checkOrigin} from './request-origin';

export function passkeyOrigin(req:Request){
 const value=req.headers.get('origin');
 if(!value||!checkOrigin(req))throw Error('مبدأ درخواست تأیید دستگاه معتبر نیست.');
 const url=new URL(value);
 if(value!==url.origin||(url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname))))throw Error('تأیید دستگاه به نشانی HTTPS نیاز دارد.');
 return {origin:url.origin,rpId:url.hostname};
}

export async function passkeyOptions(user:{id:string,username:string},origin:string,rpId:string,kind:'REGISTER'|'AUTHENTICATE'){
 const credentials=await database().passkeyCredential.findMany({where:{userId:user.id,rpId}});
 if(kind==='REGISTER'&&credentials.length>=10)throw Error('حداکثر ۱۰ کلید برای این حساب ثبت می‌شود؛ یکی از کلیدهای قبلی را حذف کنید.');
 if(kind==='AUTHENTICATE'&&!credentials.length)throw Error('ابتدا تأیید بیومتریک این دستگاه را برای حساب خود فعال کنید.');
 const list=credentials.map(c=>({id:c.id,transports:c.transports as AuthenticatorTransportFuture[]}));
 const options=kind==='REGISTER'?await generateRegistrationOptions({rpName:'حضورک',rpID:rpId,userID:new TextEncoder().encode(user.id),userName:user.username,attestationType:'none',excludeCredentials:list,authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'preferred',userVerification:'required'},supportedAlgorithmIDs:[-7,-257],timeout:120000}):await generateAuthenticationOptions({rpID:rpId,allowCredentials:list,userVerification:'required',timeout:120000});
 const challenge=await database().passkeyChallenge.create({data:{userId:user.id,kind,origin,rpId,challenge:options.challenge,expiresAt:new Date(Date.now()+180000)}});
 return {challengeId:challenge.id,options};
}

export async function finishPasskey(userId:string,origin:string,rpId:string,kind:'REGISTER'|'AUTHENTICATE',challengeId:string,response:any){
 return transaction(async()=>{
  const challenge=await database().passkeyChallenge.findUnique({where:{id:challengeId}});
  if(!challenge||challenge.userId!==userId||challenge.kind!==kind||challenge.origin!==origin||challenge.rpId!==rpId||challenge.consumedAt||challenge.expiresAt.getTime()<=Date.now())throw Error('درخواست تأیید معتبر نیست یا منقضی شده؛ دوباره تلاش کنید.');
  const expected={expectedChallenge:challenge.challenge,expectedOrigin:origin,expectedRPID:rpId,requireUserVerification:true};
  if(kind==='REGISTER'){
   if(await database().passkeyCredential.count({where:{userId,rpId}})>=10)throw Error('تعداد کلیدهای ثبت‌شده به سقف مجاز رسیده است.');
   const result=await verifyRegistrationResponse({...expected,response,supportedAlgorithmIDs:[-7,-257]});
   if(!result.verified)throw Error('فعال‌سازی تأیید دستگاه انجام نشد.');
   const c=result.registrationInfo.credential;
   await database().passkeyCredential.create({data:{id:c.id,userId,rpId,publicKey:Buffer.from(c.publicKey),counter:BigInt(c.counter),transports:c.transports||[]}});
  }else{
   const credential=typeof response?.id==='string'?await database().passkeyCredential.findUnique({where:{id:response.id}}):null;
   if(!credential||credential.userId!==userId||credential.rpId!==rpId)throw Error('کلید ثبت‌شدهٔ این حساب یافت نشد.');
   const result=await verifyAuthenticationResponse({...expected,response,credential:{id:credential.id,publicKey:new Uint8Array(credential.publicKey),counter:Number(credential.counter),transports:credential.transports as AuthenticatorTransportFuture[]}});
   if(!result.verified)throw Error('تأیید دستگاه انجام نشد.');
   await database().passkeyCredential.update({where:{id:credential.id},data:{counter:BigInt(result.authenticationInfo.newCounter)}});
  }
  await database().passkeyChallenge.update({where:{id:challenge.id},data:{consumedAt:new Date()}});
  if(kind==='REGISTER')return {registered:true};
  const grant=randomBytes(32).toString('hex');
  await database().verificationGrant.create({data:{id:grant,userId,method:'BIOMETRIC',expiresAt:new Date(Date.now()+120000)}});
  return {grant,expiresIn:120};
 });
}
