import libraryTaxonomy from "./pages/library/taxonomy.json" with {type:"json"};
import libraryCatalog from "./pages/library/catalog.json" with {type:"json"};
export function localDate(value = new Date()) {
  return `${value.getFullYear()}-${String(value.getMonth()+1).padStart(2,"0")}-${String(value.getDate()).padStart(2,"0")}`;
}
export const today = () => localDate();
export const TODAY = today();
export const clone = (x) => JSON.parse(JSON.stringify(x));
export const EXERCISES = [
  {
    id: "squat",
    aliases: ["杠铃背蹲"],
    name: "Barbell Squat",
    equipment: "Barbell",
    muscle: "Quads",
    assist: ["Glutes", "Core"],
    back: false,
    tip: "Keep your whole foot grounded. Brace, then sit between your hips.",
    kind: "weight",
  },
  {
    id: "bench",
    aliases: ["杠铃平板卧推"],
    name: "Barbell Bench Press",
    equipment: "Barbell",
    muscle: "Chest",
    assist: ["Triceps", "Shoulders"],
    tip: "Keep your shoulders supported. Lower with control and press smoothly.",
    kind: "weight",
  },
  {
    id: "row",
    name: "Seated Cable Row",
    equipment: "Cable",
    muscle: "Back",
    assist: ["Biceps"],
    tip: "Stay tall. Draw your elbows back without swinging your torso.",
    kind: "weight",
  },
  {
    id: "rdl",
    aliases: ["杠铃罗马尼亚硬拉"],
    name: "Romanian Deadlift",
    equipment: "Barbell",
    muscle: "Hamstrings",
    assist: ["Glutes", "Back"],
    tip: "Soften your knees. Hinge at the hips with the bar close to your legs.",
    kind: "weight",
  },
  {
    id: "press",
    name: "Dumbbell Shoulder Press",
    equipment: "Dumbbell",
    muscle: "Shoulders",
    assist: ["Triceps"],
    tip: "Keep your ribs stacked. Press upward in a comfortable range.",
    kind: "weight",
  },
  {
    id: "curl",
    name: "Dumbbell Curl",
    equipment: "Dumbbell",
    muscle: "Biceps",
    assist: [],
    tip: "Keep your elbows still and lower the weights with control.",
    kind: "weight",
  },
  {
    id: "pulldown",
    name: "Lat Pulldown",
    equipment: "Cable",
    muscle: "Back",
    assist: ["Biceps"],
    tip: "Pull your elbows down toward your sides. Return with control.",
    kind: "weight",
  },
  {
    id: "plank",
    name: "Forearm Plank",
    equipment: "Bodyweight",
    muscle: "Core",
    assist: ["Shoulders"],
    tip: "Keep a long line from shoulders to heels. Breathe steadily.",
    kind: "time",
  },
  {
    id: "split",
    name: "Dumbbell Split Squat",
    equipment: "Dumbbell",
    muscle: "Quads",
    assist: ["Glutes"],
    tip: "Lower vertically and press through your front foot.",
    kind: "weight",
  },
  {
    id: "triceps",
    name: "Cable Triceps Pushdown",
    equipment: "Cable",
    muscle: "Triceps",
    assist: [],
    tip: "Keep your upper arms close to your sides. Extend without swinging.",
    kind: "weight",
  },
  {
    id: "raise",
    name: "Dumbbell Lateral Raise",
    equipment: "Dumbbell",
    muscle: "Shoulders",
    assist: [],
    tip: "Lift with soft elbows, then lower slowly.",
    kind: "weight",
  },
  {
    id: "calf",
    name: "Standing Calf Raise",
    equipment: "Machine",
    muscle: "Calves",
    assist: [],
    tip: "Rise smoothly and lower through a comfortable range.",
    kind: "weight",
  },
  ...libraryCatalog,
].map(exercise=>({...exercise,...libraryTaxonomy.exercises[exercise.id]}));
export const WARMUP_EXERCISES = [
  {
    id: "warmup-shoulder-circles",
    name: "肩部绕环",
    muscle: "Shoulders",
    primaryMuscles: ["三角肌"],
    trainingRegions: ["肩"],
    tip: "双臂自然下垂，慢慢向后绕肩，保持颈部放松。",
  },
  {
    id: "warmup-standing-rotation",
    name: "站姿转体",
    muscle: "Core",
    primaryMuscles: ["腹斜肌"],
    trainingRegions: ["核心"],
    tip: "双脚与肩同宽，轻轻向两侧转动上身，左右交替。",
  },
  {
    id: "warmup-bodyweight-half-squat",
    name: "徒手半蹲",
    muscle: "Quads",
    primaryMuscles: ["股四头肌"],
    trainingRegions: ["腿"],
    tip: "双脚站稳，屈髋屈膝蹲到舒适深度，再站直。",
  },
].map(exercise => ({ ...exercise, equipment: "Bodyweight", assist: [], kind: "weight", purpose: "warmup" }));
const COOLDOWN_EXERCISES = [
  {
    id: "cooldown-cross-body-shoulder",
    name: "横臂拉伸",
    muscle: "Shoulders",
    primaryMuscles: ["三角肌后束"],
    trainingRegions: ["肩"],
    tip: "将一侧手臂横过胸前，另一只手轻托上臂，肩膀放松。两侧各保持 15 秒。",
  },
  {
    id: "cooldown-wall-chest-stretch",
    name: "扶墙胸部拉伸",
    muscle: "Chest",
    primaryMuscles: ["胸大肌"],
    trainingRegions: ["胸"],
    tip: "一侧前臂轻扶墙面，身体缓慢向外转至舒适范围。两侧各保持 15 秒。",
  },
  {
    id: "cooldown-standing-quad-stretch",
    name: "站姿股四头肌拉伸",
    muscle: "Quads",
    primaryMuscles: ["股四头肌"],
    trainingRegions: ["腿"],
    tip: "扶稳支撑物，屈膝将脚跟缓慢靠近臀部。两侧各保持 15 秒。",
  },
].map(exercise => ({ ...exercise, equipment: "Bodyweight", assist: [], kind: "time", purpose: "cooldown" }));
export const ex = id => EXERCISES.find(x => x.id === id) || WARMUP_EXERCISES.find(x => x.id === id) ||
  COOLDOWN_EXERCISES.find(x => x.id === id) || EXERCISES[0];
export const OFFICIAL = [
  {
    id: "full",
    name: "Full Body Foundations",
    splits: ["full"],
    subtitle: "A strong place to start.",
    category: "Strength",
    tag: "FULL BODY",
    free: true,
    target: 8,
    minutes: 45,
    exercises: ["squat", "bench", "row", "rdl", "press"],
    sets: 1,
  },
  {
    id: "upper",
    name: "Back & Shoulders",
    splits: ["upper"],
    subtitle: "Build your upper-body practice.",
    category: "Strength",
    tag: "UPPER BODY",
    free: false,
    target: 12,
    minutes: 40,
    exercises: ["row", "pulldown", "press", "raise"],
    sets: 1,
  },
  {
    id: "lower",
    name: "Lower Body Focus",
    splits: ["lower"],
    subtitle: "Grounded. Balanced. Strong.",
    category: "Build muscle",
    tag: "LOWER BODY",
    free: false,
    target: 10,
    minutes: 40,
    exercises: ["squat", "rdl", "split", "calf"],
    sets: 1,
  },
  {
    id: "chest",
    name: "Push Day Essentials",
    splits: ["push", "upper"],
    subtitle: "Make every rep intentional.",
    category: "Powerlifting",
    tag: "CHEST & ARMS",
    free: false,
    target: 6,
    minutes: 35,
    exercises: ["bench", "press", "triceps"],
    sets: 1,
  },
  {
    id: "pull",
    name: "背部拉力训练",
    subtitle: "背部与肱二头肌",
    category: "Strength",
    splits: ["pull", "upper"],
    tag: "PULL",
    free: false,
    target: 8,
    minutes: 30,
    exercises: ["pulldown", "row", "curl"],
    sets: 1,
  },
];
export function blank() {
  return {
    version: 1,
    onboarded: false,
    step: 0,
    profile: {
      goal: "",
      frequency: "",
      age: "",
      birthDate: "",
      height: "",
      weight: "",
      fat: "",
      heightUnit: "cm",
      bodyUnit: "lb",
      bodyDate: today(),
    },
    unit: "lb",
    member: "free",
    loggedIn: false,
    plans: [],
    savedOfficialPlanIds: [],
    history: [],
    draft: null,
    pending: null,
    seq: 1,
    failSave: false,
    failPlan: false,
    loginFail: false,
    storageError: false,
  };
}
export function planOf(s, id) {
  return OFFICIAL.find((p) => p.id === id) || s.plans.find((p) => p.id === id);
}
export const official = (id) => OFFICIAL.some((p) => p.id === id);
export const completed = (d) =>
  d?.exercises.reduce((a, e) => a + e.sets.filter((t) => t.done).length, 0) ||
  0;
export const allowed = (s, p) =>
  !official(p.id) || p.free || s.member === "pro";
export const canCreate = (s) => s.member === "pro" || s.plans.length < 12;
export const kgTo = (n, unit) =>
  n === ""
    ? ""
    : Math.round(Number(n) * (unit === "lb" ? 2.20462262185 : 1) * 10) / 10;
export const toKg = (n, unit) =>
  n === "" ? "" : Number(n) / (unit === "lb" ? 2.20462262185 : 1);
export function validSet(t, kind = "weight") {
  return kind === "time"
    ? Number.isInteger(+t.reps) && +t.reps >= 1 && +t.reps <= 3600
    : t.weight !== "" &&
        Number.isFinite(+t.weight) &&
        +t.weight >= 0 &&
        +t.weight <= 999.9 &&
        Number.isInteger(+t.reps) &&
        +t.reps >= 1 &&
        +t.reps <= 999;
}
export function latest(s, id) {
  const records = [...s.history].reverse().sort((a,b) =>
    b.date.localeCompare(a.date) || (b.start || "").localeCompare(a.start || ""));
  for (const record of records) {
    for (const exercise of [...record.exercises].reverse()) {
      if (exercise.id !== id) continue;
      const sets = exercise.sets.filter(set => set.done !== false && !set.warmup && validSet(set, ex(id).kind));
      if (sets.length) return {...exercise, sets};
    }
  }
}
// Prototype starting loads in kg, editable before completing the first set.
const initialLoads={squat:[15,10],bench:[10,5],row:[10,7.5],rdl:[15,10],press:[5,3],curl:[5,3],pulldown:[15,10],plank:[0,0],split:[5,3],triceps:[7.5,5],raise:[3,2],calf:[10,5]};
export function recommendedPlans(profile){
  const order={
    "增肌":["lower","upper","chest","full"],"提升线条感":["upper","lower","full","chest"],"提升力量":["full","chest","upper","lower"],"恢复规律训练":["full","upper","lower","chest"],
    "Build muscle":["lower","upper","chest","full"],
    "Get stronger":["full","chest","upper","lower"],
    "减脂":["full","lower","upper","chest"],
    "Improve muscle definition":["upper","lower","full","chest"],
    "Maintain muscle and fitness":["full","upper","lower","chest"]
  }[profile.goal];
  if(!order)return OFFICIAL;
  const score=p=>!order.includes(p.id)?order.length*2:order.indexOf(p.id)===0?0:Math.ceil(order.indexOf(p.id)/2)*2+(profile.sex==="female"?p.id!=="lower":p.id!=="upper");
  return [...OFFICIAL].sort((a,b)=>score(a)-score(b));
}
export function newExercise(s, id, required) {
  const old = latest(s, id);
  const sets = Array.from({ length: 1 }, (_, i) => ({
    weight: old?.sets.at(-1)?.weight ?? (initialLoads[id]?.[s.profile.sex==="female"?1:0] ?? 0),
    reps: old?.sets.at(-1)?.reps ?? (ex(id).kind === "time" ? 30 : 12),
    ...(required ? {targetReps: ex(id).kind === "time" ? 30 : 12} : {}),
    done: false,
  }));
  return { id, sets, skipped: false, note: "" };
}
export function start(s, p) {
  if (s.draft) return { error: "draft" };
  if (!allowed(s, p)) return { error: "pro" };
  s.draft = {
    id: "session-" + s.seq++,
    planId: p.id,
    cycleId: s.cycles?.[p.id]?.id || null,
    name: p.name,
    date: today(),
    start: new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",hour12:false}),
    elapsed: 0,
    startedAt: Date.now(),
    exercises: p.exercises.map((id) =>
      newExercise(s, id, official(p.id) ? p.sets : 0),
    ),
    requirements: official(p.id)
      ? p.exercises.map((id) => ({ id, count: p.sets }))
      : [],
    note: "",
  };
  return { ok: true };
}
export function qualifies(h) {
  return (
    !!h.requirements?.length &&
    !h.manual &&
    h.requirements.every(
      (r) =>
        (h.exercises
          .find((e) => e.id === r.id)
          ?.sets.filter((t) => t.done !== false && !t.warmup).length || 0) >=
        r.count,
    )
  );
}
export function workoutComplete(draft) {
  if (!draft || !completed(draft)) return false;
  if (draft.requirements?.length) return qualifies(draft);
  return draft.exercises.every(exercise =>
    exercise.sets.length > 0 && exercise.sets.every(set => set.done));
}
export function formatWorkoutDuration(value) {
  const seconds = Math.max(0, Math.floor(Number(value) || 0));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
export function workoutRestRemaining(draft, now=Date.now()) {
  const timer=draft?.breakTimer;
  if(!timer)return 0;
  return Math.max(0, timer.end ? Math.ceil((timer.end-(draft.pausedAt ?? now))/1000) : (timer.left || 0));
}
export function syncWorkoutElapsed(draft,now=Date.now()) {
  if(!draft || draft.pausedAt != null)return;
  if(!Number.isFinite(draft.startedAt))draft.startedAt=now-Math.max(0,Number(draft.elapsed)||0)*1000;
  draft.elapsed=Math.max(Number(draft.elapsed)||0,Math.floor((now-draft.startedAt)/1000),0);
}
export function save(s) {
  syncWorkoutElapsed(s.draft);
  const d = s.draft;
  if (!d || !completed(d)) return { error: "empty" };
  if (d.occurrenceId && !workoutComplete(d)) return { error: "incomplete" };
  if (!s.loggedIn) return { error: "login" };
  if (s.failSave) return { error: "network" };
  if (s.history.some((h) => h.id === d.id)) {
    s.draft = null;
    return { ok: true, id: d.id };
  }
  const h = {
    ...clone(d),
    order: s.seq++,
    exercises: d.exercises
      .map((e) => ({ ...e, sets: e.sets.filter((t) => t.done) }))
      .filter((e) => e.sets.length),
    journal: "",
    manual: false,
  };
  s.history.push(h);
  if (s.calendarEntries?.[h.date]?.type === "rest") delete s.calendarEntries[h.date];
  s.draft = null;
  if (s.pending === h.planId) s.pending = null;
  return { ok: true, id: h.id };
}
export function progress(s, id) {
  return new Set(
    s.history.filter((h) => h.planId === id && qualifies(h)).map((h) => h.date),
  ).size;
}
export function createPlan(s, name, ids) {
  if (!canCreate(s)) return { error: "limit" };
  if (!name.trim() || name.trim().length > 40 || !ids.length)
    return { error: "validation" };
  if (s.failPlan) return { error: "network" };
  const p = {
    id: "personal-" + s.seq++,
    name: name.trim(),
    exercises: [...new Set(ids)],
  };
  s.plans.push(p);
  return { ok: true, id: p.id };
}
export function append(s, ids, target) {
  const p = target === "draft" ? s.draft : s.plans.find((p) => p.id === target);
  if (!p) return;
  for (const id of ids) {
    if (target === "draft") {
      if (!p.exercises.some((e) => e.id === id))
        p.exercises.push(newExercise(s, id));
    } else if (!p.exercises.includes(id)) p.exercises.push(id);
  }
}
export const weekStart = (date) => {
  const d = new Date(date + "T12:00:00");
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return localDate(d);
};
export function inRange(h, range) {
  const end = today();
  const from = range === "week" ? weekStart(end) : range === "year" ? end.slice(0,4)+"-01-01" : end.slice(0,7)+"-01";
  return h.date >= from && h.date <= end;
}
export function stats(s, range = "week") {
  const hs = s.history.filter((h) => inRange(h, range));
  return {
    days: new Set(hs.map((h) => h.date)).size,
    workouts: hs.length,
    sets: hs.reduce(
      (a, h) =>
        a +
        h.exercises.reduce(
          (n, e) => n + e.sets.filter((t) => t.done && !t.warmup).length,
          0,
        ),
      0,
    ),
  };
}
export function muscleStats(s, muscle) {
  const hs = s.history.filter((h) =>
    h.exercises.some(
      (e) => ex(e.id).muscle === muscle || ex(e.id).assist.includes(muscle),
    ),
  );
  return {
    workouts: hs.length,
    weeks: new Set(hs.map((h) => weekStart(h.date))).size,
    direct: hs
      .flatMap((h) => h.exercises)
      .filter((e) => ex(e.id).muscle === muscle)
      .reduce((n, e) => n + e.sets.filter((t) => !t.warmup).length, 0),
    assist: hs
      .flatMap((h) => h.exercises)
      .filter((e) => ex(e.id).assist.includes(muscle))
      .reduce((n, e) => n + e.sets.filter((t) => !t.warmup).length, 0),
    last: hs
      .map((h) => h.date)
      .sort()
      .at(-1),
    exercises: [
      ...new Set(
        hs.flatMap((h) =>
          h.exercises
            .filter(
              (e) =>
                ex(e.id).muscle === muscle || ex(e.id).assist.includes(muscle),
            )
            .map((e) => e.id),
        ),
      ),
    ],
  };
}
export function seeded(kind = "history") {
  const s = blank();
  s.onboarded = true;
  s.profile = {
    ...s.profile,
    goal: "Build muscle",
    frequency: "3 days",
    age: "29",
    sex:"male", reminders:false,
    height: "175",
    weight: "72",
  };
  s.member = kind === "pro" ? "pro" : kind === "expired" ? "expired" : "free";
  s.loggedIn = kind !== "new";
  let n =
    kind === "free12"
      ? 12
      : kind === "free11"
        ? 11
        : kind === "expired"
          ? 20
          : 3;
  for (let i = 0; i < n; i++)
    s.plans.push({
      id: "p" + i,
      name:
        ["Upper Body A", "Lower Body A", "Weekend Full Body"][i % 3] +
        (i > 2 ? " · " + (i + 1) : ""),
      exercises: [
        ["bench", "row", "press"],
        ["squat", "rdl", "calf"],
        ["squat", "bench", "row"],
      ][i % 3],
    });
  s.seq = 100;
  if (kind !== "new")
    for (let i = 0; i < 6; i++) {
      const date = addDays(today(), [-24,-18,-11,-4,-2,0][i]);
      const p = OFFICIAL[0];
      s.history.push({
        id: "h" + i,
        planId: "full",
        name: p.name,
        date,
        start: "09:41",
        elapsed: 2400,
        order: i,
        requirements: p.exercises.map((id) => ({ id, count: 4 })),
        exercises: p.exercises.map((id) => ({
          id,
          sets: Array.from({ length: 4 }, (_, j) => ({
            weight: 20 + i * 2.5 + j * 2.5,
            reps: 10 - j,
            done: true,
          })),
        })),
        journal:
          i === 5 ? "Felt focused today. Kept the last set controlled." : "",
        manual: false,
      });
    }
  if (kind === "new") {
    s.plans = [];
    s.history = [];
    s.loggedIn = false;
  }
  if (kind === "draft") {
    start(s, s.plans[0]);
    const rows = s.draft.exercises[0].sets;
    rows.push({...rows[0]}, {...rows[0]});
    s.draft.exercises[0].sets[0].done = true;
    s.draft.exercises[0].sets[1].done = true;
    s.draft.exercises[0].sets[2].weight = 32.5;
    s.draft.elapsed = 732;
    s.draft.startedAt = Date.now()-732000;
  }
  return s;
}

export function validBirthDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  return (
    y >= 1900 &&
    value <= today() &&
    m >= 1 &&
    m <= 12 &&
    d >= 1 &&
    d <= new Date(y, m, 0).getDate()
  );
}

export function incompleteOnboardingStep(p) {
  if (!p.goal) return 1;
  if (!p.frequency) return 2;
  if (!["male","female"].includes(p.sex)) return 3;
  if (
    !Number.isFinite(+p.height) ||
    +p.height < 60 ||
    +p.height > 260 ||
    !Number.isFinite(+p.weight) ||
    +p.weight < 20 ||
    +p.weight > 400
  )
    return 4;
  if (!(p.fatUnknown && p.fat === "") && !(+p.fat > 0 && +p.fat < 100))
    return 5;
  if(typeof p.reminders !== "boolean") return 6;
  return null;
}

export function weeklySummary(s) {
  const records = s.history.filter((h) => inRange(h, "week"));
  const muscles = new Set();
  for (const h of records)
    for (const e of h.exercises) {
      if (!e.sets.some((t) => t.done && !t.warmup)) continue;
      const movement = ex(e.id);
      muscles.add(movement.muscle);
      movement.assist.forEach((m) => muscles.add(m));
    }
  return {
    workouts: records.length,
    muscles: muscles.size,
    seconds: records.reduce(
      (n, h) => n + Math.max(0, Number(h.elapsed) || 0),
      0,
    ),
  };
}

export function addDays(date, n) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function createCycle(s, planId, frequency, today = localDate()) {
  const p = OFFICIAL.find((p) => p.id === planId);
  if (!p || !allowed(s,p) || !Number.isInteger(frequency) || frequency < 1 || frequency > 7)
    return false;
  s.cycles ||= {};
  s.cycles[planId] = {
    id: "cycle-" + s.seq++,
    start: today,
    frequency,
    target: p.target,
    autoShift: true,
    dates: Array.from({ length: p.target }, (_, i) =>
      addDays(today, Math.floor((i * 7) / frequency)),
    ),
  };
  return true;
}
export function cycleCompleted(s, planId) {
  const c = s.cycles?.[planId];
  return c
    ? [
        ...new Set(
          s.history
            .filter(
              (h) => h.planId === planId && h.cycleId === c.id && qualifies(h),
            )
            .map((h) => h.date),
        ),
      ].sort()
    : [];
}
function shiftedCycleDates(s, planId, today) {
  const c = s.cycles?.[planId];
  if (!c) return [];
  const done = cycleCompleted(s, planId);
  const missed = c.dates.find((d) => d < today && !done.includes(d));
  if (!c.autoShift || !missed) return [...c.dates];
  const shift = Math.round((Date.parse(done.includes(today) ? addDays(today,1) : today) - Date.parse(missed)) / 86400000);
  return c.dates.map((d) => (done.includes(d) ? d : addDays(d, shift)));
}
// Share training days across official cycles. Keep historical and completed
// dates fixed; extend the rotation when several plans request the same slot.
function officialCycleSchedule(s, today) {
  const result = {};
  const queues = [];
  const slots = new Set();
  const occupied = new Set();
  for (const id of Object.keys(s.cycles || {})) {
    const plan = OFFICIAL.find(p => p.id === id);
    if (!plan || !allowed(s,plan)) continue;
    if (s.cycles[id].explicit) { result[id] = [...s.cycles[id].dates]; continue; }
    const done = new Set(cycleCompleted(s, id));
    for (const date of done) occupied.add(date);
    result[id] = [];
    const pending = [];
    for (const date of shiftedCycleDates(s, id, today)) {
      if (date < today || done.has(date)) result[id].push(date);
      else {
        pending.push(date);
        slots.add(date);
      }
    }
    if (pending.length) queues.push({id, pending, last: ""});
  }
  const days = [...slots].sort();
  if (!days.length) return result;
  const weekdays = new Set(days.map(date => new Date(date+"T12:00:00Z").getUTCDay()));
  let lastDay = days.at(-1);
  for (let i = 0; queues.some(q => q.pending.length); i++) {
    if (i === days.length) {
      do { lastDay = addDays(lastDay, 1); }
      while (!weekdays.has(new Date(lastDay+"T12:00:00Z").getUTCDay()));
      days.push(lastDay);
    }
    const day = days[i];
    if (occupied.has(day)) continue;
    const ready = queues.filter(q => q.pending.length && q.pending[0] <= day);
    ready.sort((a,b) => a.last.localeCompare(b.last) || a.pending[0].localeCompare(b.pending[0]));
    const next = ready[0];
    if (!next) continue;
    next.pending.shift();
    next.last = day;
    result[next.id].push(day);
  }
  for (const dates of Object.values(result)) dates.sort();
  return result;
}

export function cycleDates(s, planId, today = localDate()) {
  return officialCycleSchedule(s, today)[planId] || [];
}
export function futureDates(state,planId,today=localDate()) {
  const completed=new Set(cycleCompleted(state,planId));
  return [...new Set(cycleDates(state,planId,today))].filter(date=>date>=today && !completed.has(date)).sort();
}
export function officialAgenda(state, today = localDate()) {
  const byDate = new Map();
  for (const plan of OFFICIAL) {
    for (const date of futureDates(state, plan.id, today)) {
      if (!byDate.has(date)) byDate.set(date, []);
      byDate.get(date).push(scheduledPlan(state, plan.id, date));
    }
  }
  return byDate;
}
export function reconcileCycle(s, planId, today = localDate()) {
  if (!s.cycles?.[planId]) return;
  const schedule = officialCycleSchedule(s, today);
  for (const [id, dates] of Object.entries(schedule)) s.cycles[id].dates = dates;
}

export function datesForWeekdays(weekdays, count, start = today()) {
  const selected = new Set(weekdays.filter(day => Number.isInteger(day) && day >= 0 && day < 7));
  if (!selected.size) return [];
  const dates = [];
  for (let date = start; dates.length < count; date = addDays(date, 1))
    if (selected.has(new Date(date + "T12:00:00Z").getUTCDay())) dates.push(date);
  return dates;
}

export function schedulePrograms(state, selection, start = today()) {
  const entries = Object.entries(selection);
  if (!entries.length) return false;
  const prepared = [];
  for (const [id, weekdays] of entries) {
    const plan = OFFICIAL.find(p => p.id === id);
    if (!plan || !allowed(state, plan) || state.cycles?.[id]) return false;
    const dates = datesForWeekdays(weekdays, plan.target, start);
    if (!dates.length) return false;
    prepared.push({id, dates, frequency: new Set(weekdays).size});
  }
  for (const {id, dates, frequency} of prepared) {
    createCycle(state, id, frequency, start);
    Object.assign(state.cycles[id], {explicit: true, autoShift: false, dates});
  }
  return true;
}

export function scheduledPlan(state, id, date) {
  const plan = OFFICIAL.find(p => p.id === id);
  const exercises = state.cycles?.[id]?.movements?.[date];
  return exercises ? {...plan, exercises} : plan;
}

export function editOccurrence(state, id, date, edit, includeLater = false, now = today()) {
  const plan = OFFICIAL.find(p => p.id === id);
  if (!plan || !allowed(state, plan)) return "此计划当前不可调整";
  const pending = futureDates(state, id, now);
  if (!pending.includes(date)) return "此场次已不在待练安排中";
  const affected = pending.filter(day => day === date || (includeLater && day > date));
  if (state.draft?.planId === id && affected.includes(state.draft.date)) return "该场训练正在进行，请先结束训练再调整";
  const cycle = state.cycles[id];
  const allDates = cycleDates(state, id, now);
  const movements = {...cycle.movements};
  let updatedDates = allDates;
  if (edit.newDate) {
    const offset = (Date.parse(edit.newDate) - Date.parse(date)) / 86400000;
    if (!Number.isInteger(offset) || edit.newDate < now) return "请选择今天或以后的日期";
    const moves = new Map(affected.map(day => [day, addDays(day, offset)]));
    updatedDates = allDates.map(day => moves.get(day) || day);
    if (new Set(updatedDates).size !== updatedDates.length || updatedDates.some((day,i) =>
      day !== allDates[i] && cycleCompleted(state,id).includes(day))) return "这一天已有同一计划的场次，请换一天";
    affected.forEach(day => delete movements[day]);
    for (const [from,to] of moves) if (cycle.movements?.[from]) movements[to] = cycle.movements[from];
  } else {
    if (!EXERCISES.some(e => e.id === edit.exerciseId)) return "请选择替代动作";
    for (const day of affected) {
      const ids = [...scheduledPlan(state, id, day).exercises];
      if (!ids[edit.index] || ids.some((value,i) => i !== edit.index && value === edit.exerciseId))
        return "所选场次中已有这个动作，请换一个";
      ids[edit.index] = edit.exerciseId;
      movements[day] = ids;
    }
  }
  if (!cycle.explicit) {
    const previous = officialCycleSchedule(state, now);
    for (const [key,dates] of Object.entries(previous)) state.cycles[key].dates = dates;
  }
  Object.assign(cycle, {explicit:true,autoShift:false,dates:updatedDates.sort(),movements});
  return "";
}
