const fs=require('node:fs'),assert=require('node:assert/strict');
const original=fs.promises.copyFile;
let calls=0,mode='busy';
fs.promises.copyFile=async(...args)=>{
 calls++;assert.deepEqual(args,['source','destination']);
 if(mode==='denied')throw Object.assign(new Error('Access denied'),{code:'EACCES'});
 if(calls<3)throw Object.assign(new Error('Temporarily locked'),{code:'EBUSY'});
 return 42;
};
require('../deployment/windows/build-copy-retry.cjs');
(async()=>{
 try{
  assert.equal(await fs.promises.copyFile('source','destination'),42);
  assert.equal(calls,3);
  mode='denied';calls=0;
  await assert.rejects(fs.promises.copyFile('source','destination'),{code:'EACCES'});
  assert.equal(calls,1);
  console.log('Build copy checks passed: temporary locks retry; permission errors fail immediately.');
 }finally{fs.promises.copyFile=original}
})().catch(error=>{console.error(error);process.exitCode=1});
