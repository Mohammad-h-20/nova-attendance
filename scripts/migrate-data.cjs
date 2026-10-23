require('./register.cjs');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {prisma}=require('../lib/prisma.ts');
const {Prisma}=require('@prisma/client');
const {recordData}=require('../lib/store.ts');
const {hashPassword}=require('../lib/passwords.ts');
const {normalizePermissions}=require('../lib/permissions.ts');
const {verifyLicenseKey}=require('../lib/license-keys.ts');
const mappings={workplaces:'Workplace',shifts:'Shift',workPolicies:'WorkPolicy',groups:'DepartmentGroup',projects:'Project',personnel:'Personnel',attendanceLogs:'AttendanceLog',requests:'Request',holidays:'Holiday',devices:'Device',roles:'Role',customFields:'CustomFieldDefinition'};
async function main(){
 const file=process.env.LEGACY_STORAGE_PATH||'data-storage.json';
 const licenseFile=process.env.LEGACY_LICENSE_PATH||'license.json',registryFile=process.env.LEGACY_REGISTRY_PATH||'licenses.json';
 const raw=fs.readFileSync(file,'utf8'),state=JSON.parse(raw),checksum=crypto.createHash('sha256').update(raw).digest('hex');
 if(await prisma.migrationRecord.findUnique({where:{id:'legacy-json-v1'}})){console.log('Legacy migration already completed; no records overwritten.');return;}
 const backup=path.join('.local-backups',`migration-${Date.now()}`);fs.mkdirSync(backup,{recursive:true});
 for(const name of [file,licenseFile,registryFile])if(fs.existsSync(name))fs.copyFileSync(name,path.join(backup,path.basename(name)));
 const errors=[];
 for(const collection of ['personnel','attendanceLogs','requests'])for(const row of state[collection]||[]){
   if(collection!=='personnel'&&!state.personnel.some(p=>p.id===row.personnelId))errors.push(`${collection}:${row.id}:unknown personnel`);
 }
 for(const field of ['username','nationalCode','personnelCode']){const seen=new Set();for(const p of state.personnel||[]){if(seen.has(p[field]))errors.push(`duplicate personnel ${field}`);seen.add(p[field]);}}
 if(errors.length){fs.writeFileSync(path.join(backup,'validation.json'),JSON.stringify({errors},null,2));throw Error('Legacy validation failed; see private backup validation.json.');}
 const report={};
 await prisma.$transaction(async tx=>{
  for(const [collection,model]of Object.entries(mappings)){
   const delegate=tx[model[0].toLowerCase()+model.slice(1)];let order=0;
   for(const original of state[collection]||[]){
    const row={...original};
    if(['AttendanceLog','Request'].includes(model)){
      const p=state.personnel.find(p=>p.id===row.personnelId);
      row.personnelName ||= `${p.firstName} ${p.lastName}`;row.personnelCode ||= p.personnelCode;
      if(model==='AttendanceLog'){row.method||='MANUAL';row.status||='ON_TIME';}
    }
    for(const f of Prisma.dmmf.datamodel.models.find(m=>m.name===model).fields){
      if(f.kind==='scalar'&&f.isRequired&&!f.hasDefaultValue&&row[f.name]==null&&!f.isList) row[f.name]=f.type==='Boolean'?false:['Int','Float'].includes(f.type)?0:'';
    }
    if(model==='Personnel')row.password=hashPassword(row.password||crypto.randomBytes(32).toString('hex'));
    if(model==='Role'){row.permissions=normalizePermissions(row.permissions);row.groupId||=(state.groups||[]).find(g=>g.name===row.groupName)?.id;}
    if(model==='Request'&&!row.endDate)row.endDate=row.startDate;
    if(model==='CustomFieldDefinition')row.order=order++;
    await delegate.create({data:recordData(model,row)});
    if(model==='Personnel'){
      await tx.userAccount.create({data:{username:row.username,passwordHash:row.password,personnelId:row.id,active:row.status==='ACTIVE'}});
      await tx.shiftAssignmentRevision.create({data:{personnelId:row.id,effectiveFrom:'0000-00-00',value:row}});
    }
    if(model==='Shift')await tx.shiftRevision.create({data:{shiftId:row.id,effectiveFrom:'0000-00-00',value:row}});
   }
   report[collection]=(state[collection]||[]).length;
  }
  for(const [key,value]of Object.entries({profile:state.userProfile||{},financial:state.financialInfo||{},'request-settings':state.requestSettings||{}}))await tx.appSetting.create({data:{id:key,value}});
  let registry=[];
  if(fs.existsSync(registryFile))registry=JSON.parse(fs.readFileSync(registryFile,'utf8')).licenses;
  if(fs.existsSync(licenseFile)){
    const active=JSON.parse(fs.readFileSync(licenseFile,'utf8'));
    if(active.key){
      await tx.appSetting.create({data:{id:'active-license',value:{key:active.key}}});
      if(!registry.some(r=>r.key===active.key)){
        const verified=verifyLicenseKey(active.key,undefined,true);const info=verified.payload||{};
        if(verified.valid)registry.push({...info,id:crypto.randomUUID(),key:active.key,name:'سازمان اصلی حضورک',companyName:info.companyName||'سازمان',licenseType:info.licenseType||'ENTERPRISE',maxPersonnel:info.maxPersonnel||500,maxInstallations:1,enabled:true,issuedAt:info.issuedAt||new Date().toISOString(),updatedAt:new Date().toISOString(),notes:'لایسنس منتقل‌شده',installations:[],history:[]});
      }
    }
  }
  for(const r of registry)await tx.managedLicense.create({data:recordData('ManagedLicense',r)});
  const username=process.env.BOOTSTRAP_ADMIN_USERNAME,password=process.env.BOOTSTRAP_ADMIN_PASSWORD;
  if(!username||!password||password.length<16)throw Error('Configure owner BOOTSTRAP_ADMIN_USERNAME and a password of 16+ characters in the private environment.');
  const existingOwner=await tx.userAccount.findUnique({where:{username}});if(existingOwner&&!existingOwner.systemAdmin)throw Error('Owner username collides with a personnel account; choose an independent username.');if(!existingOwner)await tx.userAccount.create({data:{username,passwordHash:hashPassword(password),systemAdmin:true}});
  await tx.migrationRecord.create({data:{id:'legacy-json-v1',checksum,report}});
 },{timeout:60000});
 fs.writeFileSync(path.join(backup,'validation.json'),JSON.stringify({checksum,report,errors:[]},null,2));
 console.log('Migrated collections:',report);
}
main().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>prisma.$disconnect());
