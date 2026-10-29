"""Smoke test bundled native binaries on isolated local ports/data, without installing services."""
import json, os, pathlib, secrets, subprocess, time, urllib.request, urllib.error, uuid
ROOT=pathlib.Path(__file__).resolve().parents[1]
PACKAGE=ROOT/'.local-backups/windows-installer-build/Hozurak-Setup'
PAYLOAD=PACKAGE/'payload'
TEST=ROOT/'.local-backups'/('windows-bundle-test-'+uuid.uuid4().hex)
TEST.mkdir(parents=True)
(TEST/'isolation.cjs').write_text("""const Module=require('node:module'),path=require('node:path');
const root=process.env.HOZURAK_TEST_PAYLOAD.toLowerCase()+path.sep;
const original=Module._resolveFilename;
Module._resolveFilename=function(...args){const result=original.apply(this,args);if(path.isAbsolute(result)&&!result.toLowerCase().startsWith(root))throw Error('Dependency escaped bundle: '+result);return result};
""")
env=os.environ.copy()
for key in list(env):
    if any(s in key for s in ['DATABASE','LICENSE','BOOTSTRAP','VERIFICATION','APP_ORIGIN','NEXT_DIST']):env.pop(key)
password=secrets.token_hex(32)
env.update(HOZURAK_TEST_PAYLOAD=str(PAYLOAD.resolve()),NODE_OPTIONS='--require="'+(TEST/'isolation.cjs').as_posix()+'"')
env.update(PGPASSWORD=password,DATABASE_URL=f'postgresql://postgres:{password}@127.0.0.1:16437/hozurak_test?schema=public',BOOTSTRAP_ADMIN_USERNAME='test-owner',BOOTSTRAP_ADMIN_PASSWORD=secrets.token_hex(32),LICENSE_ADMIN_PASSWORD=secrets.token_hex(32),LICENSE_MASTER_SECRET=secrets.token_hex(32),VERIFICATION_SERVICE_SECRET=secrets.token_hex(32),VERIFICATION_SERVICE_URL='http://127.0.0.1:18017',PORT='3107',HOSTNAME='127.0.0.1',NEXT_TELEMETRY_DISABLED='1',PYTHONDONTWRITEBYTECODE='1')
node=PAYLOAD/'node/node.exe'
pg=PAYLOAD/'postgres/bin'
app=PAYLOAD/'app'
processes=[]
def run(args,cwd=TEST):
    with (TEST/'commands.log').open('a') as log:
        result=subprocess.run([str(x) for x in args],cwd=cwd,env=env,stdout=log,stderr=log)
    if result.returncode:raise RuntimeError('Bundled command failed; see isolated commands.log (exit '+str(result.returncode)+')')
def api(route,body=None,cookie=None):
    headers={'Origin':'http://127.0.0.1:3107','Content-Type':'application/json'}
    if cookie:headers['Cookie']=cookie
    request=urllib.request.Request('http://127.0.0.1:3107'+route,data=None if body is None else json.dumps(body).encode(),headers=headers)
    try:response=urllib.request.urlopen(request,timeout=10)
    except urllib.error.HTTPError as e:response=e
    with response:return response.status,json.load(response),response.headers.get('Set-Cookie','').split(';')[0]
try:
    (TEST/'password.txt').write_text(password)
    run([pg/'initdb.exe','-D',TEST/'data','-U','postgres','--encoding=UTF8','--locale=C','--auth-host=scram-sha-256','--auth-local=scram-sha-256','--pwfile='+str(TEST/'password.txt')])
    (TEST/'password.txt').unlink()
    with (TEST/'data/postgresql.conf').open('a') as f:f.write("\nlisten_addresses='127.0.0.1'\nport=16437\nshared_buffers='32MB'\nmax_connections=15\n")
    run([pg/'pg_ctl.exe','start','-D',TEST/'data','-l',TEST/'postgres.log','-t','30'])
    run([pg/'createdb.exe','-h','127.0.0.1','-p','16437','-U','postgres','hozurak_test'])
    run([node,app/'node_modules/prisma/build/index.js','migrate','deploy'],app)
    run([node,app/'scripts/bootstrap-owner.cjs'],app)
    for name,args,cwd in [('face',[PAYLOAD/'python/python.exe','-B','-m','uvicorn','app:app','--host','127.0.0.1','--port','18017'],PAYLOAD/'verification'),('web',[node,app/'server.js'],app)]:
        stream=(TEST/(name+'.log')).open('w')
        processes.append(subprocess.Popen([str(x) for x in args],cwd=cwd,env=env,stdout=stream,stderr=stream))
    for _ in range(90):
        try:
            status,result,_=api('/api/health')
            if status==200 and result['ready']:break
        except (OSError,ValueError):pass
        time.sleep(1)
    else:raise RuntimeError('Bundled web/face/database readiness failed; see isolated logs.')
    status,result,cookie=api('/api/auth/session',{'username':'test-owner','password':env['BOOTSTRAP_ADMIN_PASSWORD']})
    assert status==200 and result['success'] and cookie
    status,result,_=api('/api/personnel',cookie=cookie)
    assert status==403, 'A fresh empty install must not bypass licensing'
    status,result,admin_cookie=api('/api/license-admin/session',{'password':env['LICENSE_ADMIN_PASSWORD']})
    assert status==200 and result['success']
    status,result,_=api('/api/license-admin',{'name':'Isolated test','companyName':'Isolated test','licenseType':'STANDARD','maxPersonnel':2,'maxInstallations':1,'validUntil':'2099-12-31'},admin_cookie)
    assert status==201 and result['success'],str((status,result))
    status,result,_=api('/api/license',{'licenseKey':result['data']['key']},cookie)
    assert status==200 and result['success'],str((status,result))
    status,result,_=api('/api/personnel',cookie=cookie)
    assert status==200 and result['data']==[]
    status,result,_=api('/api/auth/session',{'username':'test-owner','password':'incorrect'})
    assert status!=200
    print('Bundled native PostgreSQL, migration, owner bootstrap, face service, health, login, license guard/activation and empty personnel API passed. No installed services or real data changed.',flush=True)
finally:
    for process in processes:
        process.terminate()
        try:process.wait(timeout=10)
        except subprocess.TimeoutExpired:process.kill()
    if (TEST/'data/postmaster.pid').exists():run([pg/'pg_ctl.exe','stop','-D',TEST/'data','-m','fast','-t','30'])
