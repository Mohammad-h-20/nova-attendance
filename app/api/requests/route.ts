import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';
import type { RequestItem } from '@/lib/types';
import { normalizeDate, overtimeApproval, requestDuration, timeMinutes, validDate } from '@/lib/request-rules';

export const dynamic = 'force-dynamic';
const bad = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status });

export async function GET(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const params = new URL(req.url).searchParams;
    let list = dataStore.getRequests();
    for (const key of ['status', 'personnelId', 'type'] as const) {
      const value = params.get(key);
      if (value && value !== 'همه') list = list.filter(r => key === 'type' ? r.type.includes(value) : r[key] === value);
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
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const body = await req.json();
    const personnel = dataStore.getPersonnel();
    const target = personnel.find(p => p.id === body.personnelId || p.personnelCode === body.personnelCode);
    if (!target || target.status !== 'ACTIVE') return bad('پرسنل فعال یافت نشد.', 404);
    if (typeof body.type !== 'string' || !body.type.trim()) return bad('نوع درخواست الزامی است.');
    const type = body.type;
    const isOvertime = type.includes('اضافه');
    const isMission = type.includes('ماموریت');
    const isTraffic = type === 'تردد دستی';
    const isHourly = type.includes('ساعتی') || isOvertime;
    if (!isOvertime && !isMission && !isTraffic && !type.includes('مرخصی')) return bad('نوع درخواست معتبر نیست.');
    const startDate = normalizeDate(String(body.startDate || ''));
    const endDate = normalizeDate(String(body.endDate || body.startDate || ''));
    if (!validDate(startDate) || !validDate(endDate) || endDate < startDate) return bad('بازه تاریخ معتبر وارد کنید.');
    let durationMinutes: number | undefined;
    try {
      if (isHourly) {
        if (startDate !== endDate) return bad('برای درخواست ساعتی و اضافه‌کاری، هر روز را جداگانه ثبت کنید.');
        durationMinutes = requestDuration(body.startTime || '', body.endTime || '');
      }
      if (isTraffic) {
        timeMinutes(body.startTime || '');
        if (!['CHECK_IN', 'CHECK_OUT'].includes(body.trafficType)) return bad('نوع تردد معتبر نیست.');
      }
    } catch (error: any) { return bad(error.message); }
    if (isMission && !String(body.destination || '').trim()) return bad('مقصد مأموریت الزامی است.');
    if (!String(body.reason || '').trim()) return bad('علت یا شرح درخواست الزامی است.');
    if (type.includes('مرخصی') && dataStore.getHolidays().some(h => {
      const date = normalizeDate(h.date);
      return date >= startDate && date <= endDate;
    })) return bad('بازه مرخصی شامل تعطیلی رسمی است؛ روزهای کاری را جداگانه ثبت کنید.');

    const settings = dataStore.getRequestSettings();
    const approval = isOvertime ? overtimeApproval({ personnelId: target.id, startDate, durationMinutes }, dataStore.getRequests(), settings) : {};
    const assignedToId = isMission ? settings.missionCoordinatorId : isOvertime ? settings.overtimeApproverId : '';
    const assignee = personnel.find(p => p.id === assignedToId);
    const created = dataStore.addRequest({
      personnelId: target.id, personnelName: `${target.firstName} ${target.lastName}`, personnelCode: target.personnelCode,
      type, status: 'در دست بررسی', startDate, endDate,
      startTime: isHourly || isTraffic ? body.startTime : undefined,
      endTime: isHourly ? body.endTime : undefined,
      reason: String(body.reason).trim(), durationMinutes, ...approval,
      trafficType: isTraffic ? body.trafficType : undefined,
      workplaceId: isTraffic ? body.workplaceId : undefined,
      workplaceName: isTraffic ? body.workplaceName : undefined,
      destination: isMission ? String(body.destination).trim() : undefined,
      replacementName: body.replacementName,
      assignedToId: assignedToId || undefined,
      assignedToName: assignee ? `${assignee.firstName} ${assignee.lastName}` : isMission ? 'مسئول هماهنگی مأموریت' : isOvertime ? 'مدیر / منابع انسانی' : undefined,
      coordinationNeeds: isMission ? String(body.coordinationNeeds || '').trim() : undefined,
      coordinationStatus: isMission ? 'PENDING' : undefined
    });
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error: any) { return bad(error.message, 500); }
}

export async function PATCH(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const body = await req.json();
    const item = dataStore.getRequests().find(r => r.id === body.id);
    if (!item) return bad('درخواست یافت نشد.', 404);
    if (body.coordinationStatus === 'READY') {
      if (!item.type.includes('ماموریت') || item.status !== 'تایید شده') return bad('هماهنگی فقط برای مأموریت تأییدشده قابل ثبت است.');
      if (!String(body.coordinationComment || '').trim()) return bad('شرح هماهنگی انجام‌شده را وارد کنید.');
      const updated = dataStore.updateCoordination(item.id, String(body.coordinationComment).trim());
      return NextResponse.json({ success: true, data: updated });
    }
    if (!['تایید شده', 'رد شده'].includes(body.status)) return bad('وضعیت معتبر نیست.');
    if (item.status !== 'در دست بررسی') {
      if (item.status === body.status) return NextResponse.json({ success: true, data: item });
      return bad('درخواست قبلاً بررسی شده است.', 409);
    }
    const approval: Partial<RequestItem> = item.type.includes('اضافه') ? overtimeApproval(item, dataStore.getRequests(), dataStore.getRequestSettings()) : {};
    if (body.status === 'تایید شده' && approval.requiresManagerApproval && body.managerApproval !== true) return bad('این اضافه‌کاری از سقف مجاز عبور می‌کند و به تأیید صریح مدیر نیاز دارد.');
    const updated = dataStore.updateRequestStatus(item.id, body.status, { ...approval, reviewComment: String(body.reviewComment || '') });
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) { return bad(error.message, 500); }
}
