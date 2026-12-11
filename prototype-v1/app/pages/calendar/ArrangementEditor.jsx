import React,{useState} from 'react';
import {prepareArrangement,arrangementSetId} from './arrangement-data.js';
import {LibraryGroups} from '../library/LibraryGroups.jsx';
import {EXERCISES,ex,clone,validSet,kgTo,toKg} from '../../engine.js';
import {Icon} from '../../visuals.jsx';
import {translate} from '../../i18n.js';
export function ArrangementEditor({newExercise,unit="lb",date,initial,viewState,onModeChange,onView,onSave,onExit}) {
 const [items,setItems]=useState(()=>prepareArrangement(initial)),[selecting,setSelecting]=useState(viewState?.selecting||false),[selected,setSelected]=useState(viewState?.selected||[]),[expanded,setExpanded]=useState(viewState?.expanded??0),[error,setError]=useState('');
 const [fromCalendar,setFromCalendar]=useState(!!viewState?.fromCalendar);
 const [filters,setFilters]=useState(viewState?.filters || {});
 const switchMode=(value,nextItems=items)=>{
   setSelecting(value);
   onModeChange(value,nextItems);
 };
 const update=(i,j,key,value)=>setItems(v=>v.map((e,n)=>n===i?{...e,sets:e.sets.map((s,k)=>k===j?{...s,[key]:value}:s)}:e));
 const view=id=>onView(id,items,{filters,selecting,selected,expanded,fromCalendar});
 return <><div className="screen training-screen arrangement-screen">
 <div className="training-session-bar"><button className="back" style={{justifySelf:"start"}} aria-label="返回上一步" onClick={selecting&&!fromCalendar?()=>switchMode(false):onExit}><Icon name="back" size={20}/></button><strong>{selecting?"选择动作":date}</strong></div>
 {selecting?<LibraryGroups filters={filters} onFilters={setFilters} exercises={EXERCISES} selecting selected={selected} onSelect={id=>{setSelected(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id])}} onView={view}/>:<div className="training-accordion">{items.map((e,i)=><section className="training-exercise-panel" key={e.sets[0]?.sourceSetId || i}><button className="training-exercise-toggle" onClick={()=>setExpanded(expanded===i?-1:i)}><span className="grow"><strong>{i+1}. {translate(ex(e.id).name)}</strong><small>{e.sets.filter(s=>s.done).length}/{e.sets.length} 组</small></span><span>{expanded===i?'⌃':'⌄'}</span></button>{expanded===i&&<div className="training-exercise-body"><div className="arrangement-sets"><span>组</span><span>{ex(e.id).kind==='time'?'秒':'次数'}</span><span>{unit==='lb'?'磅':'千克'}</span><Icon name="check" size={12}/>{e.sets.map((s,j)=><React.Fragment key={j}><span>{j+1}</span><input type="number" aria-label={`第${j+1}组次数`} value={s.reps} onChange={v=>update(i,j,'reps',v.target.value)}/><input type="number" aria-label={`第${j+1}组重量`} disabled={ex(e.id).kind==='time'} value={kgTo(s.weight,unit)} onChange={v=>update(i,j,'weight',toKg(v.target.value,unit))}/><button aria-label={`第${j+1}组完成`} aria-pressed={!!s.done} className={"check "+(s.done?"checked":"")} disabled={!validSet(s,ex(e.id).kind)} onClick={()=>update(i,j,"done",!s.done)}><Icon name="check" size={16}/></button></React.Fragment>)}</div><div className="training-set-actions"><button className="add-row" onClick={()=>setItems(v=>v.map((item,n)=>n===i?{...item,sets:[...item.sets,{...item.sets.at(-1),sourceSetId:arrangementSetId(),done:false}]}:item))}>＋ 添加一组</button><button className="add-row training-tutorial" onClick={()=>view(e.id)}>查看动作教程</button></div></div>}</section>)}<button className="btn secondary" onClick={()=>{setSelected([]);setFilters({});switchMode(true)}}>＋ 添加动作</button></div>}
 {error&&<p className="error" role="alert">{error}</p>}</div><div className="footer">{selecting?<button className="btn" disabled={selecting&&!selected.length} onClick={()=>{const added=selected.map(id=>({id,sourceExerciseId:arrangementSetId(),sets:[{sourceSetId:arrangementSetId(),...newExercise(id).sets[0]}]}));const nextItems=[...items,...added];setItems(nextItems);switchMode(false,nextItems);setFromCalendar(false);setExpanded(items.length)}}>{`添加动作 · ${selected.length}`}</button>:<button className="btn" disabled={!items.length||items.some(e=>e.sets.some(s=>!validSet(s,ex(e.id).kind)))} onClick={()=>{const result=onSave(items);if(result?.error)setError(result.error==='save'?'保存失败，内容已保留，请重试':'请检查每组数据');}}>保存</button>}</div></>;
}
