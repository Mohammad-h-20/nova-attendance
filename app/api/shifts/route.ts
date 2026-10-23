import { requireAccess, allowed } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';
export async function GET() {
 const actor = await requireAccess('shifts', 'view'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const list = (await dataStore.getShifts());
        return NextResponse.json({ success: true, data: list });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function POST(req: Request) {
 const actor = await requireAccess('shifts', 'edit'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const body = await req.json();
        if (!body.name) {
            return NextResponse.json({ success: false, error: 'نام شیفت الزامی است' }, { status: 400 });
        }
        const created = (await dataStore.addShift({
            name: body.name,
            type: body.type || 'SIMPLE',
            daysOfWeek: body.daysOfWeek || ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه'],
            startTime: body.startTime || '08:00',
            endTime: body.endTime || '16:30',
            hasSecondPeriod: Boolean(body.hasSecondPeriod),
            secondStartTime: body.secondStartTime,
            secondEndTime: body.secondEndTime,
            hasThirdPeriod: Boolean(body.hasThirdPeriod),
            thirdStartTime: body.thirdStartTime,
            thirdEndTime: body.thirdEndTime,
            breakMinutes: Number(body.breakMinutes ?? 30),
            floatingMinutes: Number(body.floatingMinutes ?? 15),
            calendarConfigJson: body.calendarConfigJson,
            // تنظیمات پیشرفته (تصویر ۴)
            overtimeStartMinutes: Number(body.overtimeStartMinutes) || 0,
            overtimeMidMinutes: Number(body.overtimeMidMinutes) || 0,
            overtimeEndMinutes: Number(body.overtimeEndMinutes) || 0,
            allowedDelayMinutes: Number(body.allowedDelayMinutes ?? 10),
            allowedEarlyLeaveMinutes: Number(body.allowedEarlyLeaveMinutes ?? 5),
            floatingPreShiftMinutes: Number(body.floatingPreShiftMinutes ?? 15)
        }));
        return NextResponse.json({ success: true, data: created });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function DELETE(req: Request) {
 const actor = await requireAccess('shifts', 'delete'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        if (!id)
            return NextResponse.json({ success: false, error: 'شناسه الزامی است' }, { status: 400 });
        (await dataStore.deleteShift(id));
        return NextResponse.json({ success: true });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function PATCH(req: Request) {
 const actor = await requireAccess('shifts', 'edit'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const body = await req.json();
        if (!body.id) {
            return NextResponse.json({ success: false, error: 'شناسه الزامی است' }, { status: 400 });
        }
        const updated = (await dataStore.updateShift(body.id, {
            name: body.name,
            type: body.type || 'SIMPLE',
            daysOfWeek: body.daysOfWeek || ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه'],
            startTime: body.startTime || '08:00',
            endTime: body.endTime || '16:30',
            hasSecondPeriod: Boolean(body.hasSecondPeriod),
            secondStartTime: body.secondStartTime,
            secondEndTime: body.secondEndTime,
            hasThirdPeriod: Boolean(body.hasThirdPeriod),
            thirdStartTime: body.thirdStartTime,
            thirdEndTime: body.thirdEndTime,
            breakMinutes: Number(body.breakMinutes ?? 30),
            floatingMinutes: Number(body.floatingMinutes ?? 15),
            calendarConfigJson: body.calendarConfigJson,
            overtimeStartMinutes: Number(body.overtimeStartMinutes) || 0,
            overtimeMidMinutes: Number(body.overtimeMidMinutes) || 0,
            overtimeEndMinutes: Number(body.overtimeEndMinutes) || 0,
            allowedDelayMinutes: Number(body.allowedDelayMinutes ?? 10),
            allowedEarlyLeaveMinutes: Number(body.allowedEarlyLeaveMinutes ?? 5),
            floatingPreShiftMinutes: Number(body.floatingPreShiftMinutes ?? 15)
        }));
        if (!updated)
            return NextResponse.json({ success: false, error: 'شیفت یافت نشد' }, { status: 404 });
        return NextResponse.json({ success: true, data: updated });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
