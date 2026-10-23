'use client';
import { useEffect,useState } from 'react';
import { useRouter } from 'next/navigation';
export default function SessionGuard({children}:{children:React.ReactNode}){
 const [ready,setReady]=useState(false),[error,setError]=useState('');const router=useRouter();
 useEffect(()=>{fetch('/api/auth/session',{cache:'no-store'}).then(async r=>{if(r.status===401){router.replace('/auth/login');return;}if(!r.ok)throw Error();setReady(true);}).catch(()=>setError('ارتباط با سرور برقرار نیست. صفحه را دوباره بارگذاری کنید.'));},[router]);
 if(!ready)return <div role="status" className="p-8 text-center">{error||'در حال بررسی حساب کاربری…'}</div>;
 return <>{children}</>;
}
