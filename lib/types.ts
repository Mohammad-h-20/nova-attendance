export interface Workplace {
  id: string;
  name: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  shape: string;
  wifiBssids: string[];
  devices: string[];
  createdAt: string;
}

export type ShiftType = 'SIMPLE' | 'CUSTOM';

export interface Shift {
  id: string;
  name: string;
  type: ShiftType;
  daysOfWeek: string[];
  startTime: string;
  endTime: string;
  hasSecondPeriod: boolean;
  secondStartTime?: string;
  secondEndTime?: string;
  hasThirdPeriod?: boolean;
  thirdStartTime?: string;
  thirdEndTime?: string;
  breakMinutes: number;
  floatingMinutes: number;
  calendarConfigJson?: string;
  // تنظیمات پیشرفته (تصویر ۴)
  overtimeStartMinutes?: number;
  overtimeMidMinutes?: number;
  overtimeEndMinutes?: number;
  allowedDelayMinutes?: number;
  allowedEarlyLeaveMinutes?: number;
  floatingPreShiftMinutes?: number;
  createdAt: string;
}

export interface DeadlineRule {
  mode: 'AFTER' | 'BEFORE';
  daysAfter: number | null;
  daysBefore: number | null;
  anchor: 'START' | 'END';
}

export interface PolicyUnitRule {
  maxCountYear: number | null;
  maxCountMonth: number | null;
  minDuration: number | null; // minutes for hourly, days for daily
  maxDuration: number | null;
  deadline: DeadlineRule;
}

export interface PolicyCountRule {
  maxCountYear: number | null;
  maxCountMonth: number | null;
  deadline: DeadlineRule;
}

export interface AnnualLeaveYearRule {
  yearlyCapMinutes: number | null;
  allowExceedYearly: boolean;
  monthlyCapMinutes: number | null;
  allowExceedMonthly: boolean;
  transferableMinutes: number | null;
}

export interface OffsetYearRule {
  monthlyCapMinutes: number | null;
  autoOffsetEnabled: boolean;
}

export interface WorkPolicyRules {
  annualLeave: {
    byYear: Record<string, AnnualLeaveYearRule>;
    hourly: PolicyUnitRule;
    daily: PolicyUnitRule;
  };
  sickLeave: {
    yearlyCapMinutes: number | null;
    monthlyCapMinutes: number | null;
    hourly: PolicyUnitRule;
    daily: PolicyUnitRule;
  };
  unpaidLeave: {
    yearlyCapMinutes: number | null;
    monthlyCapMinutes: number | null;
    hourly: PolicyUnitRule;
    daily: PolicyUnitRule;
  };
  mission: {
    yearlyCapMinutes: number | null;
    monthlyCapMinutes: number | null;
    hourly: PolicyUnitRule;
    daily: PolicyUnitRule;
  };
  overtime: {
    yearlyCapMinutes: number | null;
    monthlyCapMinutes: number | null;
    maxCountYear: number | null;
    maxCountMonth: number | null;
    minDurationMinutes: number | null;
    maxDurationMinutes: number | null;
    deadline: DeadlineRule;
  };
  manualTraffic: PolicyCountRule;
  projectTraffic: PolicyCountRule;
  shiftMove: PolicyCountRule;
  offset: {
    byYear: Record<string, OffsetYearRule>;
    maxCountYear: number | null;
    maxCountMonth: number | null;
    deadline: DeadlineRule;
  };
  offDay: PolicyCountRule;
  shiftSwap: PolicyCountRule;
}

export interface WorkPolicy {
  id: string;
  name: string;
  description?: string;
  enforceTimeConstraint: boolean;
  year: string;
  yearlyLeaveCapHours: number;
  yearlyLeaveCapMinutes: number;
  allowExceedYearlyCap: boolean;
  monthlyLeaveCapHours: number;
  monthlyLeaveCapMinutes: number;
  allowExceedMonthlyCap: boolean;
  transferableLeaveHours: number;
  transferableLeaveMinutes: number;
  mode: 'ساعتی' | 'روزانه';
  yearlyMaxHourlyRequests: number;
  monthlyMaxHourlyRequests: number;
  deadlineDaysAfter: number;
  deadlineDaysBefore: number;
  minHourlyRequestHours: number;
  minHourlyRequestMinutes: number;
  maxHourlyRequestHours: number;
  maxHourlyRequestMinutes: number;
  rules?: WorkPolicyRules;
  createdAt: string;
}

export interface DepartmentGroup {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  code?: string;
  description?: string;
  createdAt: string;
}

export interface CustomFieldDefinition {
  id: string;
  label: string;
  type: 'TEXT' | 'NUMBER' | 'DROPDOWN' | 'BOOLEAN';
  required: boolean;
  options?: string[]; // for DROPDOWN
}

export interface Personnel {
  id: string;
  username: string;
  password?: string;
  firstName: string;
  lastName: string;
  nationalCode: string;
  phone: string;
  avatar?: string;
  photoToken?: string;
  personnelCode: string;
  workplaceId?: string;
  workplaceName?: string;
  workPolicyId?: string;
  workPolicyName?: string;
  groupId?: string;
  groupName?: string;
  jobTitle: string;
  shiftId?: string;
  shiftName?: string;
  shiftStartDate?: string;
  shiftEndDate?: string;
  authGps: boolean;
  authWifi: boolean;
  authDeviceLimit: boolean;
  status: 'ACTIVE' | 'INACTIVE' | 'LEAVE';
  customFields?: Record<string, any>;
  createdAt: string;
}

export interface AttendanceLog {
  id: string;
  personnelId: string;
  personnelName: string;
  personnelCode: string;
  date: string;
  time: string;
  type: 'CHECK_IN' | 'CHECK_OUT';
  method: 'GPS' | 'WIFI' | 'DEVICE' | 'MANUAL' | 'QR_CODE';
  verified2FA?: 'FACE' | 'BIOMETRIC' | 'VOICE' | 'NONE'; // VOICE is retained only for historical records.
  workplaceId?: string;
  workplaceName?: string;
  projectId?: string;
  projectName?: string;
  status: 'ON_TIME' | 'LATE' | 'EARLY_LEAVE' | 'OVERTIME';
  latitude?: number;
  longitude?: number;
  details?: string;
}

export interface RequestItem {
  id: string;
  personnelId: string;
  personnelName: string;
  personnelCode: string;
  type: string;
  status: 'در دست بررسی' | 'تایید شده' | 'رد شده';
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  reason?: string;
  submitDate: string;
  reviewedBy?: string;
  reviewComment?: string;
  destination?: string; // برای ماموریت
  replacementName?: string; // برای مرخصی جانشین
  trafficType?: 'CHECK_IN' | 'CHECK_OUT';
  workplaceId?: string;
  workplaceName?: string;
  projectId?: string;
  projectName?: string;
  targetShiftId?: string;
  targetShiftName?: string;
  swapPersonnelId?: string;
  swapPersonnelName?: string;
  durationMinutes?: number;
  requiresManagerApproval?: boolean;
  approvalReason?: string;
  assignedToId?: string;
  assignedToName?: string;
  coordinationNeeds?: string;
  coordinationStatus?: 'PENDING' | 'READY';
  coordinationComment?: string;
  reviewedAt?: string;
}

export interface RequestSettings {
  dailyOvertimeHours: number;
  monthlyOvertimeHours: number;
  overtimeApproverId: string;
  missionCoordinatorId: string;
}

export interface Holiday {
  id: string;
  title: string;
  date: string;
  year: string;
  month: string;
}

export interface Device {
  id: string;
  name: string;
  ip: string;
  port: number;
  serialNumber?: string;
  model?: string;
  status: 'ONLINE' | 'OFFLINE';
}

// ۱. پروفایل کاربری (مطابق تصویر ۱)
export interface UserProfile {
  userType: 'حقیقی' | 'حقوقی';
  fullName: string;
  nationalCode: string;
  phone: string;
  mobile: string;
  email: string;
  emailVerified: boolean;
  postalCode: string;
  address: string;
  referrer?: string;
  updatedAt?: string;
}

// ۲. اطلاعات مالی (مطابق تصویر ۳)
export interface FinancialInfo {
  userType: 'حقیقی' | 'حقوقی';
  fullName: string;
  nationalCode: string;
  mobile: string;
  province: string;
  county: string;
  city: string;
  postalCode: string;
  landlinePhone: string;
  address: string;
  isLocked?: boolean;
  updatedAt?: string;
}

// ۳. سطوح دسترسی و نقش‌ها (مطابق تصویر ۲)
export interface ModulePermission {
  module: string;
  view: boolean;
  edit: boolean;
  delete: boolean;
}

export interface RolePermission {
  id: string;
  type: 'PRIMARY' | 'SUBSTITUTE'; // سطح دسترسی یا دسترسی جانشین
  mobile: string;
  title: string; // نام دسترسی (مثلا مدیر فروش)
  expiresAt?: string | null; // تاریخ اتمام دسترسی
  groupName?: string | null;
  groupId?: string | null;
  permissions: ModulePermission[];
  createdAt: string;
}

// ۴. لایسنس
export interface LicenseInfo {
  isActive: boolean;
  id?: string;
  name?: string;
  status?: 'ACTIVE' | 'DISABLED' | 'EXPIRED' | 'INVALID' | 'UNAVAILABLE';
  message?: string;
  checkedAt?: string;
  key?: string;
  companyName?: string;
  licenseType?: 'STANDARD' | 'GOLD' | 'ENTERPRISE';
  maxPersonnel?: number;
  validUntil?: string;
  remainingDays?: number;
  hardwareId?: string;
  issuedAt?: string;
}

export interface ManagedLicense {
  id: string;
  name: string;
  companyName: string;
  key: string;
  licenseType: 'STANDARD' | 'GOLD' | 'ENTERPRISE';
  maxPersonnel: number;
  maxInstallations: number;
  enabled: boolean;
  validUntil: string;
  issuedAt: string;
  updatedAt: string;
  notes: string;
  installations: { id: string; name: string; firstSeen: string; lastSeen: string }[];
  history: { id: string; action: string; at: string; detail: string }[];
}

export interface DashboardStats {
  totalPersonnel: number;
  presentToday: number;
  absentToday: number;
  onLeaveToday: number;
}
