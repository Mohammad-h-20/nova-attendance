import { requireAccess, allowed } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';
export async function GET(req: Request) {
 const actor = await requireAccess('settings', 'view'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const { searchParams } = new URL(req.url);
        const month = searchParams.get('month');
        const year = searchParams.get('year');
        let list = (await dataStore.getHolidays());
        if (month && month !== 'همه') {
            list = list.filter(h => h.month === month);
        }
        if (year && year !== 'همه') {
            list = list.filter(h => h.year === year);
        }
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
        if (!body.title || !body.date) {
            return NextResponse.json({ success: false, error: 'عنوان و تاریخ الزامی هستند' }, { status: 400 });
        }
        const created = (await dataStore.addHoliday({
            title: body.title,
            date: body.date,
            year: body.year || '1405',
            month: body.month || 'شهریور'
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
        (await dataStore.deleteHoliday(id));
        return NextResponse.json({ success: true });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
