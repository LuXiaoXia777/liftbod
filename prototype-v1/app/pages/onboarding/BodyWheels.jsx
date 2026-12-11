import React,{useEffect,useLayoutEffect,useRef} from 'react';

const rowHeight=32;
const range=(min,max)=>Array.from({length:max-min+1},(_,i)=>min+i);
const inches=range(24,86);
const heights=range(60,220);
const digits=range(0,9);
const kilos=range(20,400);
const pounds=range(44,882);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

function Wheel({label,options,value,onChange,format=String}) {
  const list=useRef(null);
  const index=Math.max(0,options.indexOf(value));
  useLayoutEffect(()=>{
    const el=list.current;
    if(Math.round(el.scrollTop/rowHeight)!==index) el.scrollTop=index*rowHeight;
  },[index,options]);
  const select=i=>onChange(options[clamp(i,0,options.length-1)]);
  return <div ref={list} className="body-wheel" role="spinbutton" tabIndex={0} aria-label={label}
    aria-valuemin={0} aria-valuemax={options.length-1} aria-valuenow={index} aria-valuetext={format(value)}
    onScroll={e=>{const i=clamp(Math.round(e.currentTarget.scrollTop/rowHeight),0,options.length-1);if(i!==index)select(i)}}
    onKeyDown={e=>{if(['ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();select(e.key==='Home'?0:e.key==='End'?options.length-1:index+(e.key==='ArrowDown'?1:-1))}}}>
    {options.map((o,i)=><div key={o} aria-hidden="true" className={i===index?'chosen':''} onClick={()=>select(i)}>{format(o)}</div>)}
  </div>;
}
const heightUnits=['cm','ft'],weightUnits=['lb','kg'];
export function BodyWheels({profile,unit,update,setUnit}) {
  useEffect(()=>{
    if(!profile.height)update('height',166);
    if(!profile.weight)update('weight',66);
  },[]);
  const cm=Number(profile.height)||166,kg=Number(profile.weight)||66;
  const imperial=profile.heightUnit==='ft',factor=unit==='lb'?2.20462262:1;
  const tenths=Math.round(kg*factor*10),whole=Math.floor(tenths/10),fraction=tenths%10;
  const weight=v=>update('weight',clamp(v/factor,20,400));
  return <div className="body-pickers">
    <section><h3>身高</h3><div className="body-wheel-group">
      <Wheel label="身高数值" options={imperial?inches:heights} value={imperial?clamp(Math.round(cm/2.54),24,86):Math.round(cm)} format={v=>imperial?Math.floor(v/12)+'′ '+v%12+'″':String(v)} onChange={v=>update('height',imperial?v*2.54:v)}/>
      <Wheel label="身高单位" options={heightUnits} value={imperial?'ft':'cm'} format={v=>v==='cm'?'厘米':'英尺'} onChange={v=>update('heightUnit',v)}/>
    </div></section>
    <section><h3>体重</h3><div className="body-wheel-group weight-wheel-group">
      <Wheel label="体重整数" options={unit==='lb'?pounds:kilos} value={whole} onChange={v=>weight(v+fraction/10)}/><b aria-hidden="true">.</b>
      <Wheel label="体重小数" options={digits} value={fraction} onChange={v=>weight(whole+v/10)}/>
      <Wheel label="体重单位" options={weightUnits} value={unit} format={v=>v==='kg'?'千克':'磅'} onChange={setUnit}/>
    </div></section>
  </div>;
}
