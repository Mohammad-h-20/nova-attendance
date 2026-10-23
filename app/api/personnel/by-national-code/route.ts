import { requireAccess, allowed } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
export async function GET(req: Request) {
 const actor = await requireAccess('personnel', 'view'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const { searchParams } = new URL(req.url);
        const code = searchParams.get('code');
        if (!code) {
            return NextResponse.json({ success: false, error: 'کد ملی وارد نشده است.' }, { status: 400 });
        }
        const cleanCode = code.trim();
        const personnel = (await store.getPersonnel()).find(p => p.nationalCode === cleanCode);
        if (!personnel) {
            return NextResponse.json({ success: false, message: 'پرسنلی با این کد ملی یافت نشد.' }, { status: 404 });
        }
        const { password, ...publicPersonnel } = personnel;
        return NextResponse.json({ success: true, personnel: publicPersonnel });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
