import { NextResponse } from 'next/server';
import { adminConfigured, adminCookie, checkAdminPassword, issueAdminSession, sessionCookieOptions } from '@/lib/license-admin-auth';

export const dynamic = 'force-dynamic';
const attempts = new Map<string, { count: number; until: number }>();

export async function POST(req: Request) {
  if (process.env.LICENSE_SERVER_URL) return NextResponse.json({ success: false, error: 'مدیریت از طریق سرور مرکزی انجام می‌شود.' }, { status: 403 });
  const origin = req.headers.get('origin');
  if (origin && origin !== new URL(req.url).origin) return NextResponse.json({ success: false, error: 'مبدأ درخواست مجاز نیست.' }, { status: 403 });
  if (!adminConfigured()) return NextResponse.json({ success: false, error: 'متغیر LICENSE_ADMIN_PASSWORD با حداقل ۱۶ کاراکتر در سرور تنظیم شود.' }, { status: 503 });
  const source = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const previous = attempts.get(source);
  if (previous && previous.until > Date.now() && previous.count >= 5) return NextResponse.json({ success: false, error: 'تعداد تلاش بیش از حد است؛ ۱۵ دقیقه بعد دوباره تلاش کنید.' }, { status: 429 });
  try {
    const body = await req.json();
    if (!checkAdminPassword(body.password)) {
      for (const [key, value] of Array.from(attempts.entries())) if (value.until <= Date.now()) attempts.delete(key);
      attempts.set(source, { count: previous && previous.until > Date.now() ? previous.count + 1 : 1, until: Date.now() + 900000 });
      return NextResponse.json({ success: false, error: 'رمز مدیریت صحیح نیست.' }, { status: 401 });
    }
    attempts.delete(source);
    const response = NextResponse.json({ success: true });
    response.cookies.set(adminCookie, issueAdminSession(), sessionCookieOptions(req));
    return response;
  } catch { return NextResponse.json({ success: false, error: 'درخواست معتبر نیست.' }, { status: 400 }); }
}

export async function DELETE(req: Request) {
  const origin = req.headers.get('origin');
  if (origin && origin !== new URL(req.url).origin) return NextResponse.json({ success: false }, { status: 403 });
  const response = NextResponse.json({ success: true });
  response.cookies.set(adminCookie, '', { ...sessionCookieOptions(req), maxAge: 0 });
  return response;
}
