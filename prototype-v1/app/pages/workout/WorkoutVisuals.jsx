import React from "react";
import * as E from "../../engine.js";
import { translate } from "../../i18n.js";
import { Icon } from "../../visuals.jsx";
import { MovementArt } from "../library/MovementRow.jsx";
import { exerciseVolume } from "../stats/stats-data.js";
import pulldown from "../../assets/workout/pull-down.jpg";
import dumbbellBench from "../../assets/workout/dumbbell-bench.jpg";
import dumbbellPress from "../../assets/workout/dumbbell-press.jpg";
import squat from "../../assets/workout/barbell-squat.jpg";
import battery from "../../assets/workout/status-battery.svg";
import wifi from "../../assets/workout/status-wifi.svg";
import cellular from "../../assets/workout/status-cellular.svg";
import play from "../../assets/workout/play.svg";
import info from "../../assets/workout/info.svg";
import disclosure from "../../assets/workout/disclosure.svg";
import checkOn from "../../assets/workout/check-on.svg";
import checkOff from "../../assets/workout/check-off.svg";
import add from "../../assets/workout/add.svg";

const illustrations = {
  pulldown,
  "library-d8f9ee93377b": dumbbellBench,
  press: dumbbellPress,
  "library-7b899333c3b2": dumbbellPress,
  squat,
};

export function WorkoutStatus() {
  return <div className="statusbar workout-status">
    <span>9:27</span>
    <div className="workout-signal" aria-hidden="true">
      <img src={cellular} alt=""/><img src={wifi} alt=""/><img src={battery} alt=""/>
    </div>
  </div>;
}

export function WorkoutMasthead({ draft, unit, onMinimize, onPause, onFinish }) {
  const paused = draft.pausedAt != null;
  const elapsed = E.formatWorkoutDuration(draft.elapsed || 0).padStart(5, "0");
  const volume = draft.exercises.reduce((total, exercise) => total + exerciseVolume(exercise),0);
  return <header className="workout-masthead">
    <div className="training-session-bar">
      <button className="session-minimize" aria-label="最小化训练，计时继续" onClick={onMinimize}>
        <img src={disclosure} alt=""/>
      </button>
      <h1>记录训练</h1>
      <button className="tap-link workout-finish" aria-label="结束训练" onClick={onFinish}>完成</button>
    </div>
    <div className="workout-overview">
      <div className="workout-clock">
        <strong className="training-elapsed" role="timer" aria-label="训练计时">{elapsed}</strong>
        <button className="session-pause" aria-label={paused ? "继续训练" : "暂停训练"} onClick={onPause}>
          {paused ? <img src={play} alt=""/> : <Icon name="pause" size={16}/>}
        </button>
      </div>
      <dl className="workout-totals">
        <div><dt>训练量</dt><dd>{E.kgTo(volume,unit)} {unit}</dd></div>
        <div><dt>组数</dt><dd>{E.completed(draft)}</dd></div>
      </dl>
    </div>
  </header>;
}

export function WorkoutMovementHeading({ movement, index, expanded, completed, count, supplement, onToggle, onTutorial }) {
  const name = translate(movement.name);
  const thumbnail = illustrations[movement.id];
  return <div className="workout-movement-heading">
    <button className="training-exercise-toggle" type="button" aria-expanded={expanded}
      aria-label={`${index + 1}. ${name} · ${completed}/${count} 组`}
      aria-controls={expanded ? `exercise-panel-${index}` : undefined}
      data-warmup={supplement === "热身" ? "" : undefined}
      data-cooldown={supplement === "放松" ? "" : undefined} onClick={onToggle}>
      <span className="workout-movement-art">
        {thumbnail ? <img className="workout-movement-image" src={thumbnail} alt=""/> : <MovementArt exercise={movement} showSupplementAnatomy/>}
      </span>
      <span className="workout-movement-label">
        <strong>{name}</strong>
        {supplement && <small>{supplement}</small>}
      </span>
      <img className="workout-disclosure" src={disclosure} alt=""/>
    </button>
    <button className="workout-movement-info" type="button" aria-label={expanded ? "查看动作教程" : `查看${name}的动作教程`}
      onClick={onTutorial}><img src={info} alt=""/></button>
  </div>;
}

export function WorkoutSetField({ unit, ...props }) {
  return <label className="workout-set-field"><input type="number" {...props}/><span aria-hidden="true">{unit}</span></label>;
}

export function WorkoutCheck({ checked }) {
  return <img src={checked ? checkOn : checkOff} alt=""/>;
}

export function WorkoutAddIcon() {
  return <img src={add} alt=""/>;
}
