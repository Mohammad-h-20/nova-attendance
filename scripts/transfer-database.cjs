// One-time, additive database transfer. Never overwrite or delete target records.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {PrismaClient, Prisma} = require('@prisma/client');
const models = Prisma.dmmf.datamodel.models;
const transient = new Set(['Session', 'VerificationGrant', 'PasskeyChallenge']);
const delegate = (db, name) => db[name[0].toLowerCase() + name.slice(1)];
function canonical(value) {
  if (typeof value === 'bigint') return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) return {base64: Buffer.from(value).toString('base64')};
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
  return value;
}
const equal = (a,b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
function planTransfer(source, target) {
  const inserts = [], preserved = [], conflicts = [], userIds = new Map();
  const owners = new Map();
  for (const row of source.UserAccount || []) {
    const existing = (target.UserAccount || []).find(r => r.username === row.username);
    if (existing && row.systemAdmin && existing.systemAdmin && row.personnelId === null && existing.personnelId === null && existing.active) {
      owners.set(row.id, existing); userIds.set(row.id, existing.id);
    }
  }
  const licenses = new Map();
  for (const row of source.ManagedLicense || []) {
    const matches = (target.ManagedLicense || []).filter(r => r.name === row.name && r.companyName === row.companyName);
    if (matches.length > 1) conflicts.push('ManagedLicense: ambiguous organization license');
    if (matches.length === 1) {
      const existing = matches[0];
      if (['licenseType','maxPersonnel','maxInstallations','enabled','validUntil'].every(k => equal(row[k],existing[k]))) licenses.set(row.id,existing);
      else conflicts.push('ManagedLicense: existing organization license has different terms');
    }
  }
  for (const model of models) {
    const name = model.name, primary = model.fields.find(f => f.isId).name;
    const unique = [...model.fields.filter(f => f.isUnique).map(f => [f.name]), ...model.uniqueFields];
    for (const original of source[name] || []) {
      if (transient.has(name)) continue; // Sessions and one-use grants must not cross installations.
      const row = {...original};
      if ('userId' in row && userIds.has(row.userId)) row.userId = userIds.get(row.userId);
      if (name === 'UserAccount' && owners.has(row.id)) { preserved.push({model:name,id:row.id,reason:'existing organization owner retained',targetId:owners.get(row.id).id}); continue; }
      if (name === 'ManagedLicense' && licenses.has(row.id)) { preserved.push({model:name,id:row.id,reason:'existing cloud-signed license retained',targetId:licenses.get(row.id).id}); continue; }
      const rows = target[name] || [], existing = rows.find(r => r[primary] === row[primary]);
      if (name === 'AppSetting' && row.id === 'active-license' && existing) {
        const key = existing.value?.key;
        if (!(target.ManagedLicense || []).some(r => r.key === key && r.enabled)) conflicts.push('AppSetting: target active license is not registered and enabled');
        else preserved.push({model:name,id:row.id,reason:'existing active cloud license retained'});
        continue;
      }
      if (existing) {
        if (!equal(row,existing)) conflicts.push(`${name}:${row[primary]}: different content for existing primary key`);
        continue;
      }
      const collision = unique.find(keys => keys.every(k => row[k] != null) && rows.some(r => keys.every(k => equal(row[k],r[k]))));
      if (collision) { conflicts.push(`${name}:${row[primary]}: unique collision on ${collision.join(',')}`); continue; }
      inserts.push({model:name,row});
    }
  }
  return {inserts,preserved,conflicts,excludedTransient:[...transient]};
}
async function snapshot(db) {
  const result={};
  for (const m of models) result[m.name]=await delegate(db,m.name).findMany();
  return result;
}
function writePrivate(file,value) {
  const data=JSON.stringify(canonical(value),null,2);
  const fd=fs.openSync(file,'wx',0o600);
  try {fs.writeFileSync(fd,data);fs.fsyncSync(fd);} finally {fs.closeSync(fd);}
  return crypto.createHash('sha256').update(data).digest('hex');
}
function createData(name,row) {
  const data={...row};
  for(const f of models.find(m=>m.name===name).fields) if(f.type==='Json' && data[f.name]===null) data[f.name]=Prisma.DbNull;
  return data;
}
async function main() {
  require('./register.cjs');
  const args=process.argv.slice(2), index=args.indexOf('--target-file');
  if(index<0||!args[index+1]) throw Error('Use --target-file <private JSON containing databaseUrl>; dry run is default, --apply enables additive transfer.');
  const config=JSON.parse(fs.readFileSync(args[index+1],'utf8'));
  const sourceUrl=process.env.DATABASE_URL, targetUrl=config.databaseUrl;
  if(!sourceUrl||!targetUrl) throw Error('Source and target database URLs are required.');
  const sourceIdentity=new URL(sourceUrl),targetIdentity=new URL(targetUrl);
  if(sourceIdentity.host===targetIdentity.host&&sourceIdentity.pathname===targetIdentity.pathname&&sourceIdentity.searchParams.get('schema')===targetIdentity.searchParams.get('schema')) throw Error('Source and target must differ.');
  const source=new PrismaClient({datasources:{db:{url:sourceUrl}}});
  const target=new PrismaClient({datasources:{db:{url:targetUrl}}});
  const dir=path.join('.local-backups',`transfer-${Date.now()}`);fs.mkdirSync(dir,{recursive:true});
  try {
    const data=await source.$transaction(tx=>snapshot(tx),{isolationLevel:'RepeatableRead',timeout:120000});
    const sourceHash=writePrivate(path.join(dir,'source.json'),data);
    await target.$transaction(async tx=>{
      await tx.$executeRawUnsafe('SET LOCAL lock_timeout = \'15s\'');
      // Block writes while capturing target backup and applying the complete plan.
      await tx.$executeRawUnsafe(`LOCK TABLE ${models.map(m=>'"'+m.name+'"').join(',')} IN SHARE ROW EXCLUSIVE MODE`);
      const before=await snapshot(tx);
      const targetHash=writePrivate(path.join(dir,'target-before.json'),before);
      const plan=planTransfer(data,before);
      const report={sourceHash,targetHash,apply:args.includes('--apply'),counts:Object.fromEntries(models.map(m=>[m.name,{source:data[m.name].length,target:before[m.name].length,insert:plan.inserts.filter(i=>i.model===m.name).length}])),preserved:plan.preserved,conflicts:plan.conflicts,excludedTransient:plan.excludedTransient};
      writePrivate(path.join(dir,'plan.json'),report);
      if(plan.conflicts.length) throw Error(`${plan.conflicts.length} conflicts; no changes applied. Inspect ${dir}/plan.json`);
      if(args.includes('--apply')) {
        for(const item of plan.inserts) await delegate(tx,item.model).create({data:createData(item.model,item.row)});
        const after=await snapshot(tx);
        for(const m of models) {
          const primary=m.fields.find(f=>f.isId).name;
          for(const row of before[m.name]) if(!equal(row,after[m.name].find(r=>r[primary]===row[primary]))) throw Error(`Target record changed: ${m.name}`);
          for(const item of plan.inserts.filter(i=>i.model===m.name)) if(!equal(item.row,after[m.name].find(r=>r[primary]===item.row[primary]))) throw Error(`Inserted record differs: ${m.name}`);
        }
        const again=planTransfer(data,after);
        if(again.inserts.length||again.conflicts.length)throw Error('Repeat-transfer validation failed.');
        writePrivate(path.join(dir,'target-after.json'),after);
      }
      console.log(JSON.stringify({backupDirectory:dir,apply:report.apply,insertCount:plan.inserts.length,preserved:plan.preserved,counts:report.counts}));
    },{isolationLevel:'Serializable',maxWait:20000,timeout:180000});
    writePrivate(path.join(dir,'completed.json'),{committed:args.includes('--apply'),at:new Date().toISOString()});
  } finally {await source.$disconnect();await target.$disconnect();}
}
module.exports={planTransfer,canonical,equal,createData,snapshot};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
