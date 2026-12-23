import { NextResponse } from 'next/server';
import { requireAccess } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { dataStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

/** Minimal read-only dropdown options for authenticated employees submitting requests. */
export async function GET() {
  const actor = await requireAccess();
  if (actor instanceof NextResponse) return actor;
  const denied = await requireActiveLicense();
  if (denied) return denied;
  try {
    const [projects, shifts, personnel] = await Promise.all([
      dataStore.getProjects(),
      dataStore.getShifts(),
      dataStore.getPersonnel(),
    ]);
    return NextResponse.json({
      success: true,
      data: {
        projects: projects.map(p => ({ id: p.id, name: p.name })),
        shifts: shifts.map(s => ({ id: s.id, name: s.name, startTime: s.startTime, endTime: s.endTime })),
        colleagues: personnel
          .filter(p => p.status === 'ACTIVE' && p.id !== actor.personnelId)
          .map(p => ({ id: p.id, name: `${p.firstName} ${p.lastName}` })),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
