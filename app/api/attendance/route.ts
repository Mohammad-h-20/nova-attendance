import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';

export async function GET(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');
    const personnelId = searchParams.get('personnelId');

    let logs = dataStore.getAttendanceLogs();
    if (date) {
      logs = logs.filter(l => l.date === date);
    }
    if (personnelId) {
      logs = logs.filter(l => l.personnelId === personnelId);
    }
    return NextResponse.json({ success: true, data: logs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const body = await req.json();
    const personnel = dataStore.getPersonnel();
    const target = personnel.find(p => p.id === body.personnelId || p.personnelCode === body.personnelCode);

    if (!target) {
      return NextResponse.json({ success: false, error: 'پرسنل یافت نشد' }, { status: 404 });
    }

    const created = dataStore.addAttendanceLog({
      personnelId: target.id,
      personnelName: `${target.firstName} ${target.lastName}`,
      personnelCode: target.personnelCode,
      date: body.date || '1405-06-19',
      time: body.time || new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      type: body.type || 'CHECK_IN',
      method: body.method || 'GPS',
      workplaceId: target.workplaceId,
      workplaceName: target.workplaceName,
      projectId: body.projectId,
      status: body.status || 'ON_TIME',
      latitude: body.latitude,
      longitude: body.longitude,
      details: body.details || 'ثبت تردد موفق'
    });

    return NextResponse.json({ success: true, data: created });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
