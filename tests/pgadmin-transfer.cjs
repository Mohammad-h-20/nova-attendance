require('../scripts/register.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {PrismaClient,Prisma}=require('@prisma/client');
const {createData}=require('../scripts/transfer-database.cjs');
const schema='sql_transfer_test_'+Date.now();
const url=new URL(process.env.DATABASE_URL);url.hostname='127.0.0.1';url.searchParams.set('schema',schema);
const db=new PrismaClient({datasources:{db:{url:url.toString()}}});
const models=Prisma.dmmf.datamodel.models;
async function main(){
 execFileSync(process.execPath,['node_modules/prisma/build/index.js','migrate','deploy'],{env:{...process.env,DATABASE_URL:url.toString()},stdio:'pipe'});
 const backup=JSON.parse(fs.readFileSync('.local-backups/cloud-before-pgadmin-20261024.json','utf8'));
 for(const m of models)for(const row of backup[m.name]){
  for(const f of m.fields)if(f.type==='DateTime'&&row[f.name]!=null){const v=row[f.name];row[f.name]=new Date(/(Z|[+-]\d\d:\d\d)$/.test(v)?v:v+'Z');}
  await db[m.name[0].toLowerCase()+m.name.slice(1)].create({data:createData(m.name,row)});
 }
 const sql=fs.readFileSync('.local-backups/transfer-pgadmin-20261024.sql','utf8').replaceAll('public."',`"${schema}"."`);
 const run=()=>execFileSync('docker',['exec','-i','present-system-k-postgres-1','sh','-c','psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1'],{input:sql,encoding:'utf8',stdio:['pipe','pipe','pipe']});
 assert.match(run(),/TRANSFER_COMMITTED/);
 const source=JSON.parse(fs.readFileSync('.local-backups/transfer-pgadmin-20261024.sql.source.json','utf8'));
 assert.equal(await db.personnel.count(),source.Personnel.length);assert.equal(await db.attendanceLog.count(),source.AttendanceLog.length);assert.equal(await db.request.count(),source.Request.length);
 assert.equal(await db.managedLicense.count(),1);assert.equal(await db.userAccount.count(),source.UserAccount.length);
 const oldOwner=backup.UserAccount[0];assert.equal((await db.userAccount.findUnique({where:{id:oldOwner.id}})).passwordHash,oldOwner.passwordHash);
 assert.throws(run);assert.equal(await db.personnel.count(),source.Personnel.length);
 console.log('PASS SQL transport commits verified rows, preserves owner/license, blocks stale replay without duplicates');
}
main().catch(e=>{console.error(e.stderr?.toString()||e.message);process.exitCode=1}).finally(async()=>{await db.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);await db.$disconnect()});
