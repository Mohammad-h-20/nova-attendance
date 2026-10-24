require('../scripts/register.cjs');
const assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const schema='passkey_test_'+Date.now(),url=new URL(process.env.DATABASE_URL);url.hostname='127.0.0.1';url.searchParams.set('schema',schema);process.env.DATABASE_URL=url.toString();
const {prisma}=require('../lib/prisma.ts');
const {passkeyOrigin,passkeyOptions,finishPasskey}=require('../lib/passkeys.ts');
const {isoCBOR}=require('@simplewebauthn/server/helpers');
const origin='https://portal.example.test',rpId='portal.example.test',user={id:crypto.randomUUID(),username:'passkey-test'};
const {privateKey,publicKey}=crypto.generateKeyPairSync('ec',{namedCurve:'prime256v1'}),jwk=publicKey.export({format:'jwk'}),credentialId=crypto.randomBytes(32).toString('base64url');
const b64=b=>Buffer.from(b).toString('base64url'),hash=b=>crypto.createHash('sha256').update(b).digest();
function client(challenge,type,site=origin){return Buffer.from(JSON.stringify({type,challenge,origin:site,crossOrigin:false}));}
function authData(flags,counter){const n=Buffer.alloc(4);n.writeUInt32BE(counter);return Buffer.concat([hash(rpId),Buffer.from([flags]),n]);}
function registration(challenge,uv=true){const clientData=client(challenge,'webauthn.create'),id=Buffer.from(credentialId,'base64url'),length=Buffer.alloc(2);length.writeUInt16BE(id.length);const cose=new Map([[1,2],[3,-7],[-1,1],[-2,Buffer.from(jwk.x,'base64url')],[-3,Buffer.from(jwk.y,'base64url')]]);const data=Buffer.concat([authData(uv?0x45:0x41,0),Buffer.alloc(16),length,id,isoCBOR.encode(cose)]);return {id:credentialId,rawId:credentialId,type:'public-key',authenticatorAttachment:'platform',clientExtensionResults:{},response:{clientDataJSON:b64(clientData),attestationObject:b64(isoCBOR.encode(new Map([['fmt','none'],['attStmt',new Map()],['authData',data]]))),transports:['internal']}};}
function authentication(challenge,counter=1,uv=true,site=origin){const cd=client(challenge,'webauthn.get',site),ad=authData(uv?5:1,counter),sig=crypto.sign('sha256',Buffer.concat([ad,hash(cd)]),privateKey);return {id:credentialId,rawId:credentialId,type:'public-key',authenticatorAttachment:'platform',clientExtensionResults:{},response:{clientDataJSON:b64(cd),authenticatorData:b64(ad),signature:b64(sig),userHandle:b64(user.id)}};}
let checks=0;async function test(name,fn){await fn();checks++;console.log('PASS '+name);}
async function main(){
 execFileSync(process.execPath,['node_modules/prisma/build/index.js','migrate','deploy'],{env:process.env,stdio:'pipe'});
 await prisma.userAccount.create({data:{...user,passwordHash:'test-only'}});
 await test('same-origin HTTPS and localhost accepted; HTTP and foreign origins rejected',()=>{assert.equal(passkeyOrigin(new Request(origin,{headers:{origin,host:rpId}})).rpId,rpId);assert.equal(passkeyOrigin(new Request('http://localhost:3000',{headers:{origin:'http://localhost:3000'}})).rpId,'localhost');assert.throws(()=>passkeyOrigin(new Request('http://example.test',{headers:{origin:'http://example.test'}})));assert.throws(()=>passkeyOrigin(new Request(origin,{headers:{origin:'https://foreign.test'}})));});
 await test('unregistered account cannot request authentication',()=>assert.rejects(passkeyOptions(user,origin,rpId,'AUTHENTICATE')));
 let option=await passkeyOptions(user,origin,rpId,'REGISTER');
 assert.equal(option.options.authenticatorSelection.userVerification,'required');assert.equal(option.options.authenticatorSelection.authenticatorAttachment,'platform');
 await test('registration without user verification rejected',()=>assert.rejects(finishPasskey(user.id,origin,rpId,'REGISTER',option.challengeId,registration(option.options.challenge,false))));
 await test('valid attestation saves only public credential',async()=>{await finishPasskey(user.id,origin,rpId,'REGISTER',option.challengeId,registration(option.options.challenge));assert.equal(await prisma.passkeyCredential.count(),1);assert.equal(await prisma.verificationGrant.count(),0);});
 await test('registration challenge cannot be reused',()=>assert.rejects(finishPasskey(user.id,origin,rpId,'REGISTER',option.challengeId,registration(option.options.challenge))));
 option=await passkeyOptions(user,origin,rpId,'AUTHENTICATE');const valid=authentication(option.options.challenge);
 await test('another user cannot use the challenge',()=>assert.rejects(finishPasskey('another-user',origin,rpId,'AUTHENTICATE',option.challengeId,valid)));
 await test('wrong challenge and origin rejected',async()=>{await assert.rejects(finishPasskey(user.id,origin,rpId,'AUTHENTICATE',option.challengeId,authentication('wrong')));await assert.rejects(finishPasskey(user.id,origin,rpId,'AUTHENTICATE',option.challengeId,authentication(option.options.challenge,1,true,'https://foreign.test')));});
 await test('missing user verification and forged signature rejected',async()=>{await assert.rejects(finishPasskey(user.id,origin,rpId,'AUTHENTICATE',option.challengeId,authentication(option.options.challenge,1,false)));await assert.rejects(finishPasskey(user.id,origin,rpId,'AUTHENTICATE',option.challengeId,{...valid,response:{...valid.response,signature:b64(Buffer.alloc(72))}}));});
 await test('signed assertion issues one short-lived BIOMETRIC grant',async()=>{const result=await finishPasskey(user.id,origin,rpId,'AUTHENTICATE',option.challengeId,valid);assert.equal(result.expiresIn,120);const grant=await prisma.verificationGrant.findUnique({where:{id:result.grant}});assert.equal(grant.userId,user.id);assert.equal(grant.method,'BIOMETRIC');assert(grant.expiresAt>Date.now());});
 await test('authentication replay cannot create a second grant',async()=>{await assert.rejects(finishPasskey(user.id,origin,rpId,'AUTHENTICATE',option.challengeId,valid));assert.equal(await prisma.verificationGrant.count(),1);});
 option=await passkeyOptions(user,origin,rpId,'AUTHENTICATE');
 await test('counter replay rejected even with fresh challenge',()=>assert.rejects(finishPasskey(user.id,origin,rpId,'AUTHENTICATE',option.challengeId,authentication(option.options.challenge,1))));
 await test('expired challenge rejected',async()=>{await prisma.passkeyChallenge.update({where:{id:option.challengeId},data:{expiresAt:new Date(0)}});await assert.rejects(finishPasskey(user.id,origin,rpId,'AUTHENTICATE',option.challengeId,authentication(option.options.challenge,2)));});
 option=await passkeyOptions(user,origin,rpId,'AUTHENTICATE');
 await test('concurrent assertions issue at most one grant',async()=>{const response=authentication(option.options.challenge,2);const result=await Promise.allSettled([finishPasskey(user.id,origin,rpId,'AUTHENTICATE',option.challengeId,response),finishPasskey(user.id,origin,rpId,'AUTHENTICATE',option.challengeId,response)]);assert.equal(result.filter(r=>r.status==='fulfilled').length,1);assert.equal(await prisma.verificationGrant.count(),2);});
 await test('revoked credential cannot verify a fresh assertion',async()=>{const o=await passkeyOptions(user,origin,rpId,'AUTHENTICATE');await prisma.passkeyCredential.deleteMany();await assert.rejects(finishPasskey(user.id,origin,rpId,'AUTHENTICATE',o.challengeId,authentication(o.options.challenge,3)));});
 console.log(checks+' passkey security checks passed in isolated schema.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1}).finally(async()=>{await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);await prisma.$disconnect();});
