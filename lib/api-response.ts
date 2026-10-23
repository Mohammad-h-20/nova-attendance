// A hosting proxy may return an HTML error page instead of the application's JSON.
export async function readApiResponse(response:Response){
 const unavailable=response.status>=500;
 let result:any;
 try{result=await response.json();}catch{
  if(response.status===404)throw new Error('مسیر سرویس پیدا نشد (HTTP 404)؛ آدرس دامنه و استقرار سرویس را در رانفلر بررسی کنید.');
  throw new Error(unavailable?`سرویس سایت در دسترس نیست (HTTP ${response.status})؛ وضعیت اجرا و لاگ رانفلر را بررسی کنید.`:`پاسخ سرور معتبر نیست (HTTP ${response.status})؛ صفحه را تازه‌سازی کنید و دوباره تلاش کنید.`);
 }
 if(!result||typeof result!=='object'||Array.isArray(result)||typeof result.success!=='boolean')throw new Error('ساختار پاسخ سرور معتبر نیست؛ صفحه را تازه‌سازی کنید و دوباره تلاش کنید.');
 return result;
}
