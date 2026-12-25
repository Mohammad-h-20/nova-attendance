export const themePresets = {
 light:{name:'روشن',mode:'light',background:'#eef1f6',accent:'#7e22ce'},
 dark:{name:'زغالی',mode:'dark',background:'#111113',accent:'#b45309'},
 navy:{name:'سرمه‌ای',mode:'dark',background:'#071326',accent:'#1d4ed8'},
 sand:{name:'شنی',mode:'light',background:'#faf3e6',accent:'#92400e'},
 emerald:{name:'زمردی',mode:'light',background:'#effaf4',accent:'#047857'},
 ocean:{name:'اقیانوسی',mode:'light',background:'#edf8fc',accent:'#0369a1'},
 plum:{name:'بنفش شب',mode:'dark',background:'#1b1026',accent:'#9333ea'},
 rose:{name:'رز',mode:'light',background:'#fff1f3',accent:'#be185d'},
} as const;
export const themes = [...Object.keys(themePresets),'custom'] as const;
export type Theme = keyof typeof themePresets | 'custom';
export interface CustomAppearance {mode:'light'|'dark';background:string;accent:string}
export const isTheme=(value:unknown):value is Theme=>typeof value==='string'&&(Object.prototype.hasOwnProperty.call(themePresets,value)||value==='custom');
export const validCustom=(value:any):value is CustomAppearance=>!!value&&['light','dark'].includes(value.mode)&&/^#[\da-f]{6}$/i.test(value.background)&&/^#[\da-f]{6}$/i.test(value.accent);
export const isDarkTheme=(theme:Theme,custom?:CustomAppearance)=>theme==='custom'?custom?.mode==='dark':themePresets[theme]?.mode==='dark';
export function applyAppearance(theme:Theme,custom:CustomAppearance|undefined,presets:any=themePresets){
 const config=theme==='custom'&&custom?custom:presets[theme]||presets.light;
 const rgb=(hex:string)=>[1,3,5].map(i=>Number.parseInt(hex.slice(i,i+2),16));
 const mix=(a:number[],b:number[],v:number)=>a.map((x,i)=>Math.round(x*(1-v)+b[i]*v));
 const lum=(c:number[])=>c.map(n=>{const x=n/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((s,n,i)=>s+n*[.2126,.7152,.0722][i],0);
 const contrast=(a:number[],b:number[])=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 const white=[255,255,255],black=[0,0,0],bg=rgb(config.background),accent=rgb(config.accent),dark=theme==='custom'?lum(bg)<.179:config.mode==='dark',root=document.documentElement;
 // A requested color is retained as the background; foreground and component tones follow its measured luminance.
 const ink=contrast(bg,white)>=contrast(bg,black)?white:black;
 const darkSurface=lum(bg)<.18;let surface=mix(bg,white,darkSurface?.06:.72);for(let i=0;i<20&&contrast(ink,surface)<4.5;i++)surface=mix(surface,bg,.3);
 const shades:Record<number,number[]>={50:mix(bg,white,.04),100:mix(bg,ink,.04),200:mix(bg,ink,.14),300:mix(bg,ink,.24),400:mix(bg,ink,.62),500:mix(bg,ink,.68),600:mix(bg,ink,.78),700:mix(bg,ink,.85),800:mix(bg,ink,.92),900:ink,950:ink};
 // Existing dark utilities use a high number for surfaces and a low number for foregrounds.
 if(dark){const other=contrast(bg,white)>=4.5?white:black;Object.assign(shades,{50:other,100:other,200:mix(other,bg,.08),300:mix(other,bg,.15),400:mix(other,bg,.25),500:mix(other,bg,.25),600:mix(other,bg,.45),700:mix(bg,other,.18),800:mix(bg,other,.09),900:surface,950:bg});}
 for(const key of (dark?[50,100,200,300,400,500]:[400,500,600,700,800,900,950])){
  let color=shades[key];for(let i=0;i<20&&(contrast(color,bg)<4.5||contrast(color,surface)<4.5);i++)color=mix(color,ink,.2);shades[key]=color;
 }
 for(const [shade,value] of Object.entries(shades))root.style.setProperty('--slate-'+shade,value.join(' '));
 let strong=accent;for(let i=0;i<20&&contrast(strong,white)<4.7;i++)strong=mix(strong,black,.1);
 const weights:Record<number,number[]>={50:mix(accent,white,.96),100:mix(accent,white,.9),200:mix(accent,white,.78),300:mix(accent,white,.64),400:mix(accent,white,.45),500:accent,600:strong,700:strong,800:mix(strong,black,.18),900:mix(strong,black,.45),950:mix(strong,black,.73)};
 for(const [shade,value] of Object.entries(weights))root.style.setProperty('--accent-'+shade,value.join(' '));
 root.style.setProperty('--page',bg.join(' '));root.style.setProperty('--surface',surface.join(' '));root.style.setProperty('--foreground',ink.join(' '));
 root.dataset.theme=theme;root.classList.toggle('dark',dark);root.style.colorScheme=dark?'dark':'light';
}
export const themeInitScript=`(()=>{const presets=${JSON.stringify(themePresets)};let theme,custom;try{const saved=JSON.parse(localStorage.getItem('app-appearance')||'null');theme=saved?.theme||localStorage.getItem('app-theme');custom=saved?.custom}catch{}if(!Object.prototype.hasOwnProperty.call(presets,theme)&&theme!=='custom')theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';if(theme==='custom'&&(!custom||!['light','dark'].includes(custom.mode)||!/^#[\\da-f]{6}$/i.test(custom.background)||!/^#[\\da-f]{6}$/i.test(custom.accent)))theme='light';(${applyAppearance.toString()})(theme,custom,presets)})()`;
