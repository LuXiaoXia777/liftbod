import React, {useSyncExternalStore} from 'react';
import zh from './zh-CN.json';
const KEY='form-prototype-language';
let language='zh';
try{localStorage.setItem(KEY,'zh')}catch{}
document.documentElement.lang='zh-CN';
const listeners=new Set();
export const getLanguage=()=>language;
export function setLanguage(value){
 language='zh';document.documentElement.lang='zh-CN';
 try{localStorage.setItem(KEY,language)}catch{}
 for(const f of listeners)f();
 if(window.parent!==window)window.parent.postMessage({type:'form-language',language},'*');
}
export const useLanguage=()=>useSyncExternalStore(f=>{listeners.add(f);return()=>listeners.delete(f)},getLanguage,getLanguage);
const norm=s=>s.trim().replace(/\s+/g,' ');
const dict=Object.fromEntries(Object.entries(zh).map(([a,b])=>[norm(a),b]));
export function translate(value, locale=language){
 if(locale!=='zh'||typeof value!=='string')return value;
 const s=norm(value);if(!s)return value;
 if(dict[s])return value.replace(value.trim(),dict[s]);
 let m;
 if(s.includes(', ')&&s.split(', ').every(x=>dict[x]||x==='Back'))return s.split(', ').map(x=>x==='Back'?'背部':dict[x]).join('、');
 if(m=s.match(/^(\d+) sec$/))return m[1]+' 秒';
 if(m=s.match(/^(Upper Body A|Lower Body A|Weekend Full Body)( · \d+)?$/))return dict[m[1]]+(m[2]||'');
 if(m=s.match(/^(Select|View|Remove) (.+)$/))return {Select:'选择',View:'查看',Remove:'移除'}[m[1]]+' '+translate(m[2]);
 if(m=s.match(/^(Complete set|Delete recorded set|Delete movement|Exercise) (\d+)$/))return { 'Complete set':'完成第','Delete recorded set':'删除已记录的第','Delete movement':'删除动作','Exercise':'动作'}[m[1]]+m[2]+(m[1].includes('set')?'组':'');
 if(m=s.match(/^Set (\d+)( options| reps| weight| seconds)?$/))return '第'+m[1]+'组'+({' options':'操作',' reps':'次数',' weight':'重量',' seconds':'时长'}[m[2]]||'');
 if(m=s.match(/^(\d+\+?) days$/))return m[1]+' 天';
 if(m=s.match(/^(\d+) prescribed sets$/))return '规定 '+m[1]+' 组';
 if(m=s.match(/^(\d+) sets · Last saved workout$/))return m[1]+' 组 · 沿用上次重量与次数';
 if(m=s.match(/^(\d+) (cm|kg|lb)$/))return m[1]+' '+({cm:'厘米',kg:'千克',lb:'磅'}[m[2]]);
 if(m=s.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d+)$/))return (['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].indexOf(m[1])+1)+'月'+m[2]+'日';
 if(m=s.match(/^Last trained (.+)$/))return '最近训练 '+translate(m[1]);
 if(m=s.match(/^(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})$/))return m[2]+'年'+dict[m[1]];
 if(m=s.match(/^· ~([\d]+) min$/))return '· 约 '+m[1]+' 分钟';
 if(['cm','kg','lb'].includes(s))return {cm:'厘米',kg:'千克',lb:'磅'}[s];
 if(s==='30 DAYS')return '近 30 天';
 if(s==='+15s')return '＋15秒';if(s==='−15s')return '−15秒';
 return value;
}
export function localizedElement(type,props,...children){
 if(typeof type==='string'){
   props=props?{...props}:{};
   if(type==='option'&&props.value===undefined&&typeof children[0]==='string')props.value=children[0];
   for(const key of ['placeholder','title','aria-label','alt'])if(props[key])props[key]=translate(props[key]);
   // Form values remain untouched, preserving user-authored names and notes.
   const visit=c=>Array.isArray(c)?c.map(visit):typeof c==='string'?translate(c):c;
   children=children.map(visit);
   if(type==='title'&&language==='zh'&&children[0]==='返回')children=['背部'];
   if(type==='option'&&props.value==='Back'&&language==='zh')children=['背部'];
   if(type==='path'&&props['aria-label']==='返回'&&language==='zh')props['aria-label']='背部';
 }
 return React.createElement(type,props,...children);
}
document.documentElement.lang=language==='zh'?'zh-CN':'en';
window.addEventListener('message',event=>{if(event.source===window.parent&&event.data?.type==='form-set-language')setLanguage(event.data.language)});
