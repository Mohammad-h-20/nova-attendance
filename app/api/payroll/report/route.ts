import { NextResponse } from 'next/server';
import { database } from '@/lib/database';
import { payrollGuard, ok, fail, run, period } from '@/lib/payroll-api';

/** Slips of a workshop between two year/month points, optionally for one personnel. */
export async function GET(req: Request) {
  const actor = await payrollGuard('view'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const q = new URL(req.url).searchParams;
    const workshopId = q.get('workshopId');
    if (!workshopId) return fail('کارگاه را انتخاب کنید.');
    const from = period(q.get('fromYear'), q.get('fromMonth')), to = period(q.get('toYear'), q.get('toMonth'));
    const key = (y: number, m: number) => y * 100 + m;
    if (key(from.year, from.month) > key(to.year, to.month)) return fail('بازه زمانی معتبر نیست؛ «از» باید قبل از «تا» باشد.');
    const runs = await database().payrollRun.findMany({
      where: { workshopId, status: 'APPROVED', year: { gte: from.year, lte: to.year } },
      include: { slips: q.get('personnelId') ? { where: { personnelId: q.get('personnelId')! } } : true },
      orderBy: [{ year: 'asc' }, { month: 'asc' }],
    });
    const rows = runs.filter(r => key(r.year, r.month) >= key(from.year, from.month) && key(r.year, r.month) <= key(to.year, to.month))
      .flatMap(r => r.slips.map(s => ({ year: r.year, month: r.month, personnelId: s.personnelId, personnelName: s.personnelName, personnelCode: s.personnelCode, inputs: s.inputs, result: s.result, gross: s.gross, deductions: s.deductions, net: s.net })));
    return ok(rows);
  });
}
