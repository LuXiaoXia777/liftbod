import React, { useId } from "react";
import { Icon } from "../../visuals.jsx";
import { translate } from "../../i18n.js";
import { SessionHeatmap } from "../cycle/SessionHeatmap.jsx";

const primary = [
  "row",
  "press",
  "pulldown",
  "raise",
  "bench",
  "plank",
  "上斜哑铃卧推",
  "哑铃平板卧推",
  "哑铃杯式深蹲",
  "squat",
  "rdl",
  "split",
  "curl",
  "triceps",
  "calf",
  "绳索直臂下拉",
];
const alternate = [
  "俯身杠铃划船",
  "潘德雷划船",
  "坐姿器械划船",
  "正握引体向上",
  "反握引体向上",
  "反向划船",
  "站姿绳索面拉",
  "绳索侧平举",
  "哑铃罗马尼亚硬拉",
  "哑铃保加利亚分腿蹲",
  "哑铃行走弓步蹲",
  "哑铃锤式弯举",
  "平板哑铃飞鸟",
  "上斜哑铃弯举",
  "哑铃仰卧臂屈伸",
  "杠铃臀推",
];
const equivalents = {
  坐姿哑铃肩推: "press",
  站姿哑铃侧平举: "raise",
  绳索全程高位下拉: "pulldown",
};
function tileFor(exercise) {
  const key =
    equivalents[exercise.name] ||
    (primary.includes(exercise.id) ? exercise.id : exercise.name);
  const sheet = primary.includes(key) ? primary : alternate;
  const index = sheet.indexOf(key);
  return index < 0
    ? null
    : { sheet: sheet === primary ? "main" : "alternate", index };
}

export function MovementArt({ exercise, showSupplementAnatomy = false }) {
  if (!showSupplementAnatomy && (exercise.purpose === "warmup" || exercise.purpose === "cooldown")) return (
    <span className="movement-art movement-warmup-art"><Icon name="workout" className="lb-icon-nav"/></span>
  );
  const tile = tileFor(exercise);
  if (!tile)
    return (
      <span className="movement-anatomy" aria-hidden="true">
        <SessionHeatmap
          session={{ exercises: [exercise.id], sets: 1 }}
          diagramOnly
          includeSupplement={showSupplementAnatomy}
        />
      </span>
    );
  const x = tile.index % 4,
    y = Math.floor(tile.index / 4);
  return (
    <span
      aria-hidden="true"
      className={"movement-art " + tile.sheet}
      style={{ backgroundPosition: (x * 100) / 3 + "% " + (y * 100) / 3 + "%" }}
    />
  );
}

export function MovementRow({ exercise, onView, onSwap, onSelect, selected, prescription }) {
  const name = translate(exercise.name);
  const prescriptionId = useId();
  const art = <MovementArt exercise={exercise} />;
  const copy = <span className={"movement-copy" + (prescription ? " with-prescription" : "")}>
    <strong>{name}</strong>
    {prescription && <span id={prescriptionId} className="movement-prescription">{prescription}</span>}
    <small>{exercise.primaryMuscles.join("、")}</small>
  </span>;
  const viewLabel = "查看动作：" + name;
  if (onSelect) return (
    <div className={"movement-row replacement" + (selected ? " selected" : "")}>
      <button type="button" className="movement-preview" aria-label={viewLabel} onClick={onView}>{art}</button>
      {copy}
      <button type="button" className="movement-action movement-select" aria-label={name}
        aria-pressed={selected} onClick={onSelect}>
        <span className="movement-check lb-icon-control" aria-hidden="true">
          {selected && <Icon name="check" className="lb-icon-inline"/>}
        </span>
      </button>
    </div>
  );
  return (
    <div className="movement-row">
      <button
        className="movement-main"
        aria-label={viewLabel}
        aria-describedby={prescription ? prescriptionId : undefined}
        onClick={onView}
      >
        {art}{copy}
      </button>
      {onSwap && (
        <button
          className="movement-action"
          aria-label={"替换 " + name}
          onClick={onSwap}
        >
          <Icon name="swap" className="lb-icon-inline"/>
        </button>
      )}
    </div>
  );
}
