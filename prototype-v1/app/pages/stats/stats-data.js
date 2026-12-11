import {EXERCISES as catalogExercises,WARMUP_EXERCISES,ex,localDate,validSet} from '../../engine.js';
const EXERCISES = [...catalogExercises, ...WARMUP_EXERCISES];
export const muscleNames={Chest:'胸部',Back:'背部',Shoulders:'肩部',Biceps:'肱二头肌',Triceps:'肱三头肌',Core:'核心',Quads:'股四头肌',Hamstrings:'腘绳肌',Glutes:'臀部',Calves:'小腿',Adductors:'髋内收肌群'};
const date=s=>new Date(s+'T00:00:00Z'), iso=d=>d.toISOString().slice(0,10), add=(s,n)=>{const d=date(s);d.setUTCDate(d.getUTCDate()+n);return iso(d)};
export function statisticsWindow(range,anchor){
 const d=date(anchor),year=d.getUTCFullYear(),month=d.getUTCMonth();
 if(range==='day') return {start:anchor,end:add(anchor,1)};
 if(range==='year') return {start:`${year}-01-01`,end:`${year+1}-01-01`};
 if(range==='month') return {start:anchor.slice(0,7)+'-01',end:iso(new Date(Date.UTC(year,month+1,1)))};
 const start=add(anchor,-((d.getUTCDay()+6)%7));
 return {start,end:add(start,7)};
}
export function calendarStatistics(history, range, anchor, today) {
  const {start,end} = statisticsWindow(range,anchor);
  const records = history.filter(item => item.date >= start && item.date < end && item.date <= today);
  const daysInMonth = new Date(Number(anchor.slice(0,4)), Number(anchor.slice(5,7)), 0).getDate();
  const yearly = range === "year";
  const binLength = yearly ? 7 : 10;
  const prefix = start.slice(0,binLength - 2);
  const bins = Array.from({length:yearly ? 12 : daysInMonth},(_,i) => {
    const date = prefix + String(i + 1).padStart(2,"0");
    return { date,workouts:0,seconds:0,volume:0,sets:0 };
  }).filter(bin => bin.date <= today.slice(0,binLength));
  for (const record of records) {
    const index = Number(yearly ? record.date.slice(5,7) : record.date.slice(-2)) - 1;
    const bin = bins[index];
    bin.workouts++;
    bin.seconds += Math.max(0, Number(record.elapsed) || 0);
    bin.volume += record.exercises.reduce((total,exercise) => total + exerciseVolume(exercise),0);
    bin.sets += record.exercises.reduce((total,exercise) =>
      total + exercise.sets.filter(set => set.done !== false && validSet(set,ex(exercise.id).kind)).length,0);
  }
  const totals = bins.reduce((sum,bin) => ({
    workouts:sum.workouts + bin.workouts,
    seconds:sum.seconds + bin.seconds,
    volume:sum.volume + bin.volume,
    sets:sum.sets + bin.sets,
  }),{workouts:0,seconds:0,volume:0,sets:0});
  return {start,end,records,daysInMonth,bins,totals};
}

export function statistics(history,range='week',today=localDate()){
 const year=date(today).getUTCFullYear();
 const {start,end}=statisticsWindow(range,today);
 const records=history.filter(h=>h.date>=start&&h.date<end&&h.date<=today);
 const bins=range==='year'?Array.from({length:12},(_,i)=>({key:`${year}-${String(i+1).padStart(2,'0')}`,label:`${i+1}月`,seconds:0})):Array.from({length:Math.round((date(end)-date(start))/86400000)},(_,i)=>({key:add(start,i),label:range==='week'?['一','二','三','四','五','六','日'][i]:String(i+1),seconds:0}));
 const muscles=Object.fromEntries(Object.keys(muscleNames).map(k=>[k,{direct:0,assist:0,volume:0}]));
 let sets=0;
 for(const h of records){const bin=bins.find(b=>range==='year'?h.date.startsWith(b.key):h.date===b.key);if(bin)bin.seconds+=Math.max(0,Number(h.elapsed)||0);
  for(const e of h.exercises){const movement=EXERCISES.find(x=>x.id===e.id);if(!movement)continue;const completed=e.sets.filter(t=>t.done!==false&&validSet(t,movement.kind));const n=completed.filter(t=>!t.warmup).length;sets+=completed.length;muscles[movement.muscle].volume+=exerciseVolume(e);muscles[movement.muscle].direct+=n;for(const m of movement.assist)if(muscles[m])muscles[m].assist+=n;}
 }
 const maxima=EXERCISES.filter(e=>e.kind==='weight').flatMap(e=>{const weights=history.filter(h=>h.date<=today).flatMap(h=>h.exercises.filter(x=>x.id===e.id).flatMap(x=>x.sets.filter(t=>t.done!==false&&!t.warmup&&t.weight!==''&&Number.isFinite(+t.weight)).map(t=>+t.weight)));return weights.length?[{id:e.id,name:e.name,weight:Math.max(...weights)}]:[]});
 return {start,end:add(end,-1),bins,muscles,maxima,sets,workouts:records.length,seconds:bins.reduce((n,b)=>n+b.seconds,0)};
}

export function trainingTimeSeries(history,range='week',today=localDate()){
 const startOf=s=>{const d=date(s);return range==='year'?`${d.getUTCFullYear()}-01-01`:range==='month'?s.slice(0,7)+'-01':add(s,-((d.getUTCDay()+6)%7))};
 const shift=(s,n)=>{const d=date(s);if(range==='week')return add(s,n*7);if(range==='month')d.setUTCMonth(d.getUTCMonth()+n);else d.setUTCFullYear(d.getUTCFullYear()+n);return iso(d)};
 const current=startOf(today),valid=history.filter(h=>h.date<=today),earliest=valid.map(h=>startOf(h.date)).sort()[0];
 const fallback=shift(current,-(range==='week'?7:range==='month'?11:4));const first=earliest&&earliest<fallback?earliest:fallback;const bins=[];
 for(let start=first;start<=current;start=shift(start,1)){const end=add(shift(start,1),-1);const seconds=valid.filter(h=>h.date>=start&&h.date<=end).reduce((n,h)=>n+Math.max(0,Number(h.elapsed)||0),0);bins.push({start,end,seconds,label:start===current?(range==='week'?'本周':range==='month'?'本月':'本年'):''});}
 const seconds=bins.reduce((n,b)=>n+b.seconds,0);return{bins,seconds,average:seconds/3600/bins.length,start:first,end:bins.at(-1).end};
}

export function muscleTimeSeries(history,muscle,range='week',today=localDate()){
 return trainingTimeSeries(history.map(h=>({...h,elapsed:h.exercises.some(e=>{
  const movement=EXERCISES.find(x=>x.id===e.id);
  return movement&&(movement.muscle===muscle||movement.assist.includes(muscle))&&e.sets.some(t=>t.done!==false);
 })?h.elapsed:0})),range,today);
}

// Canonical volume is stored in kg; only completed, weighted sets count.
export function exerciseVolume(exercise) {
 const movement=EXERCISES.find(e=>e.id===exercise.id);
 if(!movement || movement.kind!=='weight')return 0;
 return exercise.sets.reduce((sum,set)=>{
  const weight=Number(set.weight),reps=Number(set.reps);
  return set.done!==false&&set.weight!==''&&Number.isFinite(weight)&&weight>=0&&Number.isInteger(reps)&&reps>0?sum+weight*reps:sum;
 },0);
}
export function muscleVolumeSeries(history,muscle,range='week',today=localDate()){
 // Reuse the same historical period range as the duration chart.
 const timeline=trainingTimeSeries(history,range,today);
 const bins=timeline.bins.map(({start,end,label})=>({start,end,label,volume:history.filter(h=>h.date>=start&&h.date<=end&&h.date<=today).reduce((total,h)=>total+h.exercises.filter(e=>EXERCISES.find(m=>m.id===e.id)?.muscle===muscle).reduce((sum,e)=>sum+exerciseVolume(e),0),0)}));
 return {bins,start:timeline.start,end:timeline.end};
}

function measurementNumber(value) {
  return value == null || String(value).trim() === "" ? null : Number(value);
}

function normalizedBodyRecord(record, today) {
  const key = record.date;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || key > today) return null;
  const measuredAt = date(key);
  if (!Number.isFinite(measuredAt.getTime()) || iso(measuredAt) !== key) return null;
  const weightKg = measurementNumber(record.weightKg);
  const bodyFat = measurementNumber(record.bodyFat);
  if (weightKg === null && bodyFat === null) return null;
  if (weightKg !== null && !(weightKg >= 20 && weightKg <= 400)) return null;
  if (bodyFat !== null && !(bodyFat > 0 && bodyFat < 100)) return null;
  return { date: key, weightKg, bodyFat };
}

export function bodyRecords(state, today = localDate()) {
  const legacy = {
    date: state.profile.bodyDate,
    weightKg: state.profile.weight,
    bodyFat: state.profile.fat,
  };
  return (state.bodyRecords ?? [legacy])
    .map(record => normalizedBodyRecord(record, today))
    .filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function bodyMeasurements(state, today = localDate()) {
  const readings = state.measurements || [];
  const loggedWeights = new Set(readings.filter(item => item.metric === "体重").map(item => item.date));
  return [
    ...readings,
    ...bodyRecords(state,today)
      .filter(item => item.weightKg != null && !loggedWeights.has(item.date))
      .map(item => ({metric:"体重", date:item.date, value:item.weightKg})),
  ];
}

export function saveBodyMeasurement(state, {metric, date, value, cycleStart}) {
  const readings = state.measurements || [];
  const sameDay = item => item.metric === metric && item.date === date;
  const cycleStarts = new Set(readings.find(sameDay)?.cycleStarts);
  if (cycleStart) cycleStarts.add(cycleStart);
  state.measurements = [
    ...readings.filter(item => !sameDay(item)),
    {metric, date, value, ...(cycleStarts.size ? {cycleStarts:[...cycleStarts]} : {})},
  ];
}

export function saveBodyRecord(state, input, today = localDate()) {
  const record = normalizedBodyRecord(input, today);
  if (!record) return false;
  // Keep records outside the current local day visible again if the clock is corrected.
  const stored = state.bodyRecords ?? bodyRecords(state, today);
  state.bodyRecords = [...stored.filter(entry => entry.date !== record.date), record];
  return true;
}

export function actionProgress(history, today = localDate()) {
  const movements = new Map(EXERCISES.map(exercise => [exercise.id, exercise]));
  const actions = new Map();
  const ordered = history.filter(record => record.date <= today).slice().reverse()
    .sort((a, b) => b.date.localeCompare(a.date) || (b.start || "").localeCompare(a.start || ""));
  for (const record of ordered) {
    const bestSets = new Map();
    for (const entry of record.exercises) {
      const movement = movements.get(entry.id);
      if (!movement) continue;
      for (const set of entry.sets) {
        if (set.done === false || !validSet(set, movement.kind)) continue;
        const best = bestSets.get(entry.id);
        const difference = movement.kind === "time" ? 0 : Number(set.weight) - Number(best?.weight);
        if (!best || difference > 0 || (difference === 0 && Number(set.reps) > Number(best.reps))) {
          bestSets.set(entry.id, set);
        }
      }
    }
    for (const [exerciseId, set] of bestSets) {
      if (!actions.has(exerciseId)) {
        actions.set(exerciseId, { ...movements.get(exerciseId), sessions: [] });
      }
      actions.get(exerciseId).sessions.push({ id: record.id, date: record.date, start: record.start, set });
    }
  }
  return [...actions.values()];
}
