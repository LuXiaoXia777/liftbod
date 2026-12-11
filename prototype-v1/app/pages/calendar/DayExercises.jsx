import React, {useRef,useState,useEffect} from 'react';
import {createPortal} from 'react-dom';
import {translate} from '../../i18n.js';
import {ex,clone,validSet,official,formatWorkoutDuration,kgTo,toKg} from '../../engine.js';
import {Icon} from '../../visuals.jsx';
function SetSummary({exercise,unit}) {
  const timed=ex(exercise.id).kind==='time';
  const total=exercise.sets.reduce((sum,set)=>sum+(timed?Number(set.reps):Number(set.weight)*Number(set.reps)),0);
  const format=value=>Number(value.toFixed(2)).toLocaleString('zh-CN');
  return <div className="day-set-summary">
    <div className="day-set-total">{timed?'总时长':'总重量'} {format(timed?total:kgTo(total,unit))}{timed?'秒':unit}</div>
    {exercise.sets.map((set,index)=><div key={index}>第{index+1}组 · {timed?`${set.reps}秒`:`${kgTo(set.weight,unit)}${unit} × ${set.reps}次`}</div>)}
  </div>;
}
export function DayExercises({records,onSave,onDelete,onEditArrangement,initialEdit=false,initialConfirm=false,unit="lb"}) {
  const root=useRef(null),[edit,setEdit]=useState(null),[error,setError]=useState(''),[confirmDelete,setConfirmDelete]=useState(initialConfirm);
  useEffect(()=>{const h=records[0],e=h?.exercises[0];if(initialEdit&&e)setEdit({historyId:h.id,index:0,name:translate(ex(e.id).name),kind:ex(e.id).kind,sets:clone(e.sets)});},[]);
  const open=(h,e,index)=>{setEdit({historyId:h.id,index,name:translate(ex(e.id).name),kind:ex(e.id).kind,sets:clone(e.sets)});setError('');setConfirmDelete(false)};
  const update=(index,key,value)=>{setEdit(v=>({...v,sets:v.sets.map((s,i)=>i===index?{...s,[key]:value}:s)}));setError('')};
  const remove=index=>{setEdit(v=>({...v,sets:v.sets.filter((_,i)=>i!==index)}));setError('')};
  const add=()=>{setEdit(v=>{const last=v.sets.at(-1);return {...v,sets:[...v.sets,{weight:last?last.weight:(v.kind==='time'?0:10),reps:last?last.reps:(v.kind==='time'?30:12),done:true,warmup:false}]}});setError('')};
  const save=()=>{if(!edit.sets.length){setError('请至少添加一组');return}if(edit.sets.some(s=>!validSet(s,edit.kind))){setError(edit.kind==='time'?'请输入 1–3600 秒的时长':`请输入 1–999 次和 0–${kgTo(999.9,unit)} ${unit==='lb'?'磅':'千克'}的重量`);return}onSave(edit.historyId,edit.index,edit.sets);setEdit(null)};
  return <div ref={root} className="day-exercises">
    {records.map(h=><section key={h.id} className="day-workout"><h3>{translate(h.name || "训练记录")}</h3><p className="sub">{h.source || (h.manual?"日历补录":official(h.planId)?"官方计划":h.planId?.startsWith("single-")?"单动作训练":"个人计划")} · {h.start} · {h.manual&&!h.elapsed?"未计时":formatWorkoutDuration(h.elapsed||0)}</p>{h.exercises.map((e,index)=><div className="plan-row" key={`${h.id}-${index}`}>
      <div className="ex-icon"><Icon name="workout" size={24}/></div>
      <div className="grow"><h3>{translate(ex(e.id).name)}</h3><SetSummary exercise={e} unit={unit}/></div>
      <button className="iconbtn" aria-label={`编辑${translate(ex(e.id).name)}`} onClick={()=>h.id.startsWith('calendar-arrangement:')&&onEditArrangement?onEditArrangement():open(h,e,index)}><Icon name="edit" className="lb-icon-control"/></button>
    </div>)}</section>)}
    {edit&&createPortal(<div className="calendar-dialog-overlay"><section className="calendar-dialog exercise-data-dialog" role="dialog" aria-modal="true" aria-label="编辑动作数据">
      <div className="row between"><h2>{edit.name}</h2><button aria-label="关闭动作编辑" onClick={()=>setEdit(null)}><Icon name="close" className="lb-icon-control"/></button></div>
      {confirmDelete ? <div className="delete-exercise-confirm"><h3>删除这个动作？</h3><p>将删除本次「{edit.name}」的全部组数，统计同步更新。</p><button className="btn danger" onClick={()=>{onDelete(edit.historyId,edit.index);setEdit(null);setConfirmDelete(false)}}>确认删除</button><button className="btn secondary" onClick={()=>setConfirmDelete(false)}>保留动作</button></div> : <>
      <div className={`history-set-grid ${edit.kind==='time'?'timed':''}`}>
        <span>组</span><span>{edit.kind==='time'?'时长（秒）':'次数'}</span>{edit.kind!=='time'&&<span>{unit==='lb'?'磅':'千克'}</span>}<span aria-hidden="true"/>
        {edit.sets.map((s,i)=><React.Fragment key={i}><span>{i+1}{s.warmup?' · 热身':''}</span><input type="number" inputMode="numeric" aria-label={`第${i+1}组${edit.kind==='time'?'秒数':'次数'}`} value={s.reps} min="1" step="1" onChange={e=>update(i,'reps',e.target.value)}/>{edit.kind!=='time'&&<input type="number" inputMode="decimal" aria-label={`第${i+1}组${unit==='lb'?'磅':'千克'}`} value={kgTo(s.weight,unit)} min="0" max={kgTo(999.9,unit)} step="0.1" onChange={e=>update(i,'weight',toKg(e.target.value,unit))}/>}<button className="history-set-delete" aria-label={`删除第${i+1}组`} title="删除这一组" onClick={()=>remove(i)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></svg></button></React.Fragment>)}
      </div>
      <button className="history-set-add" aria-label="添加一组" title="添加一组" onClick={add}><Icon name="plus" className="lb-icon-control"/><span>添加一组</span></button>
      {error&&<p role="alert" className="error">{error}</p>}
      <div className="row"><button className="btn" onClick={save}>保存</button></div>
      <button className="tap-link delete-exercise-action" onClick={()=>setConfirmDelete(true)}>删除动作</button>
      </>}
    </section></div>,root.current.closest('.phone'))}
  </div>;
}
