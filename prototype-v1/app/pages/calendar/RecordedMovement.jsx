import React from "react";
import { ex, kgTo } from "../../engine.js";
import { translate } from "../../i18n.js";
import { MovementArt } from "../library/MovementRow.jsx";

export function RecordedMovement({ movement, unit }) {
  const exercise = ex(movement.id);
  const timed = exercise.kind === "time";
  const sets = movement.sets.filter(set => set.done !== false);
  if (!sets.length) return null;
  return <div className="recorded-movement">
    <div className="recorded-movement-heading">
      <MovementArt exercise={exercise} showSupplementAnatomy/>
      <strong>{translate(exercise.name)}</strong>
    </div>
    <ol className="recorded-movement-sets" aria-label={translate(exercise.name) + "的训练组"}>
      {sets.map((set, index) => <li key={index}>
        <span className="recorded-set-number" aria-label={`第${index + 1}组`}>{index + 1}</span>
        <span>{set.warmup && "热身"}</span>
        <span>{!timed && `${kgTo(set.weight, unit)} ${unit}`}</span>
        <span>{set.reps} {timed ? "秒" : "次"}</span>
      </li>)}
    </ol>
  </div>;
}
