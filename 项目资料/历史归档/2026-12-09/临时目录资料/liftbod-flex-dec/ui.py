from pathlib import Path
p=Path('app/main.jsx');s=p.read_text()
def sub(a,b):
 global s
 assert a in s,a[:90]
 s=s.replace(a,b,1)
sub('import { OfficialProgramList', 'import {ProgramSelection,WeekdayChoices,ChangeScope} from "./pages/programs/ScheduleForms.jsx";\nimport { OfficialProgramList')
i=s.index('    if (\n      route === "detail"');j=s.index('    if (route === "detail" && s.cycles',i);s=s[:i]+s[j:]
sub('const plan = E.planOf(s, u.planId) || E.OFFICIAL[0];','''const occurrenceDate = u.fromAgenda ? u.programDate : u.date;
  const plan = (E.official(u.planId) && u.route === "detail" ? E.scheduledPlan(s,u.planId,occurrenceDate) : E.planOf(s,u.planId)) || E.OFFICIAL[0];
  function openScheduling(ids) {
    const selection = Object.fromEntries(ids.map((id,i) => [id,[(new Date().getDay()+i*2)%7]]));
    go("programDates",{programIds:ids,selection});
  }
  function saveSchedule() {
    const next = E.clone(s);
    if (!E.schedulePrograms(next,u.selection)) {patch({error:"请为每套可加入的计划选择训练日"});return;}
    const first = Object.keys(u.selection).flatMap(id => next.cycles[id].dates).sort()[0];
    setS(next);go("calendar",{calendarView:"schedule",agendaDate:first,toast:"训练安排已保存"});
  }
  function saveChange() {
    const next = E.clone(s);
    const date = occurrenceDate;
    const change = u.sheet === "moveOccurrence" ? {newDate:u.moveDate} : {index:u.swapIndex,exerciseId:u.swapId};
    const error = E.editOccurrence(next,plan.id,date,change,!!u.applyLater);
    if(error){patch({error});return;}
    setS(next);
    const newDay=change.newDate || date;
    patch({sheet:null,error:"",date:newDay,programDate:newDay,agendaDate:newDay,toast:"训练安排已更新"});
  }''')
sub('onClick={() => go("personalPlans")}>\n                <span>My plans</span>','onClick={() => go("programSelect",{programIds:[]})}>\n                <span>选择计划</span>')
sub('date:today,fromAgenda:false','date:today,programDate:today,fromAgenda:true,agendaDate:today,fromToday:true')
sub('programDate:date,fromAgenda:true','programDate:date,fromAgenda:true,fromToday:false')
sub('onClick={()=>u.fromAgenda ? go("calendar",{calendarView:"schedule"}) : home()}','onClick={()=>u.fromAgenda && !u.fromToday ? go("calendar",{calendarView:"schedule"}) : home()}')
sub('const isOff = E.official(plan.id),','const pending = E.futureDates(s,plan.id);\n    const editable = pending.includes(occurrenceDate);\n    const isOff = E.official(plan.id),')
sub('          {plan.exercises.map((id, i) => (\n            <button','''          {editable && <div className="program-date"><strong>{occurrenceDate}</strong><button className="tap-link" onClick={()=>patch({sheet:"moveOccurrence",moveDate:occurrenceDate,applyLater:false,error:""})}>改训练日</button></div>}
          {plan.exercises.map((id, i) => (
            <div className="session-action" key={id}><button''')
sub('          ))}\n        </div>\n        <div className="footer">\n          <Btn onClick={() => {\n            if (!E.allowed(s,plan))','''            {editable && <button className="tap-link" aria-label={"更换"+translate(E.ex(id).name)} onClick={()=>patch({sheet:"swapOccurrence",swapIndex:i,swapId:"",applyLater:false,error:""})}>更换</button>}</div>
          ))}
        </div>
        <div className="footer">
          <Btn onClick={() => {
            if (!E.allowed(s,plan))''')
sub('else if (!s.cycles?.[plan.id]) go("detail",{planId:plan.id});\n            else begin(plan);','''else if (!s.cycles?.[plan.id]) openScheduling([plan.id]);
            else if (editable && occurrenceDate === E.today()) begin(plan);
            else go("calendar",{calendarView:"schedule",agendaDate:editable ? occurrenceDate : pending[0] || E.today()});''')
sub('s.cycles?.[plan.id]?"Start Workout":"加入训练计划"','s.cycles?.[plan.id]?(editable && occurrenceDate === E.today() ? "Start Workout" : "查看安排"):"加入训练计划"')
sub('right={selecting ? "Cancel" : "Create plan"}','right={selecting ? "Cancel" : null}')
sub('<Btn kind="secondary" onClick={() => patch({sheet:"target",selected:[e.id]})}>加入计划</Btn>','')
sub('Space for every plan you make.','按你的时间安排训练。')
sub('"Create unlimited personal plans"','"可同时安排多套官方计划"')
sub('Your saved workouts and personal plans stay yours if Pro expires.','订阅到期后仍可查看已保存的训练记录。')
sub('if (u.purchaseFrom==="detail" && u.cycleUpgrade && !next.cycles?.[plan.id]) {setS(next);patch({route:"detail",sheet:"cycleSetup",cycleOriginPlan:plan.id,cycleFrequency:3,cycleUpgrade:false});return;}','''if (u.purchaseFrom==="programSelect") {setS(next);go("programSelect",{programIds:[...new Set([...(u.programIds || []),plan.id])]});return;}
    if (u.purchaseFrom==="detail" && u.cycleUpgrade && !next.cycles?.[plan.id]) {setS(next);openScheduling([plan.id]);return;}''')
sub('      case "bodyRecord": {','''      case "moveOccurrence":
      case "swapOccurrence": {
        const moving = u.sheet === "moveOccurrence";
        const original = E.ex(plan.exercises[u.swapIndex || 0]);
        const options = E.EXERCISES.filter(e=>!plan.exercises.includes(e.id)).sort((a,b)=>Number(b.muscle===original.muscle)-Number(a.muscle===original.muscle));
        return <><h2>{moving ? "改训练日" : "更换动作"}</h2>
          <p className="sub">{plan.name} · {occurrenceDate}</p>
          {moving ? <Field type="date" label="新的训练日" min={E.today()} value={u.moveDate} onChange={moveDate=>patch({moveDate,error:""})}/> :
            <label className="field"><span>替换「{original.name}」</span><select className="input" value={u.swapId} onChange={e=>patch({swapId:e.target.value,error:""})}>
              <option value="">选择替代动作</option>{options.map(e=><option key={e.id} value={e.id}>{translate(e.name)} · {translate(e.equipment)}</option>)}</select></label>}
          <ChangeScope later={!!u.applyLater} onChange={applyLater=>patch({applyLater,error:""})}/>
          {u.applyLater && <p className="sub">{moving ? "本周期内，从这次起的待练场次按相同天数移动。" : "本周期内，从这次起的待练场次都替换这个位置的动作。"}</p>}
          <ErrorText text={u.error}/><Btn disabled={moving ? !u.moveDate || u.moveDate===occurrenceDate : !u.swapId} onClick={saveChange}>保存调整</Btn>
          <Btn kind="link" onClick={()=>patch({sheet:null,error:""})}>取消</Btn></>;
      }
      case "bodyRecord": {''')
sub('    home: homePage,','''    home: homePage,
    programSelect: () => <><div className="screen"><Top title="选择官方计划" back={home}/>
      <ProgramSelection state={s} ids={u.programIds || []} onChange={programIds=>patch({programIds})}
        onUpgrade={id=>go("pro",{purchaseFrom:"programSelect",planId:id})}/></div><div className="footer">
      <Btn disabled={!u.programIds?.length} onClick={()=>openScheduling(u.programIds)}>安排训练日{u.programIds?.length ? " · "+u.programIds.length : ""}</Btn></div></>,
    programDates: () => <><div className="screen"><Top title="安排训练日" back={()=>go("programSelect")}/>
      <WeekdayChoices selection={u.selection} onChange={selection=>patch({selection,error:""})}/><ErrorText text={u.error}/></div>
      <div className="footer"><Btn disabled={Object.values(u.selection).some(days=>!days.length)} onClick={saveSchedule}>确认安排</Btn></div></>,''')
# Explicit schedules must retain weekdays and overrides. Old cycle actions only apply to legacy schedules.
sub('            <label className="cycle-toggle">','            {!s.cycles?.[plan.id]?.explicit && <><label className="cycle-toggle">')
sub('              Generate a new cycle\n            </Btn>','              Generate a new cycle\n            </Btn></>}')
p.write_text(s)
