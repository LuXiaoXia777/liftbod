/** @jsx localizedElement */
import {localizedElement} from '../../i18n.js';
import React,{useState,useRef,useEffect} from 'react';
import {createPortal} from 'react-dom';
import {Icon} from '../../visuals.jsx';
export function JournalCard({date,journals,onSave,onDelete,preview}) {
 const root=useRef(null),[editing,setEditing]=useState(null),[deleting,setDeleting]=useState(null);
 useEffect(()=>{if(preview){setEditing(journals.map(h=>({id:h.id,text:h.journal})));if(preview==="delete")setDeleting(journals[0]?.id)}},[]);
 const openEditor=()=>{setEditing(journals.length ? journals.map(h=>({id:h.id,text:h.journal})) : [{id:"daily-journal:"+date,text:""}]);setDeleting(null)};
 const close=()=>{setEditing(null);setDeleting(null)};
 return <div ref={root}>
  <button type="button" className="calendar-journal-line" data-written={!!journals.length}
    aria-label={journals.length ? "编辑训练心得" : undefined} onClick={openEditor}>
   <Icon name="edit" className="lb-icon-inline"/>
   <span>{journals[0]?.journal || "写下今天的训练感受"}</span>
  </button>
  {editing&&createPortal(<div className="calendar-dialog-overlay"><section className="calendar-dialog calendar-journal-editor" role="dialog" aria-modal="true" aria-label="编辑今日心得">
   <div className="row between"><h2>编辑心得</h2><button className="iconbtn" aria-label="关闭心得编辑" onClick={close}><Icon name="close" size={20}/></button></div>
   {editing.map((note,index)=><div className="journal-edit-item" key={note.id}>
    <textarea className="input" aria-label={`心得${index+1}`} value={note.text} maxLength={2000} placeholder="记录今天的感受…" onChange={e=>setEditing(v=>v.map(n=>n.id===note.id?{...n,text:e.target.value}:n))}/>
    {deleting===note.id?<div className="journal-delete-confirm"><p>删除这条心得？训练记录会保留。</p><div className="row"><button className="btn danger" onClick={()=>{onDelete(note.id);const remaining=editing.filter(n=>n.id!==note.id);setDeleting(null);setEditing(remaining.length?remaining:null)}}>确认删除</button><button className="btn secondary" onClick={()=>setDeleting(null)}>保留</button></div></div>:journals.some(h=>h.id===note.id) && <button className="tap-link journal-delete-action" onClick={()=>setDeleting(note.id)}>删除心得</button>}
   </div>)}
   <button className="btn" disabled={editing.some(n=>!n.text.trim())} onClick={()=>{onSave(editing);close()}}>保存心得</button>
  </section></div>,root.current.closest('.phone'))}
 </div>;
}
