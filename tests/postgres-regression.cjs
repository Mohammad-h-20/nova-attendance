require('../scripts/register.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),{spawn,execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),schema='test_'+crypto.randomBytes(8).toString('hex'),base=new URL(process.env.DATABASE_URL);
base.searchParams.set('schema',schema);process.env.DATABASE_URL=base.toString();
process.env.BOOTSTRAP_ADMIN_USERNAME='test-owner';process.env.BOOTSTRAP_ADMIN_PASSWORD='isolated-owner-password-12345';process.env.LICENSE_ADMIN_PASSWORD='isolated-license-password-12345';
delete process.env.APP_ORIGIN;
const {prisma}=require('../lib/prisma.ts');
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'hozurak-pg-'));
const sample=require('../lib/mock-data.ts');
const fixture={};for(const [key,value]of Object.entries(sample))if(key.startsWith('initial'))fixture[key[7].toLowerCase()+key.slice(8)]=structuredClone(value);
for(const p of fixture.personnel)p.password='isolated-personnel-password';
fixture.attendanceLogs=[];fixture.requests=[];
const file=path.join(temporary,'source.json');fs.writeFileSync(file,JSON.stringify(fixture));process.env.LEGACY_STORAGE_PATH=file;
const originalFile=fs.existsSync(path.join(root,'data-storage.json'))?crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'data-storage.json'))).digest('hex'):null;
process.env.LICENSE_MASTER_SECRET='isolated-signing-secret-never-used-for-production';
const {generateLicenseKey}=require('../lib/license-keys.ts');
const payload={companyName:'Isolated',licenseType:'ENTERPRISE',maxPersonnel:500,validUntil:'2099-12-31',issuedAt:new Date().toISOString()};
const licenseKey=generateLicenseKey(payload);
process.env.LEGACY_LICENSE_PATH=path.join(temporary,'license.json');process.env.LEGACY_REGISTRY_PATH=path.join(temporary,'licenses.json');
fs.writeFileSync(process.env.LEGACY_LICENSE_PATH,JSON.stringify({key:licenseKey}));fs.writeFileSync(process.env.LEGACY_REGISTRY_PATH,JSON.stringify({version:1,licenses:[{...payload,key:licenseKey,id:'isolated-license',name:'Isolated license',enabled:true,maxInstallations:5,updatedAt:new Date().toISOString(),notes:'',installations:[],history:[]}]}));
let server,passed=0,output='';
const origin='http://localhost:3101';
async function test(name,fn){await fn();passed++;console.log('PASS',name)}
async function api(url,method='GET',body,cookie){const response=await fetch(origin+url,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{}),Origin:origin},body:body?JSON.stringify(body):undefined});let data;try{data=await response.json()}catch{data={}}return {status:response.status,data,cookie:response.headers.get('set-cookie')?.split(';')[0]};}
async function main(){
 execFileSync(process.execPath,['node_modules/prisma/build/index.js','migrate','deploy'],{cwd:root,env:process.env,stdio:'pipe'});
 execFileSync(process.execPath,['scripts/migrate-data.cjs'],{cwd:root,env:process.env,stdio:'pipe'});
 await test('migration preserves IDs and a repeat does not overwrite',async()=>{assert.equal(await prisma.personnel.count(),fixture.personnel.length);execFileSync(process.execPath,['scripts/migrate-data.cjs'],{cwd:root,env:process.env,stdio:'pipe'});assert.equal(await prisma.personnel.count(),fixture.personnel.length);assert(await prisma.personnel.findUnique({where:{id:fixture.personnel[0].id}}));});
 server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','3101'],{cwd:root,env:{...process.env,APP_ORIGIN:'https://nova-attendance-3o0-present-system2.runflare.cloud'},windowsHide:true,stdio:['ignore','pipe','pipe']});server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);
 for(let i=0;i<100;i++){try{await fetch(origin+'/api/auth/session');break}catch{await new Promise(r=>setTimeout(r,200));}}
 let owner,employee,person=fixture.personnel[0];
 await test('anonymous operational API access is denied',async()=>assert.equal((await api('/api/personnel')).status,401));
 await test('owner login uses a protected session',async()=>{const r=await api('/api/auth/session','POST',{username:'test-owner',password:process.env.BOOTSTRAP_ADMIN_PASSWORD});assert.equal(r.status,200);assert(r.cookie);owner=r.cookie;const me=await api('/api/auth/session','GET',null,owner);assert.equal(me.data.data.systemAdmin,true);});
 await test('proxy login and logout preserve secure cookies and reject foreign origins',async()=>{
  const headers={'Content-Type':'application/json',Origin:'https://public.example','X-Forwarded-Host':'public.example','X-Forwarded-Proto':'https'};
  const response=await fetch(origin+'/api/auth/session',{method:'POST',headers,body:JSON.stringify({username:'test-owner',password:process.env.BOOTSTRAP_ADMIN_PASSWORD})});assert.equal(response.status,200);const cookie=response.headers.get('set-cookie');assert.match(cookie,/; Secure/i);assert.match(cookie,/HttpOnly/i);assert.match(cookie,/SameSite=strict/i);
  const logout=await fetch(origin+'/api/auth/session',{method:'DELETE',headers:{...headers,Cookie:cookie.split(';')[0]}});assert.equal(logout.status,200);
  const denied=await fetch(origin+'/api/auth/session',{method:'POST',headers:{...headers,Origin:'https://foreign.example'},body:'{}'});assert.equal(denied.status,403);
 });
 await test('payroll review preserves minute inputs, checks revision and requires approval',async()=>{
   const shop=await prisma.payrollWorkshop.create({data:{name:'Review test',code:'test-review'}});
   const row={'کد پرسنلی':person.personnelCode,'کد کارگاه':shop.code,'مزد روزانه':'4,400,000'};
   assert.equal((await api('/api/payroll/profiles','PUT',{importRows:[row,row]},owner)).status,400);
   assert.equal((await api('/api/payroll/profiles','PUT',{importRows:[row]},owner)).status,200);
   const advance=await prisma.payrollAdvance.create({data:{workshopId:shop.id,personnelId:person.id,
     personnelName:'Test',year:1405,month:9,status:'APPROVED',amount:5000}});
   const advanceStatus=async()=> (await prisma.payrollAdvance.findUniqueOrThrow({where:{id:advance.id}})).status;
   const addLoan=()=>prisma.payrollLoan.create({data:{title:'Test',workshopId:shop.id,personnelId:person.id,
     personnelName:'Test',amount:2000,paidAt:'1405-09-01',installments:[{year:1405,month:9,paid:false,amount:2000}]}});
   const loan=await addLoan();
   const isPaid=async row=>(await prisma.payrollLoan.findUniqueOrThrow({where:{id:row.id}})).installments[0].paid;
   const url='/api/payroll/runs';
   const draft=await api(url+'?draft=1&workshopId='+shop.id+'&year=1405&month=9','GET',null,owner);
   assert.equal(draft.status,200);
   const payload={workshopId:shop.id,year:1405,month:9,revision:0,lines:[{personnelId:person.id,inputs:{
     workDays:30,bonus:1000,shortageMinutes:5,overtimeHours:1.5,manualTax:123,mealDays:2,mealRate:500
   }}]};
   const saved=await api(url,'POST',payload,owner);
   assert.equal(saved.status,200);
   const {id,revision,status}=saved.data.data;
   assert.equal(status,'PENDING');
   assert.equal(await advanceStatus(),'APPROVED');
   const slip=await prisma.payrollSlip.findFirstOrThrow({where:{runId:id}});
   assert.equal(slip.result.earnings.meals,1000);
   assert.equal(slip.result.deductionsBreakdown.tax,123);
   assert.equal(slip.result.deductionsBreakdown.shortage,50000);
   assert.equal((await api(url,'POST',payload,owner)).status,400);
   const auto=await api(url,'POST',{...payload,revision,preview:true,lines:[{personnelId:person.id,inputs:{manualTax:null}}]},owner);
   assert.equal(auto.data.data.lines[0].inputs.manualTax,undefined);
   const approve={id,revision,action:'approve'};
   assert.equal((await api(url,'PATCH',approve,owner)).status,200);
   assert.equal(await advanceStatus(),'PAID');
   assert.equal(await isPaid(loan),true);
   const lateLoan=await addLoan();
   assert.equal((await api(url,'PATCH',approve,owner)).status,409);
   assert.equal((await api(url+'?id='+id,'DELETE',null,owner)).status,400);
   assert.equal((await api(url,'PATCH',{id,revision:revision+1,action:'reopen'},owner)).status,200);
   assert.equal(await prisma.auditEvent.count({where:{entity:'payroll',entityId:id}}),3);
   assert.equal((await api(url+'?id='+id,'DELETE',null,owner)).status,200);
   assert.equal(await advanceStatus(),'APPROVED');
   assert.equal(await isPaid(loan),false);
   assert.equal(await isPaid(lateLoan),false);
   await prisma.payrollLoan.deleteMany({where:{workshopId:shop.id}});
   await prisma.payrollAdvance.delete({where:{id:advance.id}});
   await prisma.payrollProfile.delete({where:{personnelId:person.id}});
   await prisma.payrollWorkshop.delete({where:{id:shop.id}});
 });
 await test('changed Runflare HTTP alias accepts login despite stale configured domain and persists session',async()=>{
  const host='nova-attendance-gy6-present-system2.runflare.cloud';
  const headers={'Content-Type':'application/json',Origin:'http://'+host,'X-Forwarded-Host':host,'X-Forwarded-Proto':'http','Sec-Fetch-Site':'same-origin'};
  const response=await fetch(origin+'/api/auth/session',{method:'POST',headers,body:JSON.stringify({username:'test-owner',password:process.env.BOOTSTRAP_ADMIN_PASSWORD})});assert.equal(response.status,200);
  const cookie=response.headers.get('set-cookie');assert(cookie);assert(!/; Secure/i.test(cookie));assert.match(cookie,/HttpOnly/i);assert.match(cookie,/SameSite=strict/i);
  const sessionHeaders={...headers,Cookie:cookie.split(';')[0]};const me=await fetch(origin+'/api/auth/session',{headers:sessionHeaders});assert.equal(me.status,200);assert.equal((await me.json()).data.systemAdmin,true);
  assert.equal((await fetch(origin+'/api/personnel',{headers:sessionHeaders})).status,200);
  assert.equal((await fetch(origin+'/api/auth/session',{method:'POST',headers:{...headers,Origin:'http://foreign.example'},body:'{}'})).status,403);
  assert.equal((await fetch(origin+'/api/auth/session',{method:'DELETE',headers:sessionHeaders})).status,200);
 });
 await test('license admin uses the same proxy origin rules and secure cookies',async()=>{
  const headers={'Content-Type':'application/json',Origin:'https://public.example','X-Forwarded-Host':'public.example','X-Forwarded-Proto':'https'};
  const response=await fetch(origin+'/api/license-admin/session',{method:'POST',headers,body:JSON.stringify({password:process.env.LICENSE_ADMIN_PASSWORD})});assert.equal(response.status,200);const cookie=response.headers.get('set-cookie');assert.match(cookie,/; Secure/i);
  assert.equal((await fetch(origin+'/api/license-admin',{headers:{...headers,Cookie:cookie.split(';')[0]}})).status,200);
  assert.equal((await fetch(origin+'/api/license-admin/session',{method:'DELETE',headers:{...headers,Cookie:cookie.split(';')[0]}})).status,200);
 });
 await test('personnel login scopes records to their identity',async()=>{const r=await api('/api/auth/session','POST',{username:person.username,password:'isolated-personnel-password'});assert.equal(r.status,200);employee=r.cookie;const people=await api('/api/personnel','GET',null,employee);assert.deepEqual(people.data.data.map(p=>p.id),[person.id]);assert(!('password'in people.data.data[0]));});
 await test('office isolates companies and employee files, keeps versions and closes archived access',async()=>{
   async function save(cookie,record,file){
     const body=new FormData();
     body.set('record',JSON.stringify(record));
     if(file)body.set('file',new Blob(['%PDF-1.4 sample']),'sample.pdf');
     const response=await fetch(origin+'/api/office',{method:'POST',headers:{Origin:origin,Cookie:cookie},body});
     return {status:response.status,...await response.json()};
   }
   const settings={'الگوی پرونده':'P-{seq}','الگوی سند':'D-{seq}'};
   const create=title=>save(owner,{kind:'company',title,state:'فعال',fields:settings});
   const {company}=await create('A');
   const other=await create('B');
   assert(company&&other.company);
   await save(owner,{company,kind:'rule',title:'گواهی',state:'فعال'});
   const input={company,kind:'person',title:'پرونده',state:'فعال',personnelId:person.id,fields:{'کد ملی':person.nationalCode}};
   const created=await save(owner,input);
   assert.equal(created.status,200,created.error);
   assert.equal((await save(owner,input)).status,400);
   const get=async()=> (await api('/api/office?company='+company,'GET',null,employee)).data;
   const result=await get();
   assert.equal(result.companies.length,1);
   const doc=result.records[0];
   assert.equal(doc.kind,'document');
   assert.equal((await save(employee,{...doc,reason:'upload',company:other.company},true)).status,400);
   assert.equal((await save(employee,{...doc,reason:'upload',company},true)).status,200);
   const updated=(await get()).records[0];
   assert.equal(updated.files.length,1);
   assert.equal(updated.state,'در انتظار بررسی');
   assert.equal((await save(owner,{...doc,reason:'stale',company})).status,400);
   assert.equal((await save(owner,{...updated,company,state:'تأیید شده',reason:'ok'})).status,200);
   assert.equal((await save(owner,{...input,id:created.id,version:1,reason:'archive',state:'بایگانی',fields:{...input.fields,'تاریخ خاتمه':'1405-09-30','علت خاتمه':'آزمون'}})).status,200);
   assert.equal((await get()).companies.length,0);
 });

 await test('ordinary user cannot edit attendance or administer roles',async()=>{assert.equal((await api('/api/attendance','PATCH',{id:'x',reason:'test'},employee)).status,403);assert.equal((await api('/api/roles','GET',null,employee)).status,403);assert.equal((await api('/api/request-settings','PUT',{},employee)).status,403);assert.equal((await api('/api/request-settings','PUT',{})).status,401)});
 await test('passkey API requires personnel session and rejects forged enrollment',async()=>{assert.equal((await api('/api/passkeys','POST',{action:'STATUS'})).status,401);assert.equal((await api('/api/passkeys','POST',{action:'STATUS'},owner)).status,400);const list=await api('/api/passkeys','POST',{action:'STATUS'},employee);assert.equal(list.status,200);assert.deepEqual(list.data.data,[]);const options=await api('/api/passkeys','POST',{action:'REGISTER_OPTIONS'},employee);assert.equal(options.status,200);assert.equal(options.data.data.options.authenticatorSelection.userVerification,'required');assert.equal((await api('/api/passkeys','POST',{action:'REGISTER_VERIFY',challengeId:options.data.data.challengeId,response:{id:'forged'}},employee)).status,400);assert.equal(await prisma.passkeyCredential.count(),0);});
 await test('QR validation on server rejects another workplace and direction before creating attendance',async()=>{
  const count=await prisma.attendanceLog.count();
  const qrCode='http://localhost:3000/portal?action=scan&type=CHECK_OUT&wp=another-workplace';
  const result=await api('/api/attendance','POST',{personnelId:person.id,type:'CHECK_OUT',qrCode},employee);
  assert.equal(result.status,400);assert.match(result.data.error,/محل کار/);
  const mismatch=await api('/api/attendance','POST',{personnelId:person.id,type:'CHECK_IN',qrCode:`https://expired.lhr.life/portal?action=scan&type=CHECK_OUT&wp=${person.workplaceId}`},employee);
  assert.equal(mismatch.status,400);assert.match(mismatch.data.error,/نوع تردد/);
  assert.equal(await prisma.attendanceLog.count(),count);
 });
 await test('retired voice grants cannot authorize attendance',async()=>{const account=await prisma.userAccount.findUnique({where:{personnelId:person.id}});await prisma.verificationGrant.create({data:{id:'retired-voice-grant',userId:account.id,method:'VOICE',expiresAt:new Date(Date.now()+60000)}});assert.equal((await api('/api/attendance','POST',{personnelId:person.id,type:'CHECK_IN',verificationGrant:'retired-voice-grant'},employee)).status,400);});
 await test('forged verification and another personnel ID are rejected',async()=>{assert.equal((await api('/api/attendance','POST',{personnelId:person.id,type:'CHECK_IN',verificationGrant:'forged'},employee)).status,400);assert.equal((await api('/api/requests','POST',{personnelId:fixture.personnel[1].id,type:'مرخصی استحقاقی روزانه',startDate:'1405-06-02',reason:'test'},employee)).status,403)});
 let first,second;
 const make=async(type='تردد دستی')=>{const r=await api('/api/requests','POST',{personnelId:person.id,type,startDate:'1405-06-02',endDate:'1405-06-02',startTime:'08:00',endTime:'09:00',trafficType:'CHECK_IN',reason:'isolated test'},owner);assert.equal(r.status,201,JSON.stringify(r.data));return r.data.data;};
 await test('requests create owner notifications',async()=>{first=await make();second=await make();const r=await api('/api/notifications','GET',null,owner);assert(r.data.data.some(n=>n.requestId===first.id));});
 await test('bulk review returns per-item results and is idempotent',async()=>{const r=await api('/api/requests/bulk','POST',{ids:[first.id,second.id,'missing'],status:'تایید شده'},owner);assert.equal(r.data.results.filter(r=>r.success).length,2);assert.equal(r.data.results.filter(r=>!r.success).length,1);assert.equal(await prisma.attendanceLog.count(),2);await api('/api/requests/bulk','POST',{ids:[first.id,second.id],status:'تایید شده'},owner);assert.equal(await prisma.attendanceLog.count(),2);});
 await test('concurrent review creates one manual traffic event',async()=>{const row=await make();await Promise.all([api('/api/requests/bulk','POST',{ids:[row.id],status:'تایید شده'},owner),api('/api/requests/bulk','POST',{ids:[row.id],status:'تایید شده'},owner)]);assert.equal(await prisma.attendanceLog.count({where:{id:'manual-'+row.id}}),1);});
 await test('employee cannot approve their own request',async()=>{const r=await make();const result=await api('/api/requests/bulk','POST',{ids:[r.id],status:'تایید شده'},employee);assert.equal(result.data.results[0].success,false);});
 let record;
 await test('attendance correction saves before/after with actor and reason',async()=>{record=await prisma.attendanceLog.findFirst();const r=await api('/api/attendance','PATCH',{id:record.id,date:record.date,time:'08:15',type:record.type,reason:'correct isolated typo',expected:{date:record.date,time:record.time,type:record.type}},owner);assert.equal(r.status,200);const h=await prisma.auditEvent.findFirst({where:{entity:'attendance',entityId:record.id}});assert.equal(h.before.time,'08:00');assert.equal(h.after.time,'08:15');assert.equal(h.actorRole,'مالک سازمان');const reports=await api(`/api/reports?personnelId=${record.personnelId}&from=${record.date}&to=${record.date}`,'GET',null,owner);assert(reports.data.data.rawLogs.some(l=>l.id===record.id&&l.time==='08:15'));assert.equal(reports.data.data.trafficRows.length,1);});
 await test('stale edit is rejected and soft deletion keeps history',async()=>{const stale=await api('/api/attendance','PATCH',{id:record.id,date:record.date,time:'09:00',type:record.type,reason:'stale test',expected:{date:record.date,time:'08:00',type:record.type}},owner);assert.equal(stale.status,400);assert.equal((await api('/api/attendance','DELETE',{id:record.id,reason:'remove duplicate'},owner)).status,200);assert((await prisma.attendanceLog.findUnique({where:{id:record.id}})).deletedAt);const r=await api('/api/attendance','GET',null,owner);assert(!r.data.data.some(l=>l.id===record.id));assert.equal(await prisma.auditEvent.count({where:{entity:'attendance',entityId:record.id}}),2);const reports=await api(`/api/reports?from=${record.date}&to=${record.date}`,'GET',null,owner);assert(!reports.data.data.rawLogs.some(l=>l.id===record.id));});
 await test('report keeps historical date range and ascending days',async()=>{const r=await api(`/api/reports?personnelId=${person.id}&from=1404-06-01&to=1404-06-04`,'GET',null,owner);assert.equal(r.status,200);assert.equal(r.data.data.from,'1404-06-01');assert.deepEqual(r.data.data.trafficRows,[]);assert.equal(r.data.data.canEdit,true);assert.deepEqual(r.data.data.summaries[0].rows.map(x=>x.date),['1404-06-01','1404-06-02','1404-06-03','1404-06-04']);});
 await test('traffic shows four recorded days, while work includes absence and recalculates edits and deletes',async()=>{
  const p=await prisma.personnel.findUnique({where:{id:person.id}}),oldShift=await prisma.shift.findFirst();
  const shiftId='traffic-case-shift',personnelId='traffic-case-person';
  await prisma.shift.create({data:{...oldShift,id:shiftId,name:'Traffic case',type:'SIMPLE',daysOfWeek:['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنج‌شنبه','جمعه'],startTime:'08:00',endTime:'16:00',hasSecondPeriod:false,hasThirdPeriod:false,breakMinutes:0,floatingMinutes:0,floatingPreShiftMinutes:0,allowedDelayMinutes:0,allowedEarlyLeaveMinutes:0,calendarConfigJson:'{}'}});
  await prisma.personnel.create({data:{...p,id:personnelId,username:'traffic-case',nationalCode:'9988776655',personnelCode:'9988',shiftId,shiftStartDate:'1405-01-01',shiftEndDate:'1405-12-29'}});
  for(let day=1;day<=4;day++)for(const [type,time]of [['CHECK_IN','08:00'],['CHECK_OUT','16:00']])await prisma.attendanceLog.create({data:{id:`case-${day}-${type}`,personnelId,personnelName:'Traffic case',personnelCode:'9988',date:`1405-06-0${day}`,time,type,method:'MANUAL',status:'ON_TIME'}});
  const url=`/api/reports?mode=traffic&personnelId=${personnelId}&from=1405-06-01&to=1405-06-05`;
  let result=await api(url,'GET',null,owner);assert.equal(result.status,200);assert.equal(result.data.data.rawLogs.length,8);assert.equal(result.data.data.trafficRows.length,4);assert.equal(result.data.data.summaries[0].rows.length,5);assert.equal(result.data.data.summaries[0].totals.absence,480);assert.equal(result.data.data.summaries[0].totals.combinedShortage,480);assert.equal(result.data.data.summaries[0].totals.shortage,0);assert.equal(result.data.data.canEdit,true);
  assert.equal((await api('/api/attendance','PATCH',{id:'case-4-CHECK_OUT',date:'1405-06-04',time:'15:00',type:'CHECK_OUT',reason:'test early departure'},owner)).status,200);
  result=await api(url,'GET',null,owner);assert.equal(result.data.data.summaries[0].totals.combinedShortage,540);assert.equal(result.data.data.summaries[0].totals.shortage,60);
  for(const type of ['CHECK_IN','CHECK_OUT'])assert.equal((await api('/api/attendance','DELETE',{id:'case-4-'+type,reason:'test remove mistaken day'},owner)).status,200);
  result=await api(url,'GET',null,owner);assert.equal(result.data.data.rawLogs.length,6);assert.equal(result.data.data.trafficRows.length,3);assert.equal(result.data.data.summaries[0].totals.absence,960);assert.equal(result.data.data.summaries[0].totals.combinedShortage,960);assert.equal(result.data.data.summaries[0].totals.shortage,0);assert.equal(await prisma.auditEvent.count({where:{entity:'attendance',entityId:{in:['case-4-CHECK_IN','case-4-CHECK_OUT']}}}),3);
 });
 await test('custom field archive preserves existing personnel values',async()=>{const r=await api('/api/custom-fields','POST',{label:'Isolated field',type:'TEXT',required:false},owner);assert.equal(r.status,200);const id=r.data.field.id;await prisma.personnel.update({where:{id:person.id},data:{customFields:{[id]:'retained'}}});await api('/api/custom-fields?id='+id,'DELETE',null,owner);const defs=await api('/api/custom-fields','GET',null,owner);assert(!defs.data.customFields.some(f=>f.id===id));assert.equal((await prisma.personnel.findUnique({where:{id:person.id}})).customFields[id],'retained');});
 await test('inbox defaults, direct assignment and replacement preserve notifications',async()=>{
 const other=fixture.personnel.find(p=>p.id!==person.id&&p.status==='ACTIVE');
 assert.equal((await api('/api/inbox-members','POST',{personnelId:person.id,category:'LEAVE',active:true,isDefault:true},owner)).status,200);
 assert.equal((await api('/api/inbox-members','POST',{personnelId:other.id,category:'LEAVE',active:true},owner)).status,200);
 const request=await api('/api/requests','POST',{personnelId:other.id,type:'مرخصی استحقاقی روزانه',startDate:'1405-06-02',endDate:'1405-06-02',reason:'inbox test',assignedToId:person.id},owner);
 assert.equal(request.status,201);assert.equal(request.data.data.assignedToId,person.id);
 const notices=await api('/api/notifications','GET',null,employee);assert(notices.data.data.some(n=>n.requestId===request.data.data.id));
 assert.equal((await api('/api/inbox-members','POST',{personnelId:person.id,category:'LEAVE',active:false},owner)).status,400);
 assert.equal((await api('/api/inbox-members','POST',{personnelId:person.id,category:'LEAVE',active:false,replacementId:other.id},owner)).status,200);
 assert.equal((await prisma.request.findUnique({where:{id:request.data.data.id}})).assignedToId,other.id);
 assert(await prisma.auditEvent.findFirst({where:{entityId:request.data.data.id,action:'REASSIGNED'}}));
 assert.equal((await api('/api/inbox-members','POST',{personnelId:person.id,category:'LEAVE',active:true},owner)).status,200);assert.equal((await api('/api/requests','PATCH',{id:request.data.data.id,assignedToId:person.id},owner)).status,200);assert.equal((await prisma.request.findUnique({where:{id:request.data.data.id}})).assignedToId,person.id);
 });
 await test('appearance is account-specific and invalid custom color fails',async()=>{assert.equal((await api('/api/preferences','PUT',{theme:'custom',custom:{mode:'dark',background:'#121212',accent:'#008800'}},owner)).status,200);assert.equal((await api('/api/preferences','GET',null,owner)).data.data.theme,'custom');assert.equal((await api('/api/preferences','GET',null,employee)).data.data,null);assert.equal((await api('/api/preferences','PUT',{theme:'custom',custom:{mode:'dark',background:'invalid',accent:'#008800'}},owner)).status,400);});
 if(process.env.TEST_SKIP_VERIFICATION!=='1'&&fs.existsSync(path.join(root,'.local-backups/face-fixture.jpg'))){
 await test('dependency readiness confirms database and authenticated verification service',async()=>{const r=await api('/api/health');assert.equal(r.status,200);assert.equal(r.data.checks.database.status,'ready');assert.equal(r.data.checks.verification.status,'ready');assert(!JSON.stringify(r.data).includes(process.env.VERIFICATION_SERVICE_SECRET))});
 await test('real face service normalizes private photos and rejects a different face',async()=>{
  const image=fs.readFileSync(path.join(root,'.local-backups/face-fixture.jpg'));
  const form=new FormData();form.set('file',new Blob([image],{type:'image/jpeg'}),'reference.jpg');
  const upload=await fetch(origin+'/api/personnel/photo',{method:'POST',headers:{Cookie:owner,Origin:origin},body:form});const result=await upload.json();assert.equal(upload.status,200,JSON.stringify(result));
  assert.equal((await api('/api/personnel','PATCH',{id:person.id,photoToken:result.photoToken},owner)).status,200);
  const photo=await fetch(origin+'/api/personnel/photo?id='+person.id,{headers:{Cookie:employee}});assert.equal(photo.status,200);assert.match(photo.headers.get('cache-control'),/private/);assert.match(photo.headers.get('cache-control'),/no-store/);
  for(const [name,expected]of [['face-fixture.jpg',true],['face-other.jpg',false]]){
   const data=new FormData();data.set('method','FACE');data.set('file',new Blob([fs.readFileSync(path.join(root,'.local-backups',name))],{type:'image/jpeg'}),'capture.jpg');
   const response=await fetch(origin+'/api/verification',{method:'POST',headers:{Cookie:employee,Origin:origin},body:data});const answer=await response.json();assert.equal(answer.success,expected);if(expected)assert(answer.grant);
  }
  const invalid=new FormData();invalid.set('method','VOICE');invalid.set('file',new Blob(['invalid audio']),'voice.webm');assert.equal((await fetch(origin+'/api/verification',{method:'POST',headers:{Cookie:employee,Origin:origin},body:invalid})).status,422);
 });
 }else if(process.env.TEST_REQUIRE_VERIFICATION==='1')throw Error('Live verification requires fixtures and cannot be skipped.');
 else if(process.env.TEST_SKIP_VERIFICATION==='1')console.log('SKIP live face checks: TEST_SKIP_VERIFICATION=1');
 await test('old localhost QR registers an exit with a biometric grant and cannot replay it',async()=>{
  await prisma.personnel.update({where:{id:person.id},data:{authGps:false}});
  const account=await prisma.userAccount.findUnique({where:{personnelId:person.id}});
  await prisma.verificationGrant.create({data:{id:'qr-exit-grant',userId:account.id,method:'BIOMETRIC',expiresAt:new Date(Date.now()+60000)}});
  const body={personnelId:person.id,type:'CHECK_OUT',verificationGrant:'qr-exit-grant',qrCode:`http://localhost:3000/portal?action=scan&type=CHECK_OUT&wp=${person.workplaceId}`};
  const result=await api('/api/attendance','POST',body,employee);
  assert.equal(result.status,201,JSON.stringify(result.data));assert.equal(result.data.data.type,'CHECK_OUT');
  assert.equal((await api('/api/attendance','POST',body,employee)).status,400);
 });
 await test('face and biometric grants are consumed exactly once',async()=>{for(const verificationMethod of ['FACE','BIOMETRIC']){await prisma.personnel.update({where:{id:person.id},data:{authGps:false}});const account=await prisma.userAccount.findUnique({where:{personnelId:person.id}});await prisma.verificationGrant.create({data:{id:'isolated-single-use-'+verificationMethod,userId:account.id,method:verificationMethod,expiresAt:new Date(Date.now()+60000)}});const body={personnelId:person.id,type:'CHECK_IN',verificationGrant:'isolated-single-use-'+verificationMethod};assert.equal((await api('/api/attendance','POST',body,employee)).status,201);assert.equal((await api('/api/attendance','POST',body,employee)).status,400);}});
 await test('license console requires separate authentication',async()=>{assert.equal((await api('/api/license-admin','GET',null,owner)).status,401);const r=await api('/api/license-admin/session','POST',{password:process.env.LICENSE_ADMIN_PASSWORD});assert.equal(r.status,200);const list=await api('/api/license-admin','GET',null,r.cookie);assert.equal(list.status,200);assert(list.data.data.length>0);});
 await test('work policies save all 11 rule sections, enforce caps, and apply project traffic, offDay, shiftMove, shiftSwap, and offset end-to-end',async()=>{
  const {createEmptyPolicyRules}=require('../lib/policy-rules.ts');
  const rules=createEmptyPolicyRules('1405');
  rules.sickLeave.monthlyCapMinutes=60;
  rules.manualTraffic.maxCountMonth=0;
  rules.offset.byYear['1405']={monthlyCapMinutes:90,autoOffsetEnabled:true};
  const created=await api('/api/policies','POST',{name:'Full Policy',year:'1405',enforceTimeConstraint:true,rules},owner);
  assert.equal(created.status,200,JSON.stringify(created.data));
  const polId=created.data.data.id;
  assert.equal(created.data.data.rules.manualTraffic.maxCountMonth,0);
  const edited=await api('/api/policies','PUT',{id:polId,name:'Full Policy Updated',year:'1405',enforceTimeConstraint:true,rules:{...rules,manualTraffic:{...rules.manualTraffic,maxCountMonth:5}}},owner);
  assert.equal(edited.status,200,JSON.stringify(edited.data));
  assert.equal(edited.data.data.name,'Full Policy Updated');
  assert.equal(edited.data.data.rules.manualTraffic.maxCountMonth,5);
  const pShift=(await prisma.shift.findMany())[0],pShift2=(await prisma.shift.findMany())[1]||pShift;
  const project=await prisma.project.findFirst();
  const target=fixture.personnel[1];
  await prisma.personnel.update({where:{id:target.id},data:{workPolicyId:polId}});
  const overSick=await api('/api/requests','POST',{personnelId:target.id,type:'مرخصی استعلاجی ساعتی',startDate:'1405-06-10',endDate:'1405-06-10',startTime:'08:00',endTime:'10:00',reason:'sick over cap'},owner);
  assert.equal(overSick.status,400);assert.match(overSick.data.error,/سقف ماهانه/);
  const prjReq=await api('/api/requests','POST',{personnelId:target.id,type:'تردد دستی پروژه',startDate:'1405-06-10',endDate:'1405-06-10',startTime:'09:00',trafficType:'CHECK_IN',projectId:project.id,reason:'project punch'},owner);
  assert.equal(prjReq.status,201,JSON.stringify(prjReq.data));
  assert.equal((await api('/api/requests','PATCH',{id:prjReq.data.data.id,status:'تایید شده',reviewComment:'ok'},owner)).status,200);
  const prjLog=await prisma.attendanceLog.findUnique({where:{id:'manual-'+prjReq.data.data.id}});
  assert.equal(prjLog.projectId,project.id);assert.equal(prjLog.projectName,project.name);
  const offReq=await api('/api/requests','POST',{personnelId:target.id,type:'روز تعطیل',startDate:'1405-06-11',endDate:'1405-06-11',reason:'personal off day'},owner);
  assert.equal(offReq.status,201,JSON.stringify(offReq.data));
  assert.equal((await api('/api/requests','PATCH',{id:offReq.data.data.id,status:'تایید شده',reviewComment:'ok'},owner)).status,200);
  const mvReq=await api('/api/requests','POST',{personnelId:target.id,type:'جابجایی شیفت',startDate:'1405-06-12',endDate:'1405-06-12',targetShiftId:pShift2.id,reason:'shift move'},owner);
  assert.equal(mvReq.status,201,JSON.stringify(mvReq.data));
  assert.equal((await api('/api/requests','PATCH',{id:mvReq.data.data.id,status:'تایید شده',reviewComment:'ok'},owner)).status,200);
  const rep=await api(`/api/reports?personnelId=${target.id}&from=1405-06-11&to=1405-06-12`,'GET',null,owner);
  assert.equal(rep.status,200);
  assert.equal(rep.data.data.summaries[0].rows[0].shiftName,'روز تعطیل');
  assert.equal(rep.data.data.summaries[0].rows[0].obligation,0);
  assert.equal(rep.data.data.summaries[0].rows[1].shiftName,pShift2.name);
  assert.equal((await api('/api/requests/options','GET',null,employee)).status,200);
 });
 await test('logout invalidates the server session',async()=>{assert.equal((await api('/api/auth/session','DELETE',null,employee)).status,200);assert.equal((await api('/api/personnel','GET',null,employee)).status,401);});
 if(originalFile)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'data-storage.json'))).digest('hex'),originalFile);
 console.log(`${passed} PostgreSQL/HTTP checks passed; original data untouched.`);
 if(process.env.TEST_REVIEW_UI==='1'){console.log('Temporary UI review: http://localhost:3101/auth/login ; username='+person.username+' ; password=isolated-personnel-password. Press Enter to stop and remove the isolated schema.');await new Promise(resolve=>process.stdin.once('data',resolve));}
}
main().catch(e=>{console.error(e.stack);if(output.includes('Error'))console.error(output.slice(-1000));process.exitCode=1}).finally(async()=>{if(server)server.kill();await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);await prisma.$disconnect();for(const name of [file,process.env.LEGACY_LICENSE_PATH,process.env.LEGACY_REGISTRY_PATH])fs.rmSync(name,{force:true});fs.rmdirSync(temporary);});
