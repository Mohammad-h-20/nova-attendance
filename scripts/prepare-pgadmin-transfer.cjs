// Offline SQL transport for the same additive planner when direct PostgreSQL is unavailable.
require('./register.cjs');
const fs=require('node:fs');
const {Prisma}=require('@prisma/client');
const {prisma}=require('../lib/prisma.ts');
const {planTransfer}=require('./transfer-database.cjs');
const models=Prisma.dmmf.datamodel.models;
const quoted=v=>{
 const json=JSON.stringify(v,(_,x)=>typeof x==='bigint'?x.toString():x);
 if(json.includes('$transfer$'))throw Error('Record contains reserved SQL block delimiter; no SQL generated.');
 return "'"+json.replace(/'/g,"''")+"'::jsonb";
};
const table=n=>'public."'+n+'"';
function normalize(name,row){
 const result={...row};
 for(const f of models.find(m=>m.name===name).fields){
  if(f.type==='DateTime'&&result[f.name]!=null){const v=result[f.name];result[f.name]=new Date(typeof v==='string'&&!/(Z|[+-]\d\d:\d\d)$/.test(v)?v+'Z':v);}
  if(f.type==='Bytes'&&typeof result[f.name]==='string')result[f.name]=Buffer.from(result[f.name].replace(/^\\x/,''),'hex');
 }
 return result;
}
function sqlRecord(name,row){
 const value={...row};
 for(const f of models.find(m=>m.name===name).fields)if(f.type==='Bytes'&&value[f.name]!=null)value[f.name]='\\x'+Buffer.from(value[f.name]).toString('hex');
 return quoted(value);
}
async function main(){
 const [backup,output]=process.argv.slice(2);if(!backup||!output)throw Error('Specify downloaded backup JSON and private output SQL path.');
 const raw=JSON.parse(fs.readFileSync(backup,'utf8'));
 if(models.some(m=>!Array.isArray(raw[m.name])))throw Error('Incomplete target backup');
 const target=Object.fromEntries(models.map(m=>[m.name,raw[m.name].map(r=>normalize(m.name,r))]));
 const source=await prisma.$transaction(async tx=>{const data={};for(const m of models)data[m.name]=await tx[m.name[0].toLowerCase()+m.name.slice(1)].findMany();return data;},{isolationLevel:'RepeatableRead',timeout:120000});
 const plan=planTransfer(source,target);if(plan.conflicts.length)throw Error(plan.conflicts.join('\n'));
 fs.writeFileSync(output+'.source.json',JSON.stringify(source,(_,x)=>typeof x==='bigint'?x.toString():x),{mode:0o600});
 const sql=['BEGIN;','SET LOCAL lock_timeout = \'15s\';','SET LOCAL standard_conforming_strings = on;',`LOCK TABLE ${models.map(m=>table(m.name)).join(',')} IN SHARE ROW EXCLUSIVE MODE;`];
 const assertions=[];
 for(const m of models){
  if(['Session','VerificationGrant','PasskeyChallenge'].includes(m.name))continue;
  const name=m.name,pk=m.fields.find(f=>f.isId).name;
  assertions.push(`IF (SELECT count(*) FROM ${table(name)}) <> ${target[name].length} THEN RAISE EXCEPTION 'Target changed: ${name}'; END IF;`);
  for(const row of raw[name])assertions.push(`IF NOT EXISTS (SELECT 1 FROM ${table(name)} t, jsonb_populate_record(NULL::${table(name)},${sqlRecord(name,row)}) expected WHERE t."${pk}"=expected."${pk}" AND to_jsonb(t)=to_jsonb(expected)) THEN RAISE EXCEPTION 'Target changed: ${name}'; END IF;`);
 }
 sql.push('DO $transfer$ BEGIN\n'+assertions.join('\n')+'\nEND $transfer$;');
 for(const {model,row}of plan.inserts)sql.push(`INSERT INTO ${table(model)} SELECT * FROM jsonb_populate_record(NULL::${table(model)},${sqlRecord(model,row)});`);
 const verify=[];
 for(const m of models){
  if(['Session','VerificationGrant','PasskeyChallenge'].includes(m.name))continue;
  const rows=plan.inserts.filter(i=>i.model===m.name),pk=m.fields.find(f=>f.isId).name;
  verify.push(`IF (SELECT count(*) FROM ${table(m.name)}) <> ${target[m.name].length+rows.length} THEN RAISE EXCEPTION 'Count mismatch: ${m.name}'; END IF;`);
  for(const {row}of rows)verify.push(`IF NOT EXISTS (SELECT 1 FROM ${table(m.name)} t, jsonb_populate_record(NULL::${table(m.name)},${sqlRecord(m.name,row)}) expected WHERE t."${pk}"=expected."${pk}" AND to_jsonb(t)=to_jsonb(expected)) THEN RAISE EXCEPTION 'Content mismatch: ${m.name}'; END IF;`);
 }
 sql.push('DO $transfer$ BEGIN\n'+verify.join('\n')+'\nEND $transfer$;','COMMIT;',"SELECT 'TRANSFER_COMMITTED' AS result;");
 fs.writeFileSync(output,sql.join('\n'),{mode:0o600});
 fs.writeFileSync(output+'.plan.json',JSON.stringify({inserts:plan.inserts.map(i=>({model:i.model,id:i.row.id||i.row.userId||i.row.personnelId})),preserved:plan.preserved},null,2),{mode:0o600});
 console.log(JSON.stringify({inserts:plan.inserts.length,bytes:fs.statSync(output).size,preserved:plan.preserved}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>prisma.$disconnect());
