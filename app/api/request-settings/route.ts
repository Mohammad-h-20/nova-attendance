import { database,transaction } from '@/lib/database';
import { requireAccess, allowed } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';
export const dynamic = 'force-dynamic';
export async function GET() {
 const actor = await requireAccess(); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        return NextResponse.json({ success: true, data: (await dataStore.getRequestSettings()) });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
export async function PUT(req: Request) {
    const actor=await requireAccess('settings','edit');if(actor instanceof NextResponse)return actor;
    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const body = await req.json();
        if (![body.dailyOvertimeHours, body.monthlyOvertimeHours].every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0) || body.dailyOvertimeHours > 24 || body.monthlyOvertimeHours > 744) {
            return NextResponse.json({ success: false, error: 'سقف روزانه باید بین صفر و ۲۴ و ماهانه بین صفر و ۷۴۴ ساعت باشد.' }, { status: 400 });
        }
        const personnel = (await dataStore.getPersonnel());
        for (const id of [body.overtimeApproverId, body.missionCoordinatorId]) {
            if (typeof id !== 'string' || (id && !personnel.some(p => p.id === id && p.status === 'ACTIVE'))) {
                return NextResponse.json({ success: false, error: 'مسئول انتخاب‌شده معتبر نیست.' }, { status: 400 });
            }
        }
        const settings = await transaction(async()=>{const saved=await dataStore.saveRequestSettings({
            dailyOvertimeHours: body.dailyOvertimeHours, monthlyOvertimeHours: body.monthlyOvertimeHours,
            overtimeApproverId: body.overtimeApproverId, missionCoordinatorId: body.missionCoordinatorId
        });
        for(const [category,id]of [['OVERTIME',body.overtimeApproverId],['MISSION',body.missionCoordinatorId]]){
          await database().inboxMember.updateMany({where:{category},data:{isDefault:false}});
          if(id)await database().inboxMember.upsert({where:{personnelId_category:{personnelId:id,category}},create:{personnelId:id,category,isDefault:true},update:{active:true,isDefault:true}});
        }return saved;});
        return NextResponse.json({ success: true, data: settings });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
