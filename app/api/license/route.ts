import { NextResponse } from 'next/server';
import { getActiveLicense, saveActiveLicense, generateLicenseKey, verifyLicenseKey } from '@/lib/license';

export async function GET() {
  try {
    const license = getActiveLicense();
    return NextResponse.json({ success: true, data: license });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Generation mode for master admin
    if (body.action === 'GENERATE') {
      const { companyName, licenseType, maxPersonnel, validUntil, masterPass } = body;
      if (masterPass !== 'nova-admin-2026' && masterPass !== 'nova@master') {
        return NextResponse.json({ success: false, error: 'رمز عبور ارشد تولید لایسنس اشتباه است' }, { status: 403 });
      }

      if (!companyName || !validUntil) {
        return NextResponse.json({ success: false, error: 'نام شرکت و تاریخ انقضا الزامی هستند' }, { status: 400 });
      }

      const key = generateLicenseKey({
        companyName,
        licenseType: licenseType || 'ENTERPRISE',
        maxPersonnel: Number(maxPersonnel) || 100,
        validUntil,
        issuedAt: new Date().toISOString()
      });

      return NextResponse.json({ success: true, licenseKey: key });
    }

    // Activation mode
    const { licenseKey } = body;
    if (!licenseKey) {
      return NextResponse.json({ success: false, error: 'کلید لایسنس ارسال نشده است' }, { status: 400 });
    }

    const result = saveActiveLicense(licenseKey);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: result.info });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
