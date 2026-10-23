import { requireAccess, allowed, inScope } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';
import { normalizeDate, today } from '@/lib/request-rules';
export async function GET(req: Request) {
 const actor = await requireAccess('dashboard', 'view'); if (actor instanceof NextResponse) return actor;

    const denied = await requireActiveLicense();
    if (denied)
        return denied;
    try {
        const { searchParams } = new URL(req.url);
        const date = normalizeDate(searchParams.get('date') || today());
        const personnel = (await dataStore.getPersonnel()).filter(p => p.status === 'ACTIVE'&&inScope(actor,p));
        const logs = (await dataStore.getAttendanceLogs()).filter(l => normalizeDate(l.date) === date && l.type === 'CHECK_IN' && personnel.some(p => p.id === l.personnelId));
        const allRequests = (await dataStore.getRequests());
        const activeRequests = allRequests.filter(r => normalizeDate(r.startDate) <= date && normalizeDate(r.endDate || r.startDate) >= date && personnel.some(p => p.id === r.personnelId));
        const leaveRequests = activeRequests.filter(r => r.status === 'تایید شده' && r.type.includes('مرخصی'));
        const missionRequests = activeRequests.filter(r => r.status === 'تایید شده' && r.type.includes('ماموریت'));
        const presentPersonnelIds = new Set(logs.map(l => l.personnelId));
        const leavePersonnelIds = new Set(leaveRequests.map(r => r.personnelId));
        const missionPersonnelIds = new Set(missionRequests.map(r => r.personnelId));
        const presentList = Array.from(presentPersonnelIds).map(id => {
            const l = logs.filter(log => log.personnelId === id).sort((a, b) => a.time.localeCompare(b.time))[0];
            const p = personnel.find(item => item.id === l.personnelId);
            return {
                id: l.id,
                personnelId: l.personnelId,
                personnelCode: l.personnelCode,
                name: l.personnelName,
                workplace: l.workplaceName || p?.workplaceName || 'دفتر مرکزی',
                checkInTime: l.time,
                status: l.status,
                method: l.method
            };
        });
        // Absent list (neither present, nor on leave, nor on mission)
        const absentList = personnel
            .filter(p => !presentPersonnelIds.has(p.id) && !leavePersonnelIds.has(p.id) && !missionPersonnelIds.has(p.id))
            .map(p => ({
            id: p.id,
            personnelCode: p.personnelCode,
            name: `${p.firstName} ${p.lastName}`,
            jobTitle: p.jobTitle,
            group: p.groupName || 'عمومی'
        }));
        // Leave list (پرسنل حاضر در مرخصی امروز)
        const leaveList = leaveRequests.map(r => {
            const p = personnel.find(item => item.id === r.personnelId);
            return {
                id: r.id,
                personnelCode: p?.personnelCode || '---',
                name: r.personnelName,
                type: r.type,
                duration: r.startTime && r.endTime ? `${r.startTime} الی ${r.endTime}` : 'تمام روز',
                reason: r.reason || 'مرخصی استحقاقی',
                status: r.status
            };
        });
        // Mission list (پرسنل حاضر در ماموریت امروز)
        const missionList = missionRequests.map(r => {
            const p = personnel.find(item => item.id === r.personnelId);
            return {
                id: r.id,
                personnelCode: p?.personnelCode || '---',
                name: r.personnelName,
                type: r.type,
                duration: r.startTime && r.endTime ? `${r.startTime} الی ${r.endTime}` : 'ماموریت روزانه',
                reason: r.reason || 'ماموریت سازمانی',
                status: r.status
            };
        });
        // Calculate Analytics
        let onTimeCount = 0;
        let lateCount = 0;
        logs.forEach(l => {
            const [h, m] = l.time.split(':').map(Number);
            if (h < 8 || (h === 8 && m <= 15)) {
                onTimeCount++;
            }
            else {
                lateCount++;
            }
        });
        const punctualityRate = logs.length > 0
            ? Math.round((onTimeCount / logs.length) * 100)
            : 100;
        const stats = {
            totalPersonnel: personnel.length,
            presentToday: presentPersonnelIds.size,
            absentToday: absentList.length,
            onLeaveToday: leavePersonnelIds.size,
            onMissionToday: missionPersonnelIds.size,
            presentList,
            absentList,
            leaveList,
            missionList,
            analytics: {
                onTimeCount,
                lateCount,
                punctualityRate,
                totalRequests: allRequests.length,
                pendingRequests: allRequests.filter(r => r.status === 'در دست بررسی').length,
                approvedRequests: allRequests.filter(r => r.status === 'تایید شده').length,
                rejectedRequests: allRequests.filter(r => r.status === 'رد شده').length,
                workplaceCount: (await dataStore.getWorkplaces()).length,
                shiftsCount: (await dataStore.getShifts()).length
            }
        };
        return NextResponse.json({ success: true, data: stats });
    }
    catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
