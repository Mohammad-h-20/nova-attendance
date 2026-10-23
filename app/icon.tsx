import { ImageResponse } from 'next/og';
export const runtime='edge';
export const size={width:32,height:32};
export const contentType='image/png';
export default function Icon(){return new ImageResponse(<div style={{display:'flex',width:'100%',height:'100%',background:'#7e22ce',borderRadius:8,alignItems:'center',justifyContent:'center'}}><svg width="28" height="28" viewBox="0 0 64 64"><circle cx="30" cy="28" r="18" fill="none" stroke="white" strokeWidth="4"/><path d="M30 16v13l-8 5m13 10 7 7 13-16" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg></div>,size);}
