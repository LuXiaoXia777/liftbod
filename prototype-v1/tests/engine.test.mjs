import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../app/engine.js";
import {buildCycle, defaults, sessionRecord, startSession, sessionWindow, planWeekRange} from "../app/pages/cycle/model.js";

test("AI training weeks open on schedule and close unfinished sessions across year boundaries", () => {
  const state = E.blank();
  const cycle = buildCycle(defaults("2026-12-29"));
  const first = cycle.sessions[0];
  const next = cycle.sessions[3];
  assert.deepEqual(planWeekRange(cycle.start,0),{start:"2026-12-29",end:"2027-01-04"});
  assert.equal(sessionWindow(state,first,"2026-12-28"),"upcoming");
  assert.equal(sessionWindow(state,first,"2027-01-04"),"open");
  assert.equal(sessionWindow(state,next,"2027-01-04"),"upcoming");
  assert.equal(sessionWindow(state,first,"2027-01-05"),"missed");
  assert.equal(sessionWindow(state,next,"2027-01-05"),"open");
  assert.equal(sessionWindow(state,{...first,date:"2027-01-07"},"2027-01-05"),"open");
  assert.equal(sessionWindow(state,{...first,source:"官方计划"},"2027-01-05"),"open");
});
test("An unfinished scheduled workout stays pending even when older partial history exists", () => {
  const s = E.blank();
  s.loggedIn = true;
  const session = buildCycle(defaults()).sessions[0];
  startSession(s, session);
  s.draft.exercises[0].sets[0].done = true;
  assert.deepEqual(E.save(s), {error:"incomplete"});
  assert.equal(s.history.length, 0);
  s.history.push({...E.clone(s.draft),id:"legacy-partial"});
  assert.equal(sessionRecord(s, session), undefined);
  for (const exercise of s.draft.exercises)
    for (const set of exercise.sets) set.done = true;
  const result = E.save(s);
  assert.ok(result.ok);
  assert.equal(sessionRecord(s, session).id, result.id);
  assert.equal(s.history.length, 2);
});
test("A01 official requirements cannot be lowered by deletion or extra sets", () => {
  const s = E.seeded("new");
  s.loggedIn = true;
  E.start(s, E.OFFICIAL[0]);
  s.draft.exercises.forEach((e) => e.sets.forEach((t) => (t.done = true)));
  assert.equal(E.qualifies(s.draft), true);
  s.draft.exercises[1].sets.pop();
  s.draft.exercises[0].sets.push({ weight: 50, reps: 10, done: true });
  assert.equal(E.qualifies(s.draft), false);
  const r = E.save(s);
  assert(r.ok);
  assert.equal(s.history.length, 1);
  assert.equal(E.progress(s, "full"), 0);
  assert.equal(s.plans.length, 0);
});
test("A03 Pro expiry keeps 20 plans, blocks copy until count is 11", () => {
  const s = E.seeded("expired");
  assert.equal(s.plans.length, 20);
  assert.equal(E.createPlan(s, "New", ["squat"]).error, "limit");
  s.plans = s.plans.slice(0, 12);
  assert.equal(E.createPlan(s, "New", ["squat"]).error, "limit");
  s.plans.pop();
  assert(E.createPlan(s, "New", ["squat"]).ok);
  assert.equal(s.plans.length, 12);
  s.member = "pro";
  assert(E.createPlan(s, "More", ["squat"]).ok);
});
test("A10 paid official expiry blocks starts, keeps actual completed sets savable", () => {
  const s = E.seeded("pro");
  E.start(s, E.OFFICIAL[1]);
  s.draft.exercises[0].sets[0].done = true;
  s.member = "expired";
  assert.equal(E.allowed(s, E.OFFICIAL[1]), false);
  assert(E.save(s).ok);
  assert.equal(s.history.at(-1).exercises.length, 1);
  assert.equal(E.completed(s.history.at(-1)), 1);
  assert.equal(E.qualifies(s.history.at(-1)), false);
});
test("A11 save failure keeps draft; retry saves one record and no unchecked input", () => {
  const s = E.seeded("new");
  s.loggedIn = true;
  E.start(s, E.OFFICIAL[0]);
  s.draft.exercises[0].sets[0].done = true;
  s.failSave = true;
  assert.equal(E.save(s).error, "network");
  assert(s.draft);
  assert.equal(s.history.length, 0);
  s.failSave = false;
  E.save(s);
  E.save(s);
  assert.equal(s.history.length, 1);
  assert.equal(E.completed(s.history[0]), 1);
});
test("A13 days differ from workout count and delete recalculates facts", () => {
  const s = E.seeded("new");
  s.loggedIn = true;
  for (let i = 0; i < 2; i++) {
    E.start(s, E.OFFICIAL[0]);
    s.draft.exercises[0].sets[0].done = true;
    E.save(s);
  }
  assert.deepEqual(E.stats(s), { days: 1, workouts: 2, sets: 2 });
  s.history.shift();
  assert.equal(E.stats(s).days, 1);
  s.history.shift();
  assert.equal(E.stats(s).days, 0);
});
test("A15 conversion has no stored-value drift", () => {
  const original = 32.5;
  const s = E.seeded("history");
  const kg = s.history[0].exercises[0].sets[0].weight;
  for (let i = 0; i < 10; i++) {
    s.unit = "lb";
    E.kgTo(kg, s.unit);
    s.unit = "kg";
  }
  assert.equal(s.history[0].exercises[0].sets[0].weight, kg);
  assert.equal(E.kgTo(E.toKg(E.kgTo(original, "lb"), "lb"), "kg"), original);
});
test("A16 template mutation does not rewrite draft or saved history", () => {
  const s = E.seeded("history");
  E.start(s, s.plans[0]);
  const before = E.clone(s.draft);
  s.plans[0].name = "Renamed";
  s.plans[0].exercises = [];
  assert.deepEqual(s.draft, before);
  s.plans = [];
  assert.equal(s.history[0].name, "Full Body Foundations");
});
test("A22-25 latest completed sets are copied, not completion status; draft takes priority", () => {
  const s = E.seeded("new");
  const p = { id: "custom", name: "New", exercises: ["curl"] };
  s.plans = [p];
  E.start(s, p);
  assert.equal(s.draft.exercises[0].sets.length, 1);
  assert.equal(s.draft.exercises[0].sets[0].weight, 5);
  assert.equal(s.draft.exercises[0].sets[0].reps, 12);
  s.loggedIn = true;
  for (let i = 0; i < 3; i++)
    s.draft.exercises[0].sets[i] = { weight: 10 + i, reps: 10 - i, done: true };
  E.save(s);
  E.start(s, p);
  assert.equal(s.draft.exercises[0].sets.length, 1);
  assert.deepEqual(
    s.draft.exercises[0].sets.map((t) => t.weight),
    [12],
  );
  assert(s.draft.exercises[0].sets.every((t) => !t.done));
  s.draft.exercises[0].sets[0].weight = 50;
  assert.equal(E.start(s, p).error, "draft");
  assert.equal(s.draft.exercises[0].sets[0].weight, 50);
});
test("A26 check-ins unique per program/day; days configured independently", () => {
  const s = E.seeded("pro");
  s.history = [];
  for (let i = 0; i < 2; i++) {
    E.start(s, E.OFFICIAL[0]);
    s.draft.exercises.forEach((e) => e.sets.forEach((t) => (t.done = true)));
    E.save(s);
  }
  assert.equal(E.progress(s, "full"), 1);
  assert.equal(E.progress(s, "upper"), 0);
  assert.notEqual(E.OFFICIAL[0].target, E.OFFICIAL[1].target);
});
test("Guest save is gated and unknown body fat remains blank", () => {
  const s = E.seeded("new");
  E.start(s, E.OFFICIAL[0]);
  s.draft.exercises[0].sets[0].done = true;
  assert.equal(E.save(s).error, "login");
  assert.equal(s.profile.fat, "");
  assert.equal(s.history.length, 0);
  assert(s.draft);
});
test("Warm-up records are kept but excluded from formal stats and check-ins", () => {
  const s = E.seeded("new");
  s.loggedIn = true;
  E.start(s, E.OFFICIAL[0]);
  s.draft.exercises.forEach((e) => e.sets.forEach((t) => (t.done = true)));
  s.draft.exercises[0].sets[0].warmup = true;
  assert.equal(E.qualifies(s.draft), false);
  E.save(s);
  assert.equal(E.stats(s).sets, 4);
  assert.equal(E.completed(s.history[0]), 5);
  assert.equal(E.muscleStats(s, "Quads").direct, 0);
});

test('Birth dates validate leap days, complete values and the future boundary',()=>{assert(E.validBirthDate('2000-02-29'));assert(!E.validBirthDate('2001-02-29'));assert(!E.validBirthDate(E.addDays(E.today(), 1)));assert(!E.validBirthDate('1997-06-'));assert(!E.validBirthDate('1899-01-01'));assert(E.validBirthDate('1997-06-15'));});
test('Required onboarding identifies missing steps and accepts explicit unknown body fat', () => {
 const p=E.blank().profile;
 assert.equal(E.incompleteOnboardingStep(p),1);
 p.goal='Build muscle';assert.equal(E.incompleteOnboardingStep(p),2);
 p.frequency='3 days';assert.equal(E.incompleteOnboardingStep(p),3);
 p.sex='female';assert.equal(E.incompleteOnboardingStep(p),4);
 p.height='175';p.weight='72';assert.equal(E.incompleteOnboardingStep(p),5);
 p.fatUnknown=true;assert.equal(E.incompleteOnboardingStep(p),6);p.reminders=false;assert.equal(E.incompleteOnboardingStep(p),null);
 p.weight='NaN';assert.equal(E.incompleteOnboardingStep(p),4);
});
test('Weekly home summary counts saved sessions, unique trained muscles and elapsed seconds', () => {
 const s=E.blank();assert.deepEqual(E.weeklySummary(s),{workouts:0,muscles:0,seconds:0});
 s.history=[{date:E.TODAY,elapsed:90,exercises:[{id:'squat',sets:[{done:true}]},{id:'bench',sets:[{done:false}]}]},{date:E.TODAY,elapsed:30,exercises:[{id:'squat',sets:[{done:true,warmup:true}]}]},{date:'2026-11-01',elapsed:500,exercises:[{id:'bench',sets:[{done:true}]}]}];
 assert.deepEqual(E.weeklySummary(s),{workouts:2,muscles:3,seconds:120});
});
test('Cycle frequency schedules today first and shifts missed unfinished dates',()=>{
 const s=E.blank();E.createCycle(s,'full',3,'2026-11-16');
 assert.deepEqual(s.cycles.full.dates.slice(0,3),['2026-11-16','2026-11-18','2026-11-20']);
 assert.equal(E.cycleDates(s,'full','2026-11-17')[0],'2026-11-17');
 s.cycles.full.autoShift=false;assert.equal(E.cycleDates(s,'full','2026-11-17')[0],'2026-11-16');
 assert.equal(E.createCycle(s,'full',0),false);
});
test('Cycle completion is unique per date and regeneration preserves history without old progress',()=>{
 const s=E.blank();s.loggedIn=true;E.createCycle(s,'full',3);
 for(let i=0;i<2;i++){E.start(s,E.OFFICIAL[0]);s.draft.exercises.forEach(e=>e.sets.forEach(t=>t.done=true));E.save(s);}
 assert.equal(E.cycleCompleted(s,'full').length,1);
 E.createCycle(s,'full',4);assert.equal(s.history.length,2);assert.equal(E.cycleCompleted(s,'full').length,0);
});

test('Overlapping official cycles rotate on their shared training days', () => {
  const today = '2026-11-25';
  const s = E.blank();
  s.member='pro';
  for (const id of ['full','upper','lower']) E.createCycle(s,id,3,today);
  const schedule = E.officialAgenda(s,today);
  const days = [...schedule.keys()].sort();
  assert.deepEqual(days.slice(0,3), [today,'2026-11-27','2026-11-29']);
  assert.deepEqual(days.slice(0,3).map(d=>schedule.get(d)[0].id), ['full','upper','lower']);
  assert.ok(days.every(d=>schedule.get(d).length===1));
  const before = Object.keys(s.cycles).map(id=>E.cycleDates(s,id,today));
  E.reconcileCycle(s,'full',today);
  assert.deepEqual(Object.values(s.cycles).map(c=>c.dates),before);
  for (const c of Object.values(s.cycles)) assert.equal(c.dates.length,c.target);
});

test('An expired Pro cycle cannot schedule or displace a free plan', () => {
  const s = E.blank(), today = '2026-11-25';
  assert.equal(E.createCycle(s,'upper',3,today),false);
  s.member='pro';
  E.createCycle(s,'upper',3,today);
  E.createCycle(s,'full',3,today);
  s.member='expired';
  assert.deepEqual(E.futureDates(s,'upper',today),[]);
  assert.deepEqual(E.officialAgenda(s,today).get(today).map(p=>p.id),['full']);
});

test('background gap reconciles elapsed and rest without interval ticks',()=>{
 const d={startedAt:100000,elapsed:0,breakTimer:{end:190000}};
 E.syncWorkoutElapsed(d,160000);
 assert.equal(d.elapsed,60);assert.equal(E.workoutRestRemaining(d,160000),30);
 E.syncWorkoutElapsed(d,250000);
 assert.equal(d.elapsed,150);assert.equal(E.workoutRestRemaining(d,250000),0);
});
test('explicit pause freezes workout and rest even while minimized',()=>{
 const d={startedAt:100000,elapsed:30,pausedAt:130000,breakTimer:{end:190000}};
 E.syncWorkoutElapsed(d,500000);
 assert.equal(d.elapsed,30);assert.equal(E.workoutRestRemaining(d,500000),60);
 d.breakTimer={end:null,left:17};assert.equal(E.workoutRestRemaining(d,500000),17);
});
test('starting another workout cannot overwrite the minimized session',()=>{
 const s=E.seeded('history');E.start(s,s.plans[0]);
 s.draft.exercises[0].sets[0].done=true;s.draft.breakTimer={end:Date.now()+90000};
 const before=E.clone(s.draft);
 assert.deepEqual(E.start(s,E.OFFICIAL[0]),{error:'draft'});
 assert.deepEqual(s.draft,before);
});
