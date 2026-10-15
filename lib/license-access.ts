import { NextResponse } from 'next/server';
import { getActiveLicense } from './license';

export async function requireActiveLicense(): Promise<NextResponse | null> {
  const license = await getActiveLicense();
  return license.isActive ? null : NextResponse.json({ success: false, error: license.message || 'لایسنس فعال نیست.', licenseStatus: license.status }, { status: license.status === 'UNAVAILABLE' ? 503 : 403 });
}
