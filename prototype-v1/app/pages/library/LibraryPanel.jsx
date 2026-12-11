/** @jsx localizedElement */
import React,{useEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import {localizedElement} from '../../i18n.js';
import {Icon} from '../../visuals.jsx';
export function LibraryPanel({anchor,title,onClose,children,footer,inline=false}){
 const panel=useRef(null),close=useRef(onClose);close.current=onClose;
 const phone=anchor.current?.closest('.phone');
 useEffect(()=>{
  const el=panel.current;if(!el||!phone)return;
  const previous=document.activeElement;
  const siblings=[...phone.children].filter(child=>!child.contains(el)).map(child=>[child,child.inert]);
  siblings.forEach(([child])=>{child.inert=true;});
  const focusable=()=>[...el.querySelectorAll('button:not(:disabled),input:not(:disabled),[tabindex="0"]')];
  focusable()[0]?.focus();
  const key=e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close.current();}
   if(e.key==='Tab'){const all=focusable(),first=all[0],last=all.at(-1);if(!first){e.preventDefault();return;}if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
  };
  const restoreFocus=()=>{if(!el.contains(document.activeElement)||document.activeElement?.disabled)focusable()[0]?.focus();};
  const mutations=new MutationObserver(restoreFocus);
  mutations.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
  document.addEventListener('focusin',restoreFocus);
  el.addEventListener('keydown',key);
  return()=>{mutations.disconnect();document.removeEventListener('focusin',restoreFocus);el.removeEventListener('keydown',key);siblings.forEach(([child,inert])=>{child.inert=inert;});if(previous?.isConnected)previous.focus();};
 },[phone]);
 if(!phone&&!inline)return null;
 const overlay=<div className="library-overlay" onClick={event=>{if(event.target===event.currentTarget)onClose();}}><section className="library-panel" role="dialog" aria-modal="true" aria-label={title} ref={panel}>
 <div className="library-grabber"/><header className="library-panel-heading"><h2>{title}</h2><button aria-label="关闭面板" onClick={onClose}><Icon name="close"/></button></header>
 <div className="library-panel-content">{children}</div><div className="library-panel-footer">{footer}</div>
 </section></div>;
 return inline?overlay:createPortal(overlay,phone);
}
