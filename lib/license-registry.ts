import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { LicenseInfo, ManagedLicense } from './types';
import { expiryTime, generateLicenseKey, validExpiry, verifyLicenseKey } from './license-keys';

export const licenseFile = () => process.env.LICENSE_PATH || path.join(process.cwd(), 'license.json');
const registryFile = () => process.env.LICENSE_REGISTRY_PATH || path.join(process.cwd(), 'licenses.json');

export class LicenseError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export function writeLicenseFile(file: string, value: unknown) {
  const temporary = `${file}.${crypto.randomUUID()}.tmp`;
  try {
    fs.writeFileSync(temporary, JSON.stringify(value, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(temporary, file);
  } finally { if (fs.existsSync(temporary)) fs.unlinkSync(temporary); }
}

function history(action: string, detail: string) {
  return { id: crypto.randomUUID(), action, detail, at: new Date().toISOString() };
}

function readRegistry(): ManagedLicense[] {
  const file = registryFile();
  if (fs.existsSync(file)) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (data.version !== 1 || !Array.isArray(data.licenses)) throw new LicenseError('فایل لایسنس‌ها معتبر نیست؛ اطلاعات بازنویسی نشد.', 500);
    return data.licenses;
  }
  const records: ManagedLicense[] = [];
  if (fs.existsSync(licenseFile())) {
    const current = JSON.parse(fs.readFileSync(licenseFile(), 'utf8'));
    if (current.key) {
      const verified = verifyLicenseKey(current.key, undefined, true);
      if (verified.valid && verified.payload) {
        const now = new Date().toISOString();
        records.push({ ...verified.payload, id: verified.payload.licenseId || crypto.randomUUID(),
          key: current.key, name: current.name || 'سازمان اصلی حضورک', enabled: current.isActive !== false,
          maxInstallations: 1, updatedAt: now, notes: 'لایسنس فعلی سامانه', installations: [],
          history: [history('IMPORTED', 'لایسنس فعلی بدون تغییر تاریخ اعتبار به کنسول مدیریت منتقل شد.')] });
      }
    }
  }
  saveRegistry(records);
  return records;
}

function saveRegistry(licenses: ManagedLicense[]) { writeLicenseFile(registryFile(), { version: 1, licenses }); }

export function licenseInfo(record: ManagedLicense): LicenseInfo {
  const expired = expiryTime(record.validUntil) < Date.now();
  const status = !record.enabled ? 'DISABLED' : expired ? 'EXPIRED' : 'ACTIVE';
  return { id: record.id, name: record.name, companyName: record.companyName, key: record.key,
    licenseType: record.licenseType, maxPersonnel: record.maxPersonnel, validUntil: record.validUntil,
    issuedAt: record.issuedAt, isActive: status === 'ACTIVE', status,
    remainingDays: Math.max(0, Math.ceil((expiryTime(record.validUntil) - Date.now()) / 86400000)),
    checkedAt: new Date().toISOString(),
    message: status === 'DISABLED' ? 'این لایسنس توسط مدیر غیرفعال شده است.' : expired ? 'مدت اعتبار لایسنس تمام شده است.' : undefined };
}

export function listLicenses() { return readRegistry(); }

export function resolveManagedKey(key: string): LicenseInfo {
  const verification = verifyLicenseKey(key, undefined, true);
  if (!verification.valid) throw new LicenseError(verification.error || 'کلید نامعتبر است.');
  const record = readRegistry().find(item => item.key === key);
  if (!record) throw new LicenseError('این کلید در سرور مرکزی ثبت نشده است.', 404);
  return licenseInfo(record);
}

function fields(input: any) {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const companyName = typeof input.companyName === 'string' ? input.companyName.trim() : '';
  if (!name || name.length > 120 || !companyName || companyName.length > 160) throw new LicenseError('نام لایسنس و سازمان را وارد کنید.');
  if (!['STANDARD', 'GOLD', 'ENTERPRISE'].includes(input.licenseType)) throw new LicenseError('نوع پلن معتبر نیست.');
  if (!Number.isInteger(input.maxPersonnel) || input.maxPersonnel < 1 || input.maxPersonnel > 1000000) throw new LicenseError('ظرفیت پرسنل باید عددی بین ۱ تا ۱۰۰۰۰۰۰ باشد.');
  if (!Number.isInteger(input.maxInstallations) || input.maxInstallations < 1 || input.maxInstallations > 10000) throw new LicenseError('تعداد نصب مجاز باید بین ۱ تا ۱۰۰۰۰ باشد.');
  if (!validExpiry(input.validUntil)) throw new LicenseError('تاریخ اعتبار معتبر نیست.');
  if (input.notes != null && (typeof input.notes !== 'string' || input.notes.length > 2000)) throw new LicenseError('یادداشت حداکثر ۲۰۰۰ کاراکتر است.');
  return { name, companyName, licenseType: input.licenseType as ManagedLicense['licenseType'],
    maxPersonnel: input.maxPersonnel, maxInstallations: input.maxInstallations, validUntil: input.validUntil, notes: input.notes || '' };
}

export function createLicense(input: unknown): ManagedLicense {
  const values = fields(input);
  if (expiryTime(values.validUntil) < Date.now()) throw new LicenseError('برای صدور، تاریخ امروز یا بعد از آن را انتخاب کنید.');
  const records = readRegistry();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const record: ManagedLicense = { ...values, id, enabled: true, issuedAt: now, updatedAt: now,
    key: generateLicenseKey({ companyName: values.companyName, licenseType: values.licenseType, maxPersonnel: values.maxPersonnel, validUntil: values.validUntil, licenseId: id, issuedAt: now }), installations: [], history: [history('CREATED', 'صدور لایسنس جدید')] };
  records.unshift(record); saveRegistry(records); return record;
}

export function updateLicense(id: string, input: any): ManagedLicense {
  const records = readRegistry();
  const record = records.find(item => item.id === id);
  if (!record) throw new LicenseError('لایسنس پیدا نشد.', 404);
  if (input.expectedUpdatedAt !== record.updatedAt) throw new LicenseError('اطلاعات توسط مدیر دیگری تغییر کرده است؛ فهرست را تازه‌سازی کنید.', 409);
  let detail: string;
  if (input.action === 'TOGGLE') {
    if (typeof input.enabled !== 'boolean') throw new LicenseError('وضعیت معتبر نیست.');
    record.enabled = input.enabled; detail = input.enabled ? 'لایسنس فعال شد.' : 'لایسنس غیرفعال شد.';
  } else if (input.action === 'EDIT') {
    const next = fields(input);
    if (next.maxInstallations < record.installations.length) throw new LicenseError('سقف نصب نمی‌تواند از تعداد نصب‌های ثبت‌شده کمتر باشد.');
    const labels = { name: 'نام', companyName: 'سازمان', licenseType: 'پلن', validUntil: 'اعتبار', maxPersonnel: 'ظرفیت پرسنل', maxInstallations: 'سقف نصب' };
    const changes = (Object.keys(labels) as (keyof typeof labels)[]).filter(key => record[key] !== next[key]).map(key => `${labels[key]} از ${record[key]} به ${next[key]}`);
    if (record.notes !== next.notes) changes.push('یادداشت داخلی ویرایش شد');
    detail = changes.length ? changes.join('؛ ') : 'مشخصات بدون تغییر ذخیره شد.';
    Object.assign(record, next);
  } else if (input.action === 'ADJUST_DAYS') {
    if (!Number.isInteger(input.days) || input.days === 0 || Math.abs(input.days) > 3650) throw new LicenseError('تغییر اعتبار باید بین ۱ تا ۳۶۵۰ روز باشد.');
    const date = new Date(`${record.validUntil}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + input.days);
    const before = record.validUntil; record.validUntil = date.toISOString().slice(0, 10);
    detail = `${input.days > 0 ? 'تمدید' : 'کاهش'} اعتبار از ${before} به ${record.validUntil}`;
  } else throw new LicenseError('عملیات معتبر نیست.');
  record.updatedAt = new Date(Math.max(Date.now(), Date.parse(record.updatedAt) + 1)).toISOString();
  record.history.unshift(history(input.action, detail));
  saveRegistry(records); return record;
}

export function validateInstallation(key: string, installationId: string, name: string): LicenseInfo {
  if (typeof installationId !== 'string' || !/^[a-zA-Z0-9_-]{8,128}$/.test(installationId)) throw new LicenseError('شناسه نصب معتبر نیست.');
  const info = resolveManagedKey(key);
  if (!info.isActive) return info;
  const records = readRegistry();
  const record = records.find(item => item.key === key)!;
  const existing = record.installations.find(item => item.id === installationId);
  const now = new Date().toISOString();
  if (existing) { existing.lastSeen = now; }
  else {
    if (record.installations.length >= record.maxInstallations) throw new LicenseError('سقف تعداد نصب مجاز تکمیل شده است.', 403);
    record.installations.push({ id: installationId, name: String(name || 'نصب مشتری').slice(0, 120), firstSeen: now, lastSeen: now });
    record.history.unshift(history('INSTALLATION', 'یک نصب جدید به لایسنس متصل شد.'));
  }
  saveRegistry(records); return info;
}
