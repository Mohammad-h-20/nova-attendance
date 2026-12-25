import { NextResponse } from 'next/server';
import { database } from '@/lib/database';
import { payrollGuard, ok, fail, run, amount, text, period } from '@/lib/payroll-api';

const statuses = ['PENDING', 'APPROVED', 'REJECTED', 'PAID'];

export async function GET(req: Request) {
  const actor = await payrollGuard('view'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const q = new URL(req.url).searchParams, where: any = {};
    if (q.get('year')) where.year = Number(q.get('year'));
    if (q.get('month')) where.month = Number(q.get('month'));
    if (q.get('workshopId')) where.workshopId = q.get('workshopId');
    if (q.get('status') && statuses.includes(q.get('status')!)) where.status = q.get('status');
    const list = await database().payrollAdvance.findMany({ where, orderBy: { createdAt: 'desc' }, include: { workshop: { select: { name: true } } } });
    return ok(list);
  });
}

export async function POST(req: Request) {
  const actor = await payrollGuard('edit'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const body = await req.json();
    const { year, month } = period(body.year, body.month);
    const value = amount(body.amount, 'مبلغ مساعده');
    if (!value) return fail('مبلغ مساعده باید بیشتر از صفر باشد.');
    const profile = await database().payrollProfile.findUnique({ where: { personnelId: String(body.personnelId) } });
    if (!profile?.workshopId) return fail('برای این پرسنل هنوز کارگاه و پرونده حقوقی ثبت نشده است.');
    const person = await database().personnel.findUnique({ where: { id: profile.personnelId } });
    if (await database().payrollRun.findUnique({ where: { workshopId_year_month: { workshopId: profile.workshopId, year, month } } })) return fail('حقوق این ماه ثبت شده است؛ مساعده را برای ماه بعد ثبت کنید یا لیست حقوق را دوباره ذخیره کنید.');
    const created = await database().payrollAdvance.create({ data: { workshopId: profile.workshopId, personnelId: profile.personnelId, personnelName: `${person!.firstName} ${person!.lastName}`, year, month, amount: value, status: body.approve ? 'APPROVED' : 'PENDING', note: text(body.note, 'توضیحات', { max: 300 }) } });
    return ok(created);
  });
}

export async function PATCH(req: Request) {
  const actor = await payrollGuard('edit'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const body = await req.json();
    if (!['APPROVED', 'REJECTED', 'PENDING'].includes(body.status)) return fail('وضعیت معتبر نیست.');
    const found = await database().payrollAdvance.findUnique({ where: { id: String(body.id) } });
    if (!found) return fail('مساعده یافت نشد.', 404);
    if (found.status === 'PAID') return fail('این مساعده در لیست حقوق کسر شده و قابل تغییر نیست.');
    return ok(await database().payrollAdvance.update({ where: { id: found.id }, data: { status: body.status } }));
  });
}

export async function DELETE(req: Request) {
  const actor = await payrollGuard('delete'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const found = await database().payrollAdvance.findUnique({ where: { id: String(new URL(req.url).searchParams.get('id')) } });
    if (!found) return fail('مساعده یافت نشد.', 404);
    if (found.status === 'PAID') return fail('این مساعده در لیست حقوق کسر شده است؛ ابتدا لیست حقوق آن ماه را حذف کنید.');
    await database().payrollAdvance.delete({ where: { id: found.id } });
    return ok();
  });
}
