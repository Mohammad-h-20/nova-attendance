import { dataStore } from '@/lib/store';
import { attendanceSource } from '@/lib/attendance-source';
import { payrollAttendance } from '@/lib/attendance-engine';
import { NextResponse } from 'next/server';
import { database, transaction } from '@/lib/database';
import { payrollGuard, PayrollInputError, ok, fail, run, amount, period } from '@/lib/payroll-api';
import { calculateSlip, daysInMonth, payrollSettings, type Installment, type SlipInputs } from '@/lib/payroll';

function overtimeHours(value: unknown) {
  const hours = Number(value);
  if (!Number.isFinite(hours) || hours < 0 || hours > 400) throw new PayrollInputError('ساعت اضافه‌کاری معتبر نیست.');
  return Math.round(hours * 60) / 60;
}

async function draft(workshopId: string, year: number, month: number, given: Map<string, Partial<SlipInputs>> | null, fill: boolean) {
  const workshop = await database().payrollWorkshop.findUnique({ where: { id: workshopId } });
  if (!workshop) return null;
  const settings = payrollSettings(workshop.settings, year);
  const profiles = await database().payrollProfile.findMany({ where: { workshopId } });
  const people = await database().personnel.findMany({ where: { id: { in: profiles.map(p => p.personnelId) }, status: 'ACTIVE' }, orderBy: { personnelCode: 'asc' } });
  const [advances, loans, existing, previous] = await Promise.all([
    database().payrollAdvance.findMany({ where: { workshopId, year, month, status: { in: ['APPROVED', 'PAID'] } } }),
    database().payrollLoan.findMany({ where: { workshopId } }),
    database().payrollRun.findUnique({ where: { workshopId_year_month: { workshopId, year, month } }, include: { slips: true } }),
    fill ? database().payrollRun.findFirst({ where: { workshopId, OR: [{ year: { lt: year } }, { year, month: { lt: month } }] }, orderBy: [{ year: 'desc' }, { month: 'desc' }], include: { slips: true } }) : null,
  ]);
  const monthDays = daysInMonth(year, month);
  const source = existing || previous;
  const monthKey = year + '-' + String(month).padStart(2, '0');
  const personnel = await dataStore.getPersonnel();
  const attendance = await attendanceSource(personnel);
  const lines = people.map(person => {
    const profile = profiles.find(p => p.personnelId === person.id)!;
    const prior = source?.slips.find(s => s.personnelId === person.id)?.inputs as any;
    const asked = given?.get(person.id) || {};
    const employee = personnel.find(p => p.id === person.id);
    if (!employee) throw new PayrollInputError('اطلاعات پرسنل یافت نشد.');
    const { rows } = attendance.forPerson(employee, monthKey + '-01', monthKey + '-' + monthDays);
    const calculated = payrollAttendance(rows);
    const savedInputs = existing ? prior : undefined;
    const inputs: SlipInputs = {
      shortageMinutes: amount(asked.shortageMinutes ?? (savedInputs ? savedInputs.shortageMinutes ?? 0 : calculated.shortageMinutes), 'کسری کار', monthDays * 1440),
      workDays: amount(asked.workDays ?? savedInputs?.workDays ?? calculated.workDays, 'روز کارکرد', monthDays),
      overtimeHours: overtimeHours(asked.overtimeHours ?? savedInputs?.overtimeHours ?? calculated.overtimeHours),
      extraEarning: amount(asked.extraEarning ?? prior?.extraEarning ?? 0, 'سایر پرداخت'),
      extraDeduction: amount(asked.extraDeduction ?? prior?.extraDeduction ?? 0, 'سایر کسور'),
    };
    const advanceTotal = advances.filter(a => a.personnelId === person.id).reduce((t, a) => t + a.amount, 0);
    const loanTotal = loans.filter(l => l.personnelId === person.id)
      .flatMap(l => l.installments as unknown as Installment[]).filter(i => i.year === year && i.month === month).reduce((t, i) => t + i.amount, 0);
    const result = calculateSlip(profile, inputs, settings, { advances: advanceTotal, loanInstallments: loanTotal, monthDays, employerRate: workshop.insuranceRate });
    return { personnelId: person.id, personnelName: `${person.firstName} ${person.lastName}`, personnelCode: person.personnelCode, inputs, result };
  });
  return { workshop: { id: workshop.id, name: workshop.name, code: workshop.code }, year, month, monthDays, saved: !!existing, runId: existing?.id || null, lines };
}

export async function GET(req: Request) {
  const actor = await payrollGuard('view'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const q = new URL(req.url).searchParams;
    if (q.get('id')) {
      const found = await database().payrollRun.findUnique({ where: { id: q.get('id')! }, include: { slips: { orderBy: { personnelCode: 'asc' } }, workshop: true } });
      if (!found) return fail('لیست حقوق یافت نشد.', 404);
      const { settings, ...workshop } = found.workshop;
      return ok({ ...found, workshop, print: payrollSettings(settings).print });
    }
    if (q.get('draft')) {
      const { year, month } = period(q.get('year'), q.get('month'));
      const result = await draft(String(q.get('workshopId')), year, month, null, q.get('fill') === '1');
      return result ? ok(result) : fail('کارگاه یافت نشد.', 404);
    }
    const where: any = {};
    if (q.get('workshopId')) where.workshopId = q.get('workshopId');
    if (q.get('year')) where.year = Number(q.get('year'));
    const list = await database().payrollRun.findMany({ where, orderBy: [{ year: 'desc' }, { month: 'desc' }], include: { workshop: { select: { name: true, code: true } }, _count: { select: { slips: true } } } });
    return ok(list.map(({ _count, ...r }) => ({ ...r, personnelCount: _count.slips })));
  });
}

/** Saves (or replaces) a month's run; recalculates on the server and settles that month's advances and installments. */
export async function POST(req: Request) {
  const actor = await payrollGuard('edit'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const body = await req.json();
    const { year, month } = period(body.year, body.month);
    const given = new Map<string, Partial<SlipInputs>>((Array.isArray(body.lines) ? body.lines : []).map((l: any) => [String(l.personnelId), l.inputs || {}]));
    if (body.preview) {
      const result = await draft(String(body.workshopId), year, month, given, false);
      return result ? ok(result) : fail('کارگاه یافت نشد.', 404);
    }
    const saved = await transaction(async () => {
      const result = await draft(String(body.workshopId), year, month, given, false);
      if (!result) return null;
      if (!result.lines.length) return 'empty' as const;
      const totals = result.lines.reduce((t, l) => ({ gross: t.gross + l.result.gross, deductions: t.deductions + l.result.deductions, net: t.net + l.result.net, insurance: t.insurance + l.result.deductionsBreakdown.employeeInsurance + l.result.employerInsurance }), { gross: 0, deductions: 0, net: 0, insurance: 0 });
      const workshopId = result.workshop.id;
      const runRow = await database().payrollRun.upsert({ where: { workshopId_year_month: { workshopId, year, month } }, create: { workshopId, year, month, ...totals }, update: totals });
      await database().payrollSlip.deleteMany({ where: { runId: runRow.id } });
      await database().payrollSlip.createMany({ data: result.lines.map(l => ({ runId: runRow.id, personnelId: l.personnelId, personnelName: l.personnelName, personnelCode: l.personnelCode, inputs: l.inputs as any, result: l.result as any, gross: l.result.gross, deductions: l.result.deductions, net: l.result.net })) });
      await settle(workshopId, year, month, true);
      return runRow;
    });
    if (saved === null) return fail('کارگاه یافت نشد.', 404);
    if (saved === 'empty') return fail('این کارگاه پرسنل فعالی با پرونده حقوقی ندارد؛ ابتدا از بخش پرسنل، کارگاه و حکم حقوقی را ثبت کنید.');
    return ok(saved);
  });
}

/** Marks (or unmarks) a month's approved advances and loan installments as paid by payroll. */
async function settle(workshopId: string, year: number, month: number, paid: boolean) {
  await database().payrollAdvance.updateMany({ where: { workshopId, year, month, status: paid ? 'APPROVED' : 'PAID' }, data: { status: paid ? 'PAID' : 'APPROVED' } });
  for (const loan of await database().payrollLoan.findMany({ where: { workshopId } })) {
    const list = loan.installments as unknown as Installment[];
    if (!list.some(i => i.year === year && i.month === month)) continue;
    await database().payrollLoan.update({ where: { id: loan.id }, data: { installments: list.map(i => i.year === year && i.month === month ? { ...i, paid } : i) as any } });
  }
}

export async function DELETE(req: Request) {
  const actor = await payrollGuard('delete'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return fail('شناسه لیست حقوق الزامی است.');
    await transaction(async () => {
      const found = await database().payrollRun.delete({ where: { id } });
      await settle(found.workshopId, found.year, found.month, false);
    });
    return ok();
  });
}
