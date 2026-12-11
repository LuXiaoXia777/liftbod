import React, { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { translate } from '../../i18n.js';
import { Icon } from '../../visuals.jsx';
const reasons = ['有事','月经','受伤','身体不适','感冒','疲劳','睡眠不足','工作繁忙','出差','旅行','家庭安排','主动恢复'];
export function PlanningCalendar({month,date,today,hasPending,marked,sources={},entries,plans,onMonth,onDate,onSave,onTraining,editRestRequest,previewRest}) {
  const [dialog,setDialog]=useState(null), [reason,setReason]=useState(''), [custom,setCustom]=useState('');
  const gesture=useRef(null), swiped=useRef(false), surface=useRef(null);
  useEffect(()=>{if(previewRest){const existing=entries[date]?.reason||'';setReason(reasons.includes(existing)?existing:'自定义');setCustom(reasons.includes(existing)?'':existing);setDialog('rest')}},[]);
  const lastRestRequest=useRef(editRestRequest);
  useEffect(()=>{
    if(lastRestRequest.current===editRestRequest) return;
    lastRestRequest.current=editRestRequest;
    if(!editRestRequest) return;
    const existing=entries[date]?.reason||'';
    setReason(existing?(reasons.includes(existing)?existing:'自定义'):'');
    setCustom(reasons.includes(existing)?'':existing);
    setDialog('rest');
  },[editRestRequest]);
  const [y,m]=month.split('-').map(Number);
  const change=d=>{const v=new Date(y,m-1+d,1);if(d>0 && month>=today.slice(0,7))return;onMonth(`${v.getFullYear()}-${String(v.getMonth()+1).padStart(2,'0')}`)};
  const choose=d=>{if(swiped.current||d>today)return;onDate(d);setReason('');setCustom('');setDialog(null)};
  const save=entry=>{if(date>today)return;onSave(date,entry);setDialog(null)};
  return <>
    <section ref={surface} className="planning-calendar"
      onPointerDown={e=>{gesture.current={x:e.clientX,y:e.clientY};swiped.current=false}}
      onPointerUp={e=>{const a=gesture.current;gesture.current=null;if(a&&Math.abs(e.clientX-a.x)>45&&Math.abs(e.clientX-a.x)>Math.abs(e.clientY-a.y)){swiped.current=true;change(e.clientX<a.x?1:-1)}}}
      onPointerCancel={()=>{gesture.current=null}}
      onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();change(-1)}if(e.key==='ArrowRight'){e.preventDefault();change(1)}}}
      tabIndex={0} aria-label="训练日历，左右滑动切换月份">
      <div className="calendar-month-heading"><h1>{y}年{m}月</h1><div className="calendar-month-controls"><button aria-label="上个月" onClick={()=>change(-1)}><Icon name="back" className="lb-icon-control"/></button><button disabled={month>=today.slice(0,7)} aria-label="下个月" onClick={()=>change(1)}><Icon name="forward" className="lb-icon-control"/></button></div></div>
      <div className="cal-grid">
        {'一二三四五六日'.split('').map(d=><div className="weekday" key={d}>{d}</div>)}
        {Array.from({length:(new Date(y,m-1,1).getDay()+6)%7},(_,i)=><span key={'b'+i}/>)}
        {Array.from({length:new Date(y,m,0).getDate()},(_,i)=>{const key=`${month}-${String(i+1).padStart(2,'0')}`,entry=entries[key];return <button key={key} disabled={key>today} aria-label={[key,...(sources[key]||[])].join('，')} title={(sources[key]||[]).join(' · ')} className={key>today?'':`${date===key?'selected ':''}${marked.includes(key)?'has ':''}${marked.includes(key)?'':entry?.type==='rest'?'planned-rest ':entry||sources[key]?.includes('官方安排')?'planned-training ':''}`} onClick={()=>choose(key)}>{i+1}{key<=today&&entry?.type==='rest'&&!marked.includes(key)&&<small>休</small>}</button>})}
      </div>
    </section>
    {dialog&&createPortal(<div className="calendar-dialog-overlay" onClick={()=>setDialog(null)}><section className="calendar-dialog" role="dialog" aria-modal="true" aria-label={dialog==='confirmRest'?'改为休息日？':dialog==='rest'?'添加休息日':dialog==='training'?'添加训练安排':'日期安排'} onClick={e=>e.stopPropagation()}>
      <div className="row between"><h2>{dialog==='confirmRest'?'改为休息日？':dialog==='rest'?'添加休息日':dialog==='training'?'添加训练安排':'日期安排'}</h2><button aria-label="关闭日期安排" onClick={()=>setDialog(null)}><Icon name="close" className="lb-icon-control"/></button></div>
      <p className="sub">{date}</p>
      {dialog==='choose'?<div className="calendar-dialog-actions"><button className="btn" onClick={()=>{setDialog(null);onTraining()}}>添加训练安排</button><button className="btn secondary" onClick={()=>setDialog('rest')}>添加休息日</button></div>:dialog==='rest'?<>
        <div className="rest-reason-grid">{[...reasons,'自定义'].map(v=><button key={v} className={reason===v?'on':''} onClick={()=>setReason(v)}>{v}</button>)}</div>
        {reason==='自定义'&&<input aria-label="自定义休息原因" placeholder="请输入休息原因" maxLength={60} value={custom} onChange={e=>setCustom(e.target.value)}/>}
        <button className="btn" disabled={!reason||(reason==='自定义'&&!custom.trim())} onClick={()=>hasPending?setDialog('confirmRest'):save({type:'rest',reason:reason==='自定义'?custom.trim():reason})}>保存休息日</button>
      </>:dialog==='confirmRest'?<><p>当天未完成的个人训练安排将被移除。</p><button className="btn" onClick={()=>save({type:'rest',reason:reason==='自定义'?custom.trim():reason})}>确认改为休息日</button></>:<div className="calendar-plan-options">{plans.map(p=><button key={p.id} onClick={()=>save({type:'training',planId:p.id,name:translate(p.name)})}>{translate(p.name)}<span>＋</span></button>)}{!plans.length&&<p>暂无可安排的计划</p>}</div>}
      <button className="calendar-dialog-cancel" onClick={()=>setDialog(null)}>取消</button>
    </section></div>,surface.current.closest(".phone"))}
  </>;
}
