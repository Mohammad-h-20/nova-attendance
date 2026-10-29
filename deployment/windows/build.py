"""Build a Windows x64 installer bundle. Run on the project's Windows build host."""
import hashlib, json, os, pathlib, shutil, subprocess, sys, zipfile, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / '.local-backups/windows-installer-cache'
WORK = ROOT / '.local-backups/windows-installer-build'
STAGE = WORK / 'Hozurak-Setup'
BUILD = WORK / 'build'
NODE = pathlib.Path('C:/Users/YAHOO/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe')
RUNTIMES={
    'node.zip':('https://nodejs.org/dist/v22.23.4/node-v22.23.4-win-x64.zip','cbc74b5e0982c9dbb41525fd8fb5dcd32fbee237863f7829072f4639a1ce5f20'),
    'postgres.zip':('https://get.enterprisedb.com/postgresql/postgresql-16.15-1-windows-x64-binaries.zip','25e6fcdfb8caec38691bf461125e7564508760666f7b8e5dc6a5f0818f58f81e'),
    'python313.zip':('https://www.python.org/ftp/python/3.13.17/python-3.13.17-embed-amd64.zip','9e35319bffedab8b36ad44d8f377cb4f1733bcec257a0b6d04d94f01486ddb38'),
    'vc-redist.exe':('https://aka.ms/vs/17/release/vc_redist.x64.exe','cc0ff0eb1dc3f5188ae6300faef32bf5beeba4bdd6e8e445a9184072096b713b'),
}

def run(args, **kwargs):
    subprocess.run([str(x) for x in args], check=True, **kwargs)

def copy(src, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    if src.is_dir():
        shutil.copytree(src, dest, dirs_exist_ok=True, ignore=shutil.ignore_patterns('__pycache__', '*.pyc', '.cache'))
    else:
        shutil.copy2(src, dest)

def main():
    CACHE.mkdir(parents=True,exist_ok=True)
    for name,(url,expected) in RUNTIMES.items():
        file=CACHE/name
        if not file.exists():
            print('Downloading',name,flush=True)
            with urllib.request.urlopen(url,timeout=180) as response,file.open('wb') as output:
                shutil.copyfileobj(response,output)
        if hashlib.sha256(file.read_bytes()).hexdigest()!=expected:
            raise RuntimeError('Runtime hash mismatch: '+name)
    resume='--resume' in sys.argv
    if STAGE.exists() and (not resume or (STAGE/'manifest.json').exists()):
        raise SystemExit('Build folder exists. Use a fresh build folder; never overwrite a release.')
    STAGE.mkdir(parents=True,exist_ok=True)
    BUILD.mkdir(parents=True, exist_ok=True)
    tracked = subprocess.check_output(['git','ls-files','-z'], cwd=ROOT).decode().split('\0')
    if not resume:
        for name in filter(None, tracked):
            if name.startswith('deployment/') or name == '.env' or name.startswith('.env.') and name != '.env.example':
                continue
            copy(ROOT / name, BUILD / name)
        copy(ROOT / 'node_modules', BUILD / 'node_modules')
    config = BUILD / 'next.config.js'
    if "output: 'standalone'" not in config.read_text():
        config.write_text(config.read_text().replace('reactStrictMode: false,', "reactStrictMode: false,\n  output: 'standalone',\n  experimental: { cpus: 1 },"))
    # Build from a clean tree with no organization environment or user database.
    env = {k:v for k,v in os.environ.items() if not any(x in k for x in ['DATABASE','LICENSE','BOOTSTRAP','VERIFICATION','APP_ORIGIN','NEXT_DIST'])}
    env.update(DATABASE_URL='postgresql://build:build@127.0.0.1:1/build', NEXT_TELEMETRY_DISABLED='1', NODE_OPTIONS='--max-old-space-size=1536')
    print('Building standalone application...', flush=True)
    run([NODE,'--require',ROOT/'deployment/windows/build-copy-retry.cjs','node_modules/next/dist/bin/next','build'], cwd=BUILD, env=env)
    app = STAGE / 'payload/app'
    copy(BUILD / '.next/standalone', app)
    copy(BUILD / '.next/static', app / '.next/static')
    copy(ROOT / 'public', app / 'public')
    for name in ['prisma', 'scripts/register.cjs', 'scripts/bootstrap-owner.cjs', 'lib/prisma.ts', 'lib/passwords.ts']:
        copy(ROOT / name, app / name)
    for name in ['prisma', '@prisma', 'typescript']:
        copy(ROOT / 'node_modules' / name, app / 'node_modules' / name)
    for rel in ['.env', '.env.local', '.env.production', '.env.production.local']:
        if (app / rel).exists():
            raise RuntimeError('Unexpected private environment file in build')
    print('Unpacking native runtimes...', flush=True)
    with zipfile.ZipFile(CACHE / 'node.zip') as z:
        for item in z.infolist():
            rel = pathlib.PurePosixPath(item.filename)
            if len(rel.parts) == 2 and rel.name in ['node.exe','LICENSE']:
                target = STAGE / 'payload/node' / rel.name
                target.parent.mkdir(parents=True,exist_ok=True)
                target.write_bytes(z.read(item))
    with zipfile.ZipFile(CACHE / 'postgres.zip') as z:
        for item in z.infolist():
            rel=pathlib.PurePosixPath(item.filename)
            keep=(len(rel.parts)>2 and rel.parts[1] in ['bin','lib','share']) or (len(rel.parts)==2 and rel.suffix=='.txt')
            if len(rel.parts)>1 and rel.parts[0]=='pgsql' and keep and not item.is_dir():
                target=STAGE/'payload/postgres'/pathlib.Path(*rel.parts[1:])
                target.parent.mkdir(parents=True,exist_ok=True)
                target.write_bytes(z.read(item))
    python = STAGE / 'payload/python'
    with zipfile.ZipFile(CACHE/'python313.zip') as z: z.extractall(python)
    (python / 'python313._pth').write_text('python313.zip\n.\nLib/site-packages\nimport site\n')
    print('Installing Python wheels into private runtime...',flush=True)
    run([sys.executable,'-m','pip','install','--only-binary=:all:','--platform','win_amd64','--python-version','3.13','--implementation','cp','--abi','cp313','--no-compile','--target',python/'Lib/site-packages','-r',ROOT/'services/verification/requirements.txt'])
    verification=STAGE/'payload/verification'
    copy(ROOT/'services/verification/app.py',verification/'app.py')
    for name in ['detector.onnx','recognizer.onnx']:
        copy(ROOT/'services/verification/model-cache'/name,verification/'models'/name)
    copy(CACHE/'vc-redist.exe',STAGE/'payload/vc-redist.exe')
    for name in ['Install.ps1','START-HERE.cmd','Run.cjs','README-fa.txt','Control.ps1','Status.cmd','Stop.cmd','Start.cmd']:
        copy(ROOT/'deployment/windows'/name,STAGE/name)
    commit=subprocess.check_output(['git','rev-parse','--short','HEAD'],cwd=ROOT,text=True).strip()
    print('Checking bundled runtimes...',flush=True)
    run([STAGE/'payload/node/node.exe','-v'])
    run([STAGE/'payload/python/python.exe','-B','-c','import cv2,numpy,fastapi,uvicorn,PIL; print("Python dependencies OK")'])
    run([STAGE/'payload/node/node.exe',app/'node_modules/prisma/build/index.js','-v'],cwd=app,env=env)
    run([STAGE/'payload/postgres/bin/postgres.exe','--version'])
    files={p.relative_to(STAGE).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in STAGE.rglob('*') if p.is_file()}
    (STAGE/'manifest.json').write_text(json.dumps({'id':'hozurak-windows-20261030-'+commit,'commit':commit,'sha256':files},indent=2))
    output=ROOT/'.local-backups/Hozurak-Windows-Setup-20261030.zip'
    print('Compressing installer...',flush=True)
    with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
        for p in STAGE.rglob('*'):
            if p.is_file():z.write(p,'Hozurak-Setup/'+p.relative_to(STAGE).as_posix())
    print(str(output),output.stat().st_size,flush=True)

if __name__=='__main__': main()
