import React from "react";
import * as E from "../../engine.js";
import { MoveCalendar, MoveSummary } from "./MoveCalendar.jsx";
import { SessionDetails } from "./SessionDetails.jsx";
import { ExerciseSwap } from "./ExerciseSwap.jsx";
import { PlanMasthead, PlanTimeline } from "./PlanPreview.jsx";
import { CycleCompletion } from "./CycleCompletion.jsx";
import { saveBodyMeasurement } from "../stats/stats-data.js";
import { Icon } from "../../visuals.jsx";
import { translate as t } from "../../i18n.js";
import { Button, Choices, Page, Scope } from "./ui.jsx";
import {
  setupEntry,
  activeProfile,
  pending,
  sessionRecord,
  sessionWindow,
  sessionSupplement,
  periodForDate,
  changeTargets,
  startSession,
  trainingPlan,
  trainingDaySessions,
  cycleProgress,
  cycleReviewState,
} from "./model.js";
export function setupFrom(s, go, from = "home", start = E.today()) {
  go("setup", setupEntry(s, from, start));
}
export function Training({ s, u, go, patch, mutate, planPosition }) {
  const today = E.today();
  const date = u.date || today;
  const day = trainingDaySessions(s, date);
  const {period, entries, extraSessions, ordered} = trainingPlan(s, u.cycleStart, today);
  const available = ordered.filter(item => !sessionRecord(s,item) && sessionWindow(s,item,today) === "open");
  const active = available.find(item => item.id === s.draft?.occurrenceId);
  const primary = s.draft ? active : available[0];
  const trainingLabel = s.draft ? "返回训练" : "开始训练";
  const openDay = (d, session) => {
    const record = sessionRecord(s, session);
    if (record) return go("history", { historyId: record.id, historyReturn: "home" });
    go("sessionDay", { date: d, chosen: session?.id || null, dayReturn: null });
  };
  const backFromDay = () => {
    const { route = "home", ...state } = u.dayReturn || {};
    go(route, { dayReturn: null, ...state });
  };
  const o = day.find(item => item.id === u.chosen) || day[0];
  const sessionDraft = s.draft?.occurrenceId === o?.id ? s.draft : null;
  const windowStatus = o && sessionWindow(s,o,today);
  const canStartSelected = !s.draft && u.dayReturn?.route === "calendar";
  const toggleSupplement = (kind, enabled) => mutate(state => {
    const session = state.sessions.find(item => item.id === o.id);
    if (session) session[kind + "Enabled"] = enabled;
  });
  const begin = (session) => {
    if (sessionWindow(s,session) !== "open" || sessionRecord(s,session)) return;
    if (!s.draft && session.template && !E.allowed(s, E.planOf(s, session.template))) {
      go("pro", { planId: session.template, purchaseFrom: "sessionDay", chosen:session.id, date:session.date });
      return;
    }
    if (!s.draft) mutate((x) => startSession(x, session));
    go("training", {
      chosen: session.id, date: session.date, planId: s.draft?.planId || session.id,
      workoutReturn: s.draft ? u.workoutReturn : u.route === "sessionDay" ? u.dayReturn : null,
      exerciseIndex: 0,
      exerciseCollapsed: false,
    });
  };
  const action = (
    <button
      className="iconbtn training-settings"
      aria-label="偏好与设置"
      onClick={() => go("preferences")}
    >
      <Icon name="settings" />
    </button>
  );
  if (u.route === "home" || !o) {
    if (!period) return (
      <Page title="Liftbod" action={action}>
        <section className="cycle-hero landing" aria-labelledby="training-plan-intro">
          <h1 id="training-plan-intro">定制四周训练计划</h1>
          <p>根据你的目标、训练经验和每周空档，安排四周的训练节奏。</p>
          <Button onClick={() => setupFrom(s, go)}>定制我的计划</Button>
        </section>
        <Button secondary onClick={() => go("discover")}>
          浏览官方计划
        </Button>
      </Page>
    );
    const {start,end}=period;
    const status=item=>{
      const saved=sessionRecord(s,item);
      if (saved) return {label:"已完成",date:saved.date};
      if (sessionWindow(s,item,today) === "missed") return {label:"未完成"};
      return item.date < start || item.date > end ? {label:"已改期"} : null;
    };
    const prefs = { ...activeProfile(s), ...period.preferences };
    const progress = cycleProgress(s,period,ordered);
    const editPlan = () => go("planSettings", {
      prefs: { ...prefs, start: start < today ? today : start, dateOverrides: {} },
      settingsSource: "home",
      replacesCycle: start,
      customDuration: ![20,30,45,60].includes(+prefs.minutes),
      gearConfirmed: false,
      replaceWeight: false,
      confirmWeight: false,
      previewPanel: null,
    });
    const onSaveWeight = ({date,value,point}) => mutate(state =>
      saveBodyMeasurement(state,{metric:"体重",date,value,cycleStart:point === "closing" ? start : undefined}));
    const onNext = () => {
      const periods = s.cyclesAI || [period];
      const endDate = periods.reduce((latest,item) => !item.replaced && item.end > latest ? item.end : latest,end);
      const nextStart = endDate >= today ? E.addDays(endDate,1) : today;
      go("planSettings", {
        cycleStart:start, nextCycleStart:nextStart, replacesCycle:null,
        prefs: {...prefs,start:nextStart,dateOverrides:{},topics:{}},
        settingsSource:"home",
        customDuration:![20,30,45,60].includes(+prefs.minutes),
        gearConfirmed:false, replaceWeight:false, confirmWeight:false, previewPanel:null,
      });
    };
    if (cycleReviewState(period,progress,today)) return <Page floatingFooter={!s.draft}
      header={<PlanMasthead p={prefs} progress={progress} sticky action={action}/>}
      footer={<Button onClick={onNext}>制定下一轮训练计划</Button>}>
      <CycleCompletion key={start} {...{s,period,progress,today,onSaveWeight}}
        editor={u.cycleWeightEditor} setEditor={cycleWeightEditor => patch({cycleWeightEditor})}
        onFeedback={feedback => mutate(state => {
          const reviews = state.cycleFeedback ||= {};
          reviews[start] = {...reviews[start],...feedback};
        })}/>
    </Page>;
    return <PlanTimeline p={prefs} cycle={{start,end,sessions:entries}} progress={progress} today={today} planPosition={planPosition} action={action}
      reviewInstance={u.reviewInstance} movedSessionId={u.movedSessionId}
      onEdit={editPlan} onDay={openDay} status={status} primaryId={primary?.id}
      extraSessions={extraSessions}
      extraMovementCount={item => {
        const activity = sessionRecord(s, item);
        return Number(!!sessionSupplement(item, "warmup", activity)) + Number(!!sessionSupplement(item, "cooldown", activity));
      }}
      primaryLabel={trainingLabel} onPrimary={begin}/>;
  }
  const missed = windowStatus === "missed";
  const canStart = windowStatus === "open" && (canStartSelected || primary?.id === o.id || sessionDraft);
  return <SessionDetails session={o} activity={sessionDraft} back={backFromDay}
    status={missed ? "训练周已结束 · 未完成" : windowStatus === "upcoming" ? "该训练周尚未开始" : undefined}
    footer={canStart ? <Button onClick={() => begin(o)}>{trainingLabel}</Button> : null}
    dateChoices={day.length > 1 && <Choices
      label="当日场次" items={day.map((v,i) => [v.id,i+1+". "+t(v.name)])}
      value={o.id} onChange={chosen => patch({chosen})}/>}
    onToggle={sessionDraft || missed ? undefined : toggleSupplement}
    onView={exercise => go("exercise", {
      exerciseId:exercise.id, detailReturn:"sessionDay", back:exercise.muscle === "Back",
      chosen:o.id,tutorialFailed:false,
    })}
    onSwap={missed ? undefined : id => go("swap", {
      chosen:o.id, swapExerciseId:id, swapId:null, swapFilters:{}, swapFilterPanel:null,
      fromTraining:false,
    })}/>;
}

function Swap({ s, u, go, patch, mutate, session, snapshot }) {
  const profile = activeProfile(s);
  const inWorkout = u.fromTraining === true;
  const workout = inWorkout && s.draft?.occurrenceId === session.id ? s.draft : null;
  const nextRoute = inWorkout ? "training" : "sessionDay";
  const activeExercise = workout?.exercises.find(exercise => exercise.id === (u.swapExerciseId || session.exercises[0]));
  const canReplace = inWorkout ? !!activeExercise?.sets.every(set => !set.done) : pending(s,session);
  function save(old,selected) {
    mutate(next => {
      if (!inWorkout) {
        const scheduled = next.sessions.find(item => item.id === session.id);
        if (scheduled && pending(next,scheduled) && !scheduled.exercises.includes(selected.id))
          scheduled.exercises = scheduled.exercises.map(id => id === old ? selected.id : id);
        return;
      }
      const draft = next.draft;
      if (draft?.occurrenceId !== session.id) return;
      const index = draft.exercises.findIndex(e => e.id === old);
      if (index < 0 || draft.exercises[index].sets.some(set => set.done) ||
          draft.exercises.some(exercise => exercise.id === selected.id)) return;
      const replacement = E.newExercise(next, selected.id);
      const set = replacement.sets[0];
      if (selected.kind !== "time" && !E.latest(next, selected.id)) set.reps = session.reps || 12;
      replacement.sets = draft.exercises[index].sets.map(() => ({ ...set }));
      draft.exercises[index] = replacement;
      draft.requirements = draft.requirements.map(r => r.id === old ? { ...r, id: selected.id } : r);
    });
    go(nextRoute, {
      date: session.date, fromTraining: false, toast:"动作已替换",
    });
  }

  return <ExerciseSwap {...{u,go,patch,session,profile,workout,canReplace,snapshot}}
    detailReturn="swap" back={() => go(nextRoute,{fromTraining:false})} onConfirm={save}/>;
}

export function Change({ s, u, go, patch, mutate, snapshot }) {
  const session = (s.sessions || []).find(o => o.id === u.chosen);
  if (!session) return <Page title="训练安排" back={() => go("home")}/>;
  if (u.route === "swap") return <Swap {...{s,u,go,patch,mutate,session,snapshot}}/>;

  const targets = changeTargets(s, session, u.later).filter(item => item.id !== s.draft?.occurrenceId);
  const offset = u.newDate ? Math.round((Date.parse(u.newDate) - Date.parse(session.date)) / 86400000) : 0;
  const collisions = !offset ? [] : targets.flatMap(target => {
    const date = E.addDays(target.date, offset);
    return s.sessions.filter(item => item.date === date && !targets.some(t => t.id === item.id));
  });
  function save() {
    if (!targets.length || !offset || u.newDate < E.today() || !pending(s,session)) return;
    if (collisions.length && !u.moveConfirm) {
      patch({moveConfirm:true});
      return;
    }
    mutate(next => {
      for (const item of next.sessions.filter(item => targets.some(t => t.id === item.id))) {
        const period = periodForDate(next, item.date);
        if (period) item.movedFromCycle ??= period.start;
        item.date = E.addDays(item.date, offset);
      }
    });
    go("calendar", {
      date: u.newDate, calendarView: "day", chosen: null, weekStart: null,
      toast: "训练日已更新",
    });
  }
  return (
    <Page title="调整训练日" back={() => go("calendar")}
      footer={<>
        <MoveSummary {...{s,targets,offset,collisions}} o={session} confirm={u.moveConfirm}/>
        <Button disabled={!offset || !targets.length || u.newDate < E.today()} onClick={save}>
          {u.moveConfirm ? "确认同日安排" : "保存改期"}
        </Button>
      </>}>
      <MoveCalendar s={s} session={session} selected={u.newDate || session.date}
        onSelect={newDate => patch({newDate,moveConfirm:false})}/>
      <Scope value={!!u.later} onChange={later => patch({later,moveConfirm:false})}/>
    </Page>
  );
}
