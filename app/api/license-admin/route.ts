import { NextResponse } from 'next/server';
import { rejectAdminRequest } from '@/lib/license-admin-auth';
import { createLicense, licenseInfo, listLicenses, updateLicense } from '@/lib/license-registry';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const denied = rejectAdminRequest(req); if (denied) return denied;
  try {
    const data = (await listLicenses()).map(record => ({ ...record, ...licenseInfo(record) }));
    return NextResponse.json({ success: true, data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) { return NextResponse.json({ success: false, error: error.message }, { status: error.status || 500 }); }
}

export async function POST(req: Request) {
  const denied = rejectAdminRequest(req); if (denied) return denied;
  try {
    const record = await createLicense(await req.json());
    return NextResponse.json({ success: true, data: { ...record, ...licenseInfo(record) } }, { status: 201 });
  } catch (error: any) { return NextResponse.json({ success: false, error: error.message }, { status: error.status || 400 }); }
}

export async function PATCH(req: Request) {
  const denied = rejectAdminRequest(req); if (denied) return denied;
  try {
    const body = await req.json();
    const record = await updateLicense(body.id, body);
    return NextResponse.json({ success: true, data: { ...record, ...licenseInfo(record) } });
  } catch (error: any) { return NextResponse.json({ success: false, error: error.message }, { status: error.status || 400 }); }
}
