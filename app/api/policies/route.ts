import { requireAccess, allowed } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';
export async function GET() {
 const actor = await requireAccess('settings', 'view'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const list = (await dataStore.getWorkPolicies());
        return NextResponse.json({ success: true, data: list });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function POST(req: Request) {
 const actor = await requireAccess('settings', 'edit'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const body = await req.json();
        if (!body.name) {
            return NextResponse.json({ success: false, error: 'نام سیاست کاری الزامی است' }, { status: 400 });
        }
        const created = (await dataStore.addWorkPolicy({
            name: body.name,
            description: body.description || '',
            enforceTimeConstraint: Boolean(body.enforceTimeConstraint),
            year: body.year || '1405',
            yearlyLeaveCapHours: Number(body.yearlyLeaveCapHours) || 192,
            yearlyLeaveCapMinutes: Number(body.yearlyLeaveCapMinutes) || 0,
            allowExceedYearlyCap: Boolean(body.allowExceedYearlyCap),
            monthlyLeaveCapHours: Number(body.monthlyLeaveCapHours) || 16,
            monthlyLeaveCapMinutes: Number(body.monthlyLeaveCapMinutes) || 0,
            allowExceedMonthlyCap: Boolean(body.allowExceedMonthlyCap),
            transferableLeaveHours: Number(body.transferableLeaveHours) || 48,
            transferableLeaveMinutes: Number(body.transferableLeaveMinutes) || 0,
            mode: body.mode || 'ساعتی',
            yearlyMaxHourlyRequests: Number(body.yearlyMaxHourlyRequests) || 24,
            monthlyMaxHourlyRequests: Number(body.monthlyMaxHourlyRequests) || 3,
            deadlineDaysAfter: Number(body.deadlineDaysAfter) || 2,
            deadlineDaysBefore: Number(body.deadlineDaysBefore) || 3,
            minHourlyRequestHours: Number(body.minHourlyRequestHours) || 1,
            minHourlyRequestMinutes: Number(body.minHourlyRequestMinutes) || 0,
            maxHourlyRequestHours: Number(body.maxHourlyRequestHours) || 4,
            maxHourlyRequestMinutes: Number(body.maxHourlyRequestMinutes) || 0
        }));
        return NextResponse.json({ success: true, data: created });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function DELETE(req: Request) {
 const actor = await requireAccess('settings', 'delete'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        if (!id)
            return NextResponse.json({ success: false, error: 'شناسه الزامی است' }, { status: 400 });
        (await dataStore.deleteWorkPolicy(id));
        return NextResponse.json({ success: true });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
