import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { LicenseInfo } from './types';
import { licenseFile, resolveManagedKey, writeLicenseFile } from './license-registry';

export { generateLicenseKey, verifyLicenseKey } from './license-keys';
export type { LicensePayload } from './license-keys';

function installationId(): string {
  const file = process.env.LICENSE_INSTALLATION_PATH || path.join(process.cwd(), 'license-installation.json');
  if (fs.existsSync(file)) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (typeof data.id !== 'string' || !/^[a-zA-Z0-9_-]{8,128}$/.test(data.id)) throw new Error('شناسه نصب معتبر نیست.');
    return data.id;
  }
  const id = crypto.randomUUID(); writeLicenseFile(file, { id }); return id;
}

let cache: { key: string; until: number; info: LicenseInfo } | undefined;

export async function resolveLicense(key: string, refresh = false): Promise<LicenseInfo> {
  const server = process.env.LICENSE_SERVER_URL;
  if (!server) return resolveManagedKey(key);
  if (!refresh && cache?.key === key && cache.until > Date.now()) return cache.info;
  let info: LicenseInfo;
  try {
    const base = new URL(server);
    if (base.protocol !== 'https:' && !(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname) && base.protocol === 'http:')) throw new Error('سرور مرکزی باید با HTTPS تنظیم شود.');
    const response = await fetch(`${base.origin}/api/license/validate`, {
      method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(5000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licenseKey: key, installationId: installationId(), instanceName: process.env.LICENSE_INSTANCE_NAME || 'نصب مشتری حضورک' })
    });
    const result = await response.json();
    if (!response.ok || !result.success || typeof result.data?.isActive !== 'boolean') {
      info = { isActive: false, status: response.status >= 500 ? 'UNAVAILABLE' : 'INVALID', message: result.error || 'اعتبارسنجی مرکزی ناموفق بود.' };
    } else { info = result.data; }
  } catch {
    info = { isActive: false, status: 'UNAVAILABLE', message: 'ارتباط با سرور مرکزی لایسنس برقرار نشد؛ دوباره تلاش کنید.' };
  }
  cache = { key, until: Date.now() + 15000, info };
  return info;
}

export async function getActiveLicense(refresh = false): Promise<LicenseInfo> {
  try {
    if (!fs.existsSync(licenseFile())) return { isActive: false, status: 'INVALID', remainingDays: 0, message: 'هنوز لایسنسی فعال نشده است.' };
    const stored = JSON.parse(fs.readFileSync(licenseFile(), 'utf8'));
    if (!stored.key) return { isActive: false, status: 'INVALID', message: 'کلید لایسنس ثبت نشده است.' };
    return await resolveLicense(stored.key, refresh);
  } catch {
    return { isActive: false, status: 'INVALID', remainingDays: 0, message: 'فایل لایسنس یا اطلاعات مرکزی معتبر نیست.' };
  }
}

export async function saveActiveLicense(key: string): Promise<{ success: boolean; info?: LicenseInfo; error?: string }> {
  try {
    if (typeof key !== 'string' || key.length > 8192) return { success: false, error: 'کلید لایسنس معتبر نیست.' };
    const info = await resolveLicense(key.trim(), true);
    if (!info.isActive) return { success: false, error: info.message || 'این لایسنس فعال نیست.' };
    writeLicenseFile(licenseFile(), { ...info, key: key.trim() });
    cache = undefined;
    return { success: true, info };
  } catch (error: any) { return { success: false, error: error.message || 'ذخیره لایسنس ناموفق بود.' }; }
}
