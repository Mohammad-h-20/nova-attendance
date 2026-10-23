import {NextResponse} from 'next/server';
import {database} from '@/lib/database';
export const dynamic='force-dynamic';

// Public readiness exposes dependency states, never connection strings or errors.
export async function GET(){
 const checks={database:{configured:!!process.env.DATABASE_URL,status:'not-configured'},verification:{configured:!!process.env.VERIFICATION_SERVICE_URL&&!!process.env.VERIFICATION_SERVICE_SECRET,status:'not-configured'}};
 await Promise.all([
  (async()=>{if(!checks.database.configured)return;try{await database().$queryRaw`SELECT 1`;checks.database.status='ready'}catch{checks.database.status='unavailable'}})(),
  (async()=>{if(!checks.verification.configured)return;try{const response=await fetch(process.env.VERIFICATION_SERVICE_URL!.replace(/\/$/,'')+'/ready',{headers:{'X-Verification-Secret':process.env.VERIFICATION_SERVICE_SECRET!},cache:'no-store',signal:AbortSignal.timeout(5000)});checks.verification.status=response.ok&&(await response.json()).ready===true?'ready':'unavailable'}catch{checks.verification.status='unavailable'}})(),
 ]);
 const ready=checks.database.status==='ready'&&checks.verification.status==='ready';
 return NextResponse.json({ready,checks},{status:ready?200:503,headers:{'Cache-Control':'no-store'}});
}
