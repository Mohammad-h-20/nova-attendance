import type { CustomFieldDefinition } from './types';

export function validateCustomValues(definitions: CustomFieldDefinition[], values: unknown): string | null {
  if (!values || typeof values !== 'object' || Array.isArray(values)) return 'مقادیر فیلدهای سفارشی معتبر نیست.';
  const record = values as Record<string, unknown>;
  for (const field of definitions) {
    const value = record[field.id];
    const empty = value === undefined || value === null || (typeof value === 'string' && !value.trim());
    if (empty) { if (field.required) return `تکمیل «${field.label}» الزامی است.`; continue; }
    if (field.type === 'NUMBER' && (typeof value !== 'number' || !Number.isFinite(value))) return `«${field.label}» باید عدد معتبر باشد.`;
    if (field.type === 'BOOLEAN' && typeof value !== 'boolean') return `برای «${field.label}» بله یا خیر انتخاب کنید.`;
    if (field.type === 'TEXT' && typeof value !== 'string') return `«${field.label}» باید متن باشد.`;
    if (field.type === 'DROPDOWN' && !field.options?.includes(String(value))) return `گزینه «${field.label}» معتبر نیست.`;
  }
  return null;
}
