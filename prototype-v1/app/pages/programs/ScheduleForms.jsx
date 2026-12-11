/** @jsx localizedElement */
import React from "react";
import {localizedElement} from "../../i18n.js";
import * as E from "../../engine.js";
import { Icon } from "../../visuals.jsx";

import {FilterFeedback} from "../home/OfficialProgramList.jsx";
import {officialResults} from "../home/program-filters.js";

export function ProgramSelection({state, filter, onReset, ids, onChange, onUpgrade}) {
  const {plans, muscles} = officialResults(state, filter);
  return <><FilterFeedback filter={filter} muscles={muscles} empty={!plans.length} onReset={onReset}/>{plans.map(p => {
    const joined = !!state.cycles?.[p.id];
    return <button key={p.id} className="program-choice" disabled={joined}
      aria-pressed={ids.includes(p.id)} onClick={() => {
        if (!E.allowed(state,p)) onUpgrade(p.id);
        else onChange(ids.includes(p.id) ? ids.filter(id => id !== p.id) : [...ids,p.id]);
      }}>
      <span><strong>{p.name}</strong><small>{p.exercises.length} 个动作 · {p.minutes} 分钟</small></span>
      <b>{joined ? "已加入" : !E.allowed(state,p) ? "Pro" : <Icon name={ids.includes(p.id) ? "check" : "plus"} className="lb-icon-inline"/>}</b>
    </button>;
  })}</>;
}

export function WeekdayChoices({selection, onChange}) {
  return Object.entries(selection).map(([id,days]) => {
    const plan = E.OFFICIAL.find(p => p.id === id);
    const first = E.datesForWeekdays(days,1)[0];
    return <section key={id} className="program-days"><h3>{plan.name}</h3>
      <div className="weekday-choices">{["一","二","三","四","五","六","日"].map((label,i) => {
        const day = (i+1)%7;
        return <button key={day} aria-label={"周"+label} aria-pressed={days.includes(day)}
          onClick={() => onChange({...selection,[id]:days.includes(day) ? days.filter(d=>d!==day) : [...days,day]})}>{label}</button>;
      })}</div><p className="sub">{first ? "首次训练 "+first+" · 每周 "+days.length+" 次" : "选择每周训练日"}</p>
    </section>;
  });
}

export function ChangeScope({later,onChange}) {
  return <fieldset className="change-scope"><legend>应用范围</legend>
    {[[false,"仅本次"],[true,"本次及后续"]].map(([value,label])=>
      <label key={label}><input type="radio" name="change-scope" checked={later===value} onChange={()=>onChange(value)}/>{label}</label>)}
  </fieldset>;
}
