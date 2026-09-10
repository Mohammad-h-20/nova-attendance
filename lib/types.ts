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
  breakMinutes: number;
  floatingMinutes: number;
  calendarConfigJson?: string;
  createdAt: string;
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

export interface Personnel {
  id: string;
  username: string;
  password?: string;
  firstName: string;
  lastName: string;
  nationalCode: string;
  phone: string;
  avatar?: string;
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
  method: 'GPS' | 'WIFI' | 'DEVICE' | 'MANUAL';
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

export interface DashboardStats {
  totalPersonnel: number;
  presentToday: number;
  absentToday: number;
  onLeaveToday: number;
}
