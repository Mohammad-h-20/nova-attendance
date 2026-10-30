const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const localPlanner=path.join(__dirname,'transfer-database.cjs');
const {planTransfer,canonical,equal,createData,snapshot}=require(fs.existsSync(localPlanner)?localPlanner:path.resolve(__dirname,'../../../scripts/transfer-database.cjs'));
const terms=['licenseType','maxPersonnel','maxInstallations','enabled','validUntil'];
function licenseParts(record){
 const match=/^NOVA-([A-Za-z0-9_-]+)\.([a-f0-9]{32})$/.exec(record.key);
 if(!match)throw Error('Invalid license structure in backup.');
 const payload=JSON.parse(Buffer.from(match[1],'base64url').toString());
 if(payload.licenseId!==record.id||payload.companyName!==record.companyName||payload.licenseType!==record.licenseType||payload.maxPersonnel!==record.maxPersonnel||payload.validUntil!==record.validUntil||payload.issuedAt!==record.issuedAt)throw Error('License record and its payload differ.');
 return {encoded:match[1],signature:match[2]};
}
function signature(encoded,secret){return crypto.createHmac('sha256',secret).update(encoded).digest('hex').slice(0,32)}
function prepareSource(original,target,secret){
 if(typeof secret!=='string'||secret.length<32)throw Error('The installed license signing key is not configured.');
 const source=Object.fromEntries(Object.entries(original).map(([name,rows])=>[name,rows.map(row=>({...row}))]));
 const keys=new Map(),notes=[];
 for(const row of source.ManagedLicense){
  const parts=licenseParts(row),oldKey=row.key;
  const matches=target.ManagedLicense.filter(x=>x.name===row.name&&x.companyName===row.companyName);
  if(matches.length>1)throw Error('Ambiguous target license; import stopped.');
  if(matches.length===1){
   const current=matches[0];
   if(terms.some(field=>!equal(row[field],current[field])))throw Error('Target license has different terms; import stopped.');
   const targetParts=licenseParts(current);
   if(signature(targetParts.encoded,secret)!==targetParts.signature)throw Error('Existing target license signature is invalid.');
   row.key=current.key;
  }else{
   // This pinned, authenticated source backup is migrated by the organization's admin.
   // Preserve every entitlement and sign the same payload with this installation's key.
   row.key=`NOVA-${parts.encoded}.${signature(parts.encoded,secret)}`;
  }
  keys.set(oldKey,row.key);
  if(oldKey!==row.key)notes.push({type:'license-key-migrated',id:row.id,termsUnchanged:true});
 }
 source.AppSetting=source.AppSetting.map(row=>row.id==='active-license'&&keys.has(row.value?.key)?{...row,value:{...row.value,key:keys.get(row.value.key)}}:row);
 const active=target.AppSetting.find(x=>x.id==='active-license');
 if(active){
  const record=target.ManagedLicense.find(x=>x.key===active.value?.key);
  if(!record||!record.enabled||Date.parse(record.validUntil+'T23:59:59.999+03:30')<Date.now())throw Error('Existing active license is invalid or expired; it will not be overwritten.');
  const parts=licenseParts(record);
  if(signature(parts.encoded,secret)!==parts.signature)throw Error('Existing active license signature is invalid.');
 }
 const ownerMap=new Map();
 for(const account of source.UserAccount){
  const current=target.UserAccount.find(x=>x.username===account.username&&x.systemAdmin&&x.active&&x.personnelId===null);
  if(account.systemAdmin&&account.personnelId===null&&current)ownerMap.set(account.id,current.id);
 }
 source.UserPreference=source.UserPreference.filter(row=>{
  const mapped=ownerMap.get(row.userId);
  if(mapped&&target.UserPreference.some(x=>x.userId===mapped)){notes.push({type:'existing-owner-preference-retained',userId:mapped});return false}
  return true;
 });
 return {source,notes};
}
function localUrl(raw,database){
 const url=new URL(raw);
 if(!['postgres:','postgresql:'].includes(url.protocol)||!['127.0.0.1','localhost'].includes(url.hostname)||url.port!=='15432'||url.pathname!=='/'+database||(url.searchParams.get('schema')||'public')!=='public')throw Error('Import refuses a database outside the managed local installation.');
 return url;
}
function writeJson(file,value){fs.writeFileSync(file,JSON.stringify(canonical(value),null,2),{flag:'wx',mode:0o600})}
function migrationsMatch(source,target,migrationRoot){
 if(source.length!==target.length)return false;
 return source.every((row,index)=>{
  const current=target[index];
  if(!/^[A-Za-z0-9_-]+$/.test(row.migration_name)||row.migration_name!==current.migration_name)return false;
  if(row.checksum===current.checksum)return true;
  if(!migrationRoot)return false;
  const raw=fs.readFileSync(path.join(migrationRoot,row.migration_name,'migration.sql'));
  const lf=raw.toString('utf8').replace(/\r\n/g,'\n');
  const hashes=new Set([raw,Buffer.from(lf),Buffer.from(lf.replace(/\n/g,'\r\n'))].map(x=>crypto.createHash('sha256').update(x).digest('hex')));
  // Accept Linux/Windows line endings only; changed SQL still stops the import.
  return hashes.has(row.checksum)&&hashes.has(current.checksum);
 });
}
async function merge({sourceDb,targetDb,secret,models,runDir,backupTarget,expectedCounts,migrationRoot}){
 const original=await sourceDb.$transaction(async tx=>{
  await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');return snapshot(tx);
 },{isolationLevel:'RepeatableRead',timeout:120000});
 for(const model of models){if(!Array.isArray(original[model.name])||original[model.name].length!==expectedCounts[model.name])throw Error('Staged source count mismatch: '+model.name)}
 const sourceMigrations=await sourceDb.$queryRawUnsafe('SELECT migration_name, checksum FROM public._prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name');
 const result=await targetDb.$transaction(async tx=>{
  await tx.$executeRawUnsafe("SET LOCAL lock_timeout = '15s'");
  await tx.$executeRawUnsafe('LOCK TABLE '+models.map(m=>'"'+m.name+'"').join(',')+' IN SHARE ROW EXCLUSIVE MODE');
  const targetMigrations=await tx.$queryRawUnsafe('SELECT migration_name, checksum FROM public._prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name');
  if(!migrationsMatch(sourceMigrations,targetMigrations,migrationRoot))throw Error('Source and installed schema migrations differ.');
  const before=await snapshot(tx);
  writeJson(path.join(runDir,'target-before.json'),before);
  // The native dump and JSON snapshot are taken while writes to these tables are locked.
  backupTarget();
  const {source,notes}=prepareSource(original,before,secret);
  const plan=planTransfer(source,before);
  writeJson(path.join(runDir,'plan.json'),{notes,preserved:plan.preserved,conflicts:plan.conflicts,inserts:plan.inserts.map(x=>({model:x.model,id:x.row.id||x.row.userId}))});
  if(plan.conflicts.length)throw Error('Conflicting target records; nothing imported. Read plan.json.');
  for(const {model,row} of plan.inserts)await tx[model[0].toLowerCase()+model.slice(1)].create({data:createData(model,row)});
  const after=await snapshot(tx);
  for(const model of models){
   const pk=model.fields.find(f=>f.isId).name;
   for(const row of before[model.name])if(!equal(row,after[model.name].find(x=>x[pk]===row[pk])))throw Error('An existing target record changed: '+model.name);
   for(const item of plan.inserts.filter(x=>x.model===model.name))if(!equal(item.row,after[model.name].find(x=>x[pk]===item.row[pk])))throw Error('Inserted record validation failed: '+model.name);
  }
  const next=planTransfer(prepareSource(original,after,secret).source,after);
  if(next.inserts.length||next.conflicts.length)throw Error('Repeat import is not idempotent.');
  writeJson(path.join(runDir,'target-after.json'),after);
  return {inserted:plan.inserts.length,preserved:plan.preserved.length,notes,counts:Object.fromEntries(models.map(m=>[m.name,after[m.name].length]))};
 },{isolationLevel:'Serializable',maxWait:20000,timeout:180000});
 // Only a successfully committed transaction receives this completion marker.
 writeJson(path.join(runDir,'completed.json'),{committed:true,at:new Date().toISOString(),...result});
 return result;
}
async function main(){
 const app=process.env.HOZURAK_APP_ROOT,runDir=process.env.HOZURAK_IMPORT_RUN,stage=process.env.HOZURAK_IMPORT_DATABASE;
 if(!app||!runDir||!/^hozurak_import_[a-f0-9]{32}$/.test(stage||''))throw Error('Run START-IMPORT.cmd from the supplied import package.');
 require(path.join(app,'node_modules/@next/env')).loadEnvConfig(app);
 if(process.env.LICENSE_SERVER_URL)throw Error('External license authority configured; automatic migration is not supported.');
 const targetUrl=localUrl(process.env.DATABASE_URL,'hozurak');
 const sourceUrl=localUrl(process.env.HOZURAK_IMPORT_SOURCE_URL,stage);
 sourceUrl.searchParams.set('connection_limit','1');targetUrl.searchParams.set('connection_limit','2');
 if(!['hozurak_app','postgres'].includes(decodeURIComponent(targetUrl.username)))throw Error('Unexpected local database role.');
 const {PrismaClient,Prisma}=require(path.join(app,'node_modules/@prisma/client'));
 const sourceDb=new PrismaClient({datasources:{db:{url:sourceUrl.toString()}},log:[]});
 const targetDb=new PrismaClient({datasources:{db:{url:targetUrl.toString()}},log:[]});
 const expected=JSON.parse(fs.readFileSync(path.join(__dirname,'backup-info.json'),'utf8'));
 const beforeDump=path.join(runDir,'target-before.backup');
 try{
  const result=await merge({sourceDb,targetDb,secret:process.env.LICENSE_MASTER_SECRET,models:Prisma.dmmf.datamodel.models,runDir,expectedCounts:expected.counts,migrationRoot:path.join(app,'prisma/migrations'),backupTarget:()=>{
   const binary=path.join(app,'../postgres/bin/pg_dump.exe');
   const log=fs.openSync(path.join(runDir,'database-backup.log'),'a');
   try{
    const child=spawnSync(binary,['-h','127.0.0.1','-p','15432','-U',decodeURIComponent(targetUrl.username),'-d','hozurak','-Fc','--no-owner','--no-privileges','-f',beforeDump],{env:{...process.env,PGPASSWORD:decodeURIComponent(targetUrl.password)},stdio:['ignore',log,log],windowsHide:true,timeout:120000});
    if(child.error||child.status!==0||!fs.existsSync(beforeDump))throw Error('Target backup failed; import cancelled.');
    const fd=fs.openSync(beforeDump,'r'),magic=Buffer.alloc(5);
    try{fs.readSync(fd,magic,0,5,0)}finally{fs.closeSync(fd)}
    if(magic.toString()!=='PGDMP')throw Error('Target backup format is invalid; import cancelled.');
   }finally{fs.closeSync(log)}
  }});
  console.log(JSON.stringify({committed:true,inserted:result.inserted,preserved:result.preserved,counts:result.counts}));
 }finally{await sourceDb.$disconnect();await targetDb.$disconnect()}
}
module.exports={prepareSource,merge,localUrl,migrationsMatch};
if(require.main===module)main().catch(error=>{
 try{const dir=process.env.HOZURAK_IMPORT_RUN;if(dir)writeJson(path.join(dir,'error.json'),{name:error.name,code:error.code||null,message:error.message})}catch{}
 const message=/^P\d+$/.test(error.code||'')?'Database error '+error.code+'; see the private error.json report.':error.message;
 console.error('IMPORT STOPPED: '+message);process.exitCode=1;
});
