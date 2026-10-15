import { NextResponse } from 'next/server';
import { getActiveLicense, saveActiveLicense } from '@/lib/license';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const info = await getActiveLicense(new URL(req.url).searchParams.get('refresh') === '1');
  const { key, ...data } = info;
  return NextResponse.json({ success: true, data }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body.action === 'GENERATE') return NextResponse.json({ success: false, error: 'صدور لایسنس از کنسول مدیریت مرکزی انجام می‌شود.' }, { status: 403 });
    if (!body.licenseKey) return NextResponse.json({ success: false, error: 'کلید لایسنس را وارد کنید.' }, { status: 400 });
    const result = await saveActiveLicense(body.licenseKey);
    if (!result.success) return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    const { key, ...data } = result.info!;
    return NextResponse.json({ success: true, data });
  } catch { return NextResponse.json({ success: false, error: 'درخواست فعال‌سازی معتبر نیست.' }, { status: 400 }); }
}
