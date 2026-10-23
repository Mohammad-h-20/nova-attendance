import { NextRequest,NextResponse } from 'next/server';
export function middleware(req:NextRequest){if(!['GET','HEAD','OPTIONS'].includes(req.method)){const origin=req.headers.get('origin');if(origin&&origin!==req.nextUrl.origin)return NextResponse.json({success:false,error:'مبدأ درخواست معتبر نیست.'},{status:403});}const response=NextResponse.next();response.headers.set('Cache-Control','no-store');return response;}
export const config={matcher:['/api/:path*','/portal','/dashboard/:path*']};
