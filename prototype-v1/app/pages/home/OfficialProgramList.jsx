/** @jsx localizedElement */
import React from "react";
import {localizedElement} from "../../i18n.js";
import {useHorizontalDrag} from "../cycle/ui.jsx";
import {programFilters} from "./program-filters.js";

export function ProgramFilterBar({value, onChange}) {
  const drag = useHorizontalDrag();
  return <div className="chips official-category-tabs" role="group" aria-label="官方计划筛选" {...drag}>
    {programFilters.map(([id, label]) => <button type="button" key={id}
      aria-pressed={value === id} className={"chip" + (value === id ? " on" : "")}
      onClick={() => onChange(id)}>{label}</button>)}
  </div>;
}

export function FilterFeedback({filter, muscles, empty, onReset}) {
  if (empty) return <div className="program-filter-empty">
    <p>{filter === "recovery" ? "暂无可参考的既往训练记录" : "暂无符合条件的官方计划"}</p>
    <button className="tap-link" onClick={onReset}>查看全部推荐</button>
  </div>;
  if (filter === "recovery") return <p className="sub program-filter-note">
    按已保存训练中较久未练的肌群推荐：{muscles.join("、")}
  </p>;
  return null;
}
