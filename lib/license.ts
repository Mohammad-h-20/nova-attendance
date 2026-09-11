import crypto from 'crypto';
import { LicenseInfo } from './types';
import fs from 'fs';
import path from 'path';

const MASTER_SECRET = process.env.LICENSE_MASTER_SECRET || 'NOVA_SUPER_SECRET_LICENSE_SIGNING_KEY_2026';
const LICENSE_FILE = path.join(process.cwd(), 'license.json');

export interface LicensePayload {
  companyName: string;
  licenseType: 'STANDARD' | 'GOLD' | 'ENTERPRISE';
  maxPersonnel: number;
  validUntil: string; // YYYY-MM-DD
  issuedAt: string;
  hardwareId?: string;
}

export function generateLicenseKey(payload: LicensePayload, secret: string = MASTER_SECRET): string {
  const dataStr = JSON.stringify(payload);
  const base64Data = Buffer.from(dataStr, 'utf-8').toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(base64Data).digest('hex').substring(0, 32);
  return `NOVA-${base64Data}.${signature}`;
}

export function verifyLicenseKey(licenseKey: string, secret: string = MASTER_SECRET): { valid: boolean; payload?: LicensePayload; error?: string } {
  try {
    if (!licenseKey || !licenseKey.startsWith('NOVA-')) {
      return { valid: false, error: 'فرمت لایسنس نامعتبر است' };
    }
    const tokenPart = licenseKey.replace('NOVA-', '');
    const [base64Data, signature] = tokenPart.split('.');
    if (!base64Data || !signature) {
      return { valid: false, error: 'ساختار کلید لایسنس صحیح نمی‌باشد' };
    }

    const expectedSig = crypto.createHmac('sha256', secret).update(base64Data).digest('hex').substring(0, 32);
    if (signature !== expectedSig) {
      return { valid: false, error: 'امضای دیجیتال لایسنس نامعتبر است یا کلید دستکاری شده است' };
    }

    const dataStr = Buffer.from(base64Data, 'base64url').toString('utf-8');
    const payload: LicensePayload = JSON.parse(dataStr);

    const now = new Date();
    const expiry = new Date(payload.validUntil);
    if (expiry.getTime() < now.getTime()) {
      return { valid: false, payload, error: 'مدت اعتبار این لایسنس به پایان رسیده است' };
    }

    return { valid: true, payload };
  } catch (err: any) {
    return { valid: false, error: 'خطا در ارزیابی لایسنس: ' + err.message };
  }
}

export function getActiveLicense(): LicenseInfo {
  try {
    if (fs.existsSync(LICENSE_FILE)) {
      const raw = fs.readFileSync(LICENSE_FILE, 'utf-8');
      const data: LicenseInfo = JSON.parse(raw);
      if (data.key) {
        const verify = verifyLicenseKey(data.key);
        if (verify.valid && verify.payload) {
          const expiry = new Date(verify.payload.validUntil);
          const now = new Date();
          const remainingDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
          return {
            isActive: true,
            key: data.key,
            companyName: verify.payload.companyName,
            licenseType: verify.payload.licenseType,
            maxPersonnel: verify.payload.maxPersonnel,
            validUntil: verify.payload.validUntil,
            remainingDays: Math.max(0, remainingDays),
            issuedAt: verify.payload.issuedAt
          };
        }
      }
    }
  } catch (err) {
    console.error('Error reading license.json', err);
  }

  // Default demo / unlicensed mode
  return {
    isActive: false,
    remainingDays: 0,
    maxPersonnel: 0
  };
}

export function saveActiveLicense(key: string): { success: boolean; info?: LicenseInfo; error?: string } {
  const result = verifyLicenseKey(key);
  if (!result.valid || !result.payload) {
    return { success: false, error: result.error || 'کلید لایسنس نامعتبر است' };
  }

  const expiry = new Date(result.payload.validUntil);
  const now = new Date();
  const remainingDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  const info: LicenseInfo = {
    isActive: true,
    key,
    companyName: result.payload.companyName,
    licenseType: result.payload.licenseType,
    maxPersonnel: result.payload.maxPersonnel,
    validUntil: result.payload.validUntil,
    remainingDays: Math.max(0, remainingDays),
    issuedAt: result.payload.issuedAt
  };

  fs.writeFileSync(LICENSE_FILE, JSON.stringify(info, null, 2), 'utf-8');
  return { success: true, info };
}
