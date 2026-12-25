import { NextResponse } from 'next/server';
import { database } from '@/lib/database';
import { payrollGuard, ok, fail, run, text } from '@/lib/payroll-api';

export async function GET() {
  const actor = await payrollGuard('view'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const list = await database().payrollWorkshop.findMany({ orderBy: { createdAt: 'asc' }, include: { _count: { select: { profiles: true, runs: true } } } });
    return ok(list.map(({ _count, settings, ...w }) => ({ ...w, personnelCount: _count.profiles, runCount: _count.runs })));
  });
}

export async function POST(req: Request) {
  const actor = await payrollGuard('edit'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const body = await req.json();
    const logo = typeof body.logo === 'string' && body.logo ? body.logo : null;
    if (logo && (!/^data:image\/(png|jpe?g);base64,/.test(logo) || logo.length > 700000)) return fail('لوگو باید تصویر PNG یا JPG تا ۵۰۰ کیلوبایت باشد.');
    const rate = Number(body.insuranceRate ?? 23);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) return fail('نرخ حق بیمه باید بین ۰ تا ۱۰۰ درصد باشد.');
    const data = {
      code: text(body.code, 'کد کارگاه', { required: true, max: 30 }),
      name: text(body.name, 'نام کارگاه', { required: true, max: 120 }),
      employer: text(body.employer, 'نام کارفرما', { max: 120 }),
      address: text(body.address, 'آدرس کارگاه', { max: 400 }),
      account: text(body.account, 'شماره حساب / شبا', { max: 40 }),
      insuranceRate: rate,
      logo,
    };
    const saved = body.id
      ? await database().payrollWorkshop.update({ where: { id: String(body.id) }, data })
      : await database().payrollWorkshop.create({ data });
    return ok(saved);
  });
}

export async function DELETE(req: Request) {
  const actor = await payrollGuard('delete'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return fail('شناسه کارگاه الزامی است.');
    // Runs, advances, loans and contracts restrict deletion; personnel links are cleared.
    await database().payrollWorkshop.delete({ where: { id } });
    return ok();
  });
}
