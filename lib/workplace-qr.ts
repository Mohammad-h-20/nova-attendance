// QR URLs select a workplace and direction; they are never opened or used as authentication.
export function parseWorkplaceQr(value:string, workplaceId:string|null|undefined) {
 let url:URL;
 try { url=new URL(value); } catch { throw Error('بارکد ورود یا خروج حضورک را اسکن کنید.'); }
 const raw=url.searchParams.get('type');
 const type=raw==='CHECK_IN'||raw==='ENTRANCE'?'CHECK_IN':raw==='CHECK_OUT'||raw==='EXIT'?'CHECK_OUT':null;
 if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.pathname!=='/portal'||url.searchParams.get('action')!=='scan'||!type)
  throw Error('بارکد ورود یا خروج حضورک را اسکن کنید.');
 if(!workplaceId||url.searchParams.get('wp')!==workplaceId)
  throw Error('این بارکد متعلق به محل کار تخصیص‌یافته نیست.');
 return type;
}
