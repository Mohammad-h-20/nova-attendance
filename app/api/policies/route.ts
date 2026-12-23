import { requireAccess } from '@/lib/auth';
import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';
import {
  legacyColumnsFromRules,
  normalizeWorkPolicy,
  sanitizePolicyRules,
  validatePolicyRules,
} from '@/lib/policy-rules';
import { today } from '@/lib/request-rules';

export const dynamic = 'force-dynamic';

function buildPolicyPayload(body: any, existingYear?: string) {
  const name = String(body.name || '').trim();
  if (!name) throw new Error('نام سیاست کاری الزامی است.');
  const year = /^1[34]\d{2}$/.test(String(body.year || '')) ? String(body.year) : existingYear || today().slice(0, 4);
  const rules = body.rules
    ? sanitizePolicyRules(body.rules, year)
    : sanitizePolicyRules(
        {
          annualLeave: {
            byYear: {
              [year]: {
                yearlyCapMinutes:
                  body.yearlyLeaveCapHours === '' || body.yearlyLeaveCapHours === null || body.yearlyLeaveCapHours === undefined
                    ? null
                    : Number(body.yearlyLeaveCapHours) * 60 + Number(body.yearlyLeaveCapMinutes || 0),
                allowExceedYearly: Boolean(body.allowExceedYearlyCap),
                monthlyCapMinutes:
                  body.monthlyLeaveCapHours === '' || body.monthlyLeaveCapHours === null || body.monthlyLeaveCapHours === undefined
                    ? null
                    : Number(body.monthlyLeaveCapHours) * 60 + Number(body.monthlyLeaveCapMinutes || 0),
                allowExceedMonthly: Boolean(body.allowExceedMonthlyCap),
                transferableMinutes:
                  body.transferableLeaveHours === '' || body.transferableLeaveHours === null || body.transferableLeaveHours === undefined
                    ? null
                    : Number(body.transferableLeaveHours) * 60 + Number(body.transferableLeaveMinutes || 0),
              },
            },
            hourly: {
              maxCountYear: body.yearlyMaxHourlyRequests ?? null,
              maxCountMonth: body.monthlyMaxHourlyRequests ?? null,
              minDuration:
                body.minHourlyRequestHours === '' || body.minHourlyRequestHours === null || body.minHourlyRequestHours === undefined
                  ? null
                  : Number(body.minHourlyRequestHours) * 60 + Number(body.minHourlyRequestMinutes || 0),
              maxDuration:
                body.maxHourlyRequestHours === '' || body.maxHourlyRequestHours === null || body.maxHourlyRequestHours === undefined
                  ? null
                  : Number(body.maxHourlyRequestHours) * 60 + Number(body.maxHourlyRequestMinutes || 0),
              deadline: {
                mode: 'AFTER',
                daysAfter: body.deadlineDaysAfter ?? null,
                daysBefore: body.deadlineDaysBefore ?? null,
                anchor: 'START',
              },
            },
          },
        },
        year,
      );
  validatePolicyRules(rules);
  return {
    name,
    description: String(body.description || '').trim(),
    enforceTimeConstraint: Boolean(body.enforceTimeConstraint),
    year,
    mode: body.mode === 'روزانه' ? ('روزانه' as const) : ('ساعتی' as const),
    ...legacyColumnsFromRules(rules, year),
    rules,
  };
}

export async function GET(req: Request) {
  const actor = await requireAccess('settings', 'view');
  if (actor instanceof NextResponse) return actor;
  const denied = await requireActiveLicense();
  if (denied) return denied;
  try {
    const id = new URL(req.url).searchParams.get('id');
    const list = (await dataStore.getWorkPolicies()).map(normalizeWorkPolicy);
    if (id) {
      const found = list.find(item => item.id === id);
      if (!found) return NextResponse.json({ success: false, error: 'سیاست کاری یافت نشد.' }, { status: 404 });
      return NextResponse.json({ success: true, data: found });
    }
    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const actor = await requireAccess('settings', 'edit');
  if (actor instanceof NextResponse) return actor;
  const denied = await requireActiveLicense();
  if (denied) return denied;
  try {
    const payload = buildPolicyPayload(await req.json());
    const created = await dataStore.addWorkPolicy(payload);
    return NextResponse.json({ success: true, data: normalizeWorkPolicy(created) });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

async function updatePolicy(req: Request) {
  const actor = await requireAccess('settings', 'edit');
  if (actor instanceof NextResponse) return actor;
  const denied = await requireActiveLicense();
  if (denied) return denied;
  try {
    const body = await req.json();
    const id = String(body.id || '').trim();
    if (!id) return NextResponse.json({ success: false, error: 'شناسه سیاست کاری الزامی است.' }, { status: 400 });
    const existing = (await dataStore.getWorkPolicies()).find(item => item.id === id);
    if (!existing) return NextResponse.json({ success: false, error: 'سیاست کاری یافت نشد.' }, { status: 404 });
    const payload = buildPolicyPayload(body, existing.year);
    const updated = await dataStore.updateWorkPolicy(id, payload);
    return NextResponse.json({ success: true, data: updated ? normalizeWorkPolicy(updated) : null });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export const PUT = updatePolicy;
export const PATCH = updatePolicy;

export async function DELETE(req: Request) {
  const actor = await requireAccess('settings', 'delete');
  if (actor instanceof NextResponse) return actor;
  const denied = await requireActiveLicense();
  if (denied) return denied;
  try {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'شناسه الزامی است' }, { status: 400 });
    await dataStore.deleteWorkPolicy(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
