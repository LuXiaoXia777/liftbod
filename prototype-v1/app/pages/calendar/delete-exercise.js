export function deleteRecordedExercise(state,historyId,index) {
 const record=state.history.find(h=>h.id===historyId);
 if(!record?.exercises[index])return;
 record.exercises.splice(index,1);
 if(record.exercises.length)return;
 if((record.journal||'').trim()) {
  state.calendarJournals ||= [];
  state.calendarJournals.push({id:record.id,date:record.date,journal:record.journal});
 }
 state.history=state.history.filter(h=>h.id!==historyId);
}
