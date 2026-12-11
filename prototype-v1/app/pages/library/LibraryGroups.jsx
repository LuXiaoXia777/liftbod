/** @jsx localizedElement */
import React,{useRef,useState} from 'react';
import {localizedElement,translate} from '../../i18n.js';
import {Icon} from '../../visuals.jsx';
import {MovementArt,MovementRow} from './MovementRow.jsx';
import {LibraryPanel} from './LibraryPanel.jsx';
import {primaryMuscles,muscleOptions,filterValues,filterExercises,toggleValue} from './filter.js';
export function LibraryGroups({exercises,selecting,selected,onSelect,onView,filters={},onFilters,locked=[],replacement=false,filterPanel, onFilterPanel, inlinePanel=false}){
 const anchor=useRef(null),searchInput=useRef(null),[localPanel,setLocalPanel]=useState(null),[draft,setDraft]=useState([]);
 const panel=onFilterPanel?filterPanel:localPanel, setPanel=onFilterPanel||setLocalPanel;
 const search=filters.search||'',{muscles,equipment}=filterValues(filters);
 const gear=[...new Set(exercises.flatMap(e=>e.equipmentTags||[e.equipment]))];
 const visible=filterExercises(exercises,filters,translate);
 const previewCount=filterExercises(exercises,{...filters,...(panel==='muscles'?{muscles:draft}:{equipmentValues:draft})},translate).length;
 const muscleLabels=muscleOptions();
 const openPanel=type=>{setDraft([...(type==='muscles'?muscles:equipment)]);setPanel(type);};
 const filterLabel=(values,all,label)=>values.length===0?all:values.length===1?translate(values[0]):`${label} · ${values.length}`;
 return <div className="exercise-browser library-navigation" ref={anchor}>
 <div className="exercise-tools">
 <div className="library-search-row"><div className="exercise-search" role="search"><Icon name="search" size={20}/><input ref={searchInput} type="search" aria-label="搜索动作" placeholder="搜索动作或肌群" value={search} autoComplete="off" spellCheck={false} enterKeyHint="search" onChange={e=>onFilters({...filters,search:e.target.value})} onKeyDown={e=>{if(e.key==='Escape'){onFilters({...filters,search:''});e.preventDefault();}}}/>{search&&<button aria-label="清除搜索" onClick={()=>{onFilters({...filters,search:''});searchInput.current?.focus();}}><Icon name="close" size={16}/></button>}</div>
 </div>
 <div className="library-filter-pair" aria-label="动作筛选">
 <button className={muscles.length?'is-filtered':''} onClick={()=>openPanel('muscles')} aria-expanded={panel==='muscles'} aria-label="肌群筛选"><span>{filterLabel(muscles,replacement?'肌群':'全部肌群','肌群')}</span><Icon name="down" className="lb-icon-indicator"/></button>
 <button className={equipment.length?'is-filtered':''} onClick={()=>openPanel('equipment')} aria-expanded={panel==='equipment'} aria-label="器械筛选"><span>{filterLabel(equipment,replacement?'器械':'全部器械','器械')}</span><Icon name="down" className="lb-icon-indicator"/></button>
 </div>
 {(!replacement||muscles.length>0||equipment.length>0)&&<div className="library-results-heading"><p className="exercise-result-count" role="status" aria-live="polite">{visible.length} 个动作{muscles.length?` · 已选 ${muscles.length} 个肌群`:''}</p>{(muscles.length>0||equipment.length>0)&&<button onClick={()=>onFilters({search})}>重置条件</button>}</div>}
 </div>
 <div className="exercise-results">{visible.map(e=>{const checked=selecting&&selected.includes(e.id),fixed=locked.includes(e.id);
 if(replacement)return <MovementRow key={e.id} exercise={e} selected={checked} onView={()=>onView(e.id)} onSelect={()=>onSelect(e.id)}/>;
 return <div key={e.id} className={'exercise-result'+(checked?' is-selected':'')}>
 <button className="exercise-result-detail library-view-action" aria-label={'查看动作：'+translate(e.name)} onClick={()=>onView(e.id)}><MovementArt exercise={e}/><span className="exercise-result-copy"><strong>{e.name}</strong><small>{primaryMuscles(e).join('、')} · {e.equipment}</small></span>{!selecting&&<Icon size={16}/>}</button>
 {selecting&&<button type="button" className="exercise-result-toggle" aria-label={e.name} aria-pressed={checked} disabled={fixed} title={fixed?'已在当前计划或训练中':undefined} onClick={()=>onSelect(e.id)}><Icon name={checked?'check':'plus'} className="lb-icon-control"/></button>}
 </div>})}
 {!visible.length&&<div className="exercise-no-results"><p>没有符合条件的动作</p><p className="sub">试试其他名称，或减少筛选条件</p>{search&&<button className="tap-link" onClick={()=>onFilters({...filters,search:''})}>清除搜索</button>}{(muscles.length>0||equipment.length>0)&&<button className="tap-link" onClick={()=>onFilters({search})}>清除筛选</button>}</div>}
 </div>
 {panel&&<LibraryPanel anchor={anchor} inline={inlinePanel} title={panel==='muscles'?'选择肌群':'选择器械'} onClose={()=>setPanel(null)} footer={<div className="library-gear-footer"><button className="btn secondary" onClick={()=>setDraft([])}>重置</button><button className="btn" onClick={()=>{onFilters({...filters,...(panel==='muscles'?{muscle:'',muscles:draft}:{equipment:'',equipmentValues:draft})});setPanel(null);}}>查看 {previewCount} 个动作</button></div>}>
 <p className="library-panel-hint">可多选；未选择时不限制{panel==='muscles'?'肌群':'器械'}。</p><div className="library-filter-options">{(panel==='muscles'?muscleLabels:gear).map(value=><button key={value} aria-pressed={draft.includes(value)} onClick={()=>setDraft(toggleValue(draft,value))}><span>{value}</span><span className="library-filter-check">{draft.includes(value)&&<Icon name="check" size={16}/>}</span></button>)}</div>
 </LibraryPanel>}

 </div>;
}
