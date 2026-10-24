require('../scripts/register.cjs');
const assert=require('node:assert/strict');
const {capturePreflight,captureError,recordingMime}=require('../lib/media-capture.ts');
assert.match(capturePreflight('VOICE',false,false),/HTTPS/);
assert.match(capturePreflight('VOICE',true,true,false),/مستقیماً/);
assert.match(capturePreflight('FACE',true,false),/دوربین/);
assert.equal(capturePreflight('VOICE',true,true),'');
assert.match(captureError('VOICE','NotAllowedError'),/تنظیمات گوشی/);
assert.match(captureError('VOICE','NotFoundError'),/پیدا نشد/);
assert.match(captureError('FACE','NotReadableError'),/برنامهٔ دیگری/);
assert.match(captureError('VOICE','SecurityError'),/HTTPS/);
assert.equal(recordingMime(type=>type==='audio/mp4'),'audio/mp4');
assert.equal(recordingMime(type=>type.includes('webm')),'audio/webm;codecs=opus');
assert.equal(recordingMime(()=>false),undefined);
async function main(){
 const original={url:process.env.VERIFICATION_SERVICE_URL,secret:process.env.VERIFICATION_SERVICE_SECRET,fetch:global.fetch};
 const {verificationService}=require('../lib/verification.ts');
 try{
  delete process.env.VERIFICATION_SERVICE_URL;await assert.rejects(verificationService('/voice',{}),/راه‌اندازی نشده/);
  process.env.VERIFICATION_SERVICE_URL='http://identity.internal:8001/';process.env.VERIFICATION_SERVICE_SECRET='short';await assert.rejects(verificationService('/voice',{}),/راه‌اندازی نشده/);
  process.env.VERIFICATION_SERVICE_SECRET='x'.repeat(32);
  global.fetch=async(url,options)=>{assert.equal(url,'http://identity.internal:8001/voice');assert.equal(options.headers['X-Verification-Secret'],'x'.repeat(32));return Response.json({matched:false})};
  assert.deepEqual(await verificationService('/voice',{}),{matched:false});
  global.fetch=async()=>new Response('<html>gateway</html>',{status:503});await assert.rejects(verificationService('/face',{}),/پاسخ سرویس/);
  global.fetch=async()=>new Response('',{status:403});await assert.rejects(verificationService('/face',{}),/یکسان نیست/);
  global.fetch=async()=>{throw Error('private.internal details')};await assert.rejects(verificationService('/face',{}),e=>e.message.includes('شبکهٔ داخلی')&&!e.message.includes('private.internal'));
  process.env.VERIFICATION_SERVICE_URL='file:///private';await assert.rejects(verificationService('/face',{}),/آدرس سرویس/);
  console.log('18 capture/service checks passed: HTTPS, policy, permission errors, Safari audio, configuration, authentication and upstream failure.');
 }finally{global.fetch=original.fetch;if(original.url===undefined)delete process.env.VERIFICATION_SERVICE_URL;else process.env.VERIFICATION_SERVICE_URL=original.url;if(original.secret===undefined)delete process.env.VERIFICATION_SERVICE_SECRET;else process.env.VERIFICATION_SERVICE_SECRET=original.secret;}
}
main().catch(e=>{console.error(e);process.exitCode=1});
