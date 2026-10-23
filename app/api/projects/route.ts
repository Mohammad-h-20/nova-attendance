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
        const list = (await dataStore.getProjects());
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
            return NextResponse.json({ success: false, error: 'نام پروژه الزامی است' }, { status: 400 });
        }
        const created = (await dataStore.addProject({
            name: body.name,
            code: body.code || `PRJ-${Date.now().toString().slice(-4)}`,
            description: body.description || ''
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
        (await dataStore.deleteProject(id));
        return NextResponse.json({ success: true });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
