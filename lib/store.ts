import fs from 'fs';
import path from 'path';
import {
  Workplace,
  Shift,
  WorkPolicy,
  DepartmentGroup,
  Project,
  Personnel,
  AttendanceLog,
  RequestItem,
  Holiday,
  Device,
  UserProfile,
  FinancialInfo,
  RolePermission,
  CustomFieldDefinition
} from './types';
import {
  initialWorkplaces,
  initialShifts,
  initialWorkPolicies,
  initialGroups,
  initialProjects,
  initialPersonnel,
  initialAttendanceLogs,
  initialRequests,
  initialHolidays,
  initialDevices,
  initialUserProfile,
  initialFinancialInfo,
  initialRoles,
  initialCustomFields
} from './mock-data';

interface AppState {
  workplaces: Workplace[];
  shifts: Shift[];
  workPolicies: WorkPolicy[];
  groups: DepartmentGroup[];
  projects: Project[];
  personnel: Personnel[];
  attendanceLogs: AttendanceLog[];
  requests: RequestItem[];
  holidays: Holiday[];
  devices: Device[];
  userProfile?: UserProfile;
  financialInfo?: FinancialInfo;
  roles?: RolePermission[];
  customFields?: CustomFieldDefinition[];
}

const DATA_FILE = process.env.STORAGE_PATH || path.join(process.cwd(), 'data-storage.json');

function loadState(): AppState {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          workplaces: parsed.workplaces?.length ? parsed.workplaces : initialWorkplaces,
          shifts: parsed.shifts?.length ? parsed.shifts : initialShifts,
          workPolicies: parsed.workPolicies?.length ? parsed.workPolicies : initialWorkPolicies,
          groups: parsed.groups?.length ? parsed.groups : initialGroups,
          projects: parsed.projects?.length ? parsed.projects : initialProjects,
          personnel: parsed.personnel?.length ? parsed.personnel : initialPersonnel,
          attendanceLogs: parsed.attendanceLogs?.length ? parsed.attendanceLogs : initialAttendanceLogs,
          requests: parsed.requests?.length ? parsed.requests : initialRequests,
          holidays: parsed.holidays?.length ? parsed.holidays : initialHolidays,
          devices: parsed.devices?.length ? parsed.devices : initialDevices,
          userProfile: parsed.userProfile || initialUserProfile,
          financialInfo: parsed.financialInfo || initialFinancialInfo,
          roles: parsed.roles?.length ? parsed.roles : initialRoles,
          customFields: parsed.customFields?.length ? parsed.customFields : initialCustomFields
        };
      }
    }
  } catch (err) {
    console.error('Failed reading data-storage.json, resetting to initial', err);
  }
  const initialState: AppState = {
    workplaces: initialWorkplaces,
    shifts: initialShifts,
    workPolicies: initialWorkPolicies,
    groups: initialGroups,
    projects: initialProjects,
    personnel: initialPersonnel,
    attendanceLogs: initialAttendanceLogs,
    requests: initialRequests,
    holidays: initialHolidays,
    devices: initialDevices,
    userProfile: initialUserProfile,
    financialInfo: initialFinancialInfo,
    roles: initialRoles,
    customFields: initialCustomFields
  };
  saveState(initialState);
  return initialState;
}

function saveState(state: AppState): void {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed saving data-storage.json', err);
  }
}

// Global in-memory cache synchronized with disk
let globalState = loadState();

export const dataStore = {
  getState(): AppState {
    globalState = loadState();
    return globalState;
  },

  // Workplaces
  getWorkplaces(): Workplace[] {
    return this.getState().workplaces;
  },
  addWorkplace(wp: Omit<Workplace, 'id' | 'createdAt'>): Workplace {
    const state = this.getState();
    const newWp: Workplace = {
      ...wp,
      id: `wp-${Date.now()}`,
      createdAt: '1405/06/19'
    };
    state.workplaces.unshift(newWp);
    saveState(state);
    return newWp;
  },
  deleteWorkplace(id: string): boolean {
    const state = this.getState();
    const before = state.workplaces.length;
    state.workplaces = state.workplaces.filter(w => w.id !== id);
    saveState(state);
    return state.workplaces.length < before;
  },
  updateWorkplace(id: string, wp: Partial<Workplace>): Workplace | null {
    const state = this.getState();
    const index = state.workplaces.findIndex(w => w.id === id);
    if (index === -1) return null;
    state.workplaces[index] = { ...state.workplaces[index], ...wp };
    saveState(state);
    return state.workplaces[index];
  },

  // Shifts
  getShifts(): Shift[] {
    return this.getState().shifts;
  },
  addShift(sh: Omit<Shift, 'id' | 'createdAt'>): Shift {
    const state = this.getState();
    const newSh: Shift = {
      ...sh,
      id: `sh-${Date.now()}`,
      createdAt: '1405/06/19'
    };
    state.shifts.unshift(newSh);
    saveState(state);
    return newSh;
  },
  deleteShift(id: string): boolean {
    const state = this.getState();
    const before = state.shifts.length;
    state.shifts = state.shifts.filter(s => s.id !== id);
    saveState(state);
    return state.shifts.length < before;
  },
  updateShift(id: string, sh: Partial<Shift>): Shift | null {
    const state = this.getState();
    const index = state.shifts.findIndex(s => s.id === id);
    if (index === -1) return null;
    state.shifts[index] = { ...state.shifts[index], ...sh };
    saveState(state);
    return state.shifts[index];
  },

  // Personnel
  getPersonnel(): Personnel[] {
    return this.getState().personnel;
  },
  addPersonnel(p: Omit<Personnel, 'id' | 'createdAt'>): Personnel {
    const state = this.getState();
    const newP: Personnel = {
      ...p,
      id: `per-${Date.now()}`,
      createdAt: '1405/06/19'
    };
    state.personnel.unshift(newP);
    saveState(state);
    return newP;
  },
  deletePersonnel(id: string): boolean {
    const state = this.getState();
    const before = state.personnel.length;
    state.personnel = state.personnel.filter(p => p.id !== id);
    saveState(state);
    return state.personnel.length < before;
  },
  updatePersonnel(id: string, p: Partial<Personnel>): Personnel | null {
    const state = this.getState();
    const index = state.personnel.findIndex(x => x.id === id);
    if (index === -1) return null;
    state.personnel[index] = { ...state.personnel[index], ...p };
    saveState(state);
    return state.personnel[index];
  },

  // Attendance
  getAttendanceLogs(): AttendanceLog[] {
    return this.getState().attendanceLogs;
  },
  addAttendanceLog(log: Omit<AttendanceLog, 'id'>): AttendanceLog {
    const state = this.getState();
    const newLog: AttendanceLog = {
      ...log,
      id: `log-${Date.now()}`
    };
    state.attendanceLogs.unshift(newLog);
    saveState(state);
    return newLog;
  },

  // Requests
  getRequests(): RequestItem[] {
    return this.getState().requests;
  },
  addRequest(req: Omit<RequestItem, 'id' | 'submitDate'>): RequestItem {
    const state = this.getState();
    const newReq: RequestItem = {
      ...req,
      id: `req-${Date.now()}`,
      submitDate: new Date().toLocaleDateString('fa-IR-u-nu-latn', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-')
    };
    state.requests.unshift(newReq);
    saveState(state);
    return newReq;
  },
  updateRequestStatus(id: string, status: 'تایید شده' | 'رد شده'): RequestItem | null {
    const state = this.getState();
    const item = state.requests.find(r => r.id === id);
    if (!item) return null;
    item.status = status;
    item.reviewedBy = 'مدیریت منابع انسانی';

    // When manual traffic request is approved, insert into attendance logs
    if (status === 'تایید شده' && (item.type === 'تردد دستی' || item.trafficType)) {
      state.attendanceLogs.unshift({
        id: `log-man-${Date.now()}`,
        personnelId: item.personnelId,
        personnelName: item.personnelName,
        personnelCode: item.personnelCode,
        date: item.startDate,
        time: item.startTime || '08:00',
        type: item.trafficType || 'CHECK_IN',
        method: 'MANUAL',
        workplaceId: item.workplaceId,
        workplaceName: item.workplaceName || 'دفتر مرکزی',
        status: 'ON_TIME',
        details: `ثبت تردد دستی تایید شده: ${item.reason || 'ثبت فراموش شده'}`
      });
    }

    saveState(state);
    return item;
  },

  // Work Policies
  getWorkPolicies(): WorkPolicy[] {
    return this.getState().workPolicies;
  },
  addWorkPolicy(pol: Omit<WorkPolicy, 'id' | 'createdAt'>): WorkPolicy {
    const state = this.getState();
    const newPol: WorkPolicy = {
      ...pol,
      id: `pol-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('fa-IR-u-nu-latn', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '/')
    };
    state.workPolicies.unshift(newPol);
    saveState(state);
    return newPol;
  },
  deleteWorkPolicy(id: string): boolean {
    const state = this.getState();
    state.workPolicies = state.workPolicies.filter(p => p.id !== id);
    saveState(state);
    return true;
  },

  // Holidays
  getHolidays(): Holiday[] {
    return this.getState().holidays;
  },
  addHoliday(hol: Omit<Holiday, 'id'>): Holiday {
    const state = this.getState();
    const newHol: Holiday = {
      ...hol,
      id: `hol-${Date.now()}`
    };
    state.holidays.unshift(newHol);
    saveState(state);
    return newHol;
  },
  deleteHoliday(id: string): boolean {
    const state = this.getState();
    state.holidays = state.holidays.filter(h => h.id !== id);
    saveState(state);
    return true;
  },

  // Groups
  getGroups(): DepartmentGroup[] {
    return this.getState().groups;
  },
  addGroup(grp: Omit<DepartmentGroup, 'id' | 'createdAt'>): DepartmentGroup {
    const state = this.getState();
    const newGrp: DepartmentGroup = {
      ...grp,
      id: `grp-${Date.now()}`,
      createdAt: '1405/06/19'
    };
    state.groups.push(newGrp);
    saveState(state);
    return newGrp;
  },
  deleteGroup(id: string): boolean {
    const state = this.getState();
    const before = state.groups.length;
    state.groups = state.groups.filter(g => g.id !== id);
    saveState(state);
    return state.groups.length < before;
  },
  updateGroup(id: string, grp: Partial<DepartmentGroup>): DepartmentGroup | null {
    const state = this.getState();
    const index = state.groups.findIndex(g => g.id === id);
    if (index === -1) return null;
    state.groups[index] = { ...state.groups[index], ...grp };
    saveState(state);
    return state.groups[index];
  },

  // Projects
  getProjects(): Project[] {
    return this.getState().projects;
  },
  addProject(prj: Omit<Project, 'id' | 'createdAt'>): Project {
    const state = this.getState();
    const newPrj: Project = {
      ...prj,
      id: `prj-${Date.now()}`,
      createdAt: '1405/06/19'
    };
    state.projects.push(newPrj);
    saveState(state);
    return newPrj;
  },
  deleteProject(id: string): boolean {
    const state = this.getState();
    state.projects = state.projects.filter(p => p.id !== id);
    saveState(state);
    return true;
  },

  // Devices
  getDevices(): Device[] {
    return this.getState().devices;
  },
  addDevice(dev: Omit<Device, 'id'>): Device {
    const state = this.getState();
    const newDev: Device = {
      ...dev,
      id: `dev-${Date.now()}`
    };
    state.devices.push(newDev);
    saveState(state);
    return newDev;
  },
  deleteDevice(id: string): boolean {
    const state = this.getState();
    state.devices = state.devices.filter(d => d.id !== id);
    saveState(state);
    return true;
  },

  // User Profile (تصویر ۱)
  getUserProfile(): UserProfile {
    const state = this.getState();
    return state.userProfile || {
      userType: 'حقیقی',
      fullName: 'Mohammadhossein Mohammadi',
      nationalCode: '',
      phone: '',
      mobile: '09389455894',
      email: 'mx24mohammad@gmail.com',
      emailVerified: false,
      postalCode: '',
      address: '',
      referrer: ''
    };
  },
  saveUserProfile(profile: UserProfile): UserProfile {
    const state = this.getState();
    state.userProfile = {
      ...profile,
      updatedAt: new Date().toISOString()
    };
    saveState(state);
    return state.userProfile;
  },

  // Financial Info (تصویر ۳)
  getFinancialInfo(): FinancialInfo {
    const state = this.getState();
    return state.financialInfo || {
      userType: 'حقیقی',
      fullName: 'Mohammadhossein Mohammadi',
      nationalCode: '',
      mobile: '09389455894',
      province: '',
      county: '',
      city: '',
      postalCode: '',
      landlinePhone: '',
      address: '',
      isLocked: false
    };
  },
  saveFinancialInfo(info: FinancialInfo): FinancialInfo {
    const state = this.getState();
    state.financialInfo = {
      ...info,
      updatedAt: new Date().toISOString()
    };
    saveState(state);
    return state.financialInfo;
  },

  // Roles & Permissions (تصویر ۲)
  getRoles(): RolePermission[] {
    const state = this.getState();
    return state.roles || [];
  },
  addRole(role: Omit<RolePermission, 'id' | 'createdAt'>): RolePermission {
    const state = this.getState();
    if (!state.roles) state.roles = [];
    const newRole: RolePermission = {
      ...role,
      id: `role-${Date.now()}`,
      createdAt: '1405/06/19'
    };
    state.roles.unshift(newRole);
    saveState(state);
    return newRole;
  },
  deleteRole(id: string): boolean {
    const state = this.getState();
    if (!state.roles) return false;
    const before = state.roles.length;
    state.roles = state.roles.filter(r => r.id !== id);
    saveState(state);
    return state.roles.length < before;
  },
  updateRole(id: string, role: Partial<RolePermission>): RolePermission | null {
    const state = this.getState();
    if (!state.roles) return null;
    const index = state.roles.findIndex(r => r.id === id);
    if (index === -1) return null;
    state.roles[index] = { ...state.roles[index], ...role };
    saveState(state);
    return state.roles[index];
  },

  // Custom Personnel Fields
  getCustomFields(): CustomFieldDefinition[] {
    const state = this.getState();
    return state.customFields || [];
  },
  addCustomField(field: Omit<CustomFieldDefinition, 'id'>): CustomFieldDefinition {
    const state = this.getState();
    if (!state.customFields) state.customFields = [];
    const newField: CustomFieldDefinition = {
      ...field,
      id: `cf-${Date.now()}`
    };
    state.customFields.push(newField);
    saveState(state);
    return newField;
  },
  deleteCustomField(id: string): boolean {
    const state = this.getState();
    if (!state.customFields) return true;
    state.customFields = state.customFields.filter(f => f.id !== id);
    saveState(state);
    return true;
  }
};

export const store = dataStore;
