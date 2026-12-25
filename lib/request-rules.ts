import type { RequestItem, RequestSettings } from './types';
import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';

export const defaultRequestSettings: RequestSettings = {
  dailyOvertimeHours: 2,
  monthlyOvertimeHours: 100,
  overtimeApproverId: '',
  missionCoordinatorId: ''
};

/** Display-only: Latin digits to Persian, ISO date dashes to slashes. */
export function faDisplay(value: string | number | null | undefined): string {
  return String(value ?? '').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]).replace(/^([۰-۹]{4})-([۰-۹]{2})-([۰-۹]{2})/, '$1/$2/$3');
}

export function normalizeDate(value: string | null | undefined): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\//g, '-');
}

export function today(): string {
  return new Date().toLocaleDateString('fa-IR-u-nu-latn', {
    timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit'
  }).replace(/\//g, '-');
}

export function validDate(value: string): boolean {
  if (!/^1[34]\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value)) return false;
  return new DateObject({ date: value, format: 'YYYY-MM-DD', calendar: persian }).format('YYYY-MM-DD') === value;
}

export function currentMonthRange() {
  const date = new DateObject({ date: today(), format: 'YYYY-MM-DD', calendar: persian });
  return { from: `${today().slice(0, 7)}-01`, to: `${today().slice(0, 7)}-${date.toLastOfMonth().day}` };
}

export function timeMinutes(value: string): number {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new Error('ساعت معتبر با قالب ۲۴ ساعته وارد کنید.');
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

export function requestDuration(start: string, end: string): number {
  const minutes = timeMinutes(end) - timeMinutes(start);
  if (minutes <= 0) throw new Error('ساعت پایان باید بعد از ساعت شروع باشد. درخواست شبانه را در دو روز ثبت کنید.');
  return minutes;
}

export function overtimeApproval(request: Pick<RequestItem, 'personnelId' | 'startDate' | 'durationMinutes'> & { id?: string; startTime?: string; endTime?: string }, requests: RequestItem[], settings: RequestSettings) {
  const requestedMinutes = request.durationMinutes ?? (request.startTime && request.endTime ? requestDuration(request.startTime, request.endTime) : 0);
  const relevant = requests.filter(r => r.id !== request.id && r.personnelId === request.personnelId && r.type.includes('اضافه') && r.status !== 'رد شده');
  const duration = (r: RequestItem) => r.durationMinutes ?? (r.startTime && r.endTime ? Math.max(0, timeMinutes(r.endTime) - timeMinutes(r.startTime)) : 0);
  const daily = relevant.filter(r => normalizeDate(r.startDate) === request.startDate).reduce((n, r) => n + duration(r), requestedMinutes);
  const monthly = relevant.filter(r => normalizeDate(r.startDate).slice(0, 7) === request.startDate.slice(0, 7)).reduce((n, r) => n + duration(r), requestedMinutes);
  const reasons = [];
  if (daily > settings.dailyOvertimeHours * 60) reasons.push(`عبور از سقف روزانه ${settings.dailyOvertimeHours} ساعت`);
  if (monthly > settings.monthlyOvertimeHours * 60) reasons.push(`عبور از سقف ماهانه ${settings.monthlyOvertimeHours} ساعت`);
  return { requiresManagerApproval: reasons.length > 0, approvalReason: reasons.join('؛ ') };
}
