/** @jsx localizedElement */
import React from "react";
import { localizedElement, translate } from "../../i18n.js";
import { formatWorkoutDuration, kgTo, today } from "../../engine.js";
import { Icon } from "../../visuals.jsx";
import { actionProgress, bodyRecords, statistics } from "./stats-data.js";
import { InteractiveBars } from "./InteractiveBars.jsx";

const periods = [
  ["week", "This week"],
  ["month", "This month"],
  ["year", "This year"],
];

function BodyReading({ label, record, unit }) {
  return (
    <div className="stats-body-reading">
      <small>{label}</small>
      <time dateTime={record.date}>{record.date}</time>
      {record.weightKg !== null && (
        <strong>{kgTo(record.weightKg, unit)} <small>{unit}</small></strong>
      )}
      {record.bodyFat !== null && <span>Body fat <b>{record.bodyFat}%</b></span>}
    </div>
  );
}

function setDescription(set, kind, unit) {
  if (kind === "time") return set.reps + " " + translate("sec");
  if (Number(set.weight) === 0) return set.reps + " " + translate("reps");
  return `${kgTo(set.weight, unit)} ${translate(unit)} × ${set.reps} ${translate("reps")}`;
}

export function StatisticsPage({ state, range, onRange, selectedExercise, onExercise, onRecord, onHistory }) {
  const currentDate = today();
  const period = periods.some(([key]) => key === range) ? range : "week";
  const data = statistics(state.history, period, currentDate);
  const records = bodyRecords(state, currentDate);
  const actions = actionProgress(state.history, currentDate);
  const movement = actions.find(action => action.id === selectedExercise) || actions[0];
  const chartBins = data.bins.map(bin => ({
    ...bin,
    future: bin.key > currentDate.slice(0, bin.key.length),
  }));

  return (
    <div className="screen statistics-screen">
      <h1 className="stats-page-title">Stats</h1>

      <section className="stats-module" data-stats-section="goal">
        <h2>Goal progress</h2>
        <div className="stats-chart-card stats-goal-card">
          <p className="stats-goal"><span>Training goal</span><strong>{state.profile.goal || "Not set"}</strong></p>
          {records.length ? (
            <div className="stats-body-comparison">
              <BodyReading label="Starting point" record={records[0]} unit={state.unit} />
              {records.length > 1 && (
                <BodyReading label="Latest measurement" record={records.at(-1)} unit={state.unit} />
              )}
            </div>
          ) : (
            <p className="stats-no-record">Add your first body measurement to see changes over time.</p>
          )}
          <button type="button" className="stats-record-button" onClick={onRecord}>
            <Icon name="plus" size={16} />
            <span>{records.length ? "Add a new measurement" : "Record starting point"}</span>
          </button>
        </div>
      </section>

      <section className="stats-module" data-stats-section="overview">
        <h2>Training overview</h2>
        <div className="stats-chart-card">
          <div className="stats-period-bar">
            <div className="segments" role="group" aria-label="Training period">
              {periods.map(([key, label]) => (
                <button key={key} type="button" aria-pressed={period === key}
                  className={period === key ? "on" : ""} onClick={() => onRange(key)}>{label}</button>
              ))}
            </div>
          </div>
          <div className="stats-overview-metrics">
            <div><strong>{data.workouts}</strong><small>Workout count</small></div>
            <div><strong>{formatWorkoutDuration(data.seconds)}</strong><small>Training duration</small></div>
            <div><strong>{data.sets}</strong><small>Completed sets</small></div>
          </div>
          {data.seconds > 0
            ? <InteractiveBars key={period + data.start} bins={chartBins} />
            : <p className="stats-no-record">{data.workouts ? "No timed workouts in this period." : "No saved workouts in this period."}</p>}
        </div>
      </section>

      <section className="stats-module" data-stats-section="movements">
        <div className="stats-module-heading">
          <h2>Movement progress</h2>
          {movement && (
            <select className="input stats-exercise-select" aria-label="Choose movement"
              value={movement.id} onChange={event => onExercise(event.target.value)}>
              {actions.map(action => <option key={action.id} value={action.id}>{action.name}</option>)}
            </select>
          )}
        </div>
        <div className="stats-chart-card">
          {movement ? (
            <>
              <p className="stats-chart-note">{movement.kind === "time" ? "Longest hold per workout" : "Best completed set per workout"}</p>
              <div className="stats-movement-records">
                {movement.sessions.slice(0, 4).map(session => (
                  <button type="button" className="stats-movement-record" key={session.id}
                    onClick={() => onHistory(session.id)}>
                    <time dateTime={session.date}>{session.date}{session.start ? " · " + session.start : ""}</time>
                    <strong>{setDescription(session.set, movement.kind, state.unit)}</strong>
                    <Icon size={16} />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="stats-no-record">Your movement history appears after you save a workout.</p>
          )}
        </div>
      </section>
    </div>
  );
}
