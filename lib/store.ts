import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { database, transaction } from './database';
import { hashPassword } from './passwords';
import { normalizePermissions } from './permissions';
import { defaultRequestSettings, today } from './request-rules';
import type * as Types from './types';

export function recordData(model: string, input: any) {
  const definition = Prisma.dmmf.datamodel.models.find(m => m.name === model)!;
  const known = new Set(definition.fields.filter(f => f.kind !== 'object').map(f => f.name));
  const data: any = {}, extra: any = { ...input.extra };
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined || key === 'extra' || key === 'photoToken') continue;
    if (!known.has(key)) { extra[key] = value; continue; }
    data[key] = ['workplaceId','shiftId','workPolicyId','groupId'].includes(key) && value === '' ? null : value;
  }
  data.extra = extra;
  return data;
}
export function unwrap<T>(value: any): T { const { extra, ...record } = value; return { ...extra, ...record } as T; }
const delegate = (model: string): any => (database() as any)[model[0].toLowerCase()+model.slice(1)];
async function list<T>(model: string): Promise<T[]> {
  const rows = await delegate(model).findMany({ where: ['AttendanceLog','CustomFieldDefinition'].includes(model) ? { deletedAt: null } : undefined, orderBy: model === 'CustomFieldDefinition' ? { order: 'asc' } : undefined });
  return rows.map((r: any) => unwrap<T>(r));
}

async function attachPhoto(id:string,token?:string){
 if(!token)return;
 const photo=await database().personnelPhoto.findUnique({where:{personnelId:token}});
 if(!photo||!token.startsWith('pending:')||Date.now()-photo.updatedAt.getTime()>900000)throw Error('عکس موقت منقضی شده؛ دوباره انتخاب کنید.');
 await database().personnelPhoto.upsert({where:{personnelId:id},create:{personnelId:id,image:photo.image,mime:photo.mime,embedding:photo.embedding as any},update:{image:photo.image,mime:photo.mime,embedding:photo.embedding as any}});
 await database().personnelPhoto.delete({where:{personnelId:token}});
 await database().personnel.update({where:{id},data:{avatar:'/api/personnel/photo?id='+id}});
}

async function add<T>(model: string, value: any): Promise<T> {
  return transaction(async () => {
    const data = { createdAt:new Date().toISOString(), ...value, id: value.id || randomUUID() };
    if (model === 'Personnel') {
      if (!value.password || String(value.password).length < 8) throw new Error('رمز ورود حداقل ۸ کاراکتر باشد.');
      data.password = hashPassword(value.password);
    }
    if (model === 'Role') data.permissions = normalizePermissions(value.permissions);
    if (model === 'CustomFieldDefinition') data.order = await delegate(model).count();
    const created = await delegate(model).create({ data: recordData(model, data) });
    if (model === 'Personnel') await attachPhoto(created.id,value.photoToken);
    if (model === 'Personnel') await database().userAccount.create({data:{ username:data.username, passwordHash:data.password, personnelId:created.id }});
    if (model === 'Shift') await database().shiftRevision.create({data:{shiftId:created.id,effectiveFrom:today(),value:created}});
    if (model === 'Personnel') await database().shiftAssignmentRevision.create({data:{personnelId:created.id,effectiveFrom:today(),value:created}});
    return unwrap<T>(created);
  });
}
async function update<T>(model: string, id: string, value: any): Promise<T | null> {
  return transaction(async () => {
    const current = await delegate(model).findUnique({ where:{id} });
    if (!current) return null;
    const data = { ...unwrap<any>(current), ...Object.fromEntries(Object.entries(value).filter(([,v])=>v!==undefined)), id };
    if (model === 'Personnel' && value.password) {
      if (value.password.length < 8) throw new Error('رمز ورود حداقل ۸ کاراکتر باشد.');
      data.password = hashPassword(value.password);
    }
    if (model === 'Role') data.permissions = normalizePermissions(data.permissions);
    const result = await delegate(model).update({where:{id},data:recordData(model,data)});
    if (model === 'Personnel') {
      await attachPhoto(id,value.photoToken);
      await database().userAccount.updateMany({where:{personnelId:id},data:{username:result.username,active:result.status==='ACTIVE',...(value.password?{passwordHash:data.password}:{})}});
      if (['shiftId','shiftStartDate','shiftEndDate'].some(k => value[k] !== undefined && value[k] !== current[k])) await database().shiftAssignmentRevision.create({data:{personnelId:id,effectiveFrom:today(),value:result}});
    }
    if (model === 'Shift') await database().shiftRevision.create({data:{shiftId:id,effectiveFrom:today(),value:result}});
    return unwrap<T>(result);
  });
}
async function remove(model: string,id: string) {
  if (model === 'CustomFieldDefinition') { await delegate(model).update({where:{id},data:{deletedAt:new Date().toISOString()}}); return true; }
  if (model === 'Personnel') { await update(model,id,{status:'INACTIVE'}); return true; }
  await delegate(model).delete({where:{id}});return true;
}
export async function readSetting<T>(id: string, fallback: T): Promise<T> { const row=await database().appSetting.findUnique({where:{id}}); return row ? row.value as T : fallback; }
export async function writeSetting<T>(id: string,value: T): Promise<T> { await database().appSetting.upsert({where:{id},create:{id,value:value as any},update:{value:value as any}});return value; }
export const dataStore = {
 getWorkplaces: () => list<Types.Workplace>('Workplace'),
 addWorkplace: (value: any) => add<Types.Workplace>('Workplace', {...value}),
 updateWorkplace: (id: string,value: Partial<Types.Workplace>) => update<Types.Workplace>('Workplace',id,value),
 deleteWorkplace: (id: string) => remove('Workplace',id),
 getShifts: () => list<Types.Shift>('Shift'),
 addShift: (value: any) => add<Types.Shift>('Shift', {...value}),
 updateShift: (id: string,value: Partial<Types.Shift>) => update<Types.Shift>('Shift',id,value),
 deleteShift: (id: string) => remove('Shift',id),
 getWorkPolicies: () => list<Types.WorkPolicy>('WorkPolicy'),
 addWorkPolicy: (value: any) => add<Types.WorkPolicy>('WorkPolicy', {...value}),
 updateWorkPolicy: (id: string,value: Partial<Types.WorkPolicy>) => update<Types.WorkPolicy>('WorkPolicy',id,value),
 deleteWorkPolicy: (id: string) => remove('WorkPolicy',id),
 getGroups: () => list<Types.DepartmentGroup>('DepartmentGroup'),
 addGroup: (value: any) => add<Types.DepartmentGroup>('DepartmentGroup', {...value}),
 updateGroup: (id: string,value: Partial<Types.DepartmentGroup>) => update<Types.DepartmentGroup>('DepartmentGroup',id,value),
 deleteGroup: (id: string) => remove('DepartmentGroup',id),
 getProjects: () => list<Types.Project>('Project'),
 addProject: (value: any) => add<Types.Project>('Project', {...value}),
 updateProject: (id: string,value: Partial<Types.Project>) => update<Types.Project>('Project',id,value),
 deleteProject: (id: string) => remove('Project',id),
 getPersonnel: () => list<Types.Personnel>('Personnel'),
 addPersonnel: (value: any) => add<Types.Personnel>('Personnel', {...value}),
 updatePersonnel: (id: string,value: Partial<Types.Personnel>) => update<Types.Personnel>('Personnel',id,value),
 deletePersonnel: (id: string) => remove('Personnel',id),
 getAttendanceLogs: () => list<Types.AttendanceLog>('AttendanceLog'),
 addAttendanceLog: (value: any) => add<Types.AttendanceLog>('AttendanceLog', {...value}),
 updateAttendanceLog: (id: string,value: Partial<Types.AttendanceLog>) => update<Types.AttendanceLog>('AttendanceLog',id,value),
 deleteAttendanceLog: (id: string) => remove('AttendanceLog',id),
 getRequests: () => list<Types.RequestItem>('Request'),
 addRequest: (value: any) => add<Types.RequestItem>('Request', {submitDate:today(),...value}),
 updateRequest: (id: string,value: Partial<Types.RequestItem>) => update<Types.RequestItem>('Request',id,value),
 deleteRequest: (id: string) => remove('Request',id),
 getHolidays: () => list<Types.Holiday>('Holiday'),
 addHoliday: (value: any) => add<Types.Holiday>('Holiday', {...value}),
 updateHoliday: (id: string,value: Partial<Types.Holiday>) => update<Types.Holiday>('Holiday',id,value),
 deleteHoliday: (id: string) => remove('Holiday',id),
 getDevices: () => list<Types.Device>('Device'),
 addDevice: (value: any) => add<Types.Device>('Device', {...value}),
 updateDevice: (id: string,value: Partial<Types.Device>) => update<Types.Device>('Device',id,value),
 deleteDevice: (id: string) => remove('Device',id),
 getRoles: () => list<Types.RolePermission>('Role'),
 addRole: (value: any) => add<Types.RolePermission>('Role', {...value}),
 updateRole: (id: string,value: Partial<Types.RolePermission>) => update<Types.RolePermission>('Role',id,value),
 deleteRole: (id: string) => remove('Role',id),
 getCustomFields: () => list<Types.CustomFieldDefinition>('CustomFieldDefinition'),
 addCustomField: (value: any) => add<Types.CustomFieldDefinition>('CustomFieldDefinition', {...value}),
 updateCustomField: (id: string,value: Partial<Types.CustomFieldDefinition>) => update<Types.CustomFieldDefinition>('CustomFieldDefinition',id,value),
 deleteCustomField: (id: string) => remove('CustomFieldDefinition',id),

 getRequestSettings: () => readSetting<Types.RequestSettings>('request-settings', defaultRequestSettings),
 saveRequestSettings: (value: Types.RequestSettings) => writeSetting('request-settings',value),
 getUserProfile: () => readSetting<any>('profile',{}),
 saveUserProfile: (value: Types.UserProfile) => writeSetting('profile',value),
 getFinancialInfo: () => readSetting<any>('financial',{}),
 saveFinancialInfo: (value: Types.FinancialInfo) => writeSetting('financial',value),
 updateCoordination: async (id: string,comment: string) => update<Types.RequestItem>('Request',id,{coordinationStatus:'READY',coordinationComment:comment}),
 updateRequestStatus: async (id: string,status: Types.RequestItem['status'],review: Partial<Types.RequestItem> = {}) => transaction(async () => {
   const row=await database().request.findUnique({where:{id}});
   if(!row || row.status!=='در دست بررسی') return row ? unwrap<Types.RequestItem>(row) : null;
   const updated=await update<Types.RequestItem>('Request',id,{...review,status,reviewedAt:new Date().toISOString()});
   if(status==='تایید شده' && (row.type==='تردد دستی'||row.type==='تردد دستی پروژه')) {
     const extra:any=row.extra||{};
     await add<Types.AttendanceLog>('AttendanceLog',{
       id:`manual-${id}`,personnelId:row.personnelId,personnelName:row.personnelName,personnelCode:row.personnelCode,date:row.startDate,time:row.startTime,
       type:row.trafficType||'CHECK_IN',method:'MANUAL',status:'ON_TIME',workplaceId:row.workplaceId,workplaceName:row.workplaceName,
       projectId:row.type==='تردد دستی پروژه'?extra.projectId:undefined,
       projectName:row.type==='تردد دستی پروژه'?extra.projectName:undefined,
       details:`درخواست ${id}${row.type==='تردد دستی پروژه'&&extra.projectName?` · پروژه ${extra.projectName}`:''}`,
     });
   }
   await database().notification.updateMany({where:{requestId:id},data:{resolved:true}});
   return updated;
 }),
};
export const store = dataStore;
