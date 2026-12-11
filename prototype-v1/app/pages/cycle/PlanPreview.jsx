import React, { useLayoutEffect, useRef } from "react";
import { Button } from "./ui.jsx";
import { SessionDetails } from "./SessionDetails.jsx";
import { ExerciseSwap } from "./ExerciseSwap.jsx";
import { translate } from "../../i18n.js";
import { Icon } from "../../visuals.jsx";
import { focusNextPlanDay, syncPlanMasthead, syncPlanTrack } from "./timeline-position.js";
import { themes, equipment, availableEquipment, sessionSupplement, planWeekIndex, planWeekRange, weekDay, weekdays } from "./model.js";
import shoulderBack from "./images/shoulder-back.jpg";
import chestCore from "./images/chest-core.jpg";
import lowerBody from "./images/lower-body.jpg";
import upperBody from "./images/upper-body.jpg";
import fullBody from "./images/full-body.jpg";

const photos = { 肩背: shoulderBack, 胸腹: chestCore, 臀腿: lowerBody, 上肢: upperBody, 全身: fullBody };
const weekNames = ["第一周", "第二周", "第三周", "第四周"];
const formatWeekDate = date => Number(date.slice(5,7)) + "月" + Number(date.slice(8)) + "日";

// Weeks start on the plan start date. Multiple sessions on the same date
// share a training-day number, including after rescheduling.
function trainingWeeks(cycle, extraSessions) {
  const weeks = weekNames.map((name,index) => ({name,...planWeekRange(cycle.start,index),days:[]}));
  const sessions = [...cycle.sessions, ...extraSessions].sort((a,b)=>a.date.localeCompare(b.date));
  let dayNumber = 0;
  for (const session of sessions) {
    const offset = (Date.parse(session.date) - Date.parse(cycle.start)) / 86400000;
    // Keep moved sessions accessible at the nearest end of the four-week plan.
    const week = weeks[Math.max(0, Math.min(3, planWeekIndex(cycle.start,session.date)))];
    if (week.days.at(-1)?.date !== session.date) {
      week.days.push({date:session.date, number:++dayNumber, offset, sessions:[]});
    }
    week.days.at(-1).sessions.push(session);
  }
  return weeks;
}
function TopicSelect({name,value,onChange}) {
  return <select aria-label={name} value={value} onChange={e=>onChange(e.target.value)}>
    {Object.keys(themes).map(t=><option key={t}>{t}</option>)}
  </select>;
}
export function PlanPreview({p,u,cycle,go,patch,change,adopt,cancelRevision,snapshot}) {
  const first = cycle.sessions[0];
  const selected = cycle.sessions.find(session => session.date === u.expandedDate) || first;
  const editDay = fields => change({dateOverrides:{
    ...p.dateOverrides, [selected.date]:{...p.dateOverrides?.[selected.date],...fields},
  }});
  if (u.previewPanel === "swap") {
    const back = () => go("preview",{previewPanel:"day",swapFilterPanel:null});
    return <ExerciseSwap session={selected} profile={availableEquipment(p)} {...{u,go,patch,back,snapshot}}
      detailReturn="preview" onConfirm={(old,replacement) => {
        editDay({exercises:selected.exercises.map(id => id === old ? replacement.id : id)});
        back();
      }}/>;
  }
  if (u.previewPanel === "day") {
    return <SessionDetails key={selected.id} session={selected}
      back={() => go("preview",{previewPanel:null})} backLabel="返回四周计划" error={u.error}
      onToggle={(kind,enabled) => editDay({[kind+"Enabled"]:enabled})}
      onView={exercise => go("exercise",{
        exerciseId:exercise.id,detailReturn:"preview",back:exercise.muscle === "Back",tutorialFailed:false,
      })}
      onSwap={id => go("preview",{
        previewPanel:"swap",swapExerciseId:id,swapId:null,swapFilters:{},swapFilterPanel:null,fromTraining:false,
      })}>
      <details className="plan-detail-block"><summary>调整本次主题或时长</summary>
        <label>主题<TopicSelect name="本次主题" value={selected.name.slice(0,-2)}
          onChange={topic => editDay({topic,exercises:undefined})}/></label>
        <label>分钟<input type="number" min="10" max="180" aria-label="本次时长" defaultValue={selected.minutes}
          onBlur={event => {
            const minutes=Number(event.target.value);
            if (!Number.isInteger(minutes) || minutes < 10 || minutes > 180) {
              event.target.value=selected.minutes;
              patch({error:"请输入 10–180 分钟的训练时长。"});
            } else if (minutes !== selected.minutes) editDay({minutes});
          }}/></label>
      </details>
    </SessionDetails>;
  }
  return <>
    <PlanTimeline p={p} cycle={cycle} preview primaryId={first.id} onBack={cancelRevision}
      extraMovementCount={session => Number(!!sessionSupplement(session,"warmup")) + Number(!!sessionSupplement(session,"cooldown"))}
      onDay={date=>go("preview",{previewPanel:"day",expandedDate:date})}/>
    <div className="footer preview-footer">
    {u.replacesCycle && <p className="cycle-muted plan-revision-note">采用后将替换原计划后续未练的场次。</p>}
    {(p.gearUnknown || u.confirmWeight) && <div className="plan-confirmation">
      {p.gearUnknown && <label><input type="checkbox" checked={!!u.gearConfirmed} onChange={e=>patch({gearConfirmed:e.target.checked,error:''})}/>我确认可以使用：{[...new Set(cycle.sessions.flatMap(o=>o.exercises.map(id=>equipment[E.ex(id).equipment])))].join('、')}；配套器械：训练凳、深蹲架、单杠、双杠</label>}
      {u.confirmWeight && <button className="plan-text-action" onClick={()=>patch({replaceWeight:true,confirmWeight:false,error:''})}>确认更新今天的体重</button>}
    </div>}
    {u.error && <p role="alert" className="error">{u.error}</p>}
    <div className="cycle-footer">
      <Button onClick={adopt}>采用计划</Button>
    </div>
    </div>
  </>;
}

export function PlanMasthead({p,sessionCount,progress,onEdit,onBack,sticky=false,action}) {
  const focus = p.focus.map(region => region === "核心" ? "腰腹" : region).join("、") || "全身";
  const trainingCount = progress ? `共训练 ${progress.records.length}/${progress.total} 次` : `共 ${sessionCount} 次训练`;
  return <header className={"plan-masthead"+(sticky ? " plan-masthead-sticky" : "")}>
    <div className="plan-topline">
      {onBack && <button aria-label="返回训练首页" onClick={onBack}><Icon name="back" className="lb-icon-control"/></button>}
      <h1>{focus} {p.goal}</h1>
      {onEdit && <button onClick={onEdit}><Icon name="edit" className="lb-icon-inline lb-icon-emphasis"/>编辑</button>}
      {action}
    </div>
    <p><span>4 周</span><span>{trainingCount}</span></p>
  </header>;
}

export function PlanTimeline({p,cycle,preview=false,onEdit,onBack,onDay,primaryId,primaryLabel,onPrimary,status,progress,today,extraSessions=[],extraMovementCount=()=>0,planPosition,reviewInstance,movedSessionId,action}) {
  const timelineRef = useRef(null);
  const positionKey = JSON.stringify([reviewInstance,cycle.start,primaryId]);
  useLayoutEffect(() => {
    if (preview) return;
    const timeline = timelineRef.current;
    syncPlanMasthead(timeline);
    const observer = new ResizeObserver(() => syncPlanMasthead(timeline));
    observer.observe(timeline.querySelector(".plan-masthead"));
    return () => observer.disconnect();
  }, [preview]);
  useLayoutEffect(() => {
    if (preview || !planPosition) return;
    const timeline = timelineRef.current;
    if (planPosition.current?.key === positionKey) {
      timeline.style.setProperty("--plan-scroll-tail", planPosition.current.tail);
      return;
    }
    if (movedSessionId) {
      planPosition.current = {key:positionKey,tail:""};
      return;
    }
    // The parent restores the scroll position after child layout effects.
    const frame = requestAnimationFrame(() => {
      focusNextPlanDay(timeline);
      planPosition.current = {key:positionKey,tail:timeline.style.getPropertyValue("--plan-scroll-tail")};
    });
    return () => cancelAnimationFrame(frame);
  }, [preview,planPosition,positionKey,movedSessionId]);
  const weeks=trainingWeeks(cycle,extraSessions);
  const currentWeek = today ? planWeekIndex(cycle.start,today) : -1;
  const missedLastWeek = weeks[currentWeek-1]?.days.reduce((count,day) =>
    count + day.sessions.filter(session => status?.(session)?.label === "未完成").length,0);
  return <section ref={timelineRef} className={"screen plan-timeline"+(preview?"":" plan-timeline-home")}
    onScroll={preview ? undefined : event => syncPlanTrack(event.currentTarget)}
    aria-label={preview?"四周计划预览":"我的四周训练计划"}>
    <PlanMasthead p={p} sessionCount={cycle.sessions.length + extraSessions.length} progress={progress} sticky={!preview}
      onBack={onBack} onEdit={onEdit} action={action}/>
    {weeks.map((week,index)=><section className="plan-week" key={week.name} aria-label={week.name}>
      <header className="plan-week-heading">
        <h2>{week.name}</h2>
        <span className="plan-week-dates">
          <time dateTime={week.start}>{formatWeekDate(week.start)}</time>
          {"–"}<time dateTime={week.end}>{formatWeekDate(week.end)}</time>
        </span>
      </header>
      {index === currentWeek && missedLastWeek > 0 &&
        <p className="plan-week-reminder">上周有 {missedLastWeek} 场未完成。本周按新安排继续练，加油！</p>}
      {week.days.length === 0 ? <p className="cycle-muted">本周暂无训练</p> :
        <ol className="plan-days" start={week.days[0].number}>{week.days.map(day=>{
          const current=day.sessions.some(o=>o.id===primaryId);
          const states=day.sessions.map(o=>status?.(o));
          const completed=states.every(state=>state?.label==="已完成");
          const missed=states.some(state=>state?.label==="未完成");
          return <li key={day.date} className={"plan-day"+(completed?" is-complete":current?" first-session":"")}>
            <span className="lb-plan-marker" data-state={completed ? "complete" : current ? "current" : missed ? "missed" : "upcoming"} aria-hidden="true">
              {completed && <Icon name="check" className="lb-icon-inline lb-icon-emphasis" viewBox="0 -1 24 24"/>}
            </span>
            {day.sessions.map((o,index)=>{
              const {label:state,date:completedOn}=states[index] || {};
              const title = translate(o.name);
              const weekday = completedOn && "周" + weekdays[weekDay(completedOn)] + "完成";
              const tag = ["已完成","未完成"].includes(state) &&
                <em className={"plan-status " + (state === "已完成" ? "plan-status-complete" : "plan-status-missed")}>{state}</em>;
              const summary = o.minutes + " 分钟 · " + (o.exercises.length + extraMovementCount(o)) + " 个动作";
              return <React.Fragment key={o.id}>
                <button data-session-id={o.id} data-session-status={state || undefined} data-day-offset={day.offset} className="plan-day-link"
                  aria-label={"查看第 "+day.number+" 天 "+title+"，"+summary+(state?"，"+state:"")+(weekday?"，"+weekday:"")} onClick={()=>onDay(o.date,o)}>
                  <img src={photos[o.name.slice(0,-2)] || fullBody} alt=""/>
                  <span>
                    {index===0 && <span className="plan-day-heading"><strong>第 {day.number} 天</strong>{day.sessions.length===1 && tag}</span>}
                    <b>{title}{day.sessions.length>1 && tag}</b>
                    <small>{summary}{state==="已改期" && <em className="plan-status">{state}</em>}</small>
                    {weekday && <time className="plan-day-completed-on" dateTime={completedOn}>{weekday}</time>}
                  </span>
                  <Icon name="forward" className="plan-day-chevron lb-icon-inline lb-icon-emphasis"/>
                </button>
                {!preview && o.id===primaryId && <button className="plan-primary" onClick={()=>onPrimary(o)}>{primaryLabel}</button>}
              </React.Fragment>;
            })}
          </li>;
        })}</ol>}
    </section>)}
  </section>;
}
