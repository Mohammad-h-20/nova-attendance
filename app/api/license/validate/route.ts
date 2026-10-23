import { NextResponse } from 'next/server';
import { validateInstallation } from '@/lib/license-registry';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (process.env.LICENSE_SERVER_URL) return NextResponse.json({ success: false, error: 'این نشانی سرور مرکزی لایسنس نیست.' }, { status: 503 });
  try {
    const body = await req.json();
    const info = await validateInstallation(body.licenseKey, body.installationId, body.instanceName);
    const { key, ...data } = info;
    return NextResponse.json({ success: true, data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) { return NextResponse.json({ success: false, error: error.message }, { status: error.status || 400 }); }
}
