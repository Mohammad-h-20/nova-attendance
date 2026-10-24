export async function verificationService(path:string,body:any,form=false){
 const base=process.env.VERIFICATION_SERVICE_URL?.trim().replace(/\/+$/,''),secret=process.env.VERIFICATION_SERVICE_SECRET;
 if(!base||!secret||secret.length<32)throw Error('سرویس بررسی هویت در سرور راه‌اندازی نشده است؛ مدیر باید آدرس سرویس و کلید ارتباط داخلی را تنظیم کند.');
 try{const url=new URL(base);if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash)throw Error();}catch{throw Error('آدرس سرویس بررسی هویت در تنظیمات سرور معتبر نیست.');}
 let response:Response;
 try{response=await fetch(base+path,{method:'POST',headers:{'X-Verification-Secret':secret,...(!form?{'Content-Type':'application/json'}:{})},body:form?body:JSON.stringify(body),signal:AbortSignal.timeout(30000),cache:'no-store'});}catch{throw Error('ارتباط با سرویس بررسی هویت برقرار نشد؛ مدیر باید اجرای سرویس و شبکهٔ داخلی سرور را بررسی کند.');}
 if(response.status===401||response.status===403)throw Error('کلید ارتباط داخلی بررسی هویت در دو سرویس یکسان نیست؛ مدیر باید تنظیمات سرور را بررسی کند.');
 let data:any;try{data=await response.json();}catch{throw Error('پاسخ سرویس بررسی هویت معتبر نیست؛ آدرس و وضعیت اجرای سرویس را بررسی کنید.');}
 if(!response.ok)throw Error(typeof data?.detail==='string'?data.detail:'بررسی هویت ناموفق بود؛ فایل معتبر را دوباره ارسال کنید.');
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('پاسخ سرویس بررسی هویت معتبر نیست.');
 return data;
}
