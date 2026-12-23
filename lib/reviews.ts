import { allowed, Actor } from './auth';
import { database, transaction } from './database';
import { dataStore } from './store';
import { overtimeApproval } from './request-rules';
import { classifyRequest, validatePolicyRequest } from './policy-rules';

export async function notifyRequest(item: any) {
  const recipients = item.assignedToId
    ? await database().userAccount.findMany({ where: { personnelId: item.assignedToId, active: true } })
    : await database().userAccount.findMany({ where: { systemAdmin: true, active: true } });
  for (const user of recipients) {
    await database().notification.upsert({
      where: { userId_requestId: { userId: user.id, requestId: item.id } },
      create: { userId: user.id, requestId: item.id, title: `${item.personnelName} — ${item.type}` },
      update: { title: `${item.personnelName} — ${item.type}`, readAt: null, resolved: false },
    });
  }
}

export async function reviewRequest(actor: Actor, id: string, status: string, comment: string, managerApproval = false) {
  return transaction(async () => {
    if (!['تایید شده', 'رد شده'].includes(status)) throw Error('وضعیت معتبر نیست.');
    const requests = await dataStore.getRequests();
    const item = requests.find(r => r.id === id);
    if (!item) throw Error('درخواست یافت نشد.');
    if (!actor.systemAdmin && ((!allowed(actor, 'requests', 'edit') && !actor.inboxReviewer) || item.assignedToId !== actor.personnelId)) {
      throw Error('این درخواست در کارتابل مجاز شما نیست.');
    }
    if (item.status !== 'در دست بررسی') {
      return { id, success: item.status === status, alreadyReviewed: true, message: 'قبلاً بررسی شده است.' };
    }

    const approval: { requiresManagerApproval?: boolean; approvalReason?: string } = {};
    if (status === 'تایید شده') {
      const target = (await dataStore.getPersonnel()).find(p => p.id === item.personnelId);
      const policy = target?.workPolicyId ? (await dataStore.getWorkPolicies()).find(p => p.id === target.workPolicyId) : null;
      const policyCheck = validatePolicyRequest(policy, item, requests, { phase: 'APPROVE' });
      if (policyCheck.error) throw Error(policyCheck.error);

      const reasons: string[] = [];
      let needsManager = policyCheck.requiresManagerApproval;
      if (policyCheck.approvalReason) reasons.push(policyCheck.approvalReason);

      if (classifyRequest(item.type)?.key === 'overtime') {
        const ot = overtimeApproval(item, requests, await dataStore.getRequestSettings());
        if (ot.requiresManagerApproval) {
          needsManager = true;
          if (ot.approvalReason) reasons.push(ot.approvalReason);
        }
      }
      if (needsManager) {
        approval.requiresManagerApproval = true;
        approval.approvalReason = Array.from(new Set(reasons)).join('؛ ');
        if (!actor.systemAdmin || !managerApproval) {
          throw Error('عبور از سقف نیازمند تأیید صریح مالک سازمان است.');
        }
      }
    }

    const updated = await dataStore.updateRequestStatus(id, status as any, {
      ...approval,
      reviewComment: comment,
      reviewedBy: actor.name,
    });
    await database().auditEvent.create({
      data: {
        entity: 'request',
        entityId: id,
        action: status,
        userId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        reason: comment || status,
        before: item as any,
        after: updated as any,
      },
    });
    return { id, success: true, data: updated };
  });
}
