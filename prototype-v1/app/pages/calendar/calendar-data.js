import {OFFICIAL,cycleDates,cycleCompleted} from '../../engine.js';
export function officialCalendarEntries(state) {
  return OFFICIAL.flatMap(plan => cycleDates(state,plan.id).map(date => ({date,plan,completed:cycleCompleted(state,plan.id).includes(date)})));
}
export function orderedDayRecords(history,date) {
  return history.map((record,index)=>({record,index})).filter(({record})=>record.date===date)
    .sort((a,b)=>(a.record.start||'').localeCompare(b.record.start||'')||a.index-b.index).map(({record})=>record);
}
export function calendarSources(state,officialEntries) {
  const sources={};
  const add=(date,label)=>{sources[date]||=[];if(!sources[date].includes(label))sources[date].push(label)};
  for(const entry of officialEntries)add(entry.date,'官方安排');
  for(const [date,entry] of Object.entries(state.calendarEntries||{}))add(date,entry.type==='rest'?'休息日':'个人安排');
  return sources;
}
