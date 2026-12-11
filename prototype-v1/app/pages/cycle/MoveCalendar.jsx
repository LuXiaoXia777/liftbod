import React, { useState } from "react";
import * as E from "../../engine.js";
import { translate as t } from "../../i18n.js";
import { Icon } from "../../visuals.jsx";
import { periodForDate, span, weekdays, weekDay } from "./model.js";

const short = (d) => d.slice(5).replace("-", "/");
const label = (d) => short(d) + " 周" + weekdays[weekDay(d)];

export function MoveCalendar({ s, session, selected, onSelect }) {
  const today = E.today();
  const [month, setMonth] = useState(() => selected.slice(0, 7));
  const first = month + "-01";
  const count = new Date(
    Number(month.slice(0, 4)),
    Number(month.slice(5)),
    0,
  ).getDate();
  const flip = (n) =>
    setMonth(E.addDays(first, n < 0 ? -1 : count).slice(0, 7));
  return (
    <section className="move-calendar">
      <div className="move-origin">
        <strong>{t(session.name)}</strong>
        <span>原定 {label(session.date)}</span>
      </div>
      <div className="cycle-wide">
        <h2>{month.replace("-", " 年 ")} 月</h2>
        <div>
          <button
            aria-label="上个月"
            disabled={month <= today.slice(0, 7)}
            onClick={() => flip(-1)}
          >
            <Icon name="back" className="lb-icon-inline"/>
          </button>
          <button aria-label="下个月" onClick={() => flip(1)}>
            <Icon name="forward" className="lb-icon-inline"/>
          </button>
        </div>
      </div>
      <div className="cycle-month" role="group" aria-label="新的训练日期">
        {[1, 2, 3, 4, 5, 6, 0].map((i) => (
          <small key={i}>{weekdays[i]}</small>
        ))}
        {Array.from({ length: (weekDay(first) + 6) % 7 }, (_, i) => (
          <i key={i} />
        ))}
        {span(first, count).map((d) => {
          const booked = s.sessions.some((a) => a.date === d);
          const state =
            d === session.date
              ? "原定"
              : s.history.some((h) => h.date === d)
                ? "已练"
                : booked
                  ? "训练"
                  : periodForDate(s, d)
                    ? "休息"
                    : "空闲";
          return (
            <button
              key={d}
              data-date={d}
              aria-label={d + " " + state}
              disabled={d < today}
              aria-pressed={d === selected}
              aria-current={d === today ? "date" : undefined}
              data-busy={booked}
              onClick={() => onSelect(d)}
            >
              {d === today ? "今天" : Number(d.slice(-2))}
              <small>{state}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function MoveSummary({ s, o, targets, offset, collisions, confirm }) {
  if (!offset) return null;
  const dest = E.addDays(o.date, offset);
  const stays =
    s.sessions.some((a) => a.date === o.date && !targets.includes(a)) ||
    s.history.some((h) => h.date === o.date) ||
    targets.some((a) => E.addDays(a.date, offset) === o.date);
  return (
    <div className="move-summary" aria-live="polite">
      <strong>
        {label(o.date)} → {label(dest)}
      </strong>
      {targets.length > 1 && (
        <details>
          <summary>共调整 {targets.length} 场同系列训练</summary>
          {targets.map((a) => (
            <div key={a.id}>
              {t(a.name)}　{short(a.date)} → {short(E.addDays(a.date, offset))}
            </div>
          ))}
        </details>
      )}
      {collisions.length > 0 ? (
        <div className="move-conflict">
          {collisions
            .map((a) => short(a.date) + " 已有" + t(a.name))
            .join("、")}
          。{confirm ? "确认安排在同一天？" : "原有训练将保留。"}
        </div>
      ) : (
        <div>
          {short(o.date)}
          {stays
            ? " 仍有训练"
            : periodForDate(s, o.date)
              ? " 改为休息"
              : " 不再安排本场训练"}
        </div>
      )}
    </div>
  );
}
