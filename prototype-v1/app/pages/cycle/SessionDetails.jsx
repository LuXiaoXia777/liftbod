import React from "react";
import * as E from "../../engine.js";
import { translate } from "../../i18n.js";
import { MovementRow } from "../library/MovementRow.jsx";
import { SessionHeatmap } from "./SessionHeatmap.jsx";
import { sessionPrescription, sessionSupplement } from "./model.js";
import { Field, Page } from "./ui.jsx";

export function SessionDetails({
  session, activity, back, backLabel, action, footer, dateChoices, children, error, status,
  onToggle, onView, onSwap, prescription = sessionPrescription,
}) {
  const warmup = sessionSupplement(session,"warmup",activity);
  const cooldown = sessionSupplement(session,"cooldown",activity);
  const title = translate(session.name);
  const volume = session.minutes == null
    ? session.exercises.length * session.sets + " 组"
    : "约 " + session.minutes + " 分钟";
  return <Page {...{title,back,backLabel,action,footer,error}}>
    {dateChoices}
    {status && <p className="cycle-note">{status}</p>}
    <div className="plan-session-summary">
      <div className="session-meta">
        <small>{session.source}{session.date && <> · <time dateTime={session.date}>{session.date}</time></>}</small>
        <small>{session.exercises.length + Number(!!warmup) + Number(!!cooldown)} 个动作 · {volume}</small>
      </div>
      <SessionHeatmap session={session}/>
    </div>
    <SessionSupplement kind="warmup" title="热身动作" exercise={warmup} {...{session,onToggle,onView}}/>
    <Field title="训练动作">
      <div className="session-movements">
        {session.exercises.map((id,index) => {
          const exercise = E.ex(id);
          return <MovementRow key={id + index} exercise={exercise}
            prescription={prescription(session,exercise)}
            onView={() => onView(exercise)}
            onSwap={onSwap && (() => onSwap(id))}/>;
        })}
      </div>
    </Field>
    <SessionSupplement kind="cooldown" title="放松动作" exercise={cooldown} {...{session,onToggle,onView}}/>
    {children}
  </Page>;
}

function SessionSupplement({ kind, title, exercise, session, onToggle, onView }) {
  if (!onToggle && !exercise) return null;
  return <section className="cycle-field session-supplement" aria-label={title}>
    <div className="session-supplement-heading">
      <h3>{title}</h3>
      {onToggle && <label className="cycle-toggle session-supplement-toggle">
        <input type="checkbox" role="switch" aria-label={title} data-session-option={kind}
          checked={!!exercise} onChange={event => onToggle(kind,event.target.checked)}/>
      </label>}
    </div>
    {exercise && <div className="session-warmup" data-warmup={kind === "warmup" ? "" : undefined}
      data-cooldown={kind === "cooldown" ? "" : undefined}>
      <MovementRow exercise={exercise} prescription={sessionPrescription(session,exercise)}
        onView={() => onView(exercise)}/>
    </div>}
  </section>;
}
