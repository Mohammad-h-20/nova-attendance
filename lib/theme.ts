export const themes = ['light', 'dark', 'navy', 'sand'] as const;
export type Theme = typeof themes[number];
export const isTheme = (value: unknown): value is Theme => themes.includes(value as Theme);
export const isDarkTheme = (theme: Theme) => theme === 'dark' || theme === 'navy';

// Runs before paint, including on public pages and the standalone license console.
export const themeInitScript = `(()=>{let t;try{t=localStorage.getItem('app-theme')}catch{}if(!['light','dark','navy','sand'].includes(t))t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';let d=document.documentElement;d.dataset.theme=t;d.classList.toggle('dark',t==='dark'||t==='navy');d.style.colorScheme=t==='dark'||t==='navy'?'dark':'light'})()`;
