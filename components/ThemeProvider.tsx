'use client';
import React,{createContext,useContext,useEffect,useState} from 'react';
import {Theme,CustomAppearance,isTheme,validCustom,applyAppearance,isDarkTheme} from '@/lib/theme';
export type {Theme} from '@/lib/theme';
const defaultCustom:CustomAppearance={mode:'light',background:'#f8fafc',accent:'#7e22ce'};
const Context=createContext({theme:'light' as Theme,custom:defaultCustom,isDark:false,error:'',setTheme:(_t:Theme,_c?:CustomAppearance)=>{},toggleTheme:()=>{}});
export function ThemeProvider({children}:{children:React.ReactNode}){
 const [theme,update]=useState<Theme>('light'),[custom,setCustom]=useState(defaultCustom),[error,setError]=useState('');
 function paint(t:Theme,c=custom){update(t);setCustom(c);applyAppearance(t,c);}
 useEffect(()=>{
   let c=defaultCustom;try{const saved=JSON.parse(localStorage.getItem('app-appearance')||'null');if(validCustom(saved?.custom))c=saved.custom;}catch{}
   const current=document.documentElement.dataset.theme;if(isTheme(current))paint(current,c);
   fetch('/api/preferences',{cache:'no-store'}).then(r=>r.json()).then(d=>{if(d.success&&isTheme(d.data?.theme)){const next=validCustom(d.data.custom)?d.data.custom:defaultCustom;paint(d.data.theme,next);try{localStorage.setItem('app-appearance',JSON.stringify({theme:d.data.theme,custom:next}));}catch{}}}).catch(()=>{});
   const sync=(event:StorageEvent)=>{if(event.key!=='app-appearance')return;try{const value=JSON.parse(event.newValue||'null');if(isTheme(value?.theme))paint(value.theme,validCustom(value.custom)?value.custom:defaultCustom);}catch{}};
   window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);
 },[]);
 function setTheme(t:Theme,c=custom){if(!isTheme(t)||(t==='custom'&&!validCustom(c)))return;paint(t,c);setError('');try{localStorage.setItem('app-theme',t);localStorage.setItem('app-appearance',JSON.stringify({theme:t,custom:c}));}catch{}
   fetch('/api/preferences',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({theme:t,custom:c})}).then(r=>{if(!r.ok&&r.status!==401)setError('ظاهر اعمال شد، اما ذخیره در حساب ناموفق بود؛ دوباره تلاش کنید.');}).catch(()=>setError('ظاهر اعمال شد؛ ذخیره در حساب به اتصال نیاز دارد.'));
 }
 return <Context.Provider value={{theme,custom,isDark:isDarkTheme(theme,custom),error,setTheme,toggleTheme:()=>setTheme(isDarkTheme(theme,custom)?'light':'dark')}}>{children}</Context.Provider>;
}
export const useTheme=()=>useContext(Context);
