import { NextResponse } from 'next/server';
import { database } from '@/lib/database';
import { payrollGuard, ok, fail, run, amount, text, period } from '@/lib/payroll-api';
import { buildInstallments, type Installment } from '@/lib/payroll';

export async function GET(req: Request) {
  const actor = await payrollGuard('view'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const q = new URL(req.url).searchParams, where: any = {};
    if (q.get('workshopId')) where.workshopId = q.get('workshopId');
    if (q.get('personnelId')) where.personnelId = q.get('personnelId');
    const list = await database().payrollLoan.findMany({ where, orderBy: { createdAt: 'desc' }, include: { workshop: { select: { name: true } } } });
    return ok(list.map(l => {
      const items = l.installments as unknown as Installment[];
      return { ...l, remaining: items.filter(i => !i.paid).reduce((t, i) => t + i.amount, 0), paidCount: items.filter(i => i.paid).length };
    }));
  });
}

export async function POST(req: Request) {
  const actor = await payrollGuard('edit'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const body = await req.json();
    const principal = amount(body.amount, 'مبلغ وام'), interest = amount(body.interest, 'مبلغ سود');
    if (!principal) return fail('مبلغ وام باید بیشتر از صفر باشد.');
    const count = amount(body.count, 'تعداد اقساط', 120);
    if (!count) return fail('تعداد اقساط باید بین ۱ تا ۱۲۰ باشد.');
    const start = period(body.startYear, body.startMonth);
    const profile = await database().payrollProfile.findUnique({ where: { personnelId: String(body.personnelId) } });
    if (!profile?.workshopId) return fail('برای این پرسنل هنوز کارگاه و پرونده حقوقی ثبت نشده است.');
    const person = await database().personnel.findUnique({ where: { id: profile.personnelId } });
    const created = await database().payrollLoan.create({ data: {
      title: text(body.title, 'عنوان وام', { required: true, max: 120 }), workshopId: profile.workshopId, personnelId: profile.personnelId,
      personnelName: `${person!.firstName} ${person!.lastName}`, amount: principal, interest, paidAt: text(body.paidAt, 'تاریخ پرداخت', { required: true, max: 10 }),
      installments: buildInstallments(principal + interest, count, start.year, start.month) as any,
    } });
    return ok(created);
  });
}

export async function DELETE(req: Request) {
  const actor = await payrollGuard('delete'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const found = await database().payrollLoan.findUnique({ where: { id: String(new URL(req.url).searchParams.get('id')) } });
    if (!found) return fail('وام یافت نشد.', 404);
    if ((found.installments as unknown as Installment[]).some(i => i.paid)) return fail('بخشی از اقساط این وام در لیست حقوق کسر شده و قابل حذف نیست.');
    await database().payrollLoan.delete({ where: { id: found.id } });
    return ok();
  });
}
