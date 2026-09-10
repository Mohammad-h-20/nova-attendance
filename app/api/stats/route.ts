import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date') || '1405-06-19';

    const personnel = dataStore.getPersonnel();
    const logs = dataStore.getAttendanceLogs().filter(l => l.date === date && l.type === 'CHECK_IN');
    const requests = dataStore.getRequests().filter(r => r.status === 'تایید شده' && r.type.includes('مرخصی'));

    const presentPersonnelIds = new Set(logs.map(l => l.personnelId));
    const leavePersonnelIds = new Set(requests.map(r => r.personnelId));

    const presentList = logs.map(l => {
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

    const absentList = personnel
      .filter(p => !presentPersonnelIds.has(p.id) && !leavePersonnelIds.has(p.id))
      .map(p => ({
        id: p.id,
        personnelCode: p.personnelCode,
        name: `${p.firstName} ${p.lastName}`,
        jobTitle: p.jobTitle,
        group: p.groupName || 'عمومی'
      }));

    const stats = {
      totalPersonnel: personnel.length,
      presentToday: presentPersonnelIds.size,
      absentToday: absentList.length,
      onLeaveToday: leavePersonnelIds.size,
      presentList,
      absentList
    };

    return NextResponse.json({ success: true, data: stats });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
