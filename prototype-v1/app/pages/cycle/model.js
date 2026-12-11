import * as E from "../../engine.js";
import { bodyMeasurements } from "../stats/stats-data.js";

export const goals = ["减脂", "增肌", "提升力量", "恢复规律训练"];
export const regions = ["胸", "背", "肩", "手臂", "核心", "臀", "腿"];
export const equipment = {
  Dumbbell: "哑铃",
  Barbell: "杠铃",
  Machine: "固定器械",
  Cable: "绳索器械",
  "Smith machine": "史密斯机",
  Kettlebell: "壶铃",
  Bodyweight: "自重",
  "Resistance band": "弹力带",
  "Other equipment": "其他配件",
};
export const themes = {
  肩背: ["背", "肩"],
  胸腹: ["胸", "核心"],
  臀腿: ["臀", "腿"],
  上肢: ["胸", "背", "肩", "手臂"],
  全身: ["腿", "胸", "背", "核心"],
};
export const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
export const weekDay = (d) => new Date(d + "T12:00:00").getDay();
export const span = (start, n) =>
  Array.from({ length: n }, (_, i) => E.addDays(start, i));
export const planWeekIndex = (start,date) => Math.floor((Date.parse(date)-Date.parse(start))/604800000);
export function planWeekRange(start,index) {
  return {start:E.addDays(start,index*7),end:E.addDays(start,index*7+6)};
}
export function defaults(start = E.today()) {
  const first = weekDay(start);
  return {
    sex:"",birthday:"",weightKg:"",heightCm:"",weightUnit:"kg",heightUnit:"cm",gearUnknown:false,
    goal: "增肌",
    focus: [],
    level: "能独立使用常见器械",
    recent: "1–3 次",
    barrier: "",
    start,
    count: 3,
    days: [first, (first + 2) % 7, (first + 5) % 7],
    flex: false,
    minutes: 45,
    dayMinutes: {},
    topics: {},
    gear: Object.keys(equipment),
    support: ["训练凳", "单杠", "双杠"],
    favorites: [],
    avoid: [],
  };
}
const benchNeeded = (e) =>
  /卧推|飞鸟|保加利亚|上斜|胸托/.test(e.name) ||
  ["bench", "split"].includes(e.id);
export function eligible(p, e) {
  if (!p.gear.includes(e.equipment) || p.avoid.includes(e.id)) return false;
  if(p.machineTypes && e.equipment==='Machine' && !p.machineTypes.some(t=>e.name.includes(t)))return false;
  if (e.equipment==='Barbell' && /深蹲/.test(e.name) && !p.support.includes('深蹲架'))return false;
  if (benchNeeded(e) && !p.support.includes("训练凳")) return false;
  if (/引体向上/.test(e.name) && !p.support.includes("单杠")) return false;
  if (/双杠/.test(e.name) && !p.support.includes("双杠")) return false;
  if (p.level === "需要动作指导" && /抓举|高翻|潘德雷/.test(e.name))
    return false;
  return true;
}
export function availableEquipment(p) {
  return p.gearUnknown ? {
    ...p,gear:Object.keys(equipment),support:["训练凳","深蹲架","单杠","双杠"],machineTypes:undefined,
  } : p;
}
export function buildCycle(p) {
  p = availableEquipment(p);
  if (!p.start || !p.count || (!p.flex && p.count !== p.days.length))
    return { error: "请让每周次数与选中的训练日一致。" };
  const all = span(p.start, 28),
    days = p.flex
      ? Array.from(
          { length: p.count },
          (_, i) => (weekDay(p.start) + Math.floor((i * 7) / p.count)) % 7,
        )
      : p.days;
  const focus = p.focus[0];
  const splits = ["肩背", "胸腹", "臀腿"];
  const preferredSplit = r => r === "手臂" ? "上肢" : splits.find(t => themes[t].includes(r));
  const ordered = [...new Set([...p.focus.map(preferredSplit).filter(Boolean), ...splits])];
  const pool = E.EXERCISES.filter((e) => eligible(p, e));
  const availableIds = new Set(pool.map(exercise => exercise.id));
  const preferred = (e) => (p.favorites.includes(e.id) ? -10 : 0);
  const ageReturn = ["0 次", "1–3 次"].includes(p.recent);
  const sessions = [];
  for (const date of all.filter((d) => days.includes(weekDay(d)))) {
    const slot = sessions.length % p.count,
      weekday = weekDay(date);
    const override = p.dateOverrides?.[date] || {};
    const assigned = override.topic || (!p.flex && p.topics[weekday]);
    const topic =
      assigned ||
      (p.goal === "减脂" ? "全身" : null) ||
      (p.count === 1
        ? focus
          ? ordered[0]
          : "全身"
        : ordered[slot % ordered.length]);
    const baseParts = themes[topic] || [topic];
    const focusParts = p.focus.filter(r => baseParts.includes(r) || (!assigned && p.goal === "减脂"));
    const parts = [...new Set([...focusParts, ...baseParts])];
    const minutes = Number(override.minutes ?? ((!p.flex && p.dayMinutes[weekday]) || p.minutes));
    if (!Number.isFinite(minutes) || minutes < 10 || minutes > 180)
      return { error: "请设置 10–180 分钟的训练时长。" };
    const max = Math.max(2, Math.min(p.goal === "恢复规律训练" ? 4 : 6, Math.floor(minutes / 10)));
    const ranked = pool
      .filter((e) => parts.some((r) => e.trainingRegions.includes(r)))
      .sort((a, b) => preferred(a) - preferred(b));
    if (!ranked.length)
      return {
        error:
          "「" + topic + "」缺少符合条件的动作。请调整训练偏好或训练主题。",
      };
    const ids = [
      ...new Set([
        ...parts
          .map((r) => ranked.find((e) => e.trainingRegions.includes(r))?.id)
          .filter(Boolean),
        ...ranked.map((e) => e.id),
      ]),
    ].slice(0, max);
    const count =
      ageReturn && sessions.length < p.count
        ? 1
        : p.level === "需要动作指导"
          ? 1
          : 2;
    sessions.push({
      id: "ai-" + p.start + "-" + date,
      date,
      name: topic + "训练",
      source: "AI 定制",
      series: "ai-" + p.start + "-" + weekday,
      minutes,
      exercises: override.exercises
        ? [...new Set([...override.exercises.filter(id => availableIds.has(id)),...ids])].slice(0,ids.length)
        : ids,
      ...(override.warmupEnabled ? {warmupEnabled:true} : {}),
      ...(override.cooldownEnabled ? {cooldownEnabled:true} : {}),
      sets: count,
      reps: p.goal === "提升力量" ? 8 : 12,
    });
  }
  return { start: p.start, end: all.at(-1), sessions };
}
export function periodForDate(s,date) {
  return (s.cyclesAI?.length?s.cyclesAI:[s.cycle]).find(c=>c && c.start<=date && date<=c.end);
}
export function trainingPlan(s, cycleStart, today = E.today()) {
  const sessions = s.sessions || [];
  const periods = (s.cyclesAI?.length ? s.cyclesAI : [s.cycle].filter(Boolean))
    .filter(c => !c.replaced).sort((a,b) => a.start.localeCompare(b.start));
  const period = periods.find(c => c.start === cycleStart) ||
    periods.findLast(c => c.start <= today && today <= c.end) ||
    periods.find(c => c.start > today) || periods.at(-1);
  const entries = period ? sessions.filter(item => item.date >= period.start && item.date <= period.end) : sessions;
  const extraSessions = period ? sessions.filter(item => item.movedFromCycle === period.start &&
    (item.date < period.start || item.date > period.end)) : [];
  const ordered = [...entries, ...extraSessions].sort((a,b) => a.date.localeCompare(b.date));
  return { period, entries, extraSessions, ordered };
}
export function isRestDay(s,date,period=periodForDate(s,date)) {
  return !!period && period.start<=date && date<=period.end &&
    !s.sessions?.some(a=>a.date===date) && !s.history.some(h=>h.date===date);
}
export function sessionRecord(s, o) {
  return o && s.history.find((h) => h.occurrenceId === o.id && E.qualifies(h));
}
export function trainingDaySessions(s, date) {
  return (s.sessions || []).filter(session => session.date === date && !sessionRecord(s, session));
}
export function sessionWindow(s, session, today = E.today()) {
  if (session.source !== "AI 定制") return "open";
  const cycleStart = session.series?.match(/^ai-(\d{4}-\d{2}-\d{2})-/)?.[1] ||
    session.movedFromCycle || periodForDate(s,session.date)?.start || s.cycle?.start;
  if (!cycleStart) return "open";
  const week = planWeekRange(cycleStart,planWeekIndex(cycleStart,session.date));
  const replaced = s.cyclesAI?.find(cycle => cycle.start === cycleStart && cycle.replaced);
  if (today > week.end || (replaced && today > replaced.end)) return "missed";
  return today < week.start ? "upcoming" : "open";
}
export function cycleProgress(s, period, ordered) {
  const sessions = period ? ordered.filter(item => {
    if (item.source !== "AI 定制") return false;
    const plannedCycle = item.series?.match(/^ai-(\d{4}-\d{2}-\d{2})-/)?.[1];
    return (plannedCycle || item.movedFromCycle || period.start) === period.start;
  }) : [];
  const days = new Map();
  const records = [];
  for (const session of sessions) {
    const record = sessionRecord(s,session);
    if (record) records.push(record);
    days.set(session.date, (days.get(session.date) ?? true) && Boolean(record));
  }
  return {
    total:sessions.length, records, days:[...days.values()],
    complete:sessions.length > 0 && records.length === sessions.length,
  };
}
export function cycleReviewState(period,progress,today) {
  if (progress.complete) return "P21-18";
  if (period && period.end < today && progress.total > 0) return "P21-20";
  return null;
}
export function cycleWeightReadings(s,period,records,today) {
  const dates = records.map(record => record.date).sort();
  const firstDate = dates[0] || period.start;
  const lastDate = dates.at(-1) || period.start;
  const weights = bodyMeasurements(s,today)
    .filter(item => item.metric === "体重" && item.value >= 20 && item.value <= 400 && item.date <= today)
    .sort((a,b) => a.date.localeCompare(b.date));
  const savedClosing = weights.findLast(item => item.cycleStarts?.includes(period.start) && item.date >= lastDate);
  const baseline = weights.findLast(item => item.date <= firstDate && item.date !== savedClosing?.date);
  const closing = savedClosing ||
    (records.length && baseline?.date !== lastDate ? weights.findLast(item => item.date === lastDate) : null);
  return {baseline,closing};
}
export function pending(s, o) {
  return !sessionRecord(s, o) && sessionWindow(s,o) !== "missed";
}
function sessionSupport(session) {
  if (/臀|腿|全身/.test(session.name) || ["full","lower"].includes(session.template))
    return { warmupId: "warmup-bodyweight-half-squat", cooldownId: "cooldown-standing-quad-stretch" };
  if (/胸|核心/.test(session.name) || session.template === "chest")
    return { warmupId: "warmup-standing-rotation", cooldownId: "cooldown-wall-chest-stretch" };
  return { warmupId: "warmup-shoulder-circles", cooldownId: "cooldown-cross-body-shoulder" };
}

export function sessionSupplement(session, kind, activity) {
  const key = kind + "Id";
  if (activity) return activity.exercises.some(exercise => exercise.id === activity[key]) ? E.ex(activity[key]) : null;
  return session[kind + "Enabled"] ? E.ex(sessionSupport(session)[key]) : null;
}

const WARMUP_REPS = 10;
const COOLDOWN_SECONDS = 30;
export function sessionPrescription(session, exercise) {
  if (exercise.purpose === "warmup") return "1 组 × " + WARMUP_REPS + " 次";
  if (exercise.purpose === "cooldown") return "1 组 × " + COOLDOWN_SECONDS + " 秒";
  const perSet = exercise.kind === "time" ? "30 秒" : (session.reps || 12) + " 次";
  return session.sets + " 组 × " + perSet;
}
export function startSession(s, o) {
  const warmup = sessionSupplement(o, "warmup");
  const cooldown = sessionSupplement(o, "cooldown");
  const exercises = [...(warmup ? [warmup.id] : []), ...o.exercises, ...(cooldown ? [cooldown.id] : [])];
  if (!E.start(s, { id: o.id, name: o.name, exercises }).ok) return;
  const draft = s.draft;
  draft.occurrenceId = o.id;
  draft.warmupId = warmup?.id;
  draft.cooldownId = cooldown?.id;
  draft.source = o.source;
  draft.requirements = o.exercises.map((id) => ({ id, count: o.sets }));
  draft.exercises.forEach((x) => {
    const set = x.sets[0];
    x.visibleSets = 1;
    if (x.id === warmup?.id || x.id === cooldown?.id) {
      set.weight = 0;
      set.reps = x.id === warmup?.id ? WARMUP_REPS : COOLDOWN_SECONDS;
      set.warmup = true;
      return;
    }
    if (!E.latest(s, x.id) && E.ex(x.id).kind !== "time")
      set.reps = o.reps || 12;
    x.sets = Array.from({ length: o.sets }, () => ({ ...set }));
  });
}
export function changeTargets(s, o, later) {
  return (s.sessions || []).filter(
    (a) =>
      pending(s, a) &&
      (a.id === o.id || (later && a.date >= o.date && a.series === o.series)),
  );
}
export function bodyMetric(p) {
  if (p?.goal === "增肌") return ({ 臀:"臀围",腿:"大腿围",胸:"胸围",手臂:"上臂围",核心:"腰围" })[p.focus?.[0]] || "胸围";
  return "腰围";
}
export function setupEntry(s, from, start = E.today()) {
  const saved = s.preferences;
  const base = defaults(start);
  return {
    route: "setup", stage: 0, setupReturn: from,
    prefs: {
      ...base, ...saved, start, dateOverrides: {},
      gear: s.gearPreference || saved?.gear || ["Bodyweight"],
      support:saved?.support || [],machineTypes:saved?.machineTypes || [],
      goal: saved?.goal === "提升线条感" ? "增肌" : saved?.goal || "",
      level: saved?.level || "", recent: saved?.recent || "",
    },
    customDuration: !!saved && ![20,30,45,60].includes(+saved.minutes),
  };
}
export function launchEntry(s) {
  if (s.cycle || s.cyclesAI?.length || s.sessions?.length || s.preferences || s.history?.length)
    return { route: "home" };
  return setupEntry(s, null);
}

export function activeProfile(s) {
  return {...defaults(),...s.preferences};
}

export function migrateSchedules(s) {
  if (Array.isArray(s.sessions)) return;
  s.sessions = [];
  for (const plan of E.OFFICIAL) {
    const cycle = s.cycles?.[plan.id];
    if (!cycle) continue;
    for (const date of cycle.dates || []) {
      const id = "official-" + plan.id + "-" + date;
      const record = s.history.find(
        (h) =>
          h.planId === plan.id && h.date === date && h.cycleId === cycle.id,
      );
      if (record) record.occurrenceId = id;
      s.sessions.push({
        id,
        date,
        series: cycle.id,
        template: plan.id,
        source: "官方计划",
        name: plan.name,
        minutes: plan.minutes,
        sets: plan.sets,
        reps: 12,
        exercises: [...E.scheduledPlan(s, plan.id, date).exercises],
      });
    }
  }
}
