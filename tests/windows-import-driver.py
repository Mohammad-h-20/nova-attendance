"""Real Windows/PostgreSQL test, isolated from all installed services and user databases."""
import os,pathlib,secrets,subprocess,uuid
ROOT=pathlib.Path(__file__).resolve().parents[1]
WORK=ROOT/'.local-backups'/('import-test-'+uuid.uuid4().hex);WORK.mkdir()
PG=ROOT/'.local-backups/windows-installer-build/Hozurak-Setup/payload/postgres/bin'
NODE=ROOT/'.local-backups/windows-installer-build/Hozurak-Setup/payload/node/node.exe'
APP=ROOT/'.local-backups/windows-installer-build/Hozurak-Setup/payload/app'
password=secrets.token_hex(32);app_password=secrets.token_hex(32)
env=os.environ.copy();env.update(PGPASSWORD=password,PGCLIENTENCODING='UTF8')
def run(args,cwd=WORK):
    with (WORK/'commands.log').open('ab') as log:r=subprocess.run([str(x) for x in args],cwd=cwd,env=env,stdout=log,stderr=log)
    if r.returncode:raise RuntimeError('Isolated test failed; see '+str(WORK/'commands.log'))
try:
    pw=WORK/'password.txt';pw.write_text(password)
    run([PG/'initdb.exe','-D',WORK/'data','-U','postgres','--encoding=UTF8','--locale=C','--auth-host=scram-sha-256','--auth-local=scram-sha-256','--pwfile='+str(pw)]);pw.unlink()
    with (WORK/'data/postgresql.conf').open('a') as f:f.write("\nlisten_addresses='127.0.0.1'\nport=16437\nshared_buffers='32MB'\nmax_connections=20\n")
    run([PG/'pg_ctl.exe','start','-D',WORK/'data','-l',WORK/'postgres.log','-t','30'])
    common=['-h','127.0.0.1','-p','16437','-U','postgres']
    role=WORK/'role.sql';role.write_text("CREATE ROLE hozurak_app LOGIN PASSWORD '"+app_password+"';")
    run([PG/'psql.exe',*common,'-d','postgres','-v','ON_ERROR_STOP=1','-f',role]);role.unlink()
    for name in ['import_source','import_target']:run([PG/'createdb.exe',*common,'-O','hozurak_app',name])
    env['PGPASSWORD']=app_password
    run([PG/'pg_restore.exe','-h','127.0.0.1','-p','16437','-U','hozurak_app','-d','import_source','--no-owner','--no-privileges','--exit-on-error','--single-transaction',ROOT/'.local-backups/Runflare-Full-Backup-20261030.backup'])
    env.update(DATABASE_URL=f'postgresql://hozurak_app:{app_password}@127.0.0.1:16437/import_target?schema=public',IMPORT_TEST_TARGET_URL=f'postgresql://hozurak_app:{app_password}@127.0.0.1:16437/import_target?schema=public',IMPORT_TEST_SOURCE_URL=f'postgresql://hozurak_app:{app_password}@127.0.0.1:16437/import_source?schema=public',HOZURAK_IMPORT_TEST_WORK=str(WORK))
    run([NODE,APP/'node_modules/prisma/build/index.js','migrate','deploy'],APP)
    with (WORK/'result.log').open('wb') as log:
        r=subprocess.run([str(NODE),str(ROOT/'tests/windows-import.cjs')],cwd=ROOT,env=env,stdout=log,stderr=log)
    print((WORK/'result.log').read_text(encoding='utf-8'),flush=True)
    if r.returncode:raise RuntimeError('Native import assertions failed')
finally:
    if (WORK/'data/postmaster.pid').exists():run([PG/'pg_ctl.exe','stop','-D',WORK/'data','-m','fast','-t','30'])
