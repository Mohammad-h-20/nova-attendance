import { requireAccess, allowed } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';
export async function GET() {
 const actor = await requireAccess('access', 'view'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const roles = (await dataStore.getRoles());
        const people=await dataStore.getPersonnel();
 return NextResponse.json({success:true,groups:await dataStore.getGroups(),roles:roles.map(r=>({...r,unmatched:!people.some(p=>p.phone===r.mobile)}))});
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function POST(req: Request) {
 const actor = await requireAccess('access', 'edit'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const body = await req.json();
        if (!body.title || !body.mobile) {
            return NextResponse.json({ success: false, error: 'شماره همراه و عنوان دسترسی الزامی است.' }, { status: 400 });
        }
        const group=body.groupName?(await dataStore.getGroups()).find(g=>g.name===body.groupName):null;
        if(body.groupName&&!group)return NextResponse.json({success:false,error:'گروه معتبر انتخاب کنید.'},{status:400});
        const role = (await dataStore.addRole({...body,groupId:group?.id||null}));
        return NextResponse.json({ success: true, role });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function DELETE(req: Request) {
 const actor = await requireAccess('access', 'delete'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        if (!id) {
            return NextResponse.json({ success: false, error: 'شناسه دسترسی مشخص نشده است.' }, { status: 400 });
        }
        (await dataStore.deleteRole(id));
        return NextResponse.json({ success: true });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function PATCH(req: Request) {
 const actor = await requireAccess('access', 'edit'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const body = await req.json();
        if (!body.id) {
            return NextResponse.json({ success: false, error: 'شناسه الزامی است' }, { status: 400 });
        }
        const group=body.groupName?(await dataStore.getGroups()).find(g=>g.name===body.groupName):null;
        if(body.groupName&&!group)return NextResponse.json({success:false,error:'گروه معتبر انتخاب کنید.'},{status:400});
        const updated = (await dataStore.updateRole(body.id, {
            groupId:group?.id||null,
            title: body.title,
            type: body.type,
            mobile: body.mobile,
            expiresAt: body.expiresAt||null,
            groupName: body.groupName||null,
            permissions: body.permissions
        }));
        if (!updated)
            return NextResponse.json({ success: false, error: 'نقش یافت نشد' }, { status: 404 });
        return NextResponse.json({ success: true, role: updated });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
