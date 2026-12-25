import { NextResponse } from 'next/server';
import { requireAccess, type Actor } from './auth';
import { requireActiveLicense } from './license-access';

/** Payroll routes: signed in, "payroll" permission for the action, and an active license. */
export async function payrollGuard(action: 'view' | 'edit' | 'delete'): Promise<Actor | NextResponse> {
  const actor = await requireAccess('payroll', action);
  if (actor instanceof NextResponse) return actor;
  return (await requireActiveLicense()) || actor;
}
export const ok = (data: unknown = null) => NextResponse.json({ success: true, data });
export const fail = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status });
export async function run(work: () => Promise<NextResponse>) {
  try { return await work(); }
  catch (e: any) {
    if (e?.code === 'P2002') return fail('رکورد تکراری است؛ این مورد قبلاً ثبت شده است.', 409);
    if (e?.code === 'P2003') return fail('این مورد به داده‌های دیگر وابسته است و قابل حذف نیست.', 409);
    if (e instanceof PayrollInputError) return fail(e.message);
    console.error(e);
    return fail('خطای سرور در پردازش حقوق و دستمزد.', 500);
  }
}
export class PayrollInputError extends Error {}
/** Non-negative whole number from untrusted input. */
export function amount(value: unknown, label: string, max = 1e15) {
  const n = Number(typeof value === 'string' ? value.replace(/[,٬\s]/g, '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) : value ?? 0);
  if (!Number.isFinite(n) || n < 0 || n > max) throw new PayrollInputError(`مقدار «${label}» معتبر نیست.`);
  return Math.round(n);
}
export function text(value: unknown, label: string, { required = false, max = 200 } = {}) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (required && !s) throw new PayrollInputError(`«${label}» الزامی است.`);
  if (s.length > max) throw new PayrollInputError(`«${label}» بیش از حد طولانی است.`);
  return s;
}
export function period(year: unknown, month: unknown) {
  const y = Number(year), m = Number(month);
  if (!Number.isInteger(y) || y < 1300 || y > 1500 || !Number.isInteger(m) || m < 1 || m > 12) throw new PayrollInputError('سال یا ماه معتبر نیست.');
  return { year: y, month: m };
}
