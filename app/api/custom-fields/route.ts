import { requireAccess, allowed } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
export const dynamic = 'force-dynamic';
export async function GET() {
 const actor = await requireAccess('personnel', 'view'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const customFields = (await store.getCustomFields());
        return NextResponse.json({ success: true, customFields });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function POST(req: Request) {
 const actor = await requireAccess('personnel', 'edit'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const body = await req.json();
        if (!body.label || !body.type) {
            return NextResponse.json({ success: false, error: 'عنوان و نوع فیلد الزامی است.' }, { status: 400 });
        }
        const label = String(body.label).trim();
        if (!label || !['TEXT', 'NUMBER', 'DROPDOWN', 'BOOLEAN'].includes(body.type))
            return NextResponse.json({ success: false, error: 'عنوان یا نوع فیلد معتبر نیست.' }, { status: 400 });
        if ((await store.getCustomFields()).some(f => f.label === label))
            return NextResponse.json({ success: false, error: 'فیلدی با این عنوان قبلاً تعریف شده است.' }, { status: 409 });
        const options = Array.isArray(body.options) ? Array.from(new Set<string>(body.options.map((o: unknown) => String(o).trim()).filter(Boolean))) : [];
        if (body.type === 'DROPDOWN' && !options.length)
            return NextResponse.json({ success: false, error: 'حداقل یک گزینه برای فیلد انتخابی وارد کنید.' }, { status: 400 });
        const field = (await store.addCustomField({ label, type: body.type, required: body.required === true, options: body.type === 'DROPDOWN' ? options : undefined }));
        return NextResponse.json({ success: true, field });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function DELETE(req: Request) {
 const actor = await requireAccess('personnel', 'delete'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        if (!id) {
            return NextResponse.json({ success: false, error: 'شناسه فیلد مشخص نشده است.' }, { status: 400 });
        }
        (await store.deleteCustomField(id));
        return NextResponse.json({ success: true });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
