import {clone,validSet,localDate,ex} from '../../engine.js';
export const arrangementSetId=()=>`arrangement-set-${crypto.randomUUID()}`;
export function prepareArrangement(exercises) {
 return clone(exercises||[]).map(e=>({...e,sourceExerciseId:e.sourceExerciseId||arrangementSetId(),sets:e.sets.map(set=>({...set,sourceSetId:set.sourceSetId||arrangementSetId()}))}));
}
export function saveArrangement(state,date,exercises) {
 if(date>localDate()||!exercises.length||exercises.some(e=>e.sets.some(set=>!validSet(set,ex(e.id).kind))))return {error:'validation'};
 if(state.failSave)return {error:'save'};
 const entry=state.calendarEntries?.[date];
 const known=new Set(state.history.flatMap(h=>h.exercises.flatMap(e=>e.sets.map(set=>set.sourceSetId).filter(Boolean))));
 const completed=exercises.map(e=>({...clone(e),sets:e.sets.filter(set=>set.done&&!known.has(set.sourceSetId)).map(set=>({...clone(set),done:true}))})).filter(e=>e.sets.length);
 let record=state.history.find(h=>h.id===entry?.historyId);
 if(completed.length){
  if(!record){
   record={id:'arrangement-history-'+state.seq++,name:'训练安排',date,start:new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false}),elapsed:0,order:state.seq++,manual:true,origin:'calendar',journal:'',requirements:[],exercises:[]};
   state.history.push(record);
  }
  for(const exercise of completed){const existing=record.exercises.find(e=>e.sourceExerciseId===exercise.sourceExerciseId);if(existing)existing.sets.push(...exercise.sets);else record.exercises.push(exercise);}
 }
 const pending=exercises.map(e=>({...clone(e),sets:e.sets.filter(set=>!set.done).map(clone)})).filter(e=>e.sets.length);
 state.calendarEntries ||= {};
 if(pending.length)state.calendarEntries[date]={type:'training',name:'训练安排',exercises:pending,...(record?{historyId:record.id}:{})};
 else if(completed.length||state.calendarEntries[date]?.type==='training')delete state.calendarEntries[date];
 return {ok:true,historyId:record?.id,completed:completed.reduce((n,e)=>n+e.sets.length,0)};
}
