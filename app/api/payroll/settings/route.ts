import { NextResponse } from 'next/server';
import { database } from '@/lib/database';
import { payrollGuard, ok, fail, run } from '@/lib/payroll-api';
import { payrollSettings } from '@/lib/payroll';

export async function GET(req: Request) {
  const actor = await payrollGuard('view'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const found = await database().payrollWorkshop.findUnique({ where: { id: String(new URL(req.url).searchParams.get('workshopId')) } });
    return found ? ok({ workshopId: found.id, insuranceRate: found.insuranceRate, settings: payrollSettings(found.settings) }) : fail('کارگاه یافت نشد.', 404);
  });
}

/** Merges one settings section (e.g. eidi, print, factors) into the workshop's normalized settings. */
export async function PUT(req: Request) {
  const actor = await payrollGuard('edit'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const body = await req.json();
    const found = await database().payrollWorkshop.findUnique({ where: { id: String(body.workshopId) } });
    if (!found) return fail('کارگاه یافت نشد.', 404);
    if (!body.settings || typeof body.settings !== 'object' || Array.isArray(body.settings)) return fail('تنظیمات معتبر نیست.');
    const merged = payrollSettings({ ...payrollSettings(found.settings), ...body.settings });
    if (merged.factors.length > 50) return fail('حداکثر ۵۰ عامل حقوقی مجاز است.');
    await database().payrollWorkshop.update({ where: { id: found.id }, data: { settings: merged as any } });
    return ok(merged);
  });
}
