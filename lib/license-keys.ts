import crypto from 'crypto';

export interface LicensePayload {
  licenseId?: string;
  companyName: string;
  licenseType: 'STANDARD' | 'GOLD' | 'ENTERPRISE';
  maxPersonnel: number;
  validUntil: string;
  issuedAt: string;
  hardwareId?: string;
}

// Legacy keys already issued by this project remain importable by an administrator.
const LEGACY_SECRET = 'NOVA_SUPER_SECRET_LICENSE_SIGNING_KEY_2026';

export function expiryTime(date: string): number {
  return Date.parse(`${date}T23:59:59.999+03:30`);
}

export function validExpiry(date: unknown): date is string {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export function generateLicenseKey(payload: LicensePayload, secret = process.env.LICENSE_MASTER_SECRET): string {
  if (!secret || secret.length < 32) throw new Error('کلید امضای امن سرور لایسنس تنظیم نشده است.');
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(encoded).digest('hex').slice(0, 32);
  return `NOVA-${encoded}.${signature}`;
}

export function verifyLicenseKey(key: string, secret = process.env.LICENSE_MASTER_SECRET, allowExpired = false): { valid: boolean; payload?: LicensePayload; error?: string } {
  try {
    if (typeof key !== 'string' || key.length > 8192 || !key.startsWith('NOVA-')) throw new Error('فرمت لایسنس نامعتبر است.');
    const parts = key.slice(5).split('.');
    if (parts.length !== 2 || !/^[a-f0-9]{32}$/.test(parts[1])) throw new Error('ساختار کلید صحیح نیست.');
    const [encoded, signature] = parts;
    const payload: LicensePayload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    const secrets = [secret, !payload.licenseId ? LEGACY_SECRET : undefined].filter(Boolean) as string[];
    if (!secrets.some(value => {
      const expected = crypto.createHmac('sha256', value).update(encoded).digest('hex').slice(0, 32);
      return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    })) throw new Error('امضای دیجیتال لایسنس معتبر نیست.');
    if (!validExpiry(payload.validUntil) || typeof payload.companyName !== 'string' || !['STANDARD', 'GOLD', 'ENTERPRISE'].includes(payload.licenseType) || !Number.isInteger(payload.maxPersonnel) || payload.maxPersonnel < 1) throw new Error('اطلاعات لایسنس معتبر نیست.');
    if (!allowExpired && expiryTime(payload.validUntil) < Date.now()) return { valid: false, payload, error: 'مدت اعتبار لایسنس به پایان رسیده است.' };
    return { valid: true, payload };
  } catch (error: any) {
    return { valid: false, error: error.message || 'کلید لایسنس معتبر نیست.' };
  }
}
