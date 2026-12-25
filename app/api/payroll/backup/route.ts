import { NextResponse } from 'next/server';
import { database } from '@/lib/database';
import { payrollGuard, run } from '@/lib/payroll-api';

/** Downloads every payroll table as one JSON file. Owners keep it next to the database backups. */
export async function GET() {
  const actor = await payrollGuard('edit'); if (actor instanceof NextResponse) return actor;
  return run(async () => {
    const db = database();
    const [workshops, profiles, runs, slips, advances, loans, contracts] = await Promise.all([
      db.payrollWorkshop.findMany(), db.payrollProfile.findMany(), db.payrollRun.findMany(), db.payrollSlip.findMany(),
      db.payrollAdvance.findMany(), db.payrollLoan.findMany(), db.payrollContract.findMany(),
    ]);
    const body = JSON.stringify({ format: 'hozurak-payroll', version: 1, exportedAt: new Date().toISOString(), workshops, profiles, runs, slips, advances, loans, contracts }, null, 2);
    return new NextResponse(body, { headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="hozurak-payroll-${new Date().toISOString().slice(0, 10)}.json"`,
    } });
  });
}
