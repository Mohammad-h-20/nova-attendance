import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const personnelId = searchParams.get('personnelId');
    const type = searchParams.get('type');

    let list = dataStore.getRequests();
    if (status && status !== 'همه') {
      list = list.filter(r => r.status === status);
    }
    if (personnelId && personnelId !== 'همه') {
      list = list.filter(r => r.personnelId === personnelId);
    }
    if (type && type !== 'همه') {
      list = list.filter(r => r.type === type);
    }
    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const personnel = dataStore.getPersonnel();
    const target = personnel.find(p => p.id === body.personnelId || p.personnelCode === body.personnelCode);

    if (!target) {
      return NextResponse.json({ success: false, error: 'پرسنل یافت نشد' }, { status: 404 });
    }

    const type = body.type || 'مرخصی استحقاقی';
    const isLeave = type.includes('مرخصی') || body.category === 'LEAVE';
    const startDate = body.startDate || '1405-06-20';

    if (isLeave) {
      const holidays = dataStore.getHolidays();
      const isHoliday = holidays.some(h => h.date === startDate);
      if (isHoliday) {
        return NextResponse.json({ success: false, error: 'ثبت درخواست مرخصی در روزهای تعطیل رسمی تقویم امکان‌پذیر نیست.' }, { status: 400 });
      }
    }

    const created = dataStore.addRequest({
      personnelId: target.id,
      personnelName: `${target.firstName} ${target.lastName}`,
      personnelCode: target.personnelCode,
      type: type,
      status: 'در دست بررسی',
      startDate: startDate,
      endDate: body.endDate || startDate,
      startTime: body.startTime,
      endTime: body.endTime,
      reason: body.reason || 'امور شخصی',
      trafficType: body.trafficType,
      workplaceId: body.workplaceId,
      workplaceName: body.workplaceName,
      destination: body.destination,
      replacementName: body.replacementName
    });

    return NextResponse.json({ success: true, data: created });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status } = body;
    if (!id || !status) {
      return NextResponse.json({ success: false, error: 'شناسه و وضعیت الزامی هستند' }, { status: 400 });
    }
    const updated = dataStore.updateRequestStatus(id, status);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'درخواست یافت نشد' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
