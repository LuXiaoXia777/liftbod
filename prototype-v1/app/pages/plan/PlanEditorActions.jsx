/** @jsx localizedElement */
import React, { useRef, useState } from "react";
import { localizedElement, translate } from "../../i18n.js";
import { Icon } from "../../visuals.jsx";
import * as E from "../../engine.js";
import { MovementArt } from "../library/MovementRow.jsx";

export function PlanEditorActions({ ids, state, onChange, sorting, onSort }) {
  const [dragging, setDragging] = useState(null);
  const root = useRef(null);
  const active = useRef(null);
  const latest = useRef(ids);
  latest.current = ids;

  function move(id, target) {
    const current = latest.current;
    const from = current.indexOf(id);
    const to = current.indexOf(target);
    if (from < 0 || to < 0 || from === to) return;
    const next = [...current];
    next.splice(from, 1);
    next.splice(to, 0, id);
    latest.current = next;
    onChange(next);
  }

  function endDrag() {
    active.current = null;
    setDragging(null);
  }

  function dragOver(event, id) {
    if (active.current !== id) return;
    const { clientX, clientY } = event;
    const target = document.elementFromPoint(clientX, clientY)?.closest("[data-sort-id]");
    if (target && root.current.contains(target)) move(id, target.dataset.sortId);
    const screen = root.current.closest(".screen");
    const bounds = screen.getBoundingClientRect();
    if (clientY > bounds.bottom - 45) screen.scrollTop += 12;
    else if (clientY < bounds.top + 70) screen.scrollTop -= 12;
  }

  if (sorting) return <div ref={root}>
    <p className="sub editor-sort-instruction">按住右侧手柄拖动。调整完成后，回到计划保存。</p>
    <ol className="personal-sort-list">
      {ids.map((id, index) => {
        const exercise = E.ex(id);
        return <li key={id} data-sort-id={id} className={"personal-sort-item" + (dragging === id ? " dragging" : "")}>
          <span className="editor-sort-index">{index + 1}</span>
          <span className="editor-sort-art"><MovementArt exercise={exercise}/></span>
          <strong>{exercise.name}</strong>
          <button type="button" className="personal-sort-handle"
            aria-label={"拖动排序：" + translate(exercise.name)} aria-keyshortcuts="ArrowUp ArrowDown"
            onPointerDown={event => {
              if (event.button !== 0 || !event.isPrimary) return;
              active.current = id;
              setDragging(id);
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={event => dragOver(event,id)}
            onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
            onKeyDown={event => {
              const offset = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
              if (offset) {
                event.preventDefault();
                move(id, ids[index + offset]);
              }
            }}>
            <Icon name="handle" className="lb-icon-control"/>
          </button>
        </li>;
      })}
    </ol>
  </div>;

  return <>
    {!!ids.length && <div className="editor-sort-toolbar">
      <span>{ids.length} 个动作</span>
      {ids.length > 1 && <button type="button" className="cycle-link" aria-label="调整动作顺序" onClick={onSort}>
        <Icon name="handle" className="lb-icon-inline"/>排序
      </button>}
    </div>}
    <div className="editor-exercise-grid">
      {ids.map(id => {
        const exercise = E.ex(id);
        return <div key={id} className="editor-exercise-card">
          <div className="ex-icon"><MovementArt exercise={exercise}/></div>
          <h3>{exercise.name}</h3>
          <div className="sub">1 组 · {E.latest(state,id) ? "Last workout" : "Adjust when you train"}</div>
          <button type="button" className="editor-remove-action"
            aria-label={"移除动作：" + translate(exercise.name)} title="从计划移除动作"
            onClick={() => onChange(ids.filter(item => item !== id))}>
            <span><Icon name="close" className="lb-icon-inline lb-icon-emphasis"/></span>
          </button>
        </div>;
      })}
    </div>
  </>;
}
