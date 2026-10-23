// Private pages and APIs are never cached. Offline mode cannot submit attendance.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{if(event.request.mode==='navigate')event.respondWith(fetch(event.request).catch(()=>new Response('<html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><p>ارتباط اینترنت برقرار نیست. ثبت تردد نیازمند اتصال است؛ پس از اتصال صفحه را دوباره باز کنید.</p></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}})));});
