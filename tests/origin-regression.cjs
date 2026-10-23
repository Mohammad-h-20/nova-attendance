require('../scripts/register.cjs');
const assert=require('node:assert/strict');
const {checkOrigin,isSecureRequest}=require('../lib/request-origin.ts');
const previous=process.env.APP_ORIGIN;delete process.env.APP_ORIGIN;
let passed=0;const test=(name,fn)=>{fn();passed++;console.log('PASS',name)};
const request=(headers={},url='http://0.0.0.0:3000/api/auth/session')=>new Request(url,{headers});
try{
 test('localhost origin remains valid',()=>assert(checkOrigin(request({Origin:'http://localhost:3000',Host:'localhost:3000'}))));
 test('HTTPS public host works despite internal HTTP URL',()=>assert(checkOrigin(request({Origin:'https://public.example',Host:'public.example'}))));
 test('forwarded public host works behind a proxy',()=>assert(checkOrigin(request({Origin:'https://public.example',Host:'internal:3000','X-Forwarded-Host':'public.example','X-Forwarded-Proto':'https'}))));
 test('cross-site origin is rejected behind the same proxy',()=>assert(!checkOrigin(request({Origin:'https://foreign.example',Host:'internal:3000','X-Forwarded-Host':'public.example'}))));
 test('forwarded host takes priority over an internal alias',()=>assert(!checkOrigin(request({Origin:'http://internal:3000',Host:'internal:3000','X-Forwarded-Host':'public.example'}))));
 test('different ports are not the same origin host',()=>assert(!checkOrigin(request({Origin:'https://public.example:8443',Host:'public.example'}))));
 test('null and malformed origins are rejected',()=>{for(const Origin of ['null','','https://public.example/path','https://user@public.example','file:///'])assert(!checkOrigin(request({Origin,Host:'public.example'})))});
 test('malformed forwarded host is rejected',()=>{for(const host of ['public.example/extra','public.example, other.example','user@public.example'])assert(!checkOrigin(request({Origin:'https://public.example','X-Forwarded-Host':host})))});
 test('non-browser clients without Origin remain supported',()=>assert(checkOrigin(request())));
 test('cross-site browser requests without Origin are rejected',()=>assert(!checkOrigin(request({'Sec-Fetch-Site':'cross-site'}))));
 test('HTTPS behind TLS termination keeps Secure cookies',()=>assert(isSecureRequest(request({'X-Forwarded-Proto':'https'}))));
 test('direct HTTPS keeps Secure cookies',()=>assert(isSecureRequest(request({},'https://public.example/api/auth/session'))));
 test('local HTTP stays usable',()=>assert(!isSecureRequest(request())));
 test('public HTTP works behind a proxy without canonical configuration',()=>{const req=request({Origin:'http://public.example',Host:'internal:3000','X-Forwarded-Host':'public.example','X-Forwarded-Proto':'http'});assert(checkOrigin(req));assert(!isSecureRequest(req))});
 test('canonical configured origin pins the public domain',()=>{process.env.APP_ORIGIN='https://public.example/';assert(checkOrigin(request({Origin:'https://public.example',Host:'internal:3000'})));assert(!checkOrigin(request({Origin:'https://foreign.example','X-Forwarded-Host':'foreign.example'})));assert(!checkOrigin(request({Origin:'http://public.example',Host:'public.example'})));assert(isSecureRequest(request()))});
 test('configured HTTP temporary domain accepts login and permits HTTP session cookies',()=>{process.env.APP_ORIGIN='http://nova-attendance-3o0-present-system2.runflare.cloud';const req=request({Origin:process.env.APP_ORIGIN,Host:'internal:3000','X-Forwarded-Proto':'https'});assert(checkOrigin(req));assert(!isSecureRequest(req));assert(!checkOrigin(request({Origin:'http://foreign.example'})))});
 test('invalid canonical configuration fails closed',()=>{process.env.APP_ORIGIN='invalid';assert(!checkOrigin(request({Origin:'https://public.example',Host:'public.example'})))});
 console.log(`${passed} proxy/origin checks passed`);
}finally{if(previous===undefined)delete process.env.APP_ORIGIN;else process.env.APP_ORIGIN=previous;}
