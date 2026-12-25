export const modules = [
  ['dashboard', 'داشبورد و آمار کل'], ['personnel', 'پرسنل و پرونده پرسنلی'],
  ['shifts', 'مدیریت شیفت‌ها و تقویم کاری'], ['workplaces', 'محل‌های کار و محدوده‌های جغرافیایی'],
  ['attendance', 'ترددها و ثبت لاگ حضور و غیاب'], ['requests', 'درخواست‌های مرخصی و ماموریت'],
  ['reports', 'گزارش‌گیری و خروجی اکسل'], ['settings', 'تنظیمات سیستم و دستگاه‌ها / QR'],
  ['backups', 'پشتیبان‌گیری و پایگاه داده'], ['access', 'مدیریت کاربران، نقش‌ها و لایسنس'],
  ['payroll', 'حقوق و دستمزد'],
] as const;
const legacy: Record<string, string[]> = {
  'پرسنل': ['personnel'], 'شیفت‌ها و تقویم': ['shifts'], 'محل‌های خدمت': ['workplaces'],
  'درخواست‌ها و تاییدها': ['requests'], 'گزارش‌ها و تحلیل تردد': ['reports'],
  'تنظیمات و دسترسی‌ها': ['settings', 'access'],
};
export function normalizePermissions(values: any[] = []) {
  return modules.map(([id, label]) => {
    const matching = values.filter(p => p.module === id || p.module === label || legacy[p.module]?.includes(id));
    return { module: id, view: matching.some(p => p.view === true), edit: matching.some(p => p.edit === true), delete: matching.some(p => p.delete === true) };
  });
}
export const moduleLabel = (id: string) => modules.find(m => m[0] === id)?.[1] || id;
