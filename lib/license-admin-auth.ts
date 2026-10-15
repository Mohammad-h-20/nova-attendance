import crypto from 'crypto';
import { NextResponse } from 'next/server';

export const adminCookie = 'hozurak-license-admin';
const duration = 3600;

function configuredPassword() { return process.env.LICENSE_ADMIN_PASSWORD || ''; }
export function adminConfigured() { return configuredPassword().length >= 16; }

export function checkAdminPassword(password: unknown): boolean {
  if (!adminConfigured() || typeof password !== 'string' || password.length > 1024) return false;
  const hash = (value: string) => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(hash(password), hash(configuredPassword()));
}

export function issueAdminSession() {
  if (!adminConfigured()) throw new Error('رمز امن مدیریت لایسنس تنظیم نشده است.');
  const value = `${Math.floor(Date.now() / 1000) + duration}.${crypto.randomBytes(24).toString('hex')}`;
  return `${value}.${crypto.createHmac('sha256', configuredPassword()).update(value).digest('hex')}`;
}

export function isLicenseAdmin(req: Request): boolean {
  if (!adminConfigured()) return false;
  const cookie = (req.headers.get('cookie') || '').split(';').map(v => v.trim()).find(v => v.startsWith(`${adminCookie}=`))?.slice(adminCookie.length + 1);
  if (!cookie) return false;
  const parts = cookie.split('.');
  if (parts.length !== 3 || !/^\d+$/.test(parts[0]) || !/^[a-f0-9]{64}$/.test(parts[2])) return false;
  if (Number(parts[0]) <= Date.now() / 1000) return false;
  const signature = crypto.createHmac('sha256', configuredPassword()).update(`${parts[0]}.${parts[1]}`).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(parts[2]));
}

export function rejectAdminRequest(req: Request): NextResponse | null {
  const origin = req.headers.get('origin');
  if (origin && origin !== new URL(req.url).origin) return NextResponse.json({ success: false, error: 'مبدأ درخواست مجاز نیست.' }, { status: 403 });
  if (!isLicenseAdmin(req)) return NextResponse.json({ success: false, error: 'ابتدا به کنسول مدیریت وارد شوید.' }, { status: 401 });
  if (process.env.LICENSE_SERVER_URL) return NextResponse.json({ success: false, error: 'این نصب مشتری است؛ مدیریت را از نشانی سرور مرکزی انجام دهید.' }, { status: 403 });
  return null;
}

export function sessionCookieOptions(req: Request) {
  return { httpOnly: true, sameSite: 'strict' as const, secure: new URL(req.url).protocol === 'https:', path: '/api/license-admin', maxAge: duration };
}
