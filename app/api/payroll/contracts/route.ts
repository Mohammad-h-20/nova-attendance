import { NextResponse } from 'next/server';
import { database } from '@/lib/database';
import { payrollGuard, ok, fail, run, text } from '@/lib/payroll-api';

export async function GET(req: Request) {
  const actor = await payrollGuard('view'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const q = new URL(req.url).searchParams;
    if (q.get('id')) {
      const found = await database().payrollContract.findUnique({ where: { id: q.get('id')! } });
      return found ? ok(found) : fail('قرارداد یافت نشد.', 404);
    }
    const list = await database().payrollContract.findMany({ orderBy: { createdAt: 'desc' }, include: { workshop: { select: { name: true } } } });
    return ok(list);
  });
}

export async function POST(req: Request) {
  const actor = await payrollGuard('edit'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const body = await req.json();
    const data = {
      workshopId: text(body.workshopId, 'کارگاه', { required: true, max: 60 }),
      firstSignature: text(body.firstSignature ?? 'امضای کارفرما','امضای اول',{max:120}),
      secondSignature: text(body.secondSignature ?? 'امضای کارگر','امضای دوم',{max:120}),
      title: text(body.title, 'نام قرارداد', { required: true, max: 120 }),
      body: text(body.body, 'متن قرارداد', { required: true, max: 30000 }),
    };
    if (!(await database().payrollWorkshop.findUnique({ where: { id: data.workshopId } }))) return fail('کارگاه یافت نشد.', 404);
    const saved = body.id ? await database().payrollContract.update({ where: { id: String(body.id) }, data }) : await database().payrollContract.create({ data });
    return ok(saved);
  });
}

export async function DELETE(req: Request) {
  const actor = await payrollGuard('delete'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return fail('شناسه قرارداد الزامی است.');
    await database().payrollContract.delete({ where: { id } });
    return ok();
  });
}
