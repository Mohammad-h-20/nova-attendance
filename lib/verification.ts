export async function verificationService(path:string,body:any,form=false){
 const base=process.env.VERIFICATION_SERVICE_URL,secret=process.env.VERIFICATION_SERVICE_SECRET;
 if(!base||!secret)throw Error('سرویس بررسی هویت پیکربندی نشده است.');
 const response=await fetch(base+path,{method:'POST',headers:{'X-Verification-Secret':secret,...(!form?{'Content-Type':'application/json'}:{})},body:form?body:JSON.stringify(body),signal:AbortSignal.timeout(30000),cache:'no-store'});
 const data=await response.json();if(!response.ok)throw Error(data.detail||'بررسی هویت ناموفق بود.');return data;
}
