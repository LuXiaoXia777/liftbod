/** @jsx localizedElement */
import React from "react";
import * as E from "../../engine.js";
import { localizedElement } from "../../i18n.js";
import { Human, Icon, Lifter } from "../../visuals.jsx";
import { sessionPrescription } from "../cycle/model.js";
import { Button, Page } from "../cycle/ui.jsx";
import { MovementArt } from "./MovementRow.jsx";
import { exerciseSteps } from "./exercise-steps.js";

export function MovementDetail({ exercise, state, ui, session, onBack, footer, patch, toast }) {
  const steps = exerciseSteps[exercise.id];
  const animated = exercise.id === "squat";
  const last = E.latest(state, exercise.id);
  const lastSet = last?.sets.at(-1);
  const replay = animated && !ui.tutorialFailed && <button type="button" className="cycle-link"
    onClick={() => patch({playing:true,replayKey:(ui.replayKey || 0)+1})}>重播</button>;
  return <Page title="动作详情" back={onBack} action={replay} footer={footer}>
    <div className="exercise-guide">
      <span className="pill">{exercise.equipment}</span>
      <h1>{exercise.name}</h1>
      {session && <p className="session-prescription">
        {sessionPrescription(session,exercise)}
        {exercise.kind !== "time" && !exercise.purpose &&
          " · 参考重量 " + E.kgTo(E.newExercise(state,exercise.id).sets[0].weight,state.unit) + " " + state.unit}
        {!exercise.purpose && " · 休息 " + (state.restSeconds ?? 90) + " 秒"}
      </p>}
      {ui.tutorialFailed ? <div className="tutorial">
        <div className="empty">
          <h2>Preview unavailable</h2>
          <p>Your selection is safe.</p>
          <Button secondary onClick={() => patch({tutorialFailed:false})}>重试</Button>
        </div>
      </div> : animated ? <div className="tutorial">
        <span className="demo-label">ILLUSTRATIVE ANIMATION</span>
        <Lifter key={ui.replayKey} playing={ui.playing}/>
        <span className="time">SQUAT · LOOP</span>
        <button type="button" className="play" aria-label={ui.playing ? "Pause animation" : "Play animation"}
          onClick={() => patch({playing:!ui.playing})}>
          <Icon name={ui.playing ? "pause" : "play"} className="lb-icon-inline"/>
        </button>
      </div> : <div className="session-guide-art"><MovementArt exercise={exercise}/></div>}
      <div className="section-title">
        <h3 id="exercise-steps-title">{steps ? "动作步骤" : "动作提示"}</h3>
      </div>
      {steps ? <ol className="exercise-steps" aria-labelledby="exercise-steps-title">
        {steps.map(step => <li key={step}>{step}</li>)}
      </ol> : <p className="sub">{exercise.tip}</p>}
      <div className="notice">Illustrative demo content. Final instruction and movement mapping require professional review.</div>
      <div className="section-title"><h3>Muscles involved</h3></div>
      <div className="body-wrap">
        <Human back={ui.back} selected={exercise.muscle} assisting={exercise.assist}
          onSelect={muscle => toast(muscle === exercise.muscle ? "Primary · " + muscle
            : exercise.assist.includes(muscle) ? "Secondary · " + muscle : muscle)}/>
        <div className="body-tabs">
          <button type="button" className={!ui.back ? "on" : ""} onClick={() => patch({back:false})}>Front</button>
          <button type="button" className={ui.back ? "on" : ""} onClick={() => patch({back:true})}>背面</button>
        </div>
      </div>
      <p className="sub">
        <b>Primary</b> · {exercise.primaryMuscles?.join("、") || exercise.muscle}
        <br/><b>Secondary</b> · {exercise.assist.join(", ") || "None listed"}
      </p>
      {lastSet && <div className="notice">
        Last saved · {last.sets.length} sets · {E.kgTo(lastSet.weight,state.unit)} {state.unit} × {lastSet.reps}
      </div>}
    </div>
  </Page>;
}
