import { requireAccess, allowed, inScope } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';
import { validateCustomValues } from '@/lib/custom-fields';
export const dynamic = 'force-dynamic';
const publicPersonnel = ({ password, ...personnel }: any) => personnel;
export async function GET(req: Request) {
 const actor = await requireAccess(); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const { searchParams } = new URL(req.url);
        const search = searchParams.get('q')?.toLowerCase();
        let list = (await dataStore.getPersonnel()).filter(p=>inScope(actor,p));
 if(!allowed(actor,'personnel')&&!allowed(actor,'reports')&&!allowed(actor,'requests','edit')) list=list.filter(p=>p.id===actor.personnelId);
        if (search) {
            list = list.filter(p => p.firstName.toLowerCase().includes(search) ||
                p.lastName.toLowerCase().includes(search) ||
                p.personnelCode.includes(search) ||
                p.nationalCode.includes(search));
        }
        return NextResponse.json({ success: true, data: list.map(publicPersonnel) });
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
 if(body.photoToken&&!String(body.photoToken).startsWith('pending:'+actor.id+':'))return NextResponse.json({success:false,error:'عکس موقت معتبر نیست.'},{status:400});
        if(!actor.systemAdmin&&actor.scopeGroups.length&&!actor.scopeGroups.includes(body.groupId))return NextResponse.json({success:false,error:'گروه مجاز انتخاب کنید.'},{status:403});
        if (!body.firstName || !body.lastName || !body.personnelCode) {
            return NextResponse.json({ success: false, error: 'نام، نام خانوادگی و کد پرسنلی الزامی است' }, { status: 400 });
        }
        const current = body.id ? (await dataStore.getPersonnel()).find(p => p.id === body.id) : undefined;
        if((current&&!inScope(actor,current))||(!actor.systemAdmin&&actor.scopeGroups.length&&body.groupId!==undefined&&!actor.scopeGroups.includes(body.groupId)))return NextResponse.json({success:false,error:'این پرسنل یا گروه در محدودهٔ دسترسی شما نیست.'},{status:403});
        const customError = validateCustomValues((await dataStore.getCustomFields()), body.customFields ?? current?.customFields ?? {});
        if (customError)
            return NextResponse.json({ success: false, error: customError }, { status: 400 });
        const duplicate = (await dataStore.getPersonnel()).find(p => p.id !== body.id && ((body.nationalCode && p.nationalCode === body.nationalCode) || (body.personnelCode && p.personnelCode === body.personnelCode) || (body.username && p.username === body.username)));
        if (duplicate)
            return NextResponse.json({ success: false, error: 'کد ملی، کد پرسنلی یا نام کاربری قبلاً ثبت شده است.' }, { status: 409 });
        for (const [key, list] of [['workplaceId', (await dataStore.getWorkplaces())], ['shiftId', (await dataStore.getShifts())], ['workPolicyId', (await dataStore.getWorkPolicies())], ['groupId', (await dataStore.getGroups())]] as const) {
            if (body[key] && !list.some(item => item.id === body[key]))
                return NextResponse.json({ success: false, error: 'ارتباط سازمانی انتخاب‌شده معتبر نیست.' }, { status: 400 });
        }
        const workplaces = (await dataStore.getWorkplaces());
        const wp = workplaces.find(w => w.id === body.workplaceId);
        const shifts = (await dataStore.getShifts());
        const sh = shifts.find(s => s.id === body.shiftId);
        const policies = (await dataStore.getWorkPolicies());
        const pol = policies.find(p => p.id === body.workPolicyId);
        const groups = (await dataStore.getGroups());
        const grp = groups.find(g => g.id === body.groupId);
        const created = (await dataStore.addPersonnel({
            username: body.username || `user_${Date.now()}`,
            password: body.password,
            firstName: body.firstName,
            lastName: body.lastName,
            nationalCode: body.nationalCode || '0000000000',
            phone: body.phone || '09120000000',
            photoToken:body.photoToken,
            avatar: body.avatar || '',
            personnelCode: body.personnelCode,
            workplaceId: body.workplaceId || '',
            workplaceName: wp?.name || (body.workplaceId ? 'محل کار' : 'تعریف‌نشده'),
            workPolicyId: body.workPolicyId || '',
            workPolicyName: pol?.name || (body.workPolicyId ? 'سیاست کاری' : 'سیاست پیش‌فرض'),
            groupId: body.groupId || '',
            groupName: grp?.name || (body.groupId ? 'گروه کاری' : 'عمومی'),
            jobTitle: body.jobTitle || 'کارشناس',
            shiftId: body.shiftId || '',
            shiftName: sh?.name || (body.shiftId ? 'شیفت کاری' : 'تعریف‌نشده'),
            shiftStartDate: body.shiftStartDate || '1405/01/01',
            shiftEndDate: body.shiftEndDate || '1405/12/29',
            authGps: body.authGps ?? true,
            authWifi: body.authWifi ?? false,
            authDeviceLimit: body.authDeviceLimit ?? false,
            status: 'ACTIVE',
            customFields: body.customFields || {}
        }));
        return NextResponse.json({ success: true, data: publicPersonnel(created) });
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
        if (!id)
            return NextResponse.json({ success: false, error: 'شناسه الزامی است' }, { status: 400 });
        const person=(await dataStore.getPersonnel()).find(p=>p.id===id);
        if(!person||!inScope(actor,person))return NextResponse.json({success:false,error:'پرسنل در محدودهٔ دسترسی شما نیست.'},{status:403});
        (await dataStore.deletePersonnel(id));
        return NextResponse.json({ success: true });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function PATCH(req: Request) {
 const actor = await requireAccess('personnel', 'edit'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const body = await req.json();
 if(body.photoToken&&!String(body.photoToken).startsWith('pending:'+actor.id+':'))return NextResponse.json({success:false,error:'عکس موقت معتبر نیست.'},{status:400});
        if (!body.id) {
            return NextResponse.json({ success: false, error: 'شناسه الزامی است' }, { status: 400 });
        }
        const current = body.id ? (await dataStore.getPersonnel()).find(p => p.id === body.id) : undefined;
        if((current&&!inScope(actor,current))||(!actor.systemAdmin&&actor.scopeGroups.length&&body.groupId!==undefined&&!actor.scopeGroups.includes(body.groupId)))return NextResponse.json({success:false,error:'این پرسنل یا گروه در محدودهٔ دسترسی شما نیست.'},{status:403});
        const customError = body.customFields === undefined ? null : validateCustomValues((await dataStore.getCustomFields()), body.customFields);
        if (customError)
            return NextResponse.json({ success: false, error: customError }, { status: 400 });
        const duplicate = (await dataStore.getPersonnel()).find(p => p.id !== body.id && ((body.nationalCode && p.nationalCode === body.nationalCode) || (body.personnelCode && p.personnelCode === body.personnelCode) || (body.username && p.username === body.username)));
        if (duplicate)
            return NextResponse.json({ success: false, error: 'کد ملی، کد پرسنلی یا نام کاربری قبلاً ثبت شده است.' }, { status: 409 });
        for (const [key, list] of [['workplaceId', (await dataStore.getWorkplaces())], ['shiftId', (await dataStore.getShifts())], ['workPolicyId', (await dataStore.getWorkPolicies())], ['groupId', (await dataStore.getGroups())]] as const) {
            if (body[key] && !list.some(item => item.id === body[key]))
                return NextResponse.json({ success: false, error: 'ارتباط سازمانی انتخاب‌شده معتبر نیست.' }, { status: 400 });
        }
        const workplaces = (await dataStore.getWorkplaces());
        const wp = workplaces.find(w => w.id === body.workplaceId);
        const shifts = (await dataStore.getShifts());
        const sh = shifts.find(s => s.id === body.shiftId);
        const policies = (await dataStore.getWorkPolicies());
        const pol = policies.find(p => p.id === body.workPolicyId);
        const groups = (await dataStore.getGroups());
        const grp = groups.find(g => g.id === body.groupId);
        const updated = (await dataStore.updatePersonnel(body.id, {
            username: body.username,
            password: body.password,
            firstName: body.firstName,
            lastName: body.lastName,
            nationalCode: body.nationalCode,
            phone: body.phone,
            photoToken:body.photoToken,
            avatar: body.avatar,
            personnelCode: body.personnelCode,
            workplaceId: body.workplaceId,
            workplaceName: wp?.name,
            workPolicyId: body.workPolicyId,
            workPolicyName: pol?.name,
            groupId: body.groupId,
            groupName: grp?.name,
            jobTitle: body.jobTitle,
            shiftId: body.shiftId,
            shiftName: sh?.name,
            shiftStartDate: body.shiftStartDate,
            shiftEndDate: body.shiftEndDate,
            authGps: body.authGps,
            authWifi: body.authWifi,
            authDeviceLimit: body.authDeviceLimit,
            customFields: body.customFields
        }));
        if (!updated)
            return NextResponse.json({ success: false, error: 'پرسنل یافت نشد' }, { status: 404 });
        return NextResponse.json({ success: true, data: publicPersonnel(updated) });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
