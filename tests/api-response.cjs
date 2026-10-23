require('../scripts/register.cjs');
const assert=require('node:assert/strict');
const {readApiResponse}=require('../lib/api-response.ts');
async function main(){
 const success={success:true,data:{id:'example'}};
 assert.deepEqual(await readApiResponse(Response.json(success)),success);
 const denied={success:false,error:'کلید امضای امن سرور لایسنس تنظیم نشده است.'};
 assert.deepEqual(await readApiResponse(Response.json(denied,{status:400})),denied);
 for(const status of [404,502,503])await assert.rejects(readApiResponse(new Response('<!DOCTYPE html><html>proxy error</html>',{status,headers:{'Content-Type':'text/html'}})),error=>error.message.includes(String(status))&&!error.message.includes('Unexpected token'));
 await assert.rejects(readApiResponse(new Response('<!DOCTYPE html>',{status:200})),/HTTP 200/);
 for(const value of [null,[],{data:{}}])await assert.rejects(readApiResponse(Response.json(value)),/ساختار پاسخ/);
 console.log('9 API response checks passed (JSON success/errors, HTML 404/502/503 and invalid payloads).');
}
main().catch(error=>{console.error(error);process.exitCode=1});
