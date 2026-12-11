import React from "react";
import * as E from "../../engine.js";
import { LibraryGroups } from "../library/LibraryGroups.jsx";
import { Button, Page } from "./ui.jsx";
import { eligible } from "./model.js";

export function ExerciseSwap({
  session, profile, u, go, patch, workout,
  canReplace = true, detailReturn, back, onConfirm, snapshot,
}) {
  const old = u.swapExerciseId || session.exercises[0];
  const movement = E.ex(old);
  const unavailable = new Set(workout ? workout.exercises.map(item => item.id) : session.exercises);
  const similarity = exercise => Number(exercise.primaryMuscles.some(muscle => movement.primaryMuscles.includes(muscle))) * 2
    + Number(exercise.trainingRegions.some(region => movement.trainingRegions.includes(region)));
  const candidates = E.EXERCISES.filter(exercise => eligible(profile,exercise) && !unavailable.has(exercise.id))
    .sort((a,b) => similarity(b) - similarity(a));
  const selected = candidates.find(exercise => exercise.id === u.swapId);
  const canSwap = !!selected && canReplace && unavailable.has(old);
  return <Page title="替换动作" back={back} footer={
    <Button disabled={!canSwap} onClick={() => canSwap && onConfirm(old,selected)}>确认替换</Button>
  }>
    <div className="swap-library">
      <LibraryGroups exercises={candidates} replacement selecting selected={selected ? [selected.id] : []}
        onSelect={id => patch({swapId:id === selected?.id ? null : id})}
        onView={id => go("exercise",{
          exerciseId:id,detailReturn,back:E.ex(id).muscle === "Back",tutorialFailed:false,
        })}
        filters={u.swapFilters || {}} filterPanel={u.swapFilterPanel}
        onFilterPanel={swapFilterPanel => patch({swapFilterPanel})} inlinePanel={!!snapshot}
        onFilters={swapFilters => patch({swapFilters})}/>
    </div>
  </Page>;
}
