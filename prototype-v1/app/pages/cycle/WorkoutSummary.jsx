import React from "react";
import * as E from "../../engine.js";
import { translate } from "../../i18n.js";
import { Icon } from "../../visuals.jsx";
import { SessionHeatmap } from "./SessionHeatmap.jsx";
import { Button, Page } from "./ui.jsx";

const feelings = [["偏轻","😌"],["合适","🙂"],["偏难","😮‍💨"]];

export function plannedWorkoutSets(workout) {
  return (workout?.exercises || []).flatMap(exercise => {
    if (E.ex(exercise.id).purpose) return [];
    const count = exercise.sets.filter(set => !set.warmup).length;
    return count ? [{id:exercise.id,count}] : [];
  });
}

function workoutResults(record, planned) {
  const exercises = record.exercises.flatMap(exercise => {
    const movement = E.ex(exercise.id);
    if (movement.purpose) return [];
    const sets = exercise.sets.filter(set => set.done !== false && !set.warmup && E.validSet(set,movement.kind));
    return sets.length ? [{...exercise,sets}] : [];
  });
  const completedSets = new Map(exercises.map(exercise => [exercise.id,exercise.sets.length]));
  const targets = planned ?? (record.requirements?.length ? record.requirements : plannedWorkoutSets(record));
  return {
    exercises,
    groups: [...completedSets.values()].reduce((sum,count) => sum + count,0),
    movements: targets.filter(item => (completedSets.get(item.id) || 0) >= item.count).length,
    total: targets.length,
  };
}

export function WorkoutSummary({ record, planned, journal, onJournalChange, onFeelingChange, onDone, returnLabel }) {
  const foot = <Button onClick={onDone}>{journal.trim() ? "保存心得" : returnLabel}</Button>;
  if (!record) return <Page title="训练总结" footer={foot}><p>没有可显示的训练记录。</p></Page>;
  const {exercises,groups,movements,total} = workoutResults(record,planned);
  return <Page title="训练总结" footer={foot}>
    <div className="workout-summary">
      <section className="workout-summary-card workout-summary-result" aria-labelledby="workout-summary-title">
        <div className="workout-summary-heading">
          <span className="cycle-status-mark" aria-hidden="true"><Icon name="check" className="lb-icon-inline"/></span>
          <div>
            <h3 id="workout-summary-title">本次训练已完成</h3>
            <p>{translate(record.name)}</p>
          </div>
        </div>
        <dl className="workout-summary-stats">
          <div><dt>训练时长</dt><dd>{E.formatWorkoutDuration(record.elapsed)}</dd></div>
          <div><dt>有效训练组</dt><dd>{groups} <small>组</small></dd></div>
          <div><dt>完成动作</dt><dd>{movements} / {total} <small>个</small></dd></div>
        </dl>
      </section>
      <div className="workout-summary-card workout-summary-muscles">
        {groups ? <SessionHeatmap record={{exercises}}/> : <p>本次无有效训练组。</p>}
      </div>
      <section className="workout-summary-card workout-summary-feedback" aria-labelledby="workout-summary-feeling">
        <h3 id="workout-summary-feeling">这次练得怎么样？</h3>
        <div className="workout-summary-feelings" role="group" aria-label="训练感受">
          {feelings.map(([label,emoji]) =>
            <button type="button" key={label} aria-pressed={record.effort === label} onClick={() => onFeelingChange(label)}>
              <span aria-hidden="true">{emoji}</span>{label}
            </button>)}
        </div>
      </section>
      <label className="workout-summary-card workout-summary-journal">
        <span>今日健身心得 <small>选填</small></span>
        <textarea className="input" aria-label="今日健身心得" maxLength={2000} value={journal}
          placeholder="记录今天的收获，或下次想调整的地方"
          onChange={event => onJournalChange(event.target.value)}/>
      </label>
    </div>
  </Page>;
}
