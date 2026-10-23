import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createHash, randomBytes } from 'node:crypto';
import { database } from './database';
import { normalizePermissions } from './permissions';
import { today, normalizeDate } from './request-rules';

export const sessionCookie = 'hozurak-session';
export const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');
export async function currentUser() {
  const token = cookies().get(sessionCookie)?.value;
  if (!token) return null;
  const session = await database().session.findUnique({ where: { id: tokenHash(token) }, include: { user: true } });
  if (!session || session.expiresAt.getTime() <= Date.now() || !session.user.active) return null;
  const user = session.user;
  const person = user.personnelId ? await database().personnel.findUnique({where:{id:user.personnelId}}) : null;
  if(person && person.status !== 'ACTIVE')return null;
  const roles = person ? (await database().role.findMany({where:{mobile:person.phone}})).filter(r => (!r.expiresAt || normalizeDate(r.expiresAt)>=today()) && (!r.groupId || r.groupId === person.groupId)) : [];
  const inboxReviewer=person?await database().inboxMember.count({where:{personnelId:person.id,active:true}})>0:false;
  const permissions = normalizePermissions(roles.flatMap(r=>r.permissions as any[]));
  return { id:user.id, username:user.username, personnelId:user.personnelId, systemAdmin:user.systemAdmin, name:person?`${person.firstName} ${person.lastName}`:'مالک سازمان', scopeGroups:roles.length&&roles.every(r=>r.groupId)?Array.from(new Set(roles.map(r=>r.groupId!))):[], inboxReviewer, role: user.systemAdmin?'مالک سازمان':roles.map(r=>r.title).join('، ')||'پرسنل', permissions, person };
}
export type Actor = NonNullable<Awaited<ReturnType<typeof currentUser>>>;
export function allowed(user: Actor,module: string,action: 'view'|'edit'|'delete'='view') { return user.systemAdmin || user.permissions.some(p=>p.module===module&&p[action]); }
export async function requireAccess(module?: string,action: 'view'|'edit'|'delete'='view') {
  try {
    const user=await currentUser();
    if(!user)return NextResponse.json({success:false,error:'لطفاً وارد حساب خود شوید.'},{status:401});
    if(module&&!allowed(user,module,action))return NextResponse.json({success:false,error:'دسترسی این عملیات را ندارید.'},{status:403});
    return user;
  }catch{return NextResponse.json({success:false,error:'ارتباط با پایگاه داده برقرار نیست.'},{status:503});}
}
export function checkOrigin(req: Request) {
  const origin=req.headers.get('origin');
  return !origin || origin===new URL(req.url).origin;
}
export async function createSession(userId:string){
  const token=randomBytes(32).toString('hex');
  await database().session.create({data:{id:tokenHash(token),userId,expiresAt:new Date(Date.now()+8*3600000)}});
  return token;
}

export function inScope(actor:Actor,person:any){return actor.systemAdmin||person.id===actor.personnelId||!actor.scopeGroups.length||actor.scopeGroups.includes(person.groupId);}
