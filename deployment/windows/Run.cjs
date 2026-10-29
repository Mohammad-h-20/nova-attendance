const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),mode=process.argv[2];
if(!['web','verification'].includes(mode))throw Error('Invalid runner');
const app=path.join(root,'app');
const {loadEnvConfig}=require(path.join(app,'node_modules/@next/env'));
loadEnvConfig(app);
process.env.NODE_ENV='production';process.env.NEXT_TELEMETRY_DISABLED='1';
const log=path.join(root,'logs',`${mode}-${new Date().toISOString().slice(0,10)}.log`);
const output=fs.openSync(log,'a');
// One process per task. Task Scheduler retries a failed task, including after reboot.
const command=mode==='web'?process.execPath:path.join(root,'python/python.exe');
const args=mode==='web'?[path.join(app,'server.js')]:['-m','uvicorn','app:app','--app-dir',path.join(root,'verification'),'--host','127.0.0.1','--port','18001','--workers','1'];
const child=spawn(command,args,{cwd:mode==='web'?app:path.join(root,'verification'),env:process.env,stdio:['ignore',output,output],windowsHide:true});
child.once('error',()=>process.exit(1));child.once('exit',code=>process.exit(code||1));
