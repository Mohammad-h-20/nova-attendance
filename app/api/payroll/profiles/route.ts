import { NextResponse } from 'next/server';
import { database, transaction } from '@/lib/database';
import { payrollGuard, ok, fail, run, amount, text } from '@/lib/payroll-api';
import { payrollDetailFields, salaryFields } from '@/lib/payroll';

const detailKeys = payrollDetailFields.map(f => f[0]);
const salaryKeys = salaryFields;

export async function GET(req: Request) {
  const actor = await payrollGuard('view'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const workshopId = new URL(req.url).searchParams.get('workshopId');
    const [people, profiles] = await Promise.all([
      database().personnel.findMany({ orderBy: { personnelCode: 'asc' }, select: { id: true, firstName: true, lastName: true, personnelCode: true, nationalCode: true, phone: true, jobTitle: true, status: true, groupName: true } }),
      database().payrollProfile.findMany(),
    ]);
    const byId = new Map(profiles.map(p => [p.personnelId, p]));
    const list = people.map(p => ({ ...p, profile: byId.get(p.id) || null }))
      .filter(p => !workshopId || (workshopId === 'none' ? !p.profile?.workshopId : p.profile?.workshopId === workshopId));
    return ok(list);
  });
}

/** Saves one personnel's payroll file, or a group salary decree when several ids are sent. */
export async function PUT(req: Request) {
  const actor = await payrollGuard('edit'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const body = await req.json();
    const ids: string[] = Array.isArray(body.personnelIds) ? body.personnelIds.map(String) : [];
    if (!ids.length || ids.length > 1000) return fail('حداقل یک پرسنل انتخاب کنید.');
    const found = await database().personnel.count({ where: { id: { in: ids } } });
    if (found !== ids.length) return fail('پرسنل انتخاب‌شده یافت نشد.', 404);
    const salary: Record<string, number> = {};
    for (const [key, label] of salaryKeys) if (body.salary?.[key] !== undefined && body.salary[key] !== '') salary[key] = amount(body.salary[key], label);
    const data: any = { ...salary };
    if (body.workshopId !== undefined) {
      const workshopId = body.workshopId ? String(body.workshopId) : null;
      if (workshopId && !(await database().payrollWorkshop.findUnique({ where: { id: workshopId } }))) return fail('کارگاه یافت نشد.', 404);
      data.workshopId = workshopId;
    }
    if (body.details && ids.length === 1) {
      const details: Record<string, string> = {};
      for (const key of detailKeys) details[key] = text(String(body.details[key] ?? ''), key, { max: key === 'address' ? 400 : 100 });
      data.details = details;
    }
    await transaction(async () => {
      for (const personnelId of ids) await database().payrollProfile.upsert({ where: { personnelId }, create: { personnelId, ...data }, update: data });
    });
    return ok({ updated: ids.length });
  });
}
