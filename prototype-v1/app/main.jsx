/** @jsx localizedElement */
import {
  localizedElement,
  useLanguage,
  setLanguage,
  getLanguage,
  translate,
} from "./i18n.js";
import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import { BodyWheels } from "./pages/onboarding/BodyWheels.jsx";
import { createRoot } from "react-dom/client";
import * as E from "./engine.js";
import { annotation } from "./annotations.js";
import { currentScreenId, reviewKey } from "./review-state.js";
import {
  Icon,
  Human,
  Lifter,
  Calendar,
  WeekCalendar,
  CycleCalendar,
} from "./visuals.jsx";
import {saveArrangement} from "./pages/calendar/arrangement-data.js";
import { ArrangementEditor } from "./pages/calendar/ArrangementEditor.jsx";
import {deleteRecordedExercise} from "./pages/calendar/delete-exercise.js";
import {JournalCard} from "./pages/calendar/JournalCard.jsx";
import {RecordedMovement} from "./pages/calendar/RecordedMovement.jsx";
import { DayExercises } from "./pages/calendar/DayExercises.jsx";
import { orderedDayRecords } from "./pages/calendar/calendar-data.js";
import { PlanningCalendar } from "./pages/calendar/PlanningCalendar.jsx";
import INVENTORY from "./inventory.json";
import { StatisticsPage } from "./pages/stats/StatisticsPage.jsx";
import { bodyRecords, saveBodyRecord } from "./pages/stats/stats-data.js";
import {PlanEditorActions} from "./pages/plan/PlanEditorActions.jsx";
import {PlanDeleteDialog} from "./pages/plan/PlanDeleteDialog.jsx";
import { PersonalPlanDetail } from "./pages/plan/PersonalPlanDetail.jsx";
import { LibraryGroups } from "./pages/library/LibraryGroups.jsx";
import {ProgramSelection,WeekdayChoices,ChangeScope} from "./pages/programs/ScheduleForms.jsx";
import {ProgramFilterBar, FilterFeedback} from "./pages/home/OfficialProgramList.jsx";
import {officialResults} from "./pages/home/program-filters.js";
import { fixture } from "./scenarios.js";
import {buildCycle,launchEntry,migrateSchedules,sessionWindow,trainingDaySessions} from "./pages/cycle/model.js";
import {Setup} from "./pages/cycle/Setup.jsx";
import {Training,Change} from "./pages/cycle/Training.jsx";
import {focusReviewSection} from "./pages/cycle/timeline-position.js";
import {Discover} from "./pages/cycle/Discover.jsx";
import {MovementDetail} from "./pages/library/MovementDetail.jsx";
import {WorkoutAddIcon,WorkoutCheck,WorkoutMasthead,WorkoutMovementHeading,WorkoutSetField,WorkoutStatus} from "./pages/workout/WorkoutVisuals.jsx";
import {CalendarHub, CalendarSchedule} from "./pages/cycle/Calendar.jsx";
import {Preferences,reminderTime} from "./pages/settings/Preferences.jsx";
import {SessionHeatmap} from "./pages/cycle/SessionHeatmap.jsx";
import {WorkoutSummary,plannedWorkoutSets} from "./pages/cycle/WorkoutSummary.jsx";
import {cycleFixture,flowId} from "./pages/cycle/review.js";
const STORAGE = "form-strength-prototype-v1";
const fmtDate = (d) =>
  new Date(d + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
const Btn = ({ children, onClick, kind = "", disabled = false, ...p }) => (
  <button
    className={"btn " + kind}
    onClick={onClick}
    disabled={disabled}
    {...p}
  >
    {children}
  </button>
);
const Top = ({ title, back, onRight, right }) => (
  <div className="top">
    {back && (
      <button className="back" aria-label="Back" onClick={back}>
        <Icon name="back" size={16} />
      </button>
    )}
    <h2>{title}</h2>
    {right && (
      <button className="top-link" onClick={onRight}>
        {right}
      </button>
    )}
  </div>
);
const Field = ({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
  ...props
}) => (
  <label className="field">
    <span>{label}</span>
    <input
      className="input"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      type={type}
      placeholder={placeholder}
      {...props}
    />
  </label>
);
const Empty = ({ title, text, action, onClick, icon = "workout" }) => (
  <div className="empty">
    <div className="empty-icon">
      <Icon name={icon} size={24} />
    </div>
    <h3>{title}</h3>
    <p>{text}</p>
    {action && <Btn onClick={onClick}>{action}</Btn>}
  </div>
);
const ErrorText = ({ text }) =>
  text ? (
    <div className="error" role="alert">
      {text}
    </div>
  ) : null;
const Caption = () => (
  <div className="demo-badge">DEMO CONTENT · NOT A TRAINING PRESCRIPTION</div>
);
function App({ snapshot = null, embed = false }) {
  const language = useLanguage();
  const initial = useRef(snapshot ? fixture(snapshot) : null);
  const [s, setS] = useState(() => {
    if (initial.current) return initial.current.s;
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE));
      if (d?.version === 1) {
        const missing = E.incompleteOnboardingStep(d.profile);
        if (d.onboarded && !d.loggedIn && missing) {
          d.onboarded = false;
          d.step = missing;
        }
        if (d.step > 6) {
          d.step = missing || 6;
          d.onboarded = !missing;
        }
        // A workout belongs to the current app process. Ignore legacy persisted sessions.
        d.draft = null; d.loggedIn=true; d.onboarded=true;
        d.unit ||= "lb";
        d.profile.bodyUnit = d.unit;
        E.reconcileCycle(d, Object.keys(d.cycles || {})[0]);
        migrateSchedules(d);
        return d;
      }
    } catch {}
    return {...E.blank(),loggedIn:true,onboarded:true,unit:"kg"};
  });
  const baseUI = {
    route: "home",
    programFilter: "all",
    planId: "full",
    exerciseId: "squat",
    exerciseIndex: 0,
    exerciseCollapsed: false,
    search: "",
    muscle: "All muscles",
    equipment: "All equipment",
    selected: [],
    source: "home",
    returnRoute: "home",
    detailReturn: "library",
    sheet: null,
    error: "",
    toast: "",
    month: E.today().slice(0,7),
    date: E.today(),
    calendarView: "records",
    calendarPeriod: "month",
    calendarSection: "calendar",
    agendaDate: E.today(),
    range: "week",
    back: false,
    statsExercise: "",
    playing: true,
    tutorialFailed: false,
    formName: "",
    editorIds: [],
    editingId: null,
    historyId: null,
    historyEdit: null,
    email: "",
    password: "",
    rest: 0,
    restChoice: 90,
    step: null,
    showDemo: false,
    purchaseFrom: "detail",
    catalog: true,
  };
  const [u, setU] = useState(() => ({
    ...baseUI,
    ...(initial.current?.u || launchEntry(s)),
  }));
  useEffect(() => {
    let previous = E.today();
    const refresh = () => {
      const current = E.today();
      if(current === previous) return;
      const old = previous; previous = current;
      const state = ref.current;
      const draft = state.draft;
      const scheduled = state.sessions?.find(session => session.id === draft?.occurrenceId);
      const expired = scheduled && sessionWindow(state,scheduled,current) === "missed" && !saveBusy.current;
      if (expired) setS(next => next.draft?.id === draft.id ? {...next,draft:null} : next);
      setU(v => ({...v, date: v.date === old ? current : v.date,
        agendaDate: v.agendaDate === old ? current : v.agendaDate,
        month: v.date === old && v.month === old.slice(0,7) ? current.slice(0,7) : v.month,
        ...(expired && (["training","finish"].includes(v.route) ||
          v.route === "swap" && v.fromTraining ||
          v.route === "library" && v.source === "training" ||
          v.route === "exercise" && (v.detailReturn === "training" || v.detailReturn === "swap" && v.fromTraining))
          ? {route:"home",sheet:null,workoutReturn:null,dayReturn:null,fromTraining:false,
             toast:"训练周已结束，本场标记为未完成。"} : {}),
      }));
    };
    const timer = setInterval(refresh, 1000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)};
  }, []);
  const reviewSession = useRef(null);
  const [reviewSelection, setReviewSelection] = useState(null);
  const activeScreenId =
    reviewSelection?.key === reviewKey(s, u)
      ? reviewSelection.id
      : flowId(s,u) || currentScreenId(s, u);
  function openReviewState(id) {
    const screen = INVENTORY.find(row => row.ID === id);
    if (!screen) return;
    if (!reviewSession.current)
      reviewSession.current = { s: E.clone(s), u: E.clone(u) };
    const f = fixture(id);
    const nextUI = { ...baseUI, ...f.u };
    setReviewSelection({ id, key: reviewKey(f.s, nextUI) });
    setS(f.s);
    setU({...nextUI,reviewInstance:crypto.randomUUID(),reviewFocus:id === "P21-18" ? undefined : screen["画板定位"]});
  }
  function resumeReviewSession() {
    if (!reviewSession.current) return;
    const saved = reviewSession.current;
    reviewSession.current = null;
    setReviewSelection(null);
    setS(saved.s);
    setU(saved.u);
  }
  const directNote=INVENTORY.find(row=>row.ID===activeScreenId);
  const reviewNote = {
    ...annotation(s, u),
    ...(directNote && (/^P2/.test(activeScreenId)||/^P07-(01|13|1[6-9]|2[0-3])$/.test(activeScreenId))?{route:u.route,sheet:u.sheet,title:directNote.页面或状态,purpose:directNote.入口,actions:[directNote.主要操作与出口],rules:[directNote.依据],state:"",reference:"产品需求文档 V2 · 健身房四周计划"}:{}),
    id: activeScreenId,
    movementSource: ["P21-07","P07-23"].includes(activeScreenId) ? flowId(s, {...u, route: u.detailReturn}) : undefined,
    settingsOrigin: u.route === "planSettings" ? flowId(s,{...u,route:"home"}) : undefined,
    previewSwap: u.previewPanel === "swap" && (u.route === "preview" || u.detailReturn === "preview"),
    reviewing: !!reviewSession.current,
    controls: {member:s.member,failSave:!!s.failSave,loginFail:!!s.loginFail,failPlan:!!s.failPlan},
  };
  const reviewNoteJSON = JSON.stringify(reviewNote);
  useEffect(() => {
    if (!embed || window.parent === window) return;
    const send = () =>
      window.parent.postMessage(
        { type: "form-review-context", payload: JSON.parse(reviewNoteJSON) },
        "*",
      );
    const receive = (event) => {
      if(event.source===window.parent && event.data?.type==='form-demo-control') {
        const {action,value}=event.data;
        if(['member','failSave','loginFail','failPlan'].includes(action)) {
          if(action==='member' && !['free','pro','expired'].includes(value)) return;
          mutate(x=>{x[action]=action==='member'?value:!!value});
        }
        if(action==='reset' && ['new','free11','free12','pro','expired','history'].includes(value)) {const f=cycleFixture(value==="new"?"P20-01":"P23-01");f.s.member=value==="pro"?"pro":"free";setS(f.s);setU({...baseUI,...launchEntry(f.s)});}
      }

      if (
        event.source === window.parent &&
        event.data?.type === "form-review-request"
      )
        send();
      if (
        event.source === window.parent &&
        event.data?.type === "form-review-navigate"
      )
        openReviewState(event.data.id);
      if (
        event.source === window.parent &&
        event.data?.type === "form-review-resume"
      )
        resumeReviewSession();
    };
    window.addEventListener("message", receive);
    send();
    return () => window.removeEventListener("message", receive);
  }, [embed, reviewNoteJSON, s, u]);
  const ref = useRef(s);
  ref.current = s;
  const saveBusy = useRef(false);
  const phoneRef = useRef(null);
  const positions = useRef({});
  const planPosition = useRef(null);
  const scrollKey = u.route === "setup" ? "setup:"+u.stage :
    u.route === "preferences" ? `preferences:${u.settingsSection || "home"}` :
    u.route === "calendar" ? `calendar:${u.calendarSection}:${u.calendarPeriod}` :
    u.route === "discover" ? `discover:${u.discoverTab || "official"}` :
    u.route === "officialDetail" ? `officialDetail:${u.planId}` :
    u.route === "training" ? `training:${s.draft?.id || ""}` :
    u.route === "sessionDay" ? `sessionDay:${u.date}` : u.route === "preview" && u.previewPanel
      ? `preview:${u.previewPanel}:${u.expandedDate}` : u.route;
  useLayoutEffect(() => {
    const el = phoneRef.current?.querySelector(".screen");
    const top = positions.current[scrollKey] || 0;
    if (el) el.scrollTop = top;
    if (el && u.route==="home" && u.movedSessionId) {
      const moved=[...el.querySelectorAll("[data-session-id]")].find(n=>n.dataset.sessionId===u.movedSessionId);
      if (moved) {
        const row=moved.getBoundingClientRect(), view=el.getBoundingClientRect();
        if (row.top<view.top || row.bottom>view.bottom-110) el.scrollTop+=row.top-view.top-el.clientHeight/3;
      }
      setU(prev=>({...prev,movedSessionId:null}));
    }
    if (el && top && (u.route==="library" || u.route==="arrangement")) {
      const frame=requestAnimationFrame(()=>{el.scrollTop=top});
      return ()=>cancelAnimationFrame(frame);
    }
  }, [scrollKey]);
  useLayoutEffect(() => {
    if (u.reviewInstance && phoneRef.current)
      focusReviewSection(phoneRef.current,u.reviewFocus);
  }, [u.reviewInstance]);
  const patch = (o) => setU((v) => ({ ...v, ...o }));
  const mutate = (fn) =>
    setS((prev) => {
      const next = E.clone(prev);
      fn(next);
      return next;
    });
  const toast = (t) => patch({ toast: t });
  const go = (route, extra = {}) => {
    const scroller = phoneRef.current?.querySelector(".screen");
    if (scroller) positions.current[scrollKey] = scroller.scrollTop;
    if (route === "swap" && u.route !== "exercise") positions.current.swap = 0;
    if (route === "preview" && extra.previewPanel === "swap")
      positions.current[`preview:swap:${u.expandedDate}`] = 0;
    if (route === "exercise") positions.current.exercise = 0;
    if (route === "stats") {
      route = "calendar";
      extra = {calendarSection:"statistics", ...extra};
    }
    if (route === "calendar" && extra.date) extra = {
      calendarSection:"calendar", calendarPeriod:"month", ...extra, month:extra.date.slice(0,7),
    };
    if (route === "preferences" && ["home","calendar"].includes(u.route))
      extra = {preferencesReturn:u.route,settingsSection:null,...extra};
    if (route === "detail" && extra.planId && extra.fromAgenda === undefined) {
      extra = {...extra, fromAgenda: false};
    }
    if (route === "onboard" && extra.editProfile) extra={...extra,profileDraft:E.clone(s.profile),draftUnit:s.unit,profileReturn:u.route};
    const targetPlan = extra.planId || u.planId;
    if (route === "detail" && s.cycles?.[targetPlan])
      mutate((x) => E.reconcileCycle(x, targetPlan));
    patch({ route, sheet: null, error: "", cycleWeightEditor:null,
      ...(route === "planSettings" ? {settingsTouched:false,settingsDetailsOpen:false} : {}),
      ...(["home", "personalPlans"].includes(route) ? {libraryCreatedId:null} : {}), ...extra });
  };
  const home = () => go("home", {fromAgenda:false});
  const workoutView = useRef(null);
  function minimizeWorkout() {
    workoutView.current = {exerciseIndex:u.exerciseIndex, exerciseCollapsed:u.exerciseCollapsed};
    home();
  }
  function returnToWorkout(extra = {}) {
    go("training", {...workoutView.current, planId:s.draft?.planId, ...extra});
  }
  function exitWorkout() {
    const origin = u.workoutReturn;
    workoutView.current = null;
    mutate(next => { next.draft = null; });
    go(origin?.route || "home", {
      fromAgenda:false, ...(origin?.route === "calendar" && {date:origin.date}),
      ...(origin?.route === "discover" && {discoverTab:"mine"}),
      ...(origin?.planId && {planId:origin.planId}),
      rest:0, exerciseIndex:0, exerciseCollapsed:false, workoutReturn:null,
      fromTraining:false, swapExerciseId:null, swapId:null, swapFilters:{},
      swapFilterPanel:null, toast:"",
    });
    delete positions.current[scrollKey];
  }
  const nav = (route) => go(route);
  useEffect(() => {
    if (snapshot || reviewSession.current) return;
    try {
      const {draft, ...savedData} = s;
      localStorage.setItem(STORAGE, JSON.stringify(savedData));
    } catch {
      if (!s.storageError)
        mutate((x) => {
          x.storageError = true;
        });
    }
  }, [s]);
  useEffect(() => {
    if (snapshot || !u.toast) return;
    if (u.toast === "Plan saved") phoneRef.current?.querySelector(".plan-saved-toast")?.scrollIntoView({block:"center",behavior:"instant"});
    const t = setTimeout(() => patch({ toast: "" }), u.toast === "Plan saved" ? 3500 : 2600);
    return () => clearTimeout(t);
  }, [u.toast]);
  useEffect(() => {
    if (snapshot) return;
    const sync=()=>{
      if(!ref.current.draft)return;
      const next=E.clone(ref.current.draft);E.syncWorkoutElapsed(next);
      if(next.elapsed!==ref.current.draft.elapsed||next.startedAt!==ref.current.draft.startedAt)
        mutate(x=>E.syncWorkoutElapsed(x.draft));
    };
    sync();
    const timer=setInterval(sync,1000);
    window.addEventListener("focus",sync);
    window.addEventListener("pageshow",sync);
    document.addEventListener("visibilitychange",sync);
    return ()=>{clearInterval(timer);window.removeEventListener("focus",sync);window.removeEventListener("pageshow",sync);document.removeEventListener("visibilitychange",sync);};
  }, [snapshot,s.draft?.id]);
  useEffect(() => {
    if (snapshot) return;
    window.__FORM__ = {
      getState: () => ref.current,
      getUI: () => u,
      reset: (kind) => {
        const next = E.seeded(kind);
        setS(next);
        setU({ ...baseUI, ...launchEntry(next) });
      },
      openState: (id) => {
        const f = fixture(id);
        setS(f.s);
        setU({ ...baseUI, ...f.u,reviewInstance:crypto.randomUUID() });
      },
    };
  }, [u, s]);
  const occurrenceDate = u.fromAgenda ? u.programDate : u.date;
  const plan = (E.official(u.planId) && u.route === "detail" && u.fromAgenda ? E.scheduledPlan(s,u.planId,occurrenceDate) : E.planOf(s,u.planId)) || E.OFFICIAL[0];
  const planToDelete = u.sheet === "deletePlan" && s.plans.find(p => p.id === (u.editingId || u.planId));
  function confirmPlanDeletion() {
    mutate(next => {
      next.plans = next.plans.filter(item => item.id !== planToDelete.id);
      if (next.pending === planToDelete.id) next.pending = null;
    });
    openPersonalPlanList();
  }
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
  }
  const draft = s.draft;
  const restDuration = s.restSeconds ?? 90;
  function restDurationButton(label) {
    return <button className="rest-duration-link" aria-label="设置组间休息时长" onClick={() => patch({sheet:"restSettings", restChoice:restDuration})}>{label}</button>;
  }
  const current = draft?.exercises[u.exerciseIndex] || draft?.exercises[0];
  const officialTemplate=(s.sessions||[]).find(o=>o.id===s.draft?.occurrenceId)?.template;
  const locked = (officialTemplate&&!E.allowed(s,E.planOf(s,officialTemplate))) ||
    !!draft &&
    E.official(draft.planId) &&
    !E.OFFICIAL.find((p) => p.id === draft.planId)?.free &&
    s.member !== "pro";
  const count = E.completed(draft);
  const hist = s.history.find((h) => h.id === u.historyId) || s.history.at(-1);
  function begin(p, workoutReturn = null) {
    const fromDiscover = E.official(p.id) && ["discover","officialDetail"].includes(workoutReturn?.route);
    const saveNotice = u.libraryCreatedId === p.id ? {toast:"Plan saved",libraryCreatedId:null} : {};
    if (s.draft) {
      returnToWorkout({...saveNotice, toast:"已有训练进行中，已返回本次训练"});
      return;
    }
    if (!E.allowed(s, p)) {
      go("pro", { purchaseFrom: fromDiscover ? workoutReturn.route : "detail", planId: p.id });
      return;
    }
    mutate((x) => {
      if (!fromDiscover) E.reconcileCycle(x, p.id);
      if (E.start(x, p).ok && fromDiscover) {
        Object.assign(x.draft, {source:"官方计划", cycleId:null});
      }
    });
    go("training", { exerciseIndex: 0, rest: 0, exerciseCollapsed: false, ...saveNotice,
      workoutReturn });
  }
  function openLibrary(source = "home", returnRoute = "home") {
    go("library", {
      libraryFilters: {},
      source,
      returnRoute,
      selected: source === "editor" ? [...u.editorIds] : source === "training" ? (s.draft?.exercises||[]).map(e=>e.id) : [],
      search: "",
      muscle: "All muscles",
      equipment: "All equipment",
    });
  }
  function submitPlan(startNow = false) {
    let result;
    const next = E.clone(s);
    if (u.editingId) {
      if (
        !u.formName.trim() ||
        u.formName.trim().length > 40 ||
        !u.editorIds.length
      ) {
        patch({
          error: "Add a name (1–40 characters) and at least one exercise.",
        });
        return;
      }
      if (next.failPlan) {
        patch({
          error: "Could not save. Your changes are still here. Try again.",
        });
        return;
      }
      const p = next.plans.find((p) => p.id === u.editingId);
      p.name = u.formName.trim();
      p.exercises = [...u.editorIds];
      result = { ok: true, id: p.id };
    } else result = E.createPlan(next, u.formName, u.editorIds);
    if (result.error) {
      patch({
        sheet: result.error === "limit" ? "limit" : null,
        error:
          result.error === "validation"
            ? "Add a name (1–40 characters) and at least one exercise."
            : "Could not save. Your choices are kept. Try again.",
      });
      return;
    }
    if (startNow === true) {
      if (next.draft) {
        setS(next);
        returnToWorkout({toast:"计划已保存，先继续当前训练"});
        return;
      }
      E.start(next, next.plans.find(p => p.id === result.id));
      setS(next);
      go("training", { planId: result.id, exerciseIndex: 0, rest: 0, exerciseCollapsed: false, toast:"Plan saved",
        workoutReturn:u.personalPlanReturn === "discover" ? {route:"detail",planId:result.id} : null });
      return;
    }
    setS(next);
    if (u.personalPlanReturn === "discover" && !u.editingId) {
      return go("discover", {discoverTab:"mine", toast:"个人计划已保存"});
    }
    go("detail", { planId: result.id });
    toast("Plan saved");
  }
  function addSelected(target) {
    if (!u.selected.length) return;
    if (target === "new") {
      patch({ sheet: "newTarget", formName: "", error: "" });
      return;
    }
    if (target === "draft") {
      const ids=u.selected.filter(id=>!s.draft.exercises.some(e=>e.id===id));
      if (!ids.length) return;
      mutate(x=>E.append(x,ids,"draft"));
      go("training",{exerciseIndex:s.draft.exercises.length,exerciseCollapsed:false});
      toast("Added to this workout only");
      return;
    }
    mutate((x) => E.append(x, u.selected, target));
    go("detail", { planId: target });
    toast("Exercises added");
  }
  function saveWorkout() {
    if (saveBusy.current) return;
    const next = E.clone(ref.current);
    const scheduled = next.sessions?.find(session => session.id === next.draft?.occurrenceId);
    if (scheduled && sessionWindow(next,scheduled) === "missed") {
      exitWorkout();
      toast("训练周已结束，本场标记为未完成。");
      return;
    }
    if (!E.workoutComplete(next.draft)) {
      patch({ sheet: "confirmExitWorkout" });
      return;
    }
    const planned = plannedWorkoutSets(next.draft);
    const result = E.save(next);
    if (result.error === "empty" || result.error === "incomplete") {
      patch({ sheet: "confirmExitWorkout" });
      return;
    }
    if (result.error === "login") {
      patch({ sheet: "login" });
      return;
    }
    if (result.error === "network") {
      patch({ sheet: "saveFailed" });
      return;
    }
    saveBusy.current = true;
    patch({ sheet: "saving" });
    setTimeout(
      () => {
        setS(next);
        saveBusy.current = false;
        go("journal", { historyId: result.id, journal: "", summaryPlan:planned });
      },
      snapshot ? 0 : 450,
    );
  }
  function doLogin() {
    if (s.loginFail) {
      patch({
        error: "Unable to sign in. Your details are safe. Please try again.",
      });
      return;
    }
    const next = E.clone(s);
    next.loggedIn = true;
    if (u.route === "auth") {
      setS(next);
      go("home");
      return;
    }
    const planned = plannedWorkoutSets(next.draft);
    const r = E.save(next);
    setS(next);
    if (r.ok) go("journal", { historyId: r.id, journal: "", summaryPlan:planned });
    else
      patch({ sheet: r.error === "network" ? "saveFailed" : null, error: "" });
  }
  function toggleWorkoutPause() {
    mutate(x => {
      const d = x.draft;
      const now = Date.now();
      if (d.pausedAt != null) {
        const gap = now - d.pausedAt;
        d.startedAt += gap;
        if (d.breakTimer?.end) d.breakTimer.end += gap;
        delete d.pausedAt;
      } else {
        E.syncWorkoutElapsed(d, now);
        d.pausedAt = now;
      }
    });
  }
  function toggleSet(i) {
    if (locked) return;
    const t = current.sets[i];
    const was = t.done;
    if (!was && !E.validSet(t, E.ex(current.id).kind)) return;
    mutate(x => {
      const d = x.draft;
      d.exercises[u.exerciseIndex].sets[i].done = !was;
      if (was) {
        if (d.breakTimer?.owner === current.id + ':' + i) delete d.breakTimer;
      } else {
        const more = current.id !== d.warmupId && current.id !== d.cooldownId &&
          d.exercises.some(e => e.id !== d.warmupId && e.id !== d.cooldownId && !e.skipped && e.sets.some(set => !set.done));
        d.breakTimer = more
          ? { owner: current.id + ':' + i, end: Date.now() + restDuration * 1000 }
          : null;
      }
    });
  }
  function updateSet(i, key, value) {
    if (locked) return;
    const nonNegative = Number(value) < 0 ? 0 : value;
    mutate((x) => {
      const t = x.draft.exercises[u.exerciseIndex].sets[i];
      t[key] = key === "weight" ? E.toKg(nonNegative, x.unit) : nonNegative;
      t.done = false;
    });
  }
  function removeSet(i) {
    if (locked) return;
    if (current.sets[i].done) {
      patch({ sheet: "deleteSet", removeIndex: i });
      return;
    }
    mutate((x) => x.draft.exercises[u.exerciseIndex].sets.splice(i, 1));
  }
  const metric = (a, b, c) => (
    <div className="metric">
      <div>
        <strong>{a[0]}</strong>
        <small>{a[1]}</small>
      </div>
      <div>
        <strong>{b[0]}</strong>
        <small>{b[1]}</small>
      </div>
      {c && (
        <div>
          <strong>{c[0]}</strong>
          <small>{c[1]}</small>
        </div>
      )}
    </div>
  );
  const title = (eyebrow, name, sub) => (
    <div className="title-block">
      <div className="overline" style={{ marginBottom: 9 }}>
        {eyebrow}
      </div>
      <h1>{name}</h1>
      {sub && <p className="sub">{sub}</p>}
    </div>
  );
  function planCard(p, hero = false) {
    return hero ? (
      <button
        className="hero-plan"
        onClick={() => go("detail", { planId: p.id, date:E.today(), fromToday:false })}
      >
        <span className="pill dark">FREE PROGRAM</span>
        <div className="hero-art">
          <Human />
        </div>
        <h2>
          Full Body
          <br />
          Foundations
        </h2>
        <div className="hero-bottom">
          <span>{p.exercises.length} exercises</span>
          <span>·</span>
          <span>~{p.minutes} min</span>
        </div>
        <span className="arrow">
          <Icon size={16} />
        </span>
      </button>
    ) : (
      <button
        className="plan-row"
        onClick={() => go("detail", { planId: p.id, date:E.today(), fromToday:false })}
      >
        <div className="thumb">
          <Human back={p.id === "upper"} />
        </div>
        <div className="grow">
          {E.official(p.id) && (p.free || s.member !== "pro") && <span className={"pill " + (!p.free ? "gold" : "")}>
            {p.free ? "FREE" : "PRO"}
          </span>}
          <h3>{p.name}</h3>
          <div className="sub">
            {p.exercises.length} exercises{" "}
            {p.minutes ? " · ~" + p.minutes + " min" : ""}
            {E.progress(s, p.id) > 0 ? " · ✓ Checked in" : ""}
          </div>
        </div>
        <Icon name="arrow" size={16} />
      </button>
    );
  }
  function requestReminderPermission(){
    if(!reviewSession.current && typeof Notification!=="undefined" && Notification.permission==="default") Notification.requestPermission().catch(()=>{});
  }
  useEffect(()=>{
    if(snapshot || (!s.notifications && !s.profile.reminders) || reviewSession.current)return;
    function check(){
      const d=ref.current, now=new Date(), date=E.localDate(now);
      const time=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
      if(time!==reminderTime(d) || d.remindedOn===date)return;
      const entry=d.calendarEntries?.[date];
      const planned = trainingDaySessions(d,date);
      const pendingOfficial = d.profile.reminders && E.OFFICIAL.some(p => d.profile.planReminders?.[p.id] !== false &&
        (planned.some(session => session.source !== "AI 定制" && session.template === p.id) ||
          E.cycleDates(d,p.id,date).includes(date) && !E.cycleCompleted(d,p.id).includes(date)));
      const pendingCycle = d.notifications && planned.some(session =>
        session.source === "AI 定制" && sessionWindow(d,session,date) === "open");
      if(entry?.type==="rest" || (!pendingOfficial && !pendingCycle))return;
      const message = "今天还有待练安排";
      mutate(x=>{x.remindedOn=date});toast(message);
      try{if(typeof Notification!=="undefined" && Notification.permission==="granted")new Notification("Liftbod",{body:message,tag:"liftbod-"+date})}catch{}
    }
    check();const timer=setInterval(check,15000);window.addEventListener("focus",check);
    return ()=>{clearInterval(timer);window.removeEventListener("focus",check)};
  },[snapshot,s.notifications,s.notifyTime,s.profile.reminders,s.profile.reminderTime]);
  function onboard() {
    const step = u.step ?? s.step;
    const p = (u.editProfile && u.profileDraft) || s.profile;
    const options = [
      [
        "Build muscle",
        "减脂",
        "Get stronger",
        "Improve muscle definition",
        "Maintain muscle and fitness",
      ],
      ["2 days", "3 days", "4 days", "5+ days", "Not sure yet"],
    ];
    const change = values => u.editProfile ? setU(v=>({...v,profileDraft:{...(v.profileDraft||s.profile),...values}})) : mutate(x=>Object.assign(x.profile,values));
    const update = (k,v) => change({[k]:v});
    const next = () => {
      if ((step === 1 && !p.goal) || (step === 2 && !p.frequency)) {
        patch({ error: "Choose an option to continue." });
        return;
      }
      if ((step === 3 && !p.sex) || (step === 6 && typeof p.reminders !== "boolean")) {
        patch({error:"请选择一项"});return;
      }
      if (
        step === 4 &&
        (!p.height ||
          !Number.isFinite(+p.height) ||
          +p.height < 60 ||
          +p.height > 260 ||
          !p.weight ||
          !Number.isFinite(+p.weight) ||
          +p.weight < 20 ||
          +p.weight > 400)
      ) {
        patch({ error: "Enter valid height and weight to continue." });
        return;
      }
      if (step === 5 && p.fat === "" && !p.fatUnknown) {
        patch({ error: "Enter your body fat or select I don’t know." });
        return;
      }
      if (step === 5 && p.fat !== "" && (+p.fat <= 0 || +p.fat >= 100)) {
        patch({
          error: "Enter a percentage greater than 0 and below 100, or skip.",
        });
        return;
      }
      patch({ error: "" });
      if (u.editProfile) {
        mutate(x => {
          const records = bodyRecords(x);
          const weightChanged = step === 4 && Number(p.weight) !== Number(x.profile.weight);
          x.profile = {...p};
          x.unit = u.draftUnit || x.unit;
          if (weightChanged || step === 5) {
            const date = weightChanged ? E.today() : p.bodyDate || E.today();
            const existing = records.find(record => record.date === date);
            x.bodyRecords ??= records;
            const saved = saveBodyRecord(x, {
              date,
              weightKg: weightChanged ? p.weight : existing?.weightKg,
              bodyFat: step === 5 ? p.fat : existing?.bodyFat,
            });
            if (!saved && step === 5 && p.fat === "" && existing?.weightKg === null) {
              x.bodyRecords = x.bodyRecords.filter(record => record.date !== date);
            }
            if (saved) x.profile.bodyDate = date;
          }
        });
        go(u.profileReturn||"settings",{editProfile:false,profileDraft:null});
        return;
      }
      if (step === 6) {
        const missing = E.incompleteOnboardingStep(p);
        if (missing) {
          patch({ step: missing, error: "Complete this step to continue." });
          return;
        }
        mutate((x) => {
          x.onboarded = true;
          x.step = 6;
        });
        go(s.loggedIn ? "home" : "auth");
        return;
      }
      mutate((x) => (x.step = step + 1));
      patch({ step: step + 1 });
    };
    if (step === 0)
      return (
        <>
          <div className="screen welcome">
            <div className="top">
              <div className="brand">
                <i />
                Liftbod
                <span
                  style={{
                    fontSize: 9,
                    letterSpacing: 2,
                    marginLeft: 7,
                    color: "var(--lb-secondary)",
                  }}
                >
                  STRENGTH JOURNAL
                </span>
              </div>
            </div>
            <div className="onboard-art">
              <Lifter playing={false} />
            </div>
            <h1>
              Your strength.
              <br />
              Your own pace.
            </h1>
            <p>
              A quieter space to train, keep your records, and see the work add
              up.
            </p>
            <div className="row" style={{ marginTop: 25, gap: 20 }}>
              <span className="tiny">01 &nbsp; TRAIN</span>
              <span className="tiny">02 &nbsp; RECORD</span>
              <span className="tiny">03 &nbsp; GROW</span>
            </div>
          </div>
          <div className="footer">
            <Btn
              onClick={() => {
                mutate((x) => (x.step = 1));
                patch({ step: 1 });
              }}
            >
              Make it yours <Icon size={16} />
            </Btn>
          </div>
        </>
      );
    return (
      <>
        <div className="screen">
          <Top
            title="A little about you"
            back={() => {
              if (u.editProfile) go(u.profileReturn||"settings",{editProfile:false,profileDraft:null});
              else {
                patch({ step: step - 1 });
                mutate((x) => (x.step = step - 1));
              }
            }}
          />
          <div className="row between">
            <span className="overline">YOUR PREFERENCES</span>
            <span className="onboarding-fraction">{step} / 6</span>
          </div>
          <div className="progress-line">
            <i style={{ width: step * 100 / 6 + "%" }} />
          </div>
          <h1>
            {
              [
                "",
                "你最想达到的训练目标是什么？",
                "Find your rhythm.",
                "你的性别是？",
                "Your starting point.",
                "Know your body fat?",
                "要开启训练提醒吗？",
              ][step]
            }
          </h1>
          <p className="sub" style={{ margin: "14px 0 27px" }}>
            {
              [
                "",
                "",
                "How many days would you like to train each week?",
                "",
                "Enter your height and weight to continue.",
                "No estimate needed. It’s okay not to know.",
                "只在有训练安排的当天提醒，可在设置中调整时间。",
              ][step]
            }
          </p>
          {step <= 2 &&
            options[step - 1].map((v, i) => (
              <button
                className={
                  "select-option " +
                  (p[step === 1 ? "goal" : "frequency"] === v ? "selected" : "")
                }
                key={v}
                onClick={() => update(step === 1 ? "goal" : "frequency", v)}
              >
                <span style={{ color: "var(--lb-secondary)", fontSize: 11 }}>0{i + 1}</span>
                {v}
                <span className="radio" />
              </button>
            ))}
          {(step === 3 || step === 6) && (step === 3 ? [["男","male"],["女","female"]] : [["开启提醒",true],["暂不开启",false]]).map(([label,value])=>{
            const key=step===3?"sex":"reminders";
            return <button key={label} className={"select-option "+(p[key]===value?"selected":"")} onClick={()=>{update(key,value);if(key==="reminders" && value) requestReminderPermission();}}>{label}<span className="radio"/></button>;
          })}
          {step === 4 && <BodyWheels profile={p} unit={u.editProfile?(u.draftUnit||s.unit):s.unit} update={update} setUnit={v=>u.editProfile?(patch({draftUnit:v}),update("bodyUnit",v)):mutate(x=>{x.unit=v;x.profile.bodyUnit=v})}/>}
          {step === 5 && (
            <>
              <Field
                label="Body fat · %"
                value={p.fat}
                type="number"
                onChange={(v) =>
                  change({fat:v,fatUnknown:false})
                }
                placeholder="Optional"
              />
              <Field
                label="Measured on"
                value={p.bodyDate}
                type="date"
                onChange={(v) => update("bodyDate", v)}
              />
              <button
                className={"select-option " + (p.fatUnknown ? "selected" : "")}
                onClick={() => {
                  change({fat:"",fatUnknown:true});
                  patch({ error: "" });
                }}
              >
                I don’t know / Add later <Icon size={16} />
              </button>
            </>
          )}
          <ErrorText text={u.error} />
        </div>
        <div className="footer">
          <Btn onClick={next}>
            {u.editProfile ? "Save preference" : "Continue"} <Icon size={16} />
          </Btn>

        </div>
      </>
    );
  }
  function homePage() {
    const today = E.today();
    const todayPlans = E.officialAgenda(s, today).get(today) || [];
    const filter = u.programFilter || "all";
    const {plans, muscles} = officialResults(s, filter);
    return (
      <>
        <div className="screen home-screen">
          <div className="home-utility">
            <h1 className="home-brand">Liftbod</h1>
            <div className="home-utility-actions">
              <button className="home-personal-entry" onClick={() => go("programSelect",{programIds:[]})}>
                <span>选择计划</span><Icon size={16} />
              </button>
              <button className="iconbtn" aria-label="Settings" onClick={() => go("settings")}>
                <Icon name="settings" />
              </button>
            </div>
          </div>
          {todayPlans.length > 0 && <section className="today-training" aria-label="Today's workout">
            <h2>Today's workout</h2>
            {todayPlans.map(p => {
              const sessions = s.history.filter(h => h.planId === p.id && h.date === today && !h.manual);
              if(draft?.planId === p.id && draft.date === today) sessions.push(draft);
              const total = p.exercises.length * p.sets;
              const done = sessions.reduce((best, session) => {
                const completed = p.exercises.reduce((sum, id) => {
                  const sets = session.exercises.find(e => e.id === id)?.sets || [];
                  return sum + Math.min(p.sets, sets.filter(set => set.done !== false && !set.warmup).length);
                }, 0);
                return Math.max(best, completed);
              }, 0);
              const percent = total ? Math.min(100, Math.round(done/total*100)) : 0;
              return <article key={p.id} className="scheduled-plan">
                <button className="today-training-card" onClick={() => draft?.planId === p.id ? returnToWorkout() : go("detail", {planId:p.id,date:today,programDate:today,fromAgenda:true,agendaDate:today,fromToday:true})}>
                <div className="today-training-thumb"><Human back={p.id === "upper"}/><span className="scheduled-plan-date">Today</span></div>
                <div className="today-training-content">
                  <div className="today-training-title"><strong>{p.name}</strong>{(p.free || s.member !== "pro") && <span className={"pill " + (p.free ? "" : "gold")}>{p.free ? "Free" : "Pro"}</span>}</div>
                  <p>{p.exercises.length} 个动作 · 约 {p.minutes} 分钟</p>
                  <div className="today-training-progress" role="progressbar" aria-label="本次安排训练完成进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><i style={{width:percent+"%"}}/><span>{percent}%</span></div>
                </div>
                <span className="today-training-open"><Icon size={16}/></span>
              </button></article>;
            })}
          </section>}
          <div className="home-sticky-controls">
            <div className="home-program-heading">
              <h2>Official programs</h2>
              <div className="home-utility-actions">
                <button className="home-personal-entry home-schedule-entry"
                  onClick={() => go("calendar", {calendarView:"schedule", agendaDate:E.today()})}>
                  View schedule
                </button>
                <button className="home-library-entry" aria-label="Exercise library" title="Exercise library"
                  onClick={() => openLibrary()}>
                  <Icon name="running" size={20} />
                </button>
              </div>
            </div>
            <ProgramFilterBar value={filter} onChange={programFilter => patch({programFilter})}/>
          </div>
          <FilterFeedback filter={filter} muscles={muscles} empty={!plans.length}
            onReset={() => patch({programFilter:"all"})}/>
          <div className="official-program-list official-group">
            {plans.map(p => <React.Fragment key={p.id}>{planCard(p)}</React.Fragment>)}
          </div>
        </div>
      </>
    );
  }
  function createPersonalPlan(personalPlanReturn = "personalPlans") {
    go("editor", {
      formName: "",
      editorIds: [],
      editingId: null,
      editorSorting: false,
      personalPlanReturn,
    });
  }
  function openPersonalPlanList() {
    if (u.personalPlanReturn === "discover") return go("discover", {discoverTab:"mine"});
    go("personalPlans");
  }
  function editPersonalPlan(p, personalPlanReturn = u.personalPlanReturn) {
    go("editor", {planId:p.id,editingId:p.id,formName:p.name,editorIds:[...p.exercises],
      editorSorting:false,personalPlanReturn});
  }
  function setOfficialPlanSaved(id, saved) {
    if (s.failPlan) return patch({error:"未能更新我的计划，请重试。"});
    mutate(next => {
      const ids = new Set(next.savedOfficialPlanIds);
      if (saved) ids.add(id);
      else ids.delete(id);
      next.savedOfficialPlanIds = [...ids];
    });
    patch({sheet:null,error:""});
  }
  function personalPlans() {
    const create = () => createPersonalPlan();
    return (
      <div className="screen personal-plans-screen">
        <Top title="My plans" back={home} />
        <div className="personal-plan-list">
          {s.plans.length ? (
            <>
              {s.plans.map(p => (
                <React.Fragment key={p.id}>{planCard(p)}</React.Fragment>
              ))}
              <Btn kind="secondary" onClick={create}>
                <Icon name="plus" size={16} /><span>Create a plan</span>
              </Btn>
            </>
          ) : (
            <Empty
              title="Make it your own."
              text="Pick the exercises you enjoy. Build a plan you’ll come back to."
              action="Create a plan"
              onClick={create}
            />
          )}
        </div>
      </div>
    );
  }
  function cycleSetup() {
    return (
      <>
        <h2>How often will you train?</h2>
        <p className="sub">
          Choose your weekly frequency. Your cycle starts today.
        </p>
        <h3 style={{ marginTop: 24 }}>{plan.name}</h3>
        <div className="frequency-options">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <button
              key={n}
              className={u.cycleFrequency === n ? "selected" : ""}
              onClick={() => patch({ cycleFrequency: n })}
            >
              {n}
            </button>
          ))}
        </div>
        <p className="sub">Sessions per week</p>
        <p className="notice">
          {getLanguage() === "zh"
            ? `多个官方计划共用训练日，每天轮流安排一份。本周期需完成${plan.target}个训练日。`
            : `Official plans rotate across available training days. Complete ${plan.target} training days this cycle.`}
        </p>

        <Btn
          onClick={() => {
            mutate((x) => E.createCycle(x, plan.id, u.cycleFrequency || 3));
            patch({ route: "detail", sheet: null, date: E.today() });
          }}
        >
          Generate cycle
        </Btn>
        <Btn
          kind="link"
          onClick={() =>
            patch({ sheet: null, planId: u.cycleOriginPlan || u.planId })
          }
        >
          Cancel
        </Btn>
      </>
    );
  }
  function detail() {
    const pending = E.futureDates(s,plan.id);
    const editable = !!u.fromAgenda && pending.includes(occurrenceDate);
    const isOff = E.official(plan.id),
      prog = E.progress(s, plan.id);
    if (!isOff) return <PersonalPlanDetail key={plan.id} plan={plan}
      onBack={openPersonalPlanList}
      onAdd={u.libraryCreatedId===plan.id ? ()=>go("library",{libraryFilters:{},source:"extendPlan",returnRoute:"detail",selected:[...plan.exercises]}) : undefined}
      onEdit={() => editPersonalPlan(plan)}
      onView={id => go("exercise", {exerciseId:id,detailReturn:"detail"})}
      onStart={ids => begin({...plan,exercises:[...ids]},
        u.personalPlanReturn === "discover" ? {route:"detail",planId:plan.id} : null)} />;
    return (
      <>
        <div className="screen">
          <div className="cycle-topline">
            <button className="back" aria-label="Back" onClick={()=>u.fromAgenda && !u.fromToday ? go("calendar",{calendarView:"schedule"}) : home()}>
              <Icon name="back" size={16} />
            </button>
            {isOff && E.allowed(s,plan) && s.cycles?.[plan.id] && (
              <small>
                {getLanguage() === "zh"
                  ? `一周${s.cycles[plan.id].frequency}练`
                  : `${s.cycles[plan.id].frequency} sessions / week`}{" "}
                <span>
                  ·{" "}
                  {Math.min(
                    E.cycleCompleted(s, plan.id).length,
                    s.cycles[plan.id].target,
                  )}
                  /{s.cycles[plan.id].target}
                </span>
              </small>
            )}
            {isOff && ((!plan.free && s.member !== "pro") || s.cycles?.[plan.id]) && (
              <button
                className={"iconbtn cycle-settings-entry" + ((!plan.free && s.member !== "pro") ? " cycle-pro-entry" : "")}
                aria-label={(plan.free || s.member === "pro") ? "Cycle settings" : "购买 Pro 会员"}
                onClick={() => (plan.free || s.member === "pro") ? patch({ sheet: "cycleSettings" }) : go("pro", {purchaseFrom:"detail"})}
              >
                {(plan.free || s.member === "pro") ? <Icon name="settings" size={20} /> : <Icon name="crown" className="lb-icon-control"/>}
              </button>
            )}
          </div>
          {isOff && E.allowed(s,plan) && s.cycles?.[plan.id] ? (
            <CycleCalendar
              key={s.cycles[plan.id].id}
              start={s.cycles[plan.id].start}
              date={u.fromAgenda ? u.programDate : u.date}
              revealSelected={u.fromAgenda}
              onDate={date => patch(u.fromAgenda ? {programDate:date} : {date})}
              trainingDates={E.cycleDates(s, plan.id)}
              completed={E.cycleCompleted(s, plan.id)}
            />
          ) : (
            E.allowed(s,plan) && <WeekCalendar
              date={u.date}
              onDate={(v) => patch({ date: v })}
              marked={[]}
            />
          )}
          <div className="plan-detail-heading">
            <div className="row between">
              <h1>{plan.name}</h1>
            </div>
            <p className="sub plan-volume">
              {plan.exercises.length} exercises <span>·</span>{" "}
              {isOff
                ? `${plan.sets} × ${plan.exercises.length}`
                : plan.exercises.reduce(
                    (n, id) => n + 1,
                    0,
                  )}{" "}
              sets
            </p>
          </div>
          {editable && <div className="program-date"><strong>{occurrenceDate}</strong><button className="tap-link" onClick={()=>patch({sheet:"moveOccurrence",moveDate:occurrenceDate,applyLater:false,error:""})}>改训练日</button></div>}
          {plan.exercises.map((id, i) => (
            <div className="session-action" key={id}><button
              className="exercise"
              style={{ width: "100%", textAlign: "left" }}
              key={id}
              onClick={() =>
                go("exercise", { exerciseId: id, detailReturn: "detail" })
              }
            >
              <div className="ex-icon">
                <Icon name="workout" />
              </div>
              <div className="grow">
                <h3>{E.ex(id).name}</h3>
                <div className="sub">
                  {isOff
                    ? plan.sets + " prescribed sets"
                    : 1 +
                      " sets · " +
                      (E.latest(s, id)
                        ? "Last saved workout"
                        : "No history yet")}{" "}
                  ·{" "}
                  {E.ex(id).muscle === "Back" && getLanguage() === "zh"
                    ? "背部"
                    : E.ex(id).muscle}
                </div>
              </div>
              <Icon size={16} />
            </button>
            {editable && <button className="tap-link" aria-label={"更换"+translate(E.ex(id).name)} onClick={()=>patch({sheet:"swapOccurrence",swapIndex:i,swapId:"",applyLater:false,error:""})}>更换</button>}</div>
          ))}
        </div>
        <div className="footer">
          <Btn onClick={() => {
            if (!E.allowed(s,plan)) go("pro",{purchaseFrom:"detail"});
            else if (!s.cycles?.[plan.id]) openScheduling([plan.id]);
            else if (editable && occurrenceDate === E.today()) begin(plan);
            else if (editable && u.fromAgenda) patch({sheet:"moveOccurrence",moveDate:E.today(),applyLater:false,error:""});
            else go("calendar",{calendarView:"schedule",agendaDate:editable ? occurrenceDate : pending[0] || E.today()});
          }}>
            {isOff && !plan.free && s.member !== "pro" && (
              <Icon name="lock" size={16} />
            )}
            {!E.allowed(s,plan)?"解锁并加入计划":s.cycles?.[plan.id]?(editable && occurrenceDate === E.today() ? "Start Workout" : editable && u.fromAgenda ? "改到今天" : "已加入 · 查看我的安排"):"加入训练计划"} <Icon size={16} />
          </Btn>
        </div>
      </>
    );
  }
  function editor() {
    const sorting = !!u.editorSorting && u.editorIds.length > 1;
    const finishSorting = () => patch({editorSorting:false});
    return (
      <>
        <div className="screen plan-editor-screen">
          <Top
            title={sorting ? "调整动作顺序" : u.editingId ? "Edit plan" : "Create a plan"}
            back={sorting ? finishSorting : () => u.editingId ? go("detail") : openPersonalPlanList()}
            right={sorting ? "完成" : "Save"} onRight={sorting ? finishSorting : submitPlan}
          />
          {!sorting && <Field
            label="Plan name"
            value={u.formName}
            onChange={(v) => patch({ formName: v })}
            placeholder="Enter plan name"
            maxLength={40}
          />}
          <PlanEditorActions ids={u.editorIds} state={s} sorting={sorting}
            onSort={() => patch({editorSorting:true})} onChange={ids=>patch({editorIds:ids})}/>
          {!sorting && <ErrorText text={u.error} />}
          {!sorting && u.editingId && (
            <>
              <div className="rule" />
              <Btn kind="link plan-delete-entry" onClick={() => patch({ sheet: "deletePlan", toast: "" })}>
                <Icon name="trash" className="lb-icon-inline"/>删除计划
              </Btn>
            </>
          )}
        </div>
        {!sorting && <div className={"footer editor-footer" + (u.editorIds.length ? " has-exercises" : "")}>
          <Btn onClick={() => openLibrary("editor", "editor")}>
            Add exercises
          </Btn>
          {u.editorIds.length > 0 && <button className="btn editor-start-training" aria-label="开始训练" title="开始训练" onClick={() => submitPlan(true)}><Icon name="play" size={20} />开始训练</button>}
        </div>}
      </>
    );
  }
  function library() {
    const extending = u.source === "extendPlan";
    const selecting = extending || ["create", "editor", "training", "replace"].includes(u.source);
    const lockedIds=extending ? plan.exercises : u.source==="training" ? (s.draft?.exercises||[]).map(e=>e.id) : [];
    const addedCount=extending ? u.selected.filter(id=>!plan.exercises.includes(id)).length : u.source==="training"?u.selected.filter(id=>!s.draft?.exercises.some(e=>e.id===id)).length:u.selected.length;
    function commit() {
      if (extending) {
        if (s.failPlan) { patch({error:"保存失败，请重试。"}); return; }
        addSelected(plan.id);
        return;
      }
      if (u.source === "create") { patch({sheet:"newTarget",formName:"",error:""}); return; }
      if (u.source === "replace") {
        if (u.selected.length !== 1) {
          patch({
            error: "Choose one movement to replace the unfinished sets.",
          });
          return;
        }
        const id = u.selected[0];
        let targetIndex = u.exerciseIndex;
        mutate((x) => {
          const es = x.draft.exercises,
            old = es[u.exerciseIndex],
            kept = old.sets.filter((t) => t.done);
          if (es.some((e) => e.id === id)) {
            targetIndex = es.findIndex((e) => e.id === id);
            return;
          }
          if (kept.length) {
            old.sets = kept;
            es.splice(u.exerciseIndex + 1, 0, E.newExercise(x, id));
            targetIndex = u.exerciseIndex + 1;
          } else es[u.exerciseIndex] = E.newExercise(x, id);
        });
        go("training", { exerciseIndex: targetIndex });
        toast("Completed sets kept. Replacement applies only to this workout.");
        return;
      }
      if (u.source === "training") {
        addSelected("draft");
        return;
      }
      if (u.source === "editor") {
        go("editor", { editorIds: [...new Set(u.selected)], error: "" });
        return;
      }
      patch({ sheet: "target" });
    }
    return (
      <>
        <div className="screen library-screen">
          <Top title="Exercise library" back={() => go(u.returnRoute || "home")}
            right={selecting ? "Cancel" : null}
            onRight={() => {
              if (extending || ["editor", "training", "replace"].includes(u.source)) {
                go(u.returnRoute || "home", {selected:[],error:""});
              } else patch({source:selecting ? "home" : "create",selected:[],error:""});
            }} />
          <LibraryGroups locked={lockedIds} filters={u.libraryFilters} onFilters={libraryFilters=>patch({libraryFilters})} exercises={E.EXERCISES} selecting={selecting} selected={u.selected}
            onSelect={id => {if((extending && plan.exercises.includes(id))||(u.source==="training"&&s.draft?.exercises.some(e=>e.id===id)))return;patch({selected:u.selected.includes(id)?u.selected.filter(x=>x!==id):[...u.selected,id]});}}
            onView={id => go("exercise",{exerciseId:id,detailReturn:"library"})} />
          <ErrorText text={u.error} />
        </div>
        {selecting && addedCount > 0 && (
        <div className="footer library-selection-footer">
          <Btn disabled={!addedCount} onClick={commit}>
            {u.source === "replace"
              ? "Replace unfinished movement"
              : u.source === "training"
                ? "Add to this workout"
                : extending || u.source === "editor"
                  ? "Add exercises"
                  : "Create plan"}
            {addedCount > 0 ? " · " + addedCount : ""}
            {u.source !== "editor" && <Icon size={16} />}
          </Btn>
        </div>
        )}
      </>
    );
  }
  function exercise() {
    const movement = E.ex(u.exerciseId);
    const source = u.detailReturn || "library";
    const standalone = source === "library" && u.source === "home";
    const selecting = source === "library" && !standalone;
    const alreadyInWorkout = u.source === "training" && draft?.exercises.some(item => item.id === movement.id);
    const session = source === "sessionDay" ? s.sessions?.find(item => item.id === u.chosen) :
      source === "preview" && u.previewPanel === "day"
        ? buildCycle(u.prefs).sessions?.find(item => item.date === u.expandedDate) : null;
    let footer;
    if (standalone) {
      footer = <Btn onClick={() => begin({id:"single-"+movement.id,name:movement.name,exercises:[movement.id]})}>
        <Icon name="play" className="lb-icon-inline"/>开始训练
      </Btn>;
    } else if (selecting) {
      footer = <Btn disabled={!!alreadyInWorkout} onClick={() => go("library", {
        selected:[...new Set([...u.selected,movement.id])],
      })}>{alreadyInWorkout ? "已在本次训练" : "选择动作"}</Btn>;
    }
    return <MovementDetail exercise={movement} state={s} ui={u} session={session}
      onBack={() => go(source)} footer={footer} patch={patch} toast={toast}/>;
  }
  function training() {
    if (!draft)
      return (
        <>
          <div className="screen">
            <Top title="Workout" back={home} />
            <Empty
              title="Ready for your next rep?"
              text="Choose a program or one of your own plans."
              action="Explore workouts"
              onClick={home}
            />
          </div>
        </>
      );
    return (
      <>
        <WorkoutMasthead draft={draft} unit={s.unit} onMinimize={minimizeWorkout} onPause={toggleWorkoutPause}
          onFinish={() => patch({sheet:E.workoutComplete(draft) ? "endWorkoutMenu" : "confirmExitWorkout"})}/>
        <div className="screen training-screen">
          {locked && (
            <div className="notice warn">
              <b>Your Pro subscription has expired.</b>
              <br />
              {E.workoutComplete(draft) ? "本次训练已完成，可以保存记录。" : "本次训练尚未完成，可退出训练。"}
            </div>
          )}
          <div className="training-accordion">
            {draft.exercises.map((exercise, index) => {
              const movement = E.ex(exercise.id);
              const timed = movement.kind === "time";
              const expanded =
                u.exerciseIndex === index && !u.exerciseCollapsed;
              const nextSet = exercise.sets.findIndex(set => !set.done);
              const completed = exercise.sets.filter((t) => t.done).length;
              return (
                <section className="training-exercise-panel" key={exercise.id}>
                  <WorkoutMovementHeading {...{ movement,index,expanded,completed }} count={exercise.sets.length}
                    supplement={exercise.id === draft.warmupId ? "热身" : exercise.id === draft.cooldownId ? "放松" : null}
                    onToggle={() => patch({exerciseIndex:index,exerciseCollapsed:expanded,error:""})}
                    onTutorial={() => {
                      patch({exerciseIndex:index,exerciseCollapsed:false});
                      go("exercise", {exerciseId:exercise.id,detailReturn:"training"});
                    }}/>
                  {expanded && (
                    <div
                      className="training-exercise-body"
                      id={"exercise-panel-" + index}
                    >
                      {current.sets.map((t, i) => {
                        if (!t.done && i > Math.max(nextSet, (current.visibleSets || 1) - 1)) return null;
                        const paused = draft.pausedAt != null;
                        const upcoming = !t.done && (paused || i !== nextSet || !!draft.breakTimer);
                        const disabled = locked || paused || upcoming;
                        const setState = t.done ? "done" : upcoming ? "upcoming" : "current";
                        return (
                          <div
                            className={"set-row " + setState}
                            data-timed={timed ? "" : undefined}
                            key={i}
                          >
                            <button
                              className="set-num"
                              aria-label={"Set " + (i + 1) + " options"}
                              disabled={disabled}
                              onClick={() =>
                                patch({ sheet: "setOptions", removeIndex: i })
                              }
                            >
                              {i+1}
                            </button>
                            {!timed && <WorkoutSetField
                              unit={s.unit.toUpperCase()}
                              aria-label={translate("Set " + (i + 1) + " weight")}
                              min="0"
                              max={E.kgTo(999.9,s.unit)}
                              step="0.1"
                              value={E.kgTo(t.weight, s.unit)}
                              placeholder="—"
                              disabled={disabled}
                              onChange={(e) => updateSet(i, "weight", e.target.value)}
                            />}
                            <WorkoutSetField
                              unit={timed ? "秒" : "次"}
                              aria-label={
                                translate("Set " +
                                (i + 1) +
                                " " +
                                (timed
                                  ? "seconds"
                                  : "reps"))
                              }
                              min="0"
                              max={timed ? 3600 : 999}
                              step="1"
                              value={t.reps}
                              placeholder="—"
                              disabled={disabled}
                              onChange={(e) =>
                                updateSet(i, "reps", e.target.value)
                              }
                            />
                            <button
                              aria-label={"Complete set " + (i + 1)}
                              aria-pressed={!!t.done}
                              disabled={disabled || (!t.done && !E.validSet(t, movement.kind))}
                              className={"check " + (t.done ? "checked" : "")}
                              onClick={() => toggleSet(i)}
                            >
                              <WorkoutCheck checked={t.done}/>
                            </button>
                          </div>
                        );
                      })}
                      <div className="training-set-actions">
                      <button
                        className="add-row"
                        disabled={locked}
                        onClick={() =>
                          mutate((x) => {
                            const exercise = x.draft.exercises[u.exerciseIndex];
                            const rows = exercise.sets;
                            const shown = Math.max(nextSet + 1, exercise.visibleSets || 1, rows.reduce((last, row, i) => row.done ? i + 1 : last, 0));
                            exercise.visibleSets = shown + 1;
                            if (shown < rows.length) return;
                            rows.push({
                              ...(rows.at(-1) || { weight: "", reps: "" }),
                              done: false,
                            });
                          })
                        }
                      >
                        <WorkoutAddIcon/>添加一组
                      </button>
                      {draft.occurrenceId && draft.requirements?.some(item => item.id === current.id)
                        && !current.sets.some(set=>set.done) && (
                        <button className="add-row" disabled={locked} onClick={()=>go("swap",{
                          chosen:draft.occurrenceId, swapExerciseId:current.id,
                          swapId:null, fromTraining:true, swapFilters:{},
                        })}>替换动作</button>
                      )}
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
          <button className="btn secondary" disabled={locked} onClick={()=>openLibrary("training","training")}>＋ 添加动作</button>
          <p className="bottom-help">
            仅保存已勾选的组。
          </p>
          {!draft.breakTimer && restDurationButton("组间休息  " + (restDuration ? E.formatWorkoutDuration(restDuration) : "关闭"))}
        </div>
        {draft.breakTimer ? <footer className="training-clock-dock">
          {(() => {
            const timer = draft.breakTimer;
            const remaining = () => E.workoutRestRemaining(draft);
            const left = remaining();
            const setBreak = change => mutate(x => { x.draft.breakTimer = change; });
            const adjust = delta => {
              const value = Math.min(900,Math.max(0, remaining() + delta));
              setBreak({...timer, end: timer.end && value ? Date.now() + value * 1000 : null, left: value});
            };
            return <section className="workout-break">
              <div><strong role="status">{left === 0 ? '休息结束' : timer.end && draft.pausedAt == null ? '组间休息' : '休息已暂停'}</strong>
                {left > 0 && restDurationButton(E.formatWorkoutDuration(left))}
              </div>
              {left > 0 ? <fieldset className="break-actions" disabled={draft.pausedAt != null}>
                <button onClick={()=>adjust(-15)}>−15 秒</button>
                <button onClick={()=>setBreak(timer.end ? {...timer, end:null, left:remaining()} : {...timer,end:Date.now()+left*1000})}>{timer.end ? '暂停' : '继续'}</button>
                <button onClick={()=>adjust(15)}>＋15 秒</button>
                <button onClick={()=>setBreak({...timer,end:null,left:0})}>跳过</button>
              </fieldset> : <button className="start-next" disabled={draft.pausedAt != null || locked} onClick={()=>setBreak(null)}><Icon name="play" size={16}/>开始下一组</button>}
            </section>;
          })()}

        </footer> : <div className="workout-safe-area" aria-hidden="true"/>}
      </>
    );
  }
  function finish() {
    if (!draft)
      return (
        <div className="screen">
          <Top title="Workout saved" back={home} />
          <Empty
            title="All set."
            text="Find your saved workout in Calendar."
            action="View history"
            onClick={() => go("calendar")}
          />
        </div>
      );
    const did = draft.exercises.filter((e) =>
        e.sets.some((t) => t.done),
      ).length,
      full = draft.exercises.filter(
        (e) => e.sets.length && e.sets.every((t) => t.done),
      ).length,
      ok = E.qualifies(draft);
    return (
      <>
        <div className="screen">
          <Top title="Workout summary" back={() => go("training")} />
          <div className="confirm-icon">
            <Icon name="check" size={24} />
          </div>
          {title(
            "THE WORK ADDS UP",
            count ? "Make it count." : "One rep at a time.",
            count
              ? "Save what you completed. Every recorded set is part of your story."
              : "Complete at least one set to save a workout.",
          )}
          <div className="card">
            {metric(
              [count, "Completed sets"],
              [did, "Movements"],
              [E.formatWorkoutDuration(draft.elapsed), "Duration"],
            )}
          </div>
          {E.official(draft.planId) && (
            <div className={"notice " + (!ok ? "warn" : "")}>
              <b>
                {ok
                  ? "Program complete · Check-in ready"
                  : "Partial workout · No new program check-in"}
              </b>
              <br />
              {ok
                ? "Your program progress updates after a successful save."
                : "Your completed sets will still appear in Calendar and Stats."}
            </div>
          )}
          <div className="section-title">
            <h3>What you completed</h3>
            <span className="tiny">{full} fully completed</span>
          </div>
          {draft.exercises.map((e) => (
            <div className="exercise" key={e.id}>
              <div className="ex-icon">
                <Icon
                  name={e.sets.every((t) => t.done) ? "check" : "workout"}
                />
              </div>
              <div className="grow">
                <h3>{E.ex(e.id).name}</h3>
                <p className="sub">
                  {e.sets.filter((t) => t.done).length} of {e.sets.length} sets
                  completed
                </p>
              </div>
            </div>
          ))}
          <p className="bottom-help">
            Unchecked sets won’t be added to your history.
          </p>
        </div>
        <div className="footer">
          <Btn onClick={saveWorkout}>
            Save Workout <Icon name="check" size={16} />
          </Btn>
          <Btn kind="link" onClick={() => go("training")}>
            Continue Workout
          </Btn>
        </div>
      </>
    );
  }
  function journal() {
    const fromAIPlan = hist?.source === "AI 定制";
    const journalText = u.journal || "";
    const updateRecord = (fields) => mutate((next) => {
      const record = next.history.find(item => item.id === u.historyId);
      if (record) Object.assign(record,fields);
    });
    return <WorkoutSummary record={hist} planned={u.summaryPlan} journal={journalText}
      returnLabel={fromAIPlan ? "返回计划" : "返回日历"}
      onFeelingChange={effort => updateRecord({effort})}
      onJournalChange={journal => patch({journal})}
      onDone={() => {
        if (journalText.trim()) updateRecord({journal:journalText.trim()});
        if (fromAIPlan) home();
        else go("calendar",{date:hist?.date || E.today()});
      }}/>;
  }
  function calendarPage(view = u.calendarView) {
    const scheduled = view === "schedule";
    return (
      <>
        <div className="screen calendar-page-screen">
          <header className="calendar-view-header">
            <div className="row between">
              <h1>Calendar</h1>
              {scheduled && <button className="tap-link" onClick={() => patch({sheet:"agendaReminders"})}>Reminders</button>}
            </div>
            <div className="segments" role="group" aria-label="Calendar views">
              {[["records","Records"],["schedule","Schedule"]].map(([mode,label]) =>
                <button key={mode} type="button" className={view === mode ? "on" : ""}
                  aria-pressed={view === mode}
                  onClick={() => {if (view !== mode) go("calendar",{calendarView:mode});}}>{label}</button>
              )}
            </div>
          </header>
          {scheduled ? calendarSchedule() : calendarRecords()}
        </div>
      </>
    );
  }
  function calendarRecords() {
    const addArrangement = () => go("arrangement", {
      arrangementDraft: null,
      arrangementView: {selecting:true, fromCalendar:true, selected:[]}
    });
    const records = orderedDayRecords(s.history,u.date);
    const restDays = Object.fromEntries(Object.entries(s.calendarEntries || {}).filter(([,entry]) => entry.type === "rest"));
    const journals = [...records,...(s.calendarJournals||[]).filter(h=>h.date===u.date)].filter(h => (h.journal || "").trim());
    return (
      <>
          <PlanningCalendar hasPending={s.calendarEntries?.[u.date]?.type==="training"} previewRest={u.restPreview} editRestRequest={u.editRestRequest} date={u.date} month={u.month} today={E.today()}
            onTraining={addArrangement}
            marked={s.history.map(h=>h.date)} entries={restDays}
            plans={[...E.OFFICIAL,...s.plans]} onDate={date=>{if(date<=E.today())patch({date})}}
            onMonth={month=>patch({month,date:month+"-01"})}
            onSave={(date,entry)=>date<=E.today()&&mutate(next=>{next.calendarEntries={...next.calendarEntries,[date]:entry}})} />
          <div className="section-title">
            <h3>
              {fmtDate(u.date)} {u.date === E.today() ? "· Today" : ""}
            </h3>
          </div>
          {u.date <= E.today() && <JournalCard date={u.date} key={"journal-"+u.date} journals={journals} preview={u.journalPreview}
            onSave={notes=>mutate(next=>{for(const note of notes){const record=[...next.history,...(next.calendarJournals||[])].find(h=>h.id===note.id);if(record)record.journal=note.text.trim();else (next.calendarJournals ||= []).push({id:note.id,date:u.date,journal:note.text.trim()});}})}
            onDelete={id=>mutate(next=>{const record=[...next.history,...(next.calendarJournals||[])].find(h=>h.id===id);if(record)record.journal="";})}/>}
          {restDays[u.date] && <div className="card calendar-saved-entry">
            <div className="row between">
              <div className="grow"><h3>{s.calendarEntries[u.date].type==='rest'?'休息日':'训练安排'}</h3>
              <p className="sub">{s.calendarEntries[u.date].reason||s.calendarEntries[u.date].name}</p></div>
              {s.calendarEntries[u.date].type==='rest' && <button className="iconbtn" aria-label="编辑休息日" onClick={()=>patch({editRestRequest:(u.editRestRequest||0)+1})}><Icon name="edit" className="lb-icon-control"/></button>}
            </div>
          </div>}


          {records.length ? (
            <DayExercises key={u.date} initialEdit={!!u.calendarExercisePreview} initialConfirm={u.calendarExercisePreview==="delete"} unit={s.unit} records={records} onDelete={(historyId,index)=>mutate(next=>deleteRecordedExercise(next,historyId,index))} onEditArrangement={()=>go("arrangement",{arrangementDraft:null,arrangementView:null})} onSave={(historyId,index,sets)=>mutate(next=>{
              if(historyId==='calendar-arrangement:'+u.date) {
                const entry=next.calendarEntries?.[u.date];
                if(entry?.exercises[index]) entry.exercises[index].sets=sets;
                return;
              }
              const record=next.history.find(h=>h.id===historyId);
              if(record?.exercises[index]) {record.exercises[index].sets=sets;}
            })}/>
          ) : restDays[u.date] ? null : (
            <div className="calendar-inline-actions">
              <button className="btn" onClick={addArrangement}>添加训练安排</button>
              <button className="btn secondary" onClick={()=>patch({editRestRequest:(u.editRestRequest||0)+1})}>添加休息日</button>
            </div>
          )}
          {(records.length>0 || restDays[u.date]) && <button className="btn calendar-add-arrangement" onClick={addArrangement}>＋ 添加训练安排</button>}
      </>
    );
  }
  const closeHistory = () => go(u.historyReturn || "calendar", { historyReturn: null });
  function historyPage() {
    if (!hist)
      return (
        <div className="screen">
          <Top title="训练记录" back={closeHistory} />
          <Empty
            title="No saved workouts yet."
            text="Start a workout to build your journal."
          />
        </div>
      );
    return (
      <>
        <div className="screen workout-record">
          <Top
            title="训练记录"
            back={closeHistory}
            right="Edit"
            onRight={() => go("historyEdit", { historyEdit: E.clone(hist) })}
          />
          {(hist.manual || hist.occurrenceId) && (
            <span className="pill">{hist.manual ? "MANUAL ENTRY" : E.qualifies(hist) ? "已完成" : "部分完成"}</span>
          )}
          <h1 style={{ margin: "15px 0" }}>{hist.name}</h1>
          <p className="sub">
            {hist.date.slice(0,4)}年{fmtDate(hist.date)} · {hist.start}
          </p>
          <div className="card" style={{ marginTop: 20 }}>
            {metric(
              [E.completed(hist), "Sets"],
              [hist.exercises.length, "Exercises"],
              [E.formatWorkoutDuration(hist.elapsed), "Duration"],
            )}
            {hist.occurrenceId && <SessionHeatmap record={hist}/>}
          </div>
          {hist.exercises.map((movement, index) => (
            <div className="card workout-record-movement" key={index}>
              <RecordedMovement movement={movement} unit={s.unit}/>
            </div>
          ))}
          <div className="section-title">
            <h3>Private note</h3>
            <Icon name="lock" size={12} />
          </div>
          <div className="card">
            <p className="sub">
              {hist.journal || "No note added. You can add one in Edit."}
            </p>
          </div>
          <Btn kind="link" onClick={() => patch({ sheet: "deleteHistory" })}>
            <Icon name="trash" size={16} /> Delete workout
          </Btn>
        </div>
      </>
    );
  }
  function historyEdit() {
    const h = u.historyEdit;
    if (!h) return null;
    const update = (fn) => {
      const v = E.clone(h);
      fn(v);
      patch({ historyEdit: v });
    };
    function commit() {
      if (
        !h.name.trim() ||
        !h.date ||
        h.date > E.today() ||
        !h.exercises.length ||
        h.exercises.some(
          (e) =>
            !e.sets.length ||
            e.sets.some(
              (t) =>
                !E.validSet(
                  t,
                  E.ex(e.id).kind,
                ),
            ),
        )
      ) {
        patch({
          error:
            "请填写名称、今天或之前的日期，并为每个动作记录至少一组有效数据。",
        });
        return;
      }
      mutate((x) => {
        const record = {
          ...h,
          order: h.order ?? x.seq++,
          start: h.id ? h.start : new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",hour12:false}),
          exercises: h.exercises.map((e) => ({
            ...e,
            sets: e.sets.map((t) => ({ ...t, done: true })),
          })),
        };
        if(x.calendarEntries?.[h.date]?.type==="rest") delete x.calendarEntries[h.date];
        if (h.id) x.history[x.history.findIndex((v) => v.id === h.id)] = record;
        else {
          x.history.push({ ...record, id: "manual-" + x.seq++ });
        }
      });
      go("calendar", { date: h.date });
      toast("History updated. Calendar and Stats recalculated.");
    }
    return (
      <>
        <div className="screen">
          <Top
            title={h.id ? "Edit workout" : "Log a past workout"}
            back={() => go(h.id ? "history" : "calendar")}
          />
          <Field
            label="Workout name"
            value={h.name}
            onChange={(v) => update((x) => (x.name = v))}
            maxLength={40}
          />
          <Field
            label="Workout date"
            type="date"
            value={h.date}
            onChange={(v) => update((x) => (x.date = v))}
            max={E.today()}
          />
          {h.exercises.map((e, ei) => (
            <div className="card" key={ei}>
              <div className="row between">
                <select
                  className="input"
                  aria-label={"Exercise " + (ei + 1)}
                  value={e.id}
                  onChange={(ev) =>
                    update((x) => (x.exercises[ei].id = ev.target.value))
                  }
                >
                  {E.EXERCISES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <button
                  className="iconbtn"
                  aria-label={"Delete movement " + (ei + 1)}
                  onClick={() => update((x) => x.exercises.splice(ei, 1))}
                >
                  <Icon name="close" size={12} />
                </button>
              </div>
              {e.sets.map((t, ti) => (
                <div className="row" key={ti}>
                  <Field
                    label={s.unit}
                    type="number"
                    value={E.kgTo(t.weight, s.unit)}
                    onChange={(v) =>
                      update(
                        (x) =>
                          (x.exercises[ei].sets[ti].weight = E.toKg(v, s.unit)),
                      )
                    }
                  />
                  <Field
                    label={E.ex(e.id).kind === "time" ? "Seconds" : "Reps"}
                    type="number"
                    value={t.reps}
                    onChange={(v) =>
                      update((x) => (x.exercises[ei].sets[ti].reps = v))
                    }
                  />
                  <button
                    aria-label={"Delete recorded set " + (ti + 1)}
                    onClick={() =>
                      update((x) => x.exercises[ei].sets.splice(ti, 1))
                    }
                  >
                    <Icon name="close" size={16} />
                  </button>
                </div>
              ))}
              <button
                className="add-row"
                onClick={() =>
                  update((x) =>
                    x.exercises[ei].sets.push({
                      weight: "",
                      reps: "",
                      done: true,
                    }),
                  )
                }
              >
                + Add set
              </button>
            </div>
          ))}
          <Btn
            kind="secondary"
            onClick={() =>
              update((x) =>
                x.exercises.push({
                  id: "squat",
                  sets: [{ weight: "", reps: "", done: true }],
                }),
              )
            }
          >
            Add movement
          </Btn>
          <label className="field">
            <span>Private note</span>
            <textarea
              className="input"
              maxLength={2000}
              value={h.journal || ""}
              onChange={(e) => update((x) => (x.journal = e.target.value))}
            />
          </label>
          <ErrorText text={u.error} />
        </div>
        <div className="footer">
          <Btn onClick={commit}>Save changes</Btn>
          <Btn kind="link" onClick={() => go(h.id ? "history" : "calendar")}>
            Cancel
          </Btn>
        </div>
      </>
    );
  }
  function statsPage() {
    return (
      <>
        <StatisticsPage state={s} range={u.range} onRange={range => patch({range})}
          selectedExercise={u.statsExercise} onExercise={statsExercise => patch({statsExercise})}
          onRecord={openBodyRecord}
          onHistory={historyId => go("history", {historyId, historyReturn: "stats"})} />
      </>
    );
  }
  function openBodyRecord() {
    const date = E.today();
    const record = bodyRecords(s, date).find(entry => entry.date === date);
    patch({
      sheet: "bodyRecord",
      bodyRecordDraft: {
        date,
        weight: record?.weightKg == null ? "" : String(E.kgTo(record.weightKg, s.unit)),
        bodyFat: record?.bodyFat == null ? "" : String(record.bodyFat),
      },
      error: "",
    });
  }
  function submitBodyRecord() {
    const next = E.clone(s);
    const {date, weight, bodyFat} = u.bodyRecordDraft;
    const existing = bodyRecords(s).find(record => record.date === date);
    const weightKg = existing?.weightKg != null && Number(weight) === E.kgTo(existing.weightKg, s.unit)
      ? existing.weightKg
      : E.toKg(weight, s.unit);
    if (!weight.trim() || !saveBodyRecord(next, {date, weightKg, bodyFat})) {
      patch({error: "Enter a valid weight, optional body fat percentage and a date up to today."});
      return;
    }
    const records = bodyRecords(next);
    const latest = records.at(-1);
    next.profile.bodyDate = latest.date;
    next.profile.weight = records.findLast(record => record.weightKg !== null)?.weightKg ?? "";
    next.profile.fat = records.findLast(record => record.bodyFat !== null)?.bodyFat ?? "";
    next.profile.fatUnknown = next.profile.fat === "";
    setS(next);
    patch({sheet: null, error: ""});
  }
  function proPage() {
    return <div className="screen pro-placeholder">
      <Top title="Liftbod Pro" back={() => go(u.purchaseFrom || "detail")} />
      <p>暂无内容</p>
    </div>;
  }
  function settings() {
    return (
      <>
        <div className="screen">
          <Top title="Settings" back={home} />
          <div className="card">
            <div className="row">
              <div className="account-avatar">
                {s.loggedIn ? "A" : <Icon name="user" />}
              </div>
              <div>
                <h3>{s.loggedIn ? "Alex Morgan" : "Your training space"}</h3>
                <p className="sub">
                  {s.loggedIn
                    ? "Demo account · Local data"
                    : "Browse and train without signing in"}
                </p>
              </div>
            </div>
          </div>
          <button
            className="plan-row"
            onClick={() => go("pro", { purchaseFrom: "settings" })}
          >
            <span className="pill gold">PRO</span>
            <div className="grow">
              <h3>
                {s.member === "pro"
                  ? "Your Pro membership"
                  : s.member === "expired"
                    ? "Your Pro has expired"
                    : "Make room for more"}
              </h3>
              <p className="sub">
                {s.member === "pro"
                  ? "Active · Simulated subscription"
                  : "Explore official programs & unlimited plans"}
              </p>
            </div>
            <Icon size={16} />
          </button>
          <div className="section-title">
            <span className="overline">YOUR PREFERENCES</span>
          </div>
          {[
            [
              "Training goal",
              s.profile.goal || "Not set",
              () => go("onboard", { step: 1, editProfile: true }),
            ],
            [
              "Weekly intention",
              s.profile.frequency || "Not set",
              () => go("onboard", { step: 2, editProfile: true }),
            ],
            ["Weight unit", s.unit, () => patch({ sheet: "units" })],
            ["Body measurements", "", () => go("body")],
            ["训练提醒", s.profile.reminders ? (s.profile.reminderTime || "19:00") : "关闭", () => patch({sheet:"reminderSettings"})],
          ].map(([k, v, f]) => (
            <button className="setting-row" key={k} onClick={f}>
              <span>{k}</span>
              <small>{v}</small>
              <Icon size={12} />
            </button>
          ))}
          <div className="section-title">
            <span className="overline">ACCOUNT & SUPPORT</span>
          </div>
          {[
            ["Account", () => patch({ sheet: "account" })],
            [
              "Manage subscription",
              () => go("pro", { purchaseFrom: "settings" }),
            ],
            ["Export workout data", () => patch({ sheet: "export" })],
            ["Help & feedback", () => patch({ sheet: "help" })],
          ].map(([k, f]) => (
            <button className="setting-row" key={k} onClick={f}>
              <span>{k}</span>
              <Icon size={12} />
            </button>
          ))}
          <div className="demo-badge" style={{ marginTop: 25 }}>
            Liftbod · INTERACTIVE PROTOTYPE 01
            <br />
            All data stays in this browser.
          </div>
        </div>
      </>
    );
  }
  function body() {
    const p = s.profile;
    return (
      <>
        <div className="screen">
          <Top title="Body measurements" back={() => go("settings")} />
          {title(
            "YOUR PERSONAL NOTES",
            "Your starting point.",
            "Add what you know. Unknown values are left blank, never estimated.",
          )}
          <div className="card">
            {[
              ["性别", {male:"男",female:"女"}[p.sex] || "未选择", 3],
              ["Height", p.height ? (p.heightUnit === "ft" ? Math.floor(Math.round(p.height / 2.54) / 12) + "′ " + Math.round(p.height / 2.54) % 12 + "″" : Math.round(p.height) + " 厘米") : "Not recorded", 4],
              [
                "Weight",
                p.weight
                  ? E.kgTo(p.weight, s.unit).toFixed(1) + (s.unit === "lb" ? " 磅" : " 千克")
                  : "Not recorded",
                4,
              ],
              ["Body fat", p.fat ? p.fat + "%" : "Not recorded", 5],
            ].map(([k, v, n]) => (
              <button
                className="setting-row"
                key={k}
                onClick={() => go("onboard", { step: n, editProfile: true })}
              >
                <span>{k}</span>
                <small>{v}</small>
                <Icon size={12} />
              </button>
            ))}
          </div>
          <p className="tiny">
            Last measurement date · {p.bodyDate || E.today()}
          </p>
          <div className="notice">
            Measurements are personal records. They don’t change your official
            program list or estimate your muscle size.
          </div>
        </div>
      </>
    );
  }
  function bottomNav() {
    const tabs = [
      ["home", "trainingTab", "Workouts", "trainingSelected"],
      ["discover", "discover", "发现"],
      ["calendar", "calendar", "Calendar", "calendarSelected"],
    ];
    const current = u.route === "stats" ? "calendar" : u.route;
    if (!tabs.some(([route]) => route === current)) return null;
    return (
      <nav className="nav-bottom lb-tab-bar" aria-label="Main navigation">
        {tabs.map(([r, i, t, selectedIcon]) => (
          <button
            key={r}
            className={current === r ? "lb-tab-button on" : "lb-tab-button"}
            aria-current={current === r ? "page" : undefined}
            onClick={() => go(r,{date:E.today(),month:E.today().slice(0,7),calendarView:"day",weekStart:null,chosen:null})}
          >
            {current === r && selectedIcon
              ? <span className="lb-tab-glyph" data-icon={selectedIcon} aria-hidden="true"/>
              : <Icon name={i} className="lb-icon-nav"/>}
            <span>{t}</span>
          </button>
        ))}
      </nav>
    );
  }
  function calendarSchedule() {
    const today = E.today();
    const agenda = E.officialAgenda(s, today);
    const dates = [...agenda.keys()].sort();
    const date = u.agendaDate >= today ? u.agendaDate : today;
    const plans = agenda.get(date) || [];
    return <section className="calendar-schedule">
      <CycleCalendar agenda start={today} date={date} onDate={agendaDate=>patch({agendaDate})} trainingDates={dates} completed={[]}/>
      <div className="row between calendar-agenda-date"><h3>{new Date(date+"T12:00:00").toLocaleDateString("zh-CN",{month:"long",day:"numeric",weekday:"long",...(date.slice(0,4)!==today.slice(0,4)?{year:"numeric"}:{})})}</h3>
        {!!plans.length && <small>{plans.length} 个计划</small>}</div>
      {plans.length ? <div className="agenda-plans">{plans.map(p=><button key={p.id} onClick={()=>go("detail",{planId:p.id,programDate:date,fromAgenda:true,fromToday:false})}>
        <span><strong>{p.name}</strong><small>{p.exercises.length} 个动作 · 约 {p.minutes} 分钟</small></span><Icon size={16}/>
      </button>)}</div> : <p className="sub calendar-agenda-empty">{!E.OFFICIAL.some(p=>E.allowed(s,p) && s.cycles?.[p.id]) ? "加入官方计划后，可以在这里查看训练安排。" : "这一天没有待练计划。"}</p>}
    </section>;
  }
  function sheetContent() {
    switch (u.sheet || (u.route === "auth" ? "login" : null)) {
      case "calendarSchedule":
        return <CalendarSchedule s={s} u={u} go={go} patch={patch}/>;
      case "moveOccurrence":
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
      case "bodyRecord": {
        const data = u.bodyRecordDraft;
        const change = (field, value) => patch({bodyRecordDraft: {...data, [field]: value}, error: ""});
        return (
          <>
            <h2>Add measurement</h2>
            <Field label="Measured on" type="date" max={E.today()} value={data.date}
              onChange={value => change("date", value)} />
            <Field label={<><span>Body weight</span> · {s.unit}</>} type="number" min="0" step="0.1"
              value={data.weight} onChange={value => change("weight", value)} />
            <Field label="Body fat · %" placeholder="Optional" type="number" min="0" max="100" step="0.1"
              value={data.bodyFat} onChange={value => change("bodyFat", value)} />
            <p className="sub">Saving the same date updates that day's measurement.</p>
            <ErrorText text={u.error} />
            <Btn onClick={submitBodyRecord}>Save measurement</Btn>
            <Btn kind="link" onClick={() => patch({sheet: null, error: ""})}>Cancel</Btn>
          </>
        );
      }
      case "agendaReminders": {
        const joined = E.OFFICIAL.filter(p => E.allowed(s,p) && s.cycles?.[p.id]);
        function toggleReminder(id, checked) {
          mutate(x => {
            if (checked && !x.profile.reminders) {
              x.profile.planReminders = Object.fromEntries(E.OFFICIAL.map(p => [p.id, false]));
              x.profile.reminders = true;
            }
            x.profile.planReminders = {...x.profile.planReminders, [id]: checked};
          });
          if (checked) requestReminderPermission();
        }
        return <><h2>训练日提醒</h2>
          {!joined.length && <p>加入官方计划后可设置提醒。</p>}
          {!!joined.length && <>
            {joined.map(p => <label className="setting-row" key={p.id}>{p.name}<input type="checkbox"
              checked={!!s.profile.reminders && s.profile.planReminders?.[p.id]!==false}
              onChange={e => toggleReminder(p.id,e.target.checked)}/></label>)}
            <p>提醒时间 {s.profile.reminderTime || "19:00"}，可在设置中调整。</p></>}
          <Btn onClick={()=>patch({sheet:null})}>完成</Btn></>;
      }
      case "cycleSetup":
        return cycleSetup();
      case "cycleSettings":
        return (
          <>
            <h2>Cycle settings</h2>
            {!s.cycles?.[plan.id]?.explicit && <><label className="cycle-toggle">
              <span>Automatically postpone missed training</span>
              <input
                type="checkbox"
                role="switch"
                checked={!!s.cycles?.[plan.id]?.autoShift}
                onChange={(e) =>
                  mutate((x) => {
                    x.cycles[plan.id].autoShift = e.target.checked;
                    E.reconcileCycle(x, plan.id);
                  })
                }
              />
            </label>
            <p className="sub">
              Missed training moves to today. Remaining training days move with
              it.
            </p>
            <Btn
              kind="secondary"
              onClick={() => patch({ sheet: "regenerateCycle" })}
            >
              Generate a new cycle
            </Btn></>}
            <Btn
              kind="secondary"
              onClick={() => patch({ sheet: "withdrawCycle" })}
            >
              Withdraw plan
            </Btn>
            <Btn kind="link" onClick={() => patch({ sheet: null })}>
              Close
            </Btn>
          </>
        );
      case "regenerateCycle":
        return (
          <>
            <h2>Generate a new cycle?</h2>
            <p>
              Restart from today with the same weekly frequency. Current cycle
              progress resets. Saved workouts and any workout draft are kept.
            </p>
            <Btn
              onClick={() => {
                mutate((x) => {
                  const c = x.cycles[plan.id];
                  const auto = c.autoShift;
                  E.createCycle(x, plan.id, c.frequency);
                  x.cycles[plan.id].autoShift = auto;
                });
                patch({ sheet: null, date: E.today() });
              }}
            >
              Confirm new cycle
            </Btn>
            <Btn
              kind="secondary"
              onClick={() => patch({ sheet: "cycleSettings" })}
            >
              Cancel
            </Btn>
          </>
        );
      case "withdrawCycle":
        return (
          <>
            <h2>Withdraw this plan?</h2>
            <p>
              撤销后移除本周期的待练场次，已保存的训练记录保留。再次加入时重新选择训练日。
            </p>
            <Btn
              onClick={() => {
                mutate((x) => {
                  delete x.cycles[plan.id];
                  if (x.pending === plan.id) x.pending = null;
                });
                home();
              }}
            >
              Confirm withdrawal
            </Btn>
            <Btn
              kind="secondary"
              onClick={() => patch({ sheet: "cycleSettings" })}
            >
              Cancel
            </Btn>
          </>
        );

      case "target":
        return (
          <>
            <h2>Add to your plan</h2>
            <p>Your movements are ready. Choose where to keep them.</p>
            {s.plans.map((p) => (
              <button
                className="setting-row"
                key={p.id}
                onClick={() => addSelected(p.id)}
              >
                <span>
                  {p.name}
                  <small style={{ display: "block", marginTop: 5 }}>
                    {p.exercises.length} exercises
                  </small>
                </span>
                <Icon size={16} />
              </button>
            ))}
            <Btn kind="secondary" onClick={() => addSelected("new")}>
              <Icon name="plus" size={16} /> Create a new plan
            </Btn>
            <Btn kind="link" onClick={() => patch({ sheet: null })}>
              Cancel · Keep selection
            </Btn>
          </>
        );
      case "newTarget":
        return (
          <>
            <h2>Name your new plan</h2>
            <p>
              {u.selected.length} selected movements will be added directly.
            </p>
            <Field
              label="Plan name"
              value={u.formName}
              onChange={(v) => patch({ formName: v })}
              placeholder="e.g. Monday strength"
              maxLength={40}
            />
            <ErrorText text={u.error} />
            <Btn
              onClick={() => {
                const next = E.clone(s);
                const r = E.createPlan(next, u.formName, u.selected);
                if (r.error === "limit") {
                  patch({ sheet: "limit" });
                  return;
                }
                if (r.error) {
                  patch({
                    error:
                      r.error === "validation"
                        ? "Enter a name, 1–40 characters."
                        : "Could not save. Your selection is safe.",
                  });
                  return;
                }
                setS(next);
                go("detail", { planId: r.id, libraryCreatedId:r.id });
                toast("Plan created");
              }}
            >
              Create plan
            </Btn>
            <Btn kind="link" onClick={() => patch({ sheet: u.source === "create" ? null : "target" })}>
              Cancel
            </Btn>
          </>
        );
      case "limit":
        return (
          <>
            <div className="confirm-icon">
              <Icon name="lock" size={24} />
            </div>
            <h2>A little more room?</h2>
            <p>
              Free accounts can keep up to 12 personal plans. Your{" "}
              {s.plans.length} existing plans are safe and can still be used,
              edited, and deleted.
            </p>
            <div className="notice">
              Your current name and exercise selection are kept.
            </div>
            <Btn onClick={() => go("pro", { purchaseFrom: u.route })}>
              Explore Pro
            </Btn>
            <Btn
              kind="secondary"
              onClick={() => go("personalPlans")}
            >
              Manage existing plans
            </Btn>
            <Btn kind="link" onClick={() => patch({ sheet: null })}>
              Back to what I was doing
            </Btn>
          </>
        );
      case "planOptions":
        return (
          <>
            <h2>{plan.name}</h2>
            <Btn
              kind="secondary"
              onClick={() => {
                if (s.pending && s.pending !== plan.id)
                  patch({ sheet: "replacePending" });
                else {
                  mutate((x) => (x.pending = plan.id));
                  patch({ sheet: null });
                  toast("Set as your next workout");
                }
              }}
            >
              Set as next workout
            </Btn>
            {!E.official(plan.id) && (
              <>
                <Btn
                  kind="secondary"
                  onClick={() =>
                    go("editor", {
                      formName: plan.name,
                      editorIds: plan.exercises,
                      editingId: plan.id,
                    })
                  }
                >
                  Edit or duplicate plan
                </Btn>
                <Btn
                  kind="link"
                  onClick={() =>
                    patch({ sheet: "deletePlan", editingId: plan.id, toast: "" })
                  }
                >
                  Delete plan
                </Btn>
              </>
            )}
            <Btn kind="link" onClick={() => patch({ sheet: null })}>
              Close
            </Btn>
          </>
        );
      case "replacePending":
        return (
          <>
            <h2>Change your next workout?</h2>
            <p>
              This replaces your next-up choice. Your plan templates and saved
              history stay safe.
            </p>
            <Btn
              onClick={() => {
                mutate((x) => (x.pending = plan.id));
                patch({ sheet: null });
              }}
            >
              Replace next workout
            </Btn>
            <Btn kind="link" onClick={() => patch({ sheet: null })}>
              Keep current choice
            </Btn>
          </>
        );
      case "setOptions":
        return (
          <>
            <h2>Set {u.removeIndex + 1}</h2>
            <Btn
              kind="secondary"
              onClick={() => {
                patch({ sheet: null });
                removeSet(u.removeIndex);
              }}
            >
              Remove this set
            </Btn>
            <Btn kind="link" onClick={() => patch({ sheet: null })}>
              Cancel
            </Btn>
          </>
        );
      case "deleteSet":
        return (
          <>
            <h2>Remove a completed set?</h2>
            <p>
              This set will no longer count toward this workout. The other sets
              stay as they are.
            </p>
            <Btn
              kind="danger"
              onClick={() => {
                mutate((x) =>
                  x.draft.exercises[u.exerciseIndex].sets.splice(
                    u.removeIndex,
                    1,
                  ),
                );
                patch({ sheet: null });
              }}
            >
              Remove set
            </Btn>
            <Btn kind="secondary" onClick={() => patch({ sheet: null })}>
              Keep set
            </Btn>
          </>
        );
      case "discard":
        return (
          <>
            <h2>Discard your draft?</h2>
            <p>
              Completed and unfinished sets in this draft will be removed. No
              history or check-in will be created.
            </p>
            <Btn
              kind="danger"
              onClick={exitWorkout}
            >
              Discard workout
            </Btn>
            <Btn kind="secondary" onClick={() => patch({ sheet: null })}>
              Keep training
            </Btn>
          </>
        );
      case "endWorkoutMenu":
        return <>
          <h2>结束本次训练？</h2>
          <p>保存记录后，这一场将标记为已完成。</p>
          <Btn onClick={saveWorkout}>结束训练</Btn>
          <Btn kind="secondary" onClick={() => patch({sheet:null})}>取消</Btn>
        </>;
      case "zero":
      case "confirmExitWorkout":
        return (
          <>
            <h2>训练未完成</h2>
            <p>退出会丢弃本次动作调整、组次、重量和计时，不生成训练记录。</p>
            {!locked && <Btn onClick={() => go("training")}>继续训练</Btn>}
            <Btn kind={locked ? "primary" : "secondary"} onClick={exitWorkout}>退出训练</Btn>
          </>
        );
      case "login":
        return (
          <>
            <div className="confirm-icon">
              <Icon name="user" size={24} />
            </div>
            <h2>
              {u.route === "auth"
                ? "Your next chapter starts here."
                : "Sign in to save."}
            </h2>
            <p>
              Create an account or sign in to use Liftbod. Your answers are saved
              while you sign in.
            </p>
            <Btn onClick={doLogin}>Continue with Apple</Btn>
            <Btn
              kind="secondary"
              onClick={() => patch({ sheet: "email", error: "" })}
            >
              <Icon name="mail" size={16} /> Continue with email
            </Btn>
            <ErrorText text={u.error} />
            {u.route !== "auth" && (
              <Btn kind="link" onClick={() => patch({ sheet: null })}>
                Not now · Keep my draft
              </Btn>
            )}
            <p className="bottom-help">
              Demo account only · No real sign-in or cloud sync
            </p>
          </>
        );
      case "email":
        return (
          <>
            <h2>{u.register ? "Create your account" : "Welcome back."}</h2>
            <p>Simulated sign-in. Do not use your real password.</p>
            <Field
              label="Email address"
              type="email"
              value={u.email}
              onChange={(v) => patch({ email: v, error: "" })}
              placeholder="alex@example.test"
            />
            <Field
              label="Demo password"
              type="password"
              value={u.password}
              onChange={(v) => patch({ password: v, error: "" })}
              placeholder="At least 6 characters"
            />
            <ErrorText text={u.error} />
            <Btn
              onClick={() => {
                if (
                  !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(u.email) ||
                  u.password.length < 6
                )
                  patch({
                    error:
                      "Enter a valid email and a demo password with at least 6 characters.",
                  });
                else doLogin();
              }}
            >
              {u.register ? "Create demo account" : "Sign in to demo account"}
            </Btn>
            <Btn
              kind="link"
              onClick={() => patch({ register: !u.register, error: "" })}
            >
              {u.register
                ? "Already have an account? Sign in"
                : "Create an account"}
            </Btn>
            <Btn
              kind="link"
              onClick={() => patch({ sheet: "login", error: "" })}
            >
              Back
            </Btn>
          </>
        );
      case "saving":
        return (
          <>
            <div className="spinner" />
            <h2>Saving your workout…</h2>
            <p>Your completed sets are being added to your training journal.</p>
          </>
        );
      case "saveFailed":
        return (
          <>
            <h2>Your draft is safe.</h2>
            <p>
              We couldn’t save this workout. No history or check-in has been
              added. Try again when you’re ready.
            </p>
            <Btn
              onClick={() => {
                mutate((x) => (x.failSave = false));
                patch({ sheet: null });
                setTimeout(saveWorkout, 80);
              }}
            >
              Retry save
            </Btn>
            <Btn kind="secondary" onClick={() => patch({ sheet: null })}>
              返回训练
            </Btn>
          </>
        );
      case "deleteHistory":
        return (
          <>
            <h2>Delete this workout?</h2>
            <p>
              Its completed sets and private note will be removed from your
              history. Your calendar and training stats will update.
            </p>
            <Btn
              kind="danger"
              onClick={() => {
                mutate(
                  (x) =>
                    (x.history = x.history.filter((h) => h.id !== hist.id)),
                );
                closeHistory();
              }}
            >
              Delete workout
            </Btn>
            <Btn kind="secondary" onClick={() => patch({ sheet: null })}>
              Keep workout
            </Btn>
          </>
        );
      case "reminderSettings":
        return <><h2>训练提醒</h2><label className="setting-row">官方计划训练日提醒<input type="checkbox" checked={!!s.profile.reminders} onChange={e=>{const enabled=e.target.checked;mutate(x=>{x.profile.reminders=enabled});if(enabled)requestReminderPermission()}}/></label>
        <label className="setting-row">提醒时间<input type="time" value={s.profile.reminderTime || "19:00"} onChange={e=>{const time=e.target.value;if(time)mutate(x=>{x.profile.reminderTime=time})}}/></label><Btn onClick={()=>patch({sheet:null})}>完成</Btn></>;
      case "restSettings": {
        const minutes = Math.floor(u.restChoice / 60);
        const seconds = u.restChoice % 60;
        return <>
          <h2>组间休息时长</h2>
          <div className="rest-picker">
            <label><select aria-label="分钟" value={minutes} onChange={e => {
              const m = Number(e.target.value);
              patch({restChoice:m * 60 + (m === 15 ? 0 : seconds)});
            }}>{Array.from({length:16}, (_, i) => <option key={i} value={i}>{i}</option>)}</select>分</label>
            <label><select aria-label="秒" value={seconds} onChange={e => patch({restChoice:minutes * 60 + Number(e.target.value)})}>
              {Array.from({length:minutes === 15 ? 1 : 60}, (_, i) => <option key={i} value={i}>{String(i).padStart(2,"0")}</option>)}
            </select>秒</label>
          </div>
          {!u.restChoice && <p>关闭组间休息倒计时</p>}
          <Btn onClick={() => {
            mutate(x => {
              x.restSeconds = u.restChoice;
              if (u.route !== "training") return;
              const d = x.draft;
              if (!d?.breakTimer) return;
              const timer = d.breakTimer;
              if (!u.restChoice) d.breakTimer = null;
              else if (timer.end) timer.end = (d.pausedAt ?? Date.now()) + u.restChoice * 1000;
              else timer.left = u.restChoice;
            });
            patch({sheet:null});
          }}>确定</Btn>
          <Btn kind="link" onClick={() => patch({sheet:null})}>取消</Btn>
        </>;
      }
      case "units":
        return (
          <>
            <h2>Your training unit</h2>
            <p>
              Switching units changes how weights are displayed. Your original
              values are kept.
            </p>
            {["kg", "lb"].map((v) => (
              <button
                className={"select-option " + (s.unit === v ? "selected" : "")}
                key={v}
                onClick={() => mutate((x) => { x.unit = v; x.profile.bodyUnit = v; })}
              >
                {v === "kg" ? "Kilograms (kg)" : "Pounds (lb)"}
                <span className="radio" />
              </button>
            ))}
            <Btn onClick={() => patch({ sheet: null })}>Done</Btn>
          </>
        );
      case "account":
      case "export":
      case "help":
        return (
          <>
            <h2>
              {u.sheet === "export"
                ? "Export is not connected."
                : u.sheet === "account"
                  ? "Your demo account"
                  : "A little help."}
            </h2>
            <p>
              {u.sheet === "export"
                ? "This prototype keeps records in this browser only. Real account export will be connected in the product. No export has been generated."
                : u.sheet === "account"
                  ? "Sign-in and account binding are simulated. This prototype does not sync between devices."
                  : "Browse a plan, start a workout, enter each set and tap its checkmark. Save to update Calendar and Stats. Feedback submission is not connected."}
            </p>
            <Btn kind="secondary" onClick={() => patch({ sheet: null })}>
              Got it
            </Btn>
          </>
        );
      case "reset":
        return (
          <>
            <h2>Reset demo data?</h2>
            <p>
              Your local prototype changes will be replaced with the selected
              demo scenario. This cannot be undone.
            </p>
            <Btn
              kind="danger"
              onClick={() => {
                setS(E.seeded(u.resetKind || "new"));
                setU({ ...baseUI, route: "home", showDemo: !!u.showDemo });
              }}
            >
              Reset demo
            </Btn>
            <Btn kind="secondary" onClick={() => patch({ sheet: null })}>
              Keep my changes
            </Btn>
          </>
        );
      default:
        return null;
    }
  }
  function demoControls() {
    return (
      <>
        <div className="num">PROTOTYPE ONLY</div>
        <h2>演示控制台</h2>
        <p>
          这里的控制不会出现在正式 App 导航中。数据均为本地演示，当前系统日期为
          {E.today()}。
        </p>
        <label>
          场景种子
          <select
            className="input"
            value={u.resetKind || "history"}
            onChange={(e) => patch({ resetKind: e.target.value })}
          >
            {[
              ["new", "新用户 · 游客"],
              ["pro", "有效 Pro"],
              ["expired", "Pro到期 · 20个计划"],
              ["history", "有训练历史"],
            ].map(([v, t]) => (
              <option key={v} value={v}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <Btn
          kind="secondary small"
          onClick={() => patch({ sheet: "reset", showDemo: false })}
        >
          加载场景（先确认重置）
        </Btn>
        <div className="rule" />
        <label>
          会员状态
          <select
            className="input"
            value={s.member}
            onChange={(e) => mutate((x) => (x.member = e.target.value))}
          >
            <option value="free">Free</option>
            <option value="pro">Pro active</option>
            <option value="expired">Pro expired</option>
          </select>
        </label>
        <label className="inline-check">
          <input
            type="checkbox"
            checked={s.failSave}
            onChange={(e) => mutate((x) => (x.failSave = e.target.checked))}
          />{" "}
          模拟保存失败
        </label>
        <label className="inline-check">
          <input
            type="checkbox"
            checked={s.loginFail}
            onChange={(e) => mutate((x) => (x.loginFail = e.target.checked))}
          />{" "}
          模拟登录失败
        </label>
        <label className="inline-check">
          <input
            type="checkbox"
            checked={s.failPlan}
            onChange={(e) => mutate((x) => (x.failPlan = e.target.checked))}
          />{" "}
          模拟计划保存失败
        </label>
        <div className="rule" />
        <p>
          状态导航会加载独立快照供审阅；不会写入飞书。全页面模式不改动交互模式的数据。
        </p>
      </>
    );
  }
  function auth() {
    return (
      <div className="screen">
        <Top
          title="Your account"
          back={() => {
            mutate((x) => (x.onboarded = false));
            go("onboard", { step: 6 });
          }}
        />
        <div style={{ paddingTop: 48 }}>{sheetContent()}</div>
      </div>
    );
  }
  const props={s,u,go,patch,mutate,snapshot};
  const renderers = {
    auth,
    onboard,
    home:()=> <Training {...props} planPosition={planPosition}/>, sessionDay:()=> <Training {...props} planPosition={planPosition}/>,
    planSettings:()=> <Setup {...props}/>, generating:()=> <Setup {...props}/>, generationError:()=> <Setup {...props}/>, setup:()=> <Setup {...props}/>, preview:()=> <Setup {...props}/>,
    move:()=> <Change {...props}/>,swap:()=> <Change {...props}/>,
    discover:()=> <Discover {...props} onCreate={() => createPersonalPlan("discover")}
      onEditPersonal={plan => editPersonalPlan(plan, "discover")}
      onSaveOfficial={setOfficialPlanSaved} onStart={plan => begin(plan,{route:"discover"})}/>,
    officialDetail:()=> <Discover {...props} onSaveOfficial={setOfficialPlanSaved}
      onStart={plan => begin(plan,{route:"officialDetail",planId:plan.id})}/>,
    preferences:()=> <Preferences {...props} requestReminderPermission={requestReminderPermission}/>,measure:()=> <CalendarHub {...props}/> ,
    programSelect: () => <><div className="screen"><Top title="选择官方计划" back={home}/>
      <ProgramFilterBar value={u.programFilter || "all"} onChange={programFilter=>patch({programFilter})}/>
      <ProgramSelection state={s} filter={u.programFilter} onReset={()=>patch({programFilter:"all"})} ids={u.programIds || []} onChange={programIds=>patch({programIds})}
        onUpgrade={id=>go("pro",{purchaseFrom:"programSelect",planId:id})}/></div><div className="footer">
      <Btn disabled={!u.programIds?.length} onClick={()=>openScheduling(u.programIds)}>安排训练日{u.programIds?.length ? " · "+u.programIds.length : ""}</Btn></div></>,
    programDates: () => <><div className="screen"><Top title="安排训练日" back={()=>go("programSelect")}/>
      <WeekdayChoices selection={u.selection} onChange={selection=>patch({selection,error:""})}/><ErrorText text={u.error}/></div>
      <div className="footer"><Btn disabled={Object.values(u.selection).some(days=>!days.length)} onClick={saveSchedule}>确认安排</Btn></div></>,
    personalPlans,
    detail,
    editor,
    library,
    exercise,
    training,
    finish,
    journal,
    arrangement: ()=><ArrangementEditor newExercise={id=>E.newExercise(s,id)} unit={s.unit} key={u.date} date={u.date} initial={u.arrangementDraft??s.calendarEntries?.[u.date]?.exercises} viewState={u.arrangementView} onModeChange={(selecting,items)=>patch({arrangementDraft:items,arrangementView:{...u.arrangementView,selecting,fromCalendar:false}})} onView={(exerciseId,items,view)=>go("exercise",{exerciseId,detailReturn:"arrangement",arrangementDraft:items,arrangementView:view})} onExit={()=>go("calendar")} onSave={exercises=>{const next=E.clone(s);if(!exercises.some(e=>e.sets.some(set=>set.done)))return {error:"validation"};const result=saveArrangement(next,u.date,exercises.filter(e=>e.sets.some(set=>set.done)).map(e=>({...e,sets:e.sets.filter(set=>set.done)})));if(result.error)return result;setS(next);go("calendar",{arrangementDraft:null,arrangementView:null});toast(result.completed?"已保存训练记录":"已保存训练安排");return result;}}/>,
    calendar:()=> <CalendarHub {...props}/>,
    history: historyPage,
    historyEdit,
    stats:()=> <CalendarHub {...props}/>,
    pro: proPage,
    settings,
    body,
    demo: () => (
      <div
        className="screen notes"
        style={{ maxHeight: "none", position: "static", display: "block" }}
      >
        <Top title="Prototype controls" back={home} />
        {demoControls()}
      </div>
    ),
  };
  const phone = (
    <div
      className={u.route === "training" && draft ? "phone workout-phone" : "phone"}
      ref={phoneRef}
      data-screen-id={snapshot || undefined}
    >
      {u.route === "training" && draft ? <WorkoutStatus/> : <div className="statusbar">
        <span>9:41</span>
        <div className="island" />
        <div className="signal">
          <span style={{ fontSize: 10 }}>▮▮▮</span>
          <span style={{ fontSize: 12 }}>◒</span>
          <span className="battery" />
        </div>
      </div>}
      {s.storageError && (
        <div className="notice warn" style={{ margin: 0 }}>
          Browser storage is unavailable. Keep this tab open to retain your
          draft.
        </div>
      )}
      <React.Fragment key={u.reviewInstance || "live"}>{(renderers[u.route] || homePage)()}</React.Fragment>
      {draft && !["training","swap"].includes(u.route) && <button className="workout-mini-bar" onClick={() => returnToWorkout()} aria-label="返回进行中的训练">
        <span><b>{draft.pausedAt != null ? "训练已暂停" : "训练进行中"} · {E.formatWorkoutDuration(draft.elapsed)}</b>
          <small>{draft.breakTimer ? (E.workoutRestRemaining(draft) === 0 ? "休息结束 · 可以开始下一组" : `${draft.pausedAt != null || !draft.breakTimer.end ? "休息已暂停" : "休息剩余"} ${E.formatWorkoutDuration(E.workoutRestRemaining(draft))}`) : translate(draft.name)}</small></span>
        <strong>返回训练 <Icon name="jumpUp" className="lb-icon-indicator"/></strong>
      </button>}
      {bottomNav()}
      {planToDelete && <PlanDeleteDialog name={planToDelete.name}
        onCancel={() => patch({sheet:null})} onDelete={confirmPlanDeletion}/>}
      {u.sheet && !["discoverPlanActions","deletePlan"].includes(u.sheet) && u.route !== "auth" && (
        <div
          className={
            "sheet-shade" +
            (["cycleSetup", "confirmExitWorkout"].includes(u.sheet) ? " frequency-dialog-overlay" : "")
          }
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={
              u.sheet === "cycleSetup" ? "Training frequency" : u.sheet === "confirmExitWorkout" ? "训练未完成" : u.sheet === "calendarSchedule" ? "训练安排" : undefined
            }
          >
            {sheetContent()}
          </div>
        </div>
      )}
      {u.toast && (
        <div className={u.toast === "Plan saved" ? "toast plan-saved-toast" : "toast"} role="status">
          {u.toast}
        </div>
      )}
      <div className="home-indicator" />
    </div>
  );
  if (snapshot) return phone;
  if (embed)
    return (
      <div className="app-only">
        {phone}
        <button
          className="mobile-demo"
          hidden={window.parent !== window}
          onClick={() => patch({ showDemo: !u.showDemo })}
        >
          Prototype
        </button>
        {u.showDemo && (
          <aside className="notes demo-open" style={{ display: "block" }}>
            <Btn
              kind="secondary small"
              onClick={() => patch({ showDemo: false })}
            >
              返回原型
            </Btn>
            {demoControls()}
          </aside>
        )}
      </div>
    );
  const routes = [
    ["home", "01", "训练首页"],
    ["library", "02", "动作库"],
    ["calendar", "03", "日历与历史"],
    ["stats", "04", "训练统计"],
    ["settings", "05", "设置与账号"],
  ];
  const activeInfo = {
    home: [
      "选择下一次训练",
      "首页优先显示今日待练和官方计划，顶部可选择一套或多套计划。重新打开 App 时回到首页，只保留已保存的训练记录。",
    ],
    detail: [
      E.official(plan.id) ? "官方计划详情" : "个人计划详情",
      E.official(plan.id) ? "查看官方动作、训练周期与打卡进度；加入周期前检查会员权限。" : "查看个人动作列表，进入编辑计划可添加动作、修改名称或调整顺序。",
    ],
    training: [
      "逐组记录",
      "填写不等于完成。只有勾选的组才计入保存；官方打卡按开练时该场次的动作清单与规定组数计算。",
    ],
    finish: [
      "保存与打卡",
      "至少一个有效勾选组可保存。失败可在当前会话重试；保存成功后日历和统计共用同一份记录。",
    ],
    stats: [
      "目标进展、训练概览与动作进步",
      "目标进展比较真实记录，周／月／年只切换训练概览。动作进步可查看同一动作的历史训练。",
    ],
    library: [
      "按来源加入动作",
      "从动作库查看教程或单动作开练，在待练场次中更换动作。",
    ],
    pro: ["会员", "进入会员占位页，返回原页面。"],
    auth: [
      "登录／注册",
      "完成引导后必须登录或注册；失败保留资料，刷新不能绕过。",
    ],
    onboard: [
      "首次六题引导",
      "不可跳过，返回保留输入；完成后必须登录／注册才能使用。",
    ],
  }[u.route] || [
    "页面与状态联动",
    "返回保留来源。训练模板、草稿与历史独立；数据是本地原型演示。",
  ];
  return (
    <div className="app-shell">
      <aside className="studio-nav">
        <div className="brand">
          <i />
          Liftbod
        </div>
        <p className="tiny" style={{ marginTop: 9 }}>
          STRENGTH, RECORDED.
        </p>
        <div className="overline">交互原型 · 01</div>
        {routes.map(([r, n, t]) => (
          <button
            key={r}
            className={u.route === r ? "active" : ""}
            onClick={() => go(r)}
          >
            <span style={{ opacity: 0.45, marginRight: 12, fontSize: 10 }}>
              {n}
            </span>
            {t}
          </button>
        ))}
        <div className="overline">评审工具</div>
        <button
          onClick={() => {
            location.hash = "boards";
            location.reload();
          }}
        >
          全部页面与状态 ↗
        </button>
        <button onClick={() => patch({ showDemo: !u.showDemo })}>
          原型演示控制台
        </button>
        <button onClick={() => go("onboard", { step: 0, editProfile: false })}>
          查看首次引导
        </button>
        <small>
          iPhone · 中文界面
          <br />
          PRD v0.7 / rev.471
          <br />
          本地离线 · 无真实账号与支付
        </small>
        <div className="rule" />
        <small>
          Liftbod · 力量训练与记录
          <br />
          官方内容、教程与价格不是正式上线资料。
        </small>
      </aside>
      <main className="studio-stage">
        <div className="stage-meta">
          <span>INTERACTIVE PROTOTYPE</span>
          <span>393 × 852 · iPHONE</span>
        </div>
        {phone}
        <p className="tiny" style={{ marginTop: 20 }}>
          为每一次认真训练，留下记录。
        </p>
      </main>
      <aside className={"notes " + (u.showDemo ? "demo-open" : "")}>
        {u.showDemo ? (
          <>
            <Btn
              kind="secondary small"
              onClick={() => patch({ showDemo: false })}
            >
              返回原型
            </Btn>
            {demoControls()}
          </>
        ) : (
          <>
            <span className="num">DESIGN NOTES / {u.route.toUpperCase()}</span>
            <h2>{activeInfo[0]}</h2>
            <p>{activeInfo[1]}</p>
            <div className="note-box">
              <div className="overline">本轮原型暂定</div>
              <p>
                首页默认官方菜单；同日同计划最多计1天；历史更正按有效记录重算。肌群颜色不自动升级。
              </p>
            </div>
            <p>
              演示数据中的重量、动作组合和目标天数仅用于验证交互，不作为训练处方。
            </p>
            <div className="rule" />
            <Btn
              kind="secondary small"
              onClick={() => patch({ showDemo: true })}
            >
              打开演示控制台
            </Btn>
            <p>可模拟免费名额、会员到期、保存失败与训练中断。</p>
          </>
        )}
      </aside>
      <button className="mobile-demo" onClick={() => patch({ showDemo: true })}>
        Prototype
      </button>
    </div>
  );
}
function Board() {
  useLanguage();
  const grouped = [];
  for (const p of [...new Set(INVENTORY.map((x) => x["分组编号"]))]) {
    const list = INVENTORY.filter((x) => x["分组编号"] === p);
    for (let i = 0; i < list.length; i += 6)
      grouped.push({
        id: p + "-" + (i / 6 + 1),
        title: list[0]["流程"],
        list: list.slice(i, i + 6),
      });
  }
  return (
    <div className="board-root">
      <div className="row between">
        <div className="brand">
          <i />
          Liftbod{" "}
          <span
            style={{
              fontWeight: 400,
              fontSize: 13,
              letterSpacing: 0,
              marginLeft: 15,
            }}
          >
            完整交互原型 · 页面与状态
          </span>
        </div>
        <a
          href="#"
          onClick={() => {
            location.hash = "";
            location.reload();
          }}
        >
          返回交互模式
        </a>
      </div>
      <p className="sub" style={{ marginTop: 15 }}>
        PRD v0.7 · 中文 iPhone · {INVENTORY.length} 个评审状态 ·
        示例数据独立，不影响交互模式
      </p>
      {grouped.map((g) => (
        <section className="board-section" data-board-id={g.id} key={g.id}>
          <h2>
            {g.id} / {g.title}
          </h2>
          <div className="board-grid">
            {g.list.map((row) => (
              <article className="board-card" key={row.ID}>
                <div className="board-caption">
                  {row.ID} · {row["页面或状态"]}
                  <small>{row["依据"]}</small>
                </div>
                <App snapshot={row.ID} />
                <p className="board-annotation">
                  {row["入口"]} → {row["主要操作与出口"]}
                </p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
function Overview() {
  useLanguage();
  return (
    <div className="overview-cover" data-overview="FORM">
      <div className="row between">
        <div className="brand">
          <i />
          Liftbod
        </div>
        <span className="overline">STRENGTH, RECORDED. / PROTOTYPE 01</span>
      </div>
      <div className="cover-title">
        <h1>
          Your strength.
          <br />
          Your own pace.
        </h1>
        <p>
          一套完整的力量训练交互原型
          <br />
          选择计划 → 逐组记录 → 看见积累
        </p>
      </div>
      <div className="cover-phones">
        {["P02-01", "P07-03", "P11-02"].map((id) => (
          <App key={id} snapshot={id} />
        ))}
      </div>
      <div className="row between" style={{ marginTop: 30 }}>
        <span className="overline">iPHONE · 中文 · 本地离线</span>
        <span className="tiny">
          PRD v0.7 / {INVENTORY.length} 个产品评审状态
        </span>
      </div>
    </div>
  );
}
const hash = decodeURIComponent(location.hash.slice(1));
const root = createRoot(document.getElementById("root"));
if (hash === "overview") root.render(<Overview />);
else if (hash === "boards") root.render(<Board />);
else if (hash.startsWith("state="))
  root.render(
    <div className="app-only">
      <App snapshot={hash.slice(6)} />
    </div>,
  );
else root.render(<App embed={hash === "embed"} />);
