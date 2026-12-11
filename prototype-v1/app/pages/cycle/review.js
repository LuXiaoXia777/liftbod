import * as E from "../../engine.js";
import { defaults, setupEntry, buildCycle, startSession, trainingPlan, trainingDaySessions, sessionRecord, sessionWindow, cycleProgress, cycleReviewState, cycleWeightReadings } from "./model.js";
const questionIds = ["P20-11","P20-12","P20-13","P20-14","P20-01","P20-03","P20-09","P20-04","P20-05","P20-08","P20-15"];
const preferenceStates = {
  reminders:"P24-02", data:"P24-03", privacy:"P24-05", terms:"P24-06",
};
const difficultyStates = {easy:"P21-23",right:"P21-24",hard:"P21-25"};
const summaryVariants = {
  "P21-23": {difficulty:"easy"},
  "P21-24": {difficulty:"right"},
  "P21-25": {difficulty:"hard"},
  "P21-26": {journal:true},
  "P21-27": {editor:{initialValue:"56"}},
  "P21-28": {editor:{initialValue:"19",error:true}},
  "P21-29": {saved:true,journal:true,difficulty:"right"},
  "P21-30": {saved:true,journal:true,difficulty:"right",editor:{edit:{point:"baseline",value:"60"}}},
  "P21-31": {saved:true,journal:true,difficulty:"right",editor:{edit:{point:"closing",value:"56"}}},
  "P21-32": {saved:true,journal:true,difficulty:"right",editor:{edit:{point:"closing",value:"19"},error:true}},
};
const focusLimitError = "最多选择三个重点部位。";
const durationError = "训练时长需为 10–180 分钟。";
const settingsVariants = {
  "P20-18": {prefs:{goal:"提升力量",level:"能独立安排和调整训练",focus:["背","腿"],days:[1,3,5],minutes:30}},
  "P20-19": {prefs:{flex:true,count:4,minutes:50},customDuration:true},
  "P20-20": {prefs:{minutes:50},customDuration:true},
  "P20-21": {settingsDetailsOpen:true,prefs:{focus:["背","肩","腿"],days:[3,5],count:2,
    topics:{3:"肩背",5:"臀腿"},dayMinutes:{3:40,5:50}}},
  "P20-22": {prefs:{days:[],count:0}},
  "P20-23": {prefs:{minutes:5},customDuration:true,error:durationError},
  "P20-24": {prefs:{focus:["背","肩","腿"]},error:focusLimitError},
};

function settingsState(u) {
  if (u.error === focusLimitError) return "P20-24";
  if (u.error === durationError) return "P20-23";
  if (u.error) return "P20-22";
  if (u.settingsDetailsOpen) return "P20-21";
  if (!u.settingsTouched) return "P20-16";
  if (u.customDuration) return "P20-20";
  return u.prefs?.flex ? "P20-19" : "P20-18";
}

function summaryState(s,u,period,progress) {
  const editor = u.cycleWeightEditor;
  if (editor?.error) return editor.edit ? "P21-32" : "P21-28";
  if (editor?.edit) return editor.edit.point === "baseline" ? "P21-30" : "P21-31";
  if (editor?.initialValue) return "P21-27";
  if (cycleWeightReadings(s,period,progress.records,E.today()).closing) return "P21-29";
  const feedback = s.cycleFeedback?.[period.start];
  if (feedback?.journal) return "P21-26";
  return difficultyStates[feedback?.difficulty] || "P21-18";
}

export function flowId(s, u) {
  if (u.route === "discover") {
    if (u.sheet === "discoverPlanActions") return E.official(u.planId) ? "P22-17" : "P22-18";
    if (u.sheet === "deletePlan") return "P22-16";
  }
  if (u.sheet === "endWorkoutMenu") return "P07-16";
  if (u.sheet === "restSettings") return u.route === "preferences" ? "P24-04" : "P07-18";
  if (
    u.route === "training" &&
    !u.sheet &&
    !u.exerciseCollapsed &&
    s.draft?.breakTimer &&
    !E.workoutRestRemaining(s.draft)
  )
    return "P07-17";
  if (
    u.route === "exercise" &&
    (["home", "sessionDay", "officialDetail", "swap", "preview"].includes(u.detailReturn) ||
      u.personalPlanReturn === "discover" && (u.detailReturn === "detail" || u.detailReturn === "library" && u.source === "editor"))
  )
    return u.detailReturn === "swap" && u.fromTraining ? "P07-23" : "P21-07";
  if (u.personalPlanReturn === "discover") {
    if (u.route === "editor") {
      if (u.sheet === "deletePlan") return "P22-16";
      if (u.editorSorting && u.editorIds?.length > 1) return "P22-19";
      if (u.editingId) return "P22-15";
      return u.editorIds?.length ? "P22-13" : "P22-10";
    }
    if (u.route === "library" && u.source === "editor") return u.selected?.length ? "P22-12" : "P22-11";
    if (u.route === "detail" && !E.official(u.planId)) return "P22-14";
  }
  const swapId = u.fromTraining
    ? ({muscles:"P07-21", equipment:"P07-22"}[u.swapFilterPanel] || (u.swapId ? "P07-20" : "P07-19"))
    : ({muscles:"P21-15", equipment:"P21-16"}[u.swapFilterPanel] || (u.swapId ? "P21-14" : "P21-08"));
  const ids = {
    setup: questionIds[u.stage || 0],
    generating: "P20-10",
    generationError: "P20-07",
    preview: u.previewPanel === "swap" ? swapId : u.previewPanel ? "P20-17" : "P20-06",
    planSettings: u.route === "planSettings" ? settingsState(u) : "P20-16",
    swap: swapId,
    move: u.moveConfirm ? "P21-17" : "P21-04",
    discover: u.discoverTab === "mine" ? (s.savedOfficialPlanIds?.length || s.plans.length ? "P22-07" : "P22-08") : "P22-01",
    officialDetail: !E.allowed(s,E.planOf(s,u.planId) || E.OFFICIAL[0]) ? "P22-06" :
      s.savedOfficialPlanIds?.includes(u.planId) ? "P22-09" : "P22-02",
    measure: "P23-05",
    preferences: preferenceStates[u.settingsSection] || "P23-06",
  };

  if (u.route === "sessionDay") {
    const day = trainingDaySessions(s, u.date || E.today());
    const chosen = day.find(o => o.id === u.chosen) || day[0];
    if (chosen) {
      if (sessionWindow(s,chosen) === "missed") return "P21-22";
      return chosen.warmupEnabled && chosen.cooldownEnabled ? "P21-12" : "P21-10";
    }
  }
  if (u.route === "home" || u.route === "sessionDay") {
    if (s.draft) return "P07-14";
    const {period, ordered} = trainingPlan(s, u.cycleStart);
    if (!period) return "P21-09";
    const progress = cycleProgress(s,period,ordered);
    const reviewed = cycleReviewState(period,progress,E.today());
    if (reviewed === "P21-18") return summaryState(s,u,period,progress);
    if (reviewed) return reviewed;
    if (ordered.some(item => !sessionRecord(s,item) && sessionWindow(s,item) === "missed"))
      return "P21-21";
    if (ordered.length && s.history.length) {
      const firstDay = ordered.filter(item => item.date === ordered[0].date);
      if (firstDay.every(item => sessionRecord(s, item))) return "P21-11";
    }
    return "P21-01";
  }
  if (u.route === "calendar") {
    if (u.calendarSection === "statistics") return u.calendarPeriod === "year" ? "P23-08" : "P23-04";
    if (u.calendarPeriod === "year") return "P23-07";
    if (u.sheet === "calendarSchedule") return "P23-09";
    if (u.date > E.today()) return "P23-02";
    if (!s.history.length && !s.sessions?.length && !s.measurements?.length) return "P23-03";
    return "P23-01";
  }
  return ids[u.route];
}
export function cycleFixture(id) {
  const summaryVariant = summaryVariants[id];
  const settingsVariant = settingsVariants[id];
  const incomplete = id === "P21-20";
  const weekAdvanced = ["P21-21","P21-22"].includes(id);
  const finished = incomplete || !!summaryVariant || ["P21-18","P23-07","P23-08"].includes(id);
  const s = E.blank(),
    day = E.today(),
    p = defaults(E.addDays(day,incomplete ? -28 : finished ? -27 : weekAdvanced ? -7 : 0));
  Object.assign(p,{sex:"女",birthday:"1996-06-15",weightKg:60,heightCm:168});
  s.loggedIn = true;
  s.onboarded = true;
  s.unit = "kg";
  s.member = id.startsWith("P22-") ? "free" : "pro";
  const cycle = buildCycle(p);
  const o = cycle.sessions[0];
  const u = {
    route: "home",
    stage: 0,
    date: day,
    month: day.slice(0, 7),
    prefs: p,
    chosen: o.id,
    swapIndex: 0,
    later: false,
    swapId: null,
    planId: id === "P22-06" ? "lower" : "full",
    calendarSection: ["P23-04","P23-05","P23-08"].includes(id) ? "statistics" : "calendar",
    calendarPeriod: ["P23-07","P23-08"].includes(id) ? "year" : "month",
  };
  if (id === "P21-09") return { s, u };
  if (id === "P20-11") return { s, u: {...u, ...setupEntry(s,"home")} };
  if (id.startsWith("P20") && id !== "P20-16" && !settingsVariant) {
    if (questionIds.includes(id)) {
      u.route = "setup";
      u.stage = questionIds.indexOf(id);
      if (u.stage === 9) p.focus = ["肩","背"];
    } else if (["P20-06","P20-17"].includes(id)) {
      u.route = "preview";
      u.expandedDate = o.date;
      if (id === "P20-17") u.previewPanel = "day";
    } else if (id === "P20-07") {
      u.route = "generationError";
    } else if (id === "P20-10") {
      u.route = "generating";
    }
    return { s, u };
  }
  s.cycle = { start: cycle.start, end: cycle.end };
  s.sessions = cycle.sessions;
  if (id === "P21-12") {
    o.warmupEnabled = true;
    o.cooldownEnabled = true;
  }
  s.preferences = p;
  s.profile.goal = p.goal;
  const summary = ["P08-01", "P08-09"].includes(id);
  const recordDetail = id.startsWith("P10-");
  if (summary || recordDetail || weekAdvanced || ["P21-11","P23-01","P23-04","P23-05","P24-03"].includes(id)) {
    startSession(s, o);
    if (weekAdvanced) s.draft.date = E.addDays(o.date,1);
    for (const exercise of s.draft.exercises)
      for (const set of exercise.sets) set.done = true;
    s.draft.elapsed = summary ? 2058 : 180;
    s.draft.startedAt = Date.now() - s.draft.elapsed * 1000;
    const result = E.save(s);
    if (summary) {
      if (id === "P08-09") s.history.at(-1).effort = "合适";
      return { s, u: { ...u, route: "journal", historyId: result.id,
        journal: id === "P08-09" ? "今天的训练节奏很合适。" : "" } };
    }
    if (recordDetail) {
      return { s, u: { ...u, route: id === "P10-02" ? "historyEdit" : "history",
        historyId: result.id, historyReturn: "home",
        ...(id === "P10-02" && { historyEdit: E.clone(s.history.at(-1)) }),
        ...(id === "P10-03" && { sheet: "deleteHistory" }) } };
    }
  }
  const workoutDialogs = {
    "P07-13": "confirmExitWorkout",
    "P07-16": "endWorkoutMenu",
    "P08-07": "saving",
    "P08-08": "saveFailed",
  };
  if (workoutDialogs[id]) {
    startSession(s, o);
    s.draft.exercises[0].sets[0].done = true;
    if (id !== "P07-13")
      for (const exercise of s.draft.exercises)
        for (const set of exercise.sets) set.done = true;
    s.failSave = id === "P08-08";
    return {s, u: {...u, route:"training", sheet:workoutDialogs[id]}};
  }
  if (finished) {
    for (const [index,session] of (incomplete ? cycle.sessions.slice(0,9) : cycle.sessions).entries()) {
      startSession(s, session);
      s.draft.date = session.date;
      for (const exercise of s.draft.exercises)
        for (const set of exercise.sets) {
          set.done = true;
          if (E.ex(exercise.id).kind === "weight") set.weight = 10 + Math.floor(index / p.count) * 2;
        }
      s.draft.elapsed = (36 + index % 4 * 2) * 60;
      s.draft.startedAt = Date.now() - s.draft.elapsed * 1000;
      E.save(s);
    }
    s.measurements = [{metric:"体重",date:cycle.start,value:p.weightKg}];
    if (summaryVariant?.saved)
      s.measurements.push({metric:"体重",date:day,value:56,cycleStarts:[cycle.start]});
    if (summaryVariant?.journal || summaryVariant?.difficulty)
      s.cycleFeedback = {[cycle.start]:{
        ...(summaryVariant.difficulty && {difficulty:summaryVariant.difficulty}),
        ...(summaryVariant.journal && {journal:"这轮动作更稳了，下次想把热身做得更充分。"}),
      }};
    if (summaryVariant?.editor) u.cycleWeightEditor = E.clone(summaryVariant.editor);
  }
  if (id === "P21-04") u.newDate = E.addDays(day, 1);
  if (id === "P21-17") {
    u.newDate = cycle.sessions[1].date;
    u.moveConfirm = true;
  }
  if (["P21-15","P21-16"].includes(id)) u.swapFilterPanel = id === "P21-15" ? "muscles" : "equipment";
  const swapExample = E.EXERCISES.find(exercise => exercise.name === "俯身杠铃划船")?.id;
  if (id === "P21-14") u.swapId = swapExample;
  if (["P07-19","P07-20","P07-21","P07-22","P07-23"].includes(id)) {
    startSession(s, o);
    u.fromTraining = true;
    u.swapExerciseId = o.exercises[0];
    if (id === "P07-20") u.swapId = swapExample;
    if (id === "P07-21" || id === "P07-22") u.swapFilterPanel = id === "P07-21" ? "muscles" : "equipment";
    if (id === "P07-23") {
      u.detailReturn = "swap";
      u.exerciseId = swapExample;
    }
  }
  if (["P23-02","P23-09"].includes(id)) u.date = cycle.sessions[1].date;
  if (id === "P23-09") u.sheet = "calendarSchedule";
  if (["P23-04","P23-08"].includes(id)) {
    u.metric = "腰围";
    const monthStart = day.slice(0,7) + "-01";
    const yearStart = day.slice(0,4) + "-01-01";
    const source = s.history[0];
    const earlier = id === "P23-04"
      ? [monthStart,E.addDays(monthStart,2),E.addDays(monthStart,5),E.addDays(monthStart,8)]
      : ["01","02","04","05","07","08","09","10"].flatMap((month,i) =>
        [`${day.slice(0,4)}-${month}-06`, ...(i % 3 === 0 ? [`${day.slice(0,4)}-${month}-14`] : [])]);
    const extras = earlier.filter(date => date < day);
    for (const [index,date] of extras.entries()) {
      const record = E.clone(source);
      record.id = "calendar-demo-" + date;
      record.date = date;
      record.elapsed = (28 + index * 3) * 60;
      delete record.occurrenceId;
      for (const exercise of record.exercises) for (const set of exercise.sets) {
        if (E.ex(exercise.id).kind === "weight") set.weight = 12 + index * 2;
      }
      s.history.push(record);
    }
    const readings = id === "P23-04" ? [monthStart,E.addDays(monthStart,5)] : [yearStart,...extras.filter((_,index) => index % 3 === 0)];
    (s.measurements ||= []).push(...[...new Set([...readings.filter(date => date < day),day])]
      .map((date,index) => ({metric:"腰围",date,value:Number((82 - index * .6).toFixed(1))})));
  }
  const routes = {
    "P20-16": "planSettings",
    "P07-01": "training",
    "P07-19": "swap",
    "P07-20": "swap",
    "P07-21": "swap",
    "P07-22": "swap",
    "P07-23": "exercise",
    "P21-10": "sessionDay",
    "P21-12": "sessionDay",
    "P21-08": "swap",
    "P21-14": "swap",
    "P21-15": "swap",
    "P21-16": "swap",
    "P21-04": "move",
    "P21-17": "move",
    "P22-01": "discover",
    "P22-02": "officialDetail",
    "P22-06": "officialDetail",
    "P22-07": "discover",
    "P22-08": "discover",
    "P22-09": "officialDetail",
    "P22-10": "editor",
    "P22-11": "library",
    "P22-12": "library",
    "P22-13": "editor",
    "P22-14": "detail",
    "P22-15": "editor",
    "P22-16": "editor",
    "P22-17": "discover",
    "P22-18": "discover",
    "P22-19": "editor",
    "P23-05": "measure",
    "P23-06": "preferences",
    "P24-04": "preferences",
  };
  u.settingsSection = Object.keys(preferenceStates).find(section => preferenceStates[section] === id);
  u.route = u.settingsSection ? "preferences" : routes[id] || (id.startsWith("P23") ? "calendar" : "home");
  if (id === "P24-02") Object.assign(s,{notifications:true,notifyTime:"19:00"});
  if (id === "P24-03") s.measurements = [{metric:"体重",date:day,value:60}];
  if (id === "P24-04") Object.assign(u,{sheet:"restSettings",restChoice:90});
  const personalFormExercises = ["bench","row","press"];
  if (["P22-07","P22-08","P22-17","P22-18"].includes(id)) u.discoverTab = "mine";
  if (["P22-07","P22-09","P22-17","P22-18"].includes(id)) s.savedOfficialPlanIds = ["full"];
  if (["P22-07","P22-14","P22-15","P22-16","P22-17","P22-18","P22-19"].includes(id)) {
    const movements = ["P22-15","P22-16","P22-18","P22-19"].includes(id)
      ? personalFormExercises : [...personalFormExercises,"pulldown","raise"];
    const personal = E.createPlan(s,"周末上肢训练",movements);
    if (!["P22-07","P22-17"].includes(id)) u.planId = personal.id;
    if (["P22-15","P22-16","P22-19"].includes(id)) Object.assign(u,{
      editingId:personal.id,formName:s.plans[0].name,editorIds:[...s.plans[0].exercises],
    });
    if (id === "P22-16") u.sheet = "deletePlan";
    if (id === "P22-19") u.editorSorting = true;
  }
  if (["P22-17","P22-18"].includes(id)) u.sheet = "discoverPlanActions";
  if (["P22-10","P22-11","P22-12","P22-13","P22-14","P22-15","P22-16","P22-19"].includes(id)) {
    Object.assign(u, {personalPlanReturn:"discover", discoverTab:"mine"});
  }
  if (["P22-11","P22-12"].includes(id)) Object.assign(u,{
    source:"editor",returnRoute:"editor",selected:id === "P22-12" ? personalFormExercises : [],
    formName:id === "P22-12" ? "周末上肢训练" : "",
  });
  if (id === "P22-13") Object.assign(u,{formName:"周末上肢训练",editorIds:personalFormExercises});
  if (id === "P20-16") Object.assign(u,{settingsSource:"home",replacesCycle:cycle.start});
  if (settingsVariant) Object.assign(u,{
    route:"planSettings",settingsSource:"home",replacesCycle:cycle.start,settingsTouched:true,
    ...settingsVariant,prefs:{...p,...settingsVariant.prefs},
    ...(id === "P20-22" && {error:"请选择 " + day + " 或以后的开始日期，并安排每周至少一次训练。"}),
  });
  if (["P22-01","P23-06"].includes(id)) {
    s.cycle = null;
    s.sessions = [];
  }
  if (id === "P21-22") {
    const missed = cycle.sessions[1];
    Object.assign(u,{route:"sessionDay",date:missed.date,chosen:missed.id});
  }
  if (id === "P07-01") {
    o.warmupEnabled = true;
    startSession(s, o);
    u.exerciseIndex = 1;
  }
  if (id === "P21-07") {
    u.route = "exercise";
    u.exerciseId = o.exercises[0];
    u.detailReturn = "sessionDay";
  }
  if (id === "P23-05") {
    u.measureDate = day;
    u.measureValue = "";
  }
  if (id === "P23-01") {
    const firstMovement = s.history[0].exercises[0];
    firstMovement.sets.push(
      {...firstMovement.sets[0],weight:12,reps:12},
      {...firstMovement.sets[0],weight:12,reps:10},
    );
    s.sessions.push({
      ...o,
      id: "review-official",
      source: "官方计划",
      name: E.OFFICIAL[0].name,
    });
  }
  if (id === "P23-03") {
    s.cycle = null;
    s.sessions = [];
  }
  return { s, u };
}
