// Shared by Edge middleware and Node routes; the proxy supplies the public host.
function parseOrigin(value:string){
 try{const url=new URL(value);if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.pathname!=='/'||url.search||url.hash)return null;return url;}catch{return null;}
}
function publicHost(req:Request){
 const value=req.headers.get('x-forwarded-host')||req.headers.get('host')||new URL(req.url).host;
 if(!value||/[/\\?#@\s,]/.test(value))return null;
 try{return new URL('http://'+value).host;}catch{return null;}
}
export function checkOrigin(req:Request){
 if(req.headers.get('sec-fetch-site')==='cross-site')return false;
 const supplied=req.headers.get('origin');
 if(supplied===null)return true;
 const origin=parseOrigin(supplied);if(!origin)return false;
 // Public aliases may change; the proxy's actual destination host is authoritative.
 if(origin.host===publicHost(req))return true;
 const configured=process.env.APP_ORIGIN;
 if(configured){const expected=parseOrigin(configured);return !!expected&&origin.origin===expected.origin;}
 return false;
}
export function isSecureRequest(req:Request){
 const origin=req.headers.get('origin');
 if(origin&&checkOrigin(req))return parseOrigin(origin)?.protocol==='https:';
 const protocol=req.headers.get('x-forwarded-proto')?.split(',')[0].trim();
 if(protocol==='https'||protocol==='http')return protocol==='https';
 const configured=process.env.APP_ORIGIN;
 if(configured)return parseOrigin(configured)?.protocol==='https:';
 return new URL(req.url).protocol==='https:';
}
