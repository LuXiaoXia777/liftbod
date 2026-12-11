import React, { useEffect, useRef, useState } from "react";
import { Icon } from "../../visuals.jsx";
import { Choices, toggle } from "./ui.jsx";
import { equipment } from "./model.js";

export const machineTypes = [
  "推胸",
  "划船",
  "高位下拉",
  "腿举",
  "腿屈伸",
  "腿弯举",
  "夹胸",
];
const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const lbPerKg = 2.2046226218;
const pad = (n) => String(n).padStart(2, "0");

function SymbolIcon({ name }) {
  const marks = {
    男: (
      <>
        <circle cx="9" cy="15" r="6" />
        <path d="M13 11l8-8m-6 0h6v6" />
      </>
    ),
    女: (
      <>
        <circle cx="12" cy="9" r="6.5" />
        <path d="M12 15.5V22m-3.5-3h7" />
      </>
    ),
    不愿透露: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-2a8 6 0 0 1 16 0v2" />
      </>
    ),
    减脂: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="4" />
        <path d="M7 9q5-5 10 0l-2 3a6 6 0 0 0-6 0zM12 10l2-3" />
      </>
    ),
    增肌: (
      <path d="M3 17c1-6 2-10 5-14l4 1 1 3-3 1-1-1-1 6c2-2 4-2 6 0 4-4 8-1 7 4-4 4-14 4-18 0Z" />
    ),
    提升力量: <path d="M3 9v6m3-9v12m12-12v12m3-9v6M1 12h22" />,
  };
  return <Icon name={name} className="lb-icon-control">{marks[name]}</Icon>;
}

export function Answer({
  title,
  description,
  icon,
  selected,
  onClick,
  multiple = false,
  label,
}) {
  return (
    <button
      type="button"
      className="intake-answer"
      aria-pressed={selected}
      aria-label={label || title}
      onClick={onClick}
    >
      {icon && <SymbolIcon name={icon} />}
      <span>
        {title}
        {description && <small>{description}</small>}
      </span>
      <i
        className={multiple ? "intake-box" : "intake-radio"}
        aria-hidden="true"
      >
        {multiple && selected && <Icon name="check" size={16} />}
      </i>
    </button>
  );
}

// Each visible value is rendered relative to the selected one. Static review
// boards therefore show the same centered row without running scroll effects.
function useDial(value, min, max, commit, horizontal = false) {
  const ref = useRef(null),
    drag = useRef(null),
    wheel = useRef({ sum: 0, last: 0 });
  const move = (n) => commit(clamp(n, min, max));
  const latest = useRef();
  latest.current = (delta) => move(value + delta);
  useEffect(() => {
    const el = ref.current;
    const turn = (e) => {
      e.preventDefault();
      const delta =
        horizontal && Math.abs(e.deltaX) > Math.abs(e.deltaY)
          ? e.deltaX
          : e.deltaY;
      const w = wheel.current;
      if (e.timeStamp - w.last > 180 || Math.sign(delta) !== Math.sign(w.sum))
        w.sum = 0;
      w.last = e.timeStamp;
      w.sum += e.deltaMode ? Math.sign(delta) * 32 : delta;
      const pixels = horizontal ? 8 : 32;
      const steps = Math.trunc(w.sum / pixels);
      if (steps) {
        w.sum -= steps * pixels;
        latest.current(steps);
      }
    };
    el.addEventListener("wheel", turn, { passive: false });
    return () => el.removeEventListener("wheel", turn);
  }, [horizontal]);
  const coord = (e) => (horizontal ? e.clientX : e.clientY);
  return {
    ref,
    tabIndex: 0,
    "aria-valuenow": value,
    "aria-valuemin": min,
    "aria-valuemax": max,
    onKeyDown: (e) => {
      const d = {
        ArrowUp: 1,
        ArrowRight: 1,
        ArrowDown: -1,
        ArrowLeft: -1,
        PageUp: 10,
        PageDown: -10,
        Home: min - value,
        End: max - value,
        Enter: 0,
        " ": 0,
      }[e.key];
      if (d !== undefined) {
        e.preventDefault();
        move(value + d);
      }
    },
    onPointerDown: (e) => {
      if (e.button !== 0) return;
      const el = e.currentTarget,
        r = el.getBoundingClientRect();
      el.setPointerCapture(e.pointerId);
      const scale = horizontal
        ? r.width / el.offsetWidth
        : r.height / el.offsetHeight;
      drag.current = {
        start: coord(e),
        value,
        step: (horizontal ? 8 : 36) * scale,
        center: horizontal ? r.left + r.width / 2 : r.top + r.height / 2,
        moved: false,
      };
    },
    onPointerMove: (e) => {
      const a = drag.current;
      if (!a) return;
      const diff = a.start - coord(e);
      if (Math.abs(diff) > 4) a.moved = true;
      if (a.moved) move(a.value + Math.round(diff / a.step));
    },
    onPointerUp: (e) => {
      const a = drag.current;
      drag.current = null;
      if (a && !a.moved)
        move(a.value + Math.round((coord(e) - a.center) / a.step));
    },
    onLostPointerCapture: () => {
      drag.current = null;
    },
  };
}

function Wheel({ label, value, min, max, format, onChange }) {
  const events = useDial(value, min, max, onChange);
  return (
    <div
      {...events}
      className="intake-wheel"
      role="spinbutton"
      aria-label={label}
      aria-valuetext={format(value)}
    >
      {[-3, -2, -1, 0, 1, 2, 3].map((offset) => (
        <div key={offset} aria-hidden="true" data-distance={Math.abs(offset)}>
          {value + offset >= min && value + offset <= max
            ? format(value + offset)
            : ""}
        </div>
      ))}
    </div>
  );
}

function Birthday({ value, today, onChange }) {
  const [y, m, d] = (value || "1996-06-15").split("-").map(Number);
  const [ty, tm, td] = today.split("-").map(Number);
  const lastDay = (year, month) =>
    year === ty && month === tm ? td : new Date(year, month, 0).getDate();
  function set(year, month, day) {
    month = year === ty ? Math.min(tm, month) : month;
    onChange(
      [year, pad(month), pad(Math.min(day, lastDay(year, month)))].join("-"),
    );
  }
  return (
    <div className="intake-picker">
      <div className="intake-wheels">
        <Wheel
          label="出生年份"
          value={y}
          min={Math.min(1900, y)}
          max={ty}
          format={(v) => v + "年"}
          onChange={(v) => set(v, m, d)}
        />
        <Wheel
          label="出生月份"
          value={m}
          min={1}
          max={y === ty ? tm : 12}
          format={(v) => v + "月"}
          onChange={(v) => set(y, v, d)}
        />
        <Wheel
          label="出生日期"
          value={d}
          min={1}
          max={lastDay(y, m)}
          format={(v) => v + "日"}
          onChange={(v) => set(y, m, v)}
        />
      </div>
    </div>
  );
}

function Ruler({ value, unit, onChange }) {
  const factor = unit === "lb" ? lbPerKg : 1;
  const current = Math.round((value || 65) * factor * 10);
  const [draft, setDraft] = useState(null);
  const max = Math.max(current, Math.round(400 * factor * 10));
  const events = useDial(
    current,
    1,
    max,
    (n) => {
      setDraft(null);
      onChange(n / 10 / factor);
    },
    true,
  );
  const number = (current / 10).toFixed(1);
  return (
    <div className="intake-picker">
      <div className="intake-scale">
        <div className="intake-weight">
          <input
            type="text"
            inputMode="decimal"
            aria-label="体重"
            autoComplete="off"
            style={{
              width: Math.max(3, (draft ?? number).length - 0.4) + "ch",
            }}
            value={draft ?? number}
            onFocus={(e) => {
              setDraft(number);
              e.target.select();
            }}
            onChange={(e) => {
              const v = e.target.value.replace(",", ".");
              if (!/^\d{0,3}(\.\d?)?$/.test(v)) return;
              setDraft(v);
              onChange(+v > 0 ? Number(v) / factor : "");
            }}
            onBlur={() => setDraft(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.target.blur();
            }}
          />
          <b>{unit}</b>
        </div>
        <div
          {...events}
          className="intake-ruler"
          role="slider"
          aria-label="体重刻度"
          aria-valuenow={current / 10}
          aria-valuemin={0.1}
          aria-valuemax={max / 10}
          aria-valuetext={number + " " + unit}
        >
          {Array.from({ length: 49 }, (_, i) => i - 24).map((offset) => {
            const n = current + offset;
            return (
              n > 0 &&
              n <= max && (
                <span
                  key={offset}
                  aria-hidden="true"
                  className={n % 10 === 0 ? "whole" : n % 5 === 0 ? "half" : ""}
                  style={{ left: "calc(50% + " + offset * 8 + "px)" }}
                >
                  {n % 10 === 0 && <small>{n / 10}</small>}
                </span>
              )
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function BodyQuestion({ stage, p, change, today }) {
  if (stage === 0)
    return (
      <div className="intake-answers" role="group" aria-label="性别">
        {["男", "女", "不愿透露"].map((sex) => (
          <Answer
            key={sex}
            icon={sex}
            title={sex}
            selected={sex === p.sex}
            onClick={() => change({ sex })}
          />
        ))}
      </div>
    );
  if (stage === 1)
    return (
      <Birthday
        today={today}
        value={p.birthday}
        onChange={(birthday) => change({ birthday })}
      />
    );
  const weight = stage === 2,
    unit = weight ? p.weightUnit || "kg" : p.heightUnit || "cm";
  const inches = unit === "ft/in",
    height = Math.round((p.heightCm || 170) / (inches ? 2.54 : 1));
  return (
    <>
      <div className="intake-units">
        <Choices
          label={weight ? "体重单位" : "身高单位"}
          items={
            weight
              ? [
                  ["kg", "千克"],
                  ["lb", "磅"],
                ]
              : [
                  ["cm", "厘米"],
                  ["ft/in", "英尺与英寸"],
                ]
          }
          value={unit}
          onChange={(v) =>
            change({ [weight ? "weightUnit" : "heightUnit"]: v })
          }
        />
      </div>
      {weight ? (
        <Ruler
          key={unit}
          value={p.weightKg}
          unit={unit}
          onChange={(weightKg) => change({ weightKg })}
        />
      ) : (
        <div className="intake-picker">
          <div className="intake-wheels">
            <Wheel
              label="身高"
              value={height}
              min={1}
              max={Math.max(height, inches ? 118 : 300)}
              format={(n) =>
                inches
                  ? Math.floor(n / 12) + " 英尺 " + (n % 12) + " 英寸"
                  : n + " cm"
              }
              onChange={(n) =>
                change({ heightCm: inches ? +(n * 2.54).toFixed(2) : n })
              }
            />
          </div>
        </div>
      )}
    </>
  );
}

const gearIcons = {
  Dumbbell: "M6 8v8m-3-6v4m15-6v8m3-6v4M1 12h22",
  Barbell: "M1 12h22M4 6v12M7 5v14m10-14v14m3-13v12",
  Kettlebell: "M8 10Q4 2 12 2t4 8M6 12q6-7 12 0c3 3 3 7-1 9H7c-4-2-4-6-1-9Z",
  Machine: "M4 21V3h14v18M2 21h6m7 0h6M9 7v8h6m-3 0v6m6-13h-4v3",
  Cable: "M4 21V3h8l7 6m-4 1 4-2 2 4M2 21h7M7 7v11",
  "Smith machine": "M3 21V3h18v18M7 4v16m10-16v16M1 10h22M2 21h7m6 0h7",
  "Resistance band":
    "M5 12c-8-8 1-15 9-6l5 6c8 8-1 15-9 6zM7 11c-5-5-1-9 5-3l5 6c5 5 1 9-5 3z",
  训练凳: "M3 13h18v3H3zM6 16v5m12-5v5M4 21h4m8 0h4",
  单杠: "M3 5h18M6 5v16M18 5v16M3 21h6m6 0h6",
  双杠: "M4 6h8M6 6v14m4-14v14M13 10h8m-6 0v10m4-10v10",
  深蹲架: "M5 3v18M19 3v18M2 9h20M2 21h6m8 0h6M8 6v6m8-6v6",
};
export function GearQuestion({ p, change }) {
  const [query, setQuery] = useState("");
  const groups = [
    ["自由重量", "gear", ["Dumbbell", "Barbell", "Kettlebell"]],
    [
      "器械与阻力带",
      "gear",
      ["Machine", "Cable", "Smith machine", "Resistance band"],
    ],
    ["配套器械", "support", ["训练凳", "深蹲架", "单杠", "双杠"]],
  ];
  if (
    p.gear.includes("Machine") ||
    (query.trim() && machineTypes.some((t) => t.includes(query.trim())))
  )
    groups.splice(2, 0, ["固定器械类型", "machineTypes", machineTypes]);
  const name = (k) => (k === "Barbell" ? "杠铃与杠铃片" : equipment[k] || k);
  const matches = (k) =>
    (name(k) + " " + k).toLowerCase().includes(query.trim().toLowerCase());
  function select(field, k) {
    const update = { gearUnknown: false, [field]: toggle(p[field] || [], k) };

    if (field === "machineTypes" && !p.gear.includes("Machine"))
      update.gear = [...p.gear, "Machine"];
    change(update);
  }
  return (
    <>
      <p className="intake-hint">可多选，之后也可以调整。</p>
      <label className="intake-search">
        <Icon name="search" size={20} />
        <input
          type="search"
          aria-label="搜索器械"
          placeholder="搜索器械"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <div className="intake-gear">
        {groups.map(([title, field, keys]) => {
          const list = keys.filter(matches);
          return (
            list.length > 0 && (
              <section key={title}>
                <h3>{title}</h3>
                {list.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={
                      !p.gearUnknown && (p[field] || []).includes(k)
                    }
                    onClick={() => select(field, k)}
                  >
                    {gearIcons[k] && (
                      <Icon className="lb-icon-control"><path d={gearIcons[k]} /></Icon>
                    )}
                    {name(k)}
                    <i className="intake-box">
                      <Icon name="check" size={16} />
                    </i>
                  </button>
                ))}
              </section>
            )
          );
        })}
        {!groups.some(([, , keys]) => keys.some(matches)) && (
          <p role="status">没有找到相关器械，试试其他名称。</p>
        )}
        {!query && (
          <Answer
            title="暂不确定"
            multiple
            selected={p.gearUnknown}
            onClick={() => change({ gearUnknown: !p.gearUnknown })}
          />
        )}
      </div>
    </>
  );
}
