export type CaptureMethod = 'FACE' | 'VOICE';

export function capturePreflight(method: CaptureMethod, secure: boolean, supported: boolean, allowed = true) {
 const device = method === 'VOICE' ? 'میکروفون' : 'دوربین';
 if (!secure) return `دسترسی به ${device} فقط با HTTPS یا localhost ممکن است. سایت را با لینک امن باز کنید.`;
 if (!allowed) return `دسترسی به ${device} در این صفحه مسدود است. پورتال را مستقیماً در Chrome یا Safari باز کنید؛ اگر خطا ادامه داشت، مدیر باید تنظیم دسترسی مرورگر در سرور را بررسی کند.`;
 if (!supported) return `مرورگر شما دسترسی به ${device} را پشتیبانی نمی‌کند. لینک پورتال را در نسخهٔ به‌روز Chrome یا Safari باز کنید.`;
 return '';
}

export function captureError(method: CaptureMethod, name: string) {
 const device = method === 'VOICE' ? 'میکروفون' : 'دوربین';
 if (name === 'NotAllowedError' || name === 'PermissionDeniedError') return `اجازهٔ ${device} توسط مرورگر یا تنظیمات دستگاه رد شده است. از تنظیمات همین سایت، دسترسی ${device} را روی «اجازه دادن» بگذارید و دوباره تلاش کنید. در صورت نیاز، مجوز ${device} برای خود مرورگر را در تنظیمات گوشی فعال کنید.`;
 if (name === 'SecurityError') return `مرورگر دسترسی به ${device} را مسدود کرده است. سایت را با HTTPS و مستقیماً در Chrome یا Safari باز کنید.`;
 if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return `${device} در دستگاه پیدا نشد. اتصال یا فعال‌بودن آن را بررسی کنید.`;
 if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') return `${device} آماده نیست یا برنامهٔ دیگری از آن استفاده می‌کند. برنامه‌های تماس و ضبط را ببندید و دوباره تلاش کنید.`;
 return `راه‌اندازی ${device} ناموفق بود؛ دوباره تلاش کنید.`;
}

export function recordingMime(supported: (mime: string) => boolean) {
 return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find(supported);
}
