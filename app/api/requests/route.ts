import { database, transaction } from '@/lib/database';
import { notifyRequest, reviewRequest } from '@/lib/reviews';
import { requireAccess, allowed } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';
import { classifyRequest, requestInboxCategory, validatePolicyRequest } from '@/lib/policy-rules';
import { normalizeDate, overtimeApproval, requestDuration, timeMinutes, validDate } from '@/lib/request-rules';

export const dynamic = 'force-dynamic';
const bad = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status });

export async function GET(req: Request) {
  const actor = await requireAccess();
  if (actor instanceof NextResponse) return actor;
  const denied = await requireActiveLicense();
  if (denied) return denied;
  try {
    const params = new URL(req.url).searchParams;
    let list = await dataStore.getRequests();
    if (!actor.systemAdmin) {
      list = list.filter(
        r =>
          r.personnelId === actor.personnelId ||
          ((allowed(actor, 'requests', 'edit') || actor.inboxReviewer) && r.assignedToId === actor.personnelId),
      );
    }
    for (const key of ['status', 'personnelId', 'type'] as const) {
      const value = params.get(key);
      if (value && value !== 'همه') list = list.filter(r => (key === 'type' ? r.type.includes(value) : r[key] === value));
    }
    const from = params.get('fromDate');
    const to = params.get('toDate');
    if (from) list = list.filter(r => normalizeDate(r.startDate) >= normalizeDate(from));
    if (to) list = list.filter(r => normalizeDate(r.startDate) <= normalizeDate(to));
    const assignee = params.get('assignedToId');
    if (assignee) list = list.filter(r => r.assignedToId === assignee);
    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    return bad(error.message, 500);
  }
}

export async function POST(req: Request) {
  const actor = await requireAccess();
  if (actor instanceof NextResponse) return actor;
  const denied = await requireActiveLicense();
  if (denied) return denied;
  try {
    const body = await req.json();
    if (!actor.systemAdmin && body.personnelId !== actor.personnelId) return bad('ثبت درخواست برای فرد دیگر مجاز نیست.', 403);

    const personnel = await dataStore.getPersonnel();
    const target = personnel.find(p => p.id === body.personnelId || p.personnelCode === body.personnelCode);
    if (!target || target.status !== 'ACTIVE') return bad('پرسنل فعال یافت نشد.', 404);
    if (typeof body.type !== 'string' || !body.type.trim()) return bad('نوع درخواست الزامی است.');

    const type = body.type.trim();
    const info = classifyRequest(type);
    if (!info) return bad('نوع درخواست معتبر نیست.');

    const isOvertime = info.key === 'overtime';
    const isMission = info.key === 'mission';
    const isManualTraffic = info.key === 'manualTraffic';
    const isProjectTraffic = info.key === 'projectTraffic';
    const isTraffic = isManualTraffic || isProjectTraffic;
    const isShiftMove = info.key === 'shiftMove';
    const isShiftSwap = info.key === 'shiftSwap';
    const isOffset = info.key === 'offset';
    const isLeave = info.key === 'annualLeave' || info.key === 'sickLeave' || info.key === 'unpaidLeave';
    const isHourly = info.unit === 'HOURLY';

    const startDate = normalizeDate(String(body.startDate || ''));
    const endDate = normalizeDate(String(isTraffic || isHourly ? startDate : body.endDate || body.startDate || ''));
    if (!validDate(startDate) || !validDate(endDate) || endDate < startDate) return bad('بازه تاریخ معتبر وارد کنید.');

    let durationMinutes: number | undefined;
    try {
      if (isHourly) {
        if (startDate !== endDate) return bad('برای درخواست ساعتی، اضافه‌کاری و تهاتر، هر روز را جداگانه ثبت کنید.');
        if (isOffset && body.durationMinutes !== undefined && !body.startTime && !body.endTime) {
          const parsed = Number(body.durationMinutes);
          if (!Number.isFinite(parsed) || parsed <= 0) return bad('مدت تهاتر باید بزرگ‌تر از صفر باشد.');
          durationMinutes = Math.round(parsed);
        } else {
          durationMinutes = requestDuration(body.startTime || '', body.endTime || '');
        }
      }
      if (isTraffic) {
        timeMinutes(body.startTime || '');
        if (!['CHECK_IN', 'CHECK_OUT'].includes(body.trafficType)) return bad('نوع تردد معتبر نیست.');
      }
    } catch (error: any) {
      return bad(error.message);
    }

    let projectId: string | undefined;
    let projectName: string | undefined;
    if (isProjectTraffic) {
      const project = (await dataStore.getProjects()).find(p => p.id === body.projectId);
      if (!project) return bad('انتخاب پروژه معتبر الزامی است.');
      projectId = project.id;
      projectName = project.name;
    }

    let targetShiftId: string | undefined;
    let targetShiftName: string | undefined;
    if (isShiftMove) {
      const shift = (await dataStore.getShifts()).find(s => s.id === body.targetShiftId);
      if (!shift) return bad('شیفت مقصد را انتخاب کنید.');
      targetShiftId = shift.id;
      targetShiftName = shift.name;
    }

    let swapPersonnelId: string | undefined;
    let swapPersonnelName: string | undefined;
    if (isShiftSwap) {
      const colleague = personnel.find(p => p.id === body.swapPersonnelId && p.status === 'ACTIVE');
      if (!colleague || colleague.id === target.id) return bad('همکار فعال دیگری برای تعویض شیفت انتخاب کنید.');
      swapPersonnelId = colleague.id;
      swapPersonnelName = `${colleague.firstName} ${colleague.lastName}`;
    }

    if (isMission && !String(body.destination || '').trim()) return bad('مقصد مأموریت الزامی است.');
    if (!String(body.reason || '').trim()) return bad('علت یا شرح درخواست الزامی است.');

    if (isLeave) {
      const holidays = await dataStore.getHolidays();
      if (holidays.some(h => {
        const date = normalizeDate(h.date);
        return date >= startDate && date <= endDate;
      })) {
        return bad('بازه مرخصی شامل تعطیلی رسمی است؛ روزهای کاری را جداگانه ثبت کنید.');
      }
    }

    const existingRequests = await dataStore.getRequests();
    const policy = target.workPolicyId ? (await dataStore.getWorkPolicies()).find(p => p.id === target.workPolicyId) : null;
    const policyCheck = validatePolicyRequest(
      policy,
      {
        personnelId: target.id,
        type,
        startDate,
        endDate,
        startTime: body.startTime,
        endTime: body.endTime,
        durationMinutes,
      },
      existingRequests,
      { phase: 'SUBMIT' },
    );
    if (policyCheck.error) return bad(policyCheck.error);

    const settings = await dataStore.getRequestSettings();
    const otApproval = isOvertime ? overtimeApproval({ personnelId: target.id, startDate, durationMinutes }, existingRequests, settings) : { requiresManagerApproval: false, approvalReason: '' };
    const requiresManagerApproval = policyCheck.requiresManagerApproval || otApproval.requiresManagerApproval;
    const approvalReason = Array.from(new Set([policyCheck.approvalReason, otApproval.approvalReason].filter(Boolean))).join('؛ ');

    const category = info.category;
    let assignedToId = body.assignedToId || (isMission ? settings.missionCoordinatorId : isOvertime ? settings.overtimeApproverId : '');
    const members = await database().inboxMember.findMany({ where: { category, active: true } });
    if (!body.assignedToId) assignedToId = members.find(m => m.isDefault)?.personnelId || assignedToId;
    if (assignedToId && !members.some(m => m.personnelId === assignedToId)) return bad('مسئول کارتابل فعال نیست.');

    const assignee = personnel.find(p => p.id === assignedToId);
    const created = await transaction(async () => {
      const item = await dataStore.addRequest({
        personnelId: target.id,
        personnelName: `${target.firstName} ${target.lastName}`,
        personnelCode: target.personnelCode,
        type,
        status: 'در دست بررسی',
        startDate,
        endDate,
        startTime: (isHourly && body.startTime) || isTraffic ? body.startTime : undefined,
        endTime: isHourly && body.endTime ? body.endTime : undefined,
        reason: String(body.reason).trim(),
        durationMinutes,
        ...(requiresManagerApproval ? { requiresManagerApproval: true, approvalReason } : {}),
        trafficType: isTraffic ? body.trafficType : undefined,
        workplaceId: isTraffic ? body.workplaceId : undefined,
        workplaceName: isTraffic ? body.workplaceName : undefined,
        projectId,
        projectName,
        targetShiftId,
        targetShiftName,
        swapPersonnelId,
        swapPersonnelName,
        destination: isMission ? String(body.destination).trim() : undefined,
        replacementName: isLeave ? body.replacementName : undefined,
        assignedToId: assignedToId || undefined,
        assignedToName: assignee
          ? `${assignee.firstName} ${assignee.lastName}`
          : isMission
            ? 'مسئول هماهنگی مأموریت'
            : isOvertime
              ? 'مدیر / منابع انسانی'
              : undefined,
        coordinationNeeds: isMission ? String(body.coordinationNeeds || '').trim() : undefined,
        coordinationStatus: isMission ? 'PENDING' : undefined,
      });
      await notifyRequest(item);
      return item;
    });
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error: any) {
    return bad(error.message, 500);
  }
}

export async function PATCH(req: Request) {
  const actor = await requireAccess();
  if (actor instanceof NextResponse) return actor;
  try {
    const body = await req.json();
    if (Object.prototype.hasOwnProperty.call(body, 'assignedToId')) {
      if (!allowed(actor, 'settings', 'edit')) return bad('مجوز مدیریت کارتابل لازم است.', 403);
      const data = await transaction(async () => {
        const item = await database().request.findUnique({ where: { id: body.id } });
        if (!item || item.status !== 'در دست بررسی') throw Error('فقط درخواست باز قابل ارجاع است.');
        const category = requestInboxCategory(item.type);
        const member = await database().inboxMember.findFirst({ where: { personnelId: body.assignedToId || '', category, active: true } });
        const person = member ? await database().personnel.findUnique({ where: { id: member.personnelId } }) : null;
        const account = person ? await database().userAccount.findUnique({ where: { personnelId: person.id } }) : null;
        if (!person || !account?.active) throw Error('مسئول فعال و مجاز انتخاب کنید.');
        const updated = await dataStore.updateRequest(item.id, {
          assignedToId: person.id,
          assignedToName: `${person.firstName} ${person.lastName}`,
        });
        await database().notification.updateMany({ where: { requestId: item.id }, data: { resolved: true } });
        await notifyRequest(updated);
        await database().auditEvent.create({
          data: {
            entity: 'request',
            entityId: item.id,
            action: 'REASSIGNED',
            userId: actor.id,
            actorName: actor.name,
            actorRole: actor.role,
            reason: String(body.reason || 'ارجاع کارتابل'),
            before: item as any,
            after: updated as any,
          },
        });
        return updated;
      });
      return NextResponse.json({ success: true, data });
    }
    if (body.coordinationStatus === 'READY') {
      const item = (await dataStore.getRequests()).find(r => r.id === body.id);
      if (!item || (!actor.systemAdmin && ((!allowed(actor, 'requests', 'edit') && !actor.inboxReviewer) || item.assignedToId !== actor.personnelId))) {
        return bad('دسترسی ندارید.', 403);
      }
      if (!item.type.includes('ماموریت') || item.status !== 'تایید شده' || !String(body.coordinationComment || '').trim()) {
        return bad('مأموریت تأییدشده و شرح هماهنگی لازم است.');
      }
      return NextResponse.json({ success: true, data: await dataStore.updateCoordination(item.id, String(body.coordinationComment).trim()) });
    }
    const result = await reviewRequest(actor, body.id, body.status, String(body.reviewComment || ''), body.managerApproval === true);
    return NextResponse.json(result.success ? { success: true, data: result.data || null } : result, { status: result.success ? 200 : 409 });
  } catch (e: any) {
    return bad(e.message, 400);
  }
}
