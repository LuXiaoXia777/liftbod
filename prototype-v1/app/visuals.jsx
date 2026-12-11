/** @jsx localizedElement */
import {
  localizedElement,
  useLanguage,
  setLanguage,
  getLanguage,
} from "./i18n.js";
import React from "react";
export function Icon({ name = "arrow", size = 20, className, children, ...props }) {
  const shapes = {
    discover: <><circle cx="12" cy="12" r="9"/><path d="m15.9 8.1-2.5 5.3-5.3 2.5 2.5-5.3z"/></>,
    trainingTab: <><path d="M15.5 14.5h5a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2h-6"/><path d="M1.5 9.3a2 2 0 0 1 2-2.3h1.1a2 2 0 0 1 1.9 1.6l1.7 7.7a2 2 0 0 1-2 2.3H5.1a2 2 0 0 1-1.9-1.6zM8.4 6.1a2 2 0 0 1 2-2.4h1.9a2 2 0 0 1 1.9 1.6l2.8 12.6a2 2 0 0 1-2 2.4h-1.9a2 2 0 0 1-1.9-1.6z"/></>,
    arrow: <path d="m9 5 7 7-7 7M3 12h13" />,
    back: <path d="m15 5-7 7 7 7" />,
    forward: <path d="m9 5 7 7-7 7" />,
    check: <path d="m5 12 4 4 10-10" />,
    edit: <path d="m14.5 5.5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z" />,
    swap: <path d="M3 8h17l-4.5-4.5M21 16H4l4.5 4.5" />,
    sparkle: <path d="M12 2c1.5 6 4 8.5 10 10-6 1.5-8.5 4-10 10-1.5-6-4-8.5-10-10 6-1.5 8.5-4 10-10z" />,
    crown: <path d="m3 7 5 4 4-7 4 7 5-4-2 12H5zM6 22h12" />,
    sort: <path d="M4 5v14m-3-3 3 3 3-3M10 6h11M10 12h8M10 18h5" />,
    handle: <path d="M5 7h14M5 12h14M5 17h14" />,
    jumpUp: <path d="M12 19V5m-5 5 5-5 5 5" />,
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    search: (
      <>
        <circle cx="10" cy="10" r="6" />
        <path d="m15 15 5 5" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m9 3 6 0 1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z" />
      </>
    ),
    running: (
      <>
        <circle cx="15" cy="4" r="2" />
        <path d="m9 8 3-1 4 4 4 1M12 7l-3 6 5 3-1 5M9 13l-3 5H2M9 8l-3 4H3" />
      </>
    ),
    workout: (
      <>
        <path d="m6 6 12 12M4 8l4-4m8 16 4-4M2 6l4-4m12 20 4-4M5 11l6-6m2 14 6-6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="4" />
        <path d="M8 2v3m8-3v3M3 9h18m-12 5 2 2 4-4" />
      </>
    ),
    stats: (
      <>
        <path d="M5 20V11m7 9V4m7 16v-7" />
        <circle cx="5" cy="8" r="1" />
        <circle cx="19" cy="10" r="1" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
      </>
    ),
    book: (
      <>
        <path d="M12 5v15M3 4c4-1 6 0 9 1 3-1 5-2 9-1v15c-4-1-6 0-9 1-3-1-5-2-9-1z" />
      </>
    ),
    play: <path d="m9 5 10 7-10 7z" />,
    pause: <path d="M8 5v14m8-14v14" />,
    refresh: (
      <>
        <path d="M20 10a8 8 0 1 0-2 8M20 4v6h-6" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="7" r="4" />
        <path d="M4 22v-3a8 8 0 0 1 16 0v3" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    more: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
    trash: (
      <>
        <path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />
      </>
    ),
    up: <path d="m6 14 6-6 6 6" />,
    down: <path d="m6 10 6 6 6-6" />,
    leaf: (
      <>
        <path d="M19 3C4 3 2 10 6 17c7 4 14 2 13-14ZM6 17l9-9M3 21l3-4" />
      </>
    ),
  };
  return (
    <svg
      className={className ? "lb-icon " + className : "lb-icon"}
      data-icon={children ? undefined : name}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
    >
      {children || shapes[name] || shapes.arrow}
    </svg>
  );
}
export function Human({
  back = false,
  selected = "",
  assisting = [],
  onSelect = null,
  className = "",
}) {
  const m = (name, d) => (
    <path
      key={name + d}
      className={
        "muscle " +
        (selected === name
          ? "selected"
          : assisting.includes(name)
            ? "assisting"
            : "")
      }
      d={d}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      aria-label={name}
      onClick={() => onSelect?.(name)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onSelect?.(name);
      }}
    >
      <title>{name}</title>
    </path>
  );
  return (
    <svg
      viewBox="0 0 180 350"
      className={"human " + className}
      aria-label={back ? "Back muscle map" : "Front muscle map"}
    >
      <path
        className="base"
        d="M90 12c-13 0-19 9-17 24l5 13v12l-29 13-11 28-10 47-13 42 4 15 9-5 9-42 17-40 8 24-2 43-10 42 7 56-2 41-4 12c0 6 19 6 22 0l3-50 10-47 4-17 4 17 10 47 3 50c3 6 22 6 22 0l-4-12-2-41 7-56-10-42-2-43 8-24 17 40 9 42 9 5 4-15-13-42-10-47-11-28-29-13V49l5-13c2-15-4-24-17-24Z"
      />
      {m("Shoulders", "M51 76 Q60 71 67 76 L62 95 42 109 Q40 91 51 76Z")}
      {m("Shoulders", "M129 76 Q120 71 113 76 L118 95 138 109 Q140 91 129 76Z")}
      {back ? (
        <>
          {m(
            "Back",
            "M77 65 90 77 103 65 116 81 109 116 92 150 88 150 71 116 64 81Z",
          )}
          {m("Triceps", "M44 111 59 99 57 129 43 152 36 146Z")}
          {m("Triceps", "M136 111 121 99 123 129 137 152 144 146Z")}
          {m("Glutes", "M66 164 87 157 89 195 65 208 57 196Z")}
          {m("Glutes", "M114 164 93 157 91 195 115 208 123 196Z")}
          {m("Hamstrings", "M61 211 86 199 79 249 65 271 58 241Z")}
          {m("Hamstrings", "M119 211 94 199 101 249 115 271 122 241Z")}
        </>
      ) : (
        <>
          {m("Chest", "M67 80 88 86 87 111 64 107 61 96Z")}
          {m("Chest", "M113 80 92 86 93 111 116 107 119 96Z")}
          {m("Biceps", "M44 110 59 101 55 130 42 151 36 145Z")}
          {m("Biceps", "M136 110 121 101 125 130 138 151 144 145Z")}
          {m("Core", "M75 114 88 116 88 132 74 132Z")}
          {m("Core", "M105 114 92 116 92 132 106 132Z")}
          {m("Core", "M74 136 88 136 88 152 72 152Z")}
          {m("Core", "M106 136 92 136 92 152 108 152Z")}
          {m("Core", "M72 156 88 156 88 175 78 181 68 170Z")}
          {m("Core", "M108 156 92 156 92 175 102 181 112 170Z")}
          {m("Quads", "M65 185 87 194 80 242 69 267 59 240 57 215Z")}
          {m("Quads", "M115 185 93 194 100 242 111 267 121 240 123 215Z")}
        </>
      )}
      {m("Calves", "M61 279 74 271 72 303 67 321 59 319Z")}
      {m("Calves", "M119 279 106 271 108 303 113 321 121 319Z")}
    </svg>
  );
}
export function Lifter({ playing = true }) {
  return (
    <svg
      className={"lifter " + (!playing ? "paused" : "")}
      viewBox="0 0 200 210"
      aria-label="Illustrative squat animation"
    >
      <ellipse cx="100" cy="194" rx="66" ry="8" fill="#c0c0c0" />
      <g className="lifting">
        <circle cx="103" cy="42" r="14" fill="#888888" />
        <path d="m87 63 31 0 11 67-50 0z" fill="#191919" />
        <path
          d="m87 66-23 22-20-13m74-9 22 22 18-14"
          stroke="#939393"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="m87 126-19 29 10 33m39-62 18 29-10 33"
          stroke="#646464"
          strokeWidth="16"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M27 74h148" stroke="#191919" strokeWidth="5" />
        <rect x="28" y="57" width="10" height="34" rx="3" fill="#191919" />
        <rect x="164" y="57" width="10" height="34" rx="3" fill="#191919" />
        <path
          d="m68 188 21 1m26-1 21 1"
          stroke="#191919"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
export function Calendar({
  date = "2026-11-20",
  month = "2026-11",
  marked = [],
  onDate = () => {},
  onMonth = () => {},
}) {
  let [y, m] = month.split("-").map(Number),
    days = new Date(y, m, 0).getDate(),
    offset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const change = (d) => {
    const dt = new Date(y, m - 1 + d, 1);
    onMonth(
      `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`,
    );
  };
  return (
    <div className="calendar">
      <div className="row between">
        <button
          className="iconbtn"
          aria-label="Previous month"
          onClick={() => change(-1)}
        >
          <Icon name="back" size={16} />
        </button>
        <span className="month-title">
          {new Date(y, m - 1, 1).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </span>
        <button
          className="iconbtn"
          aria-label="Next month"
          onClick={() => change(1)}
        >
          <Icon size={16} />
        </button>
      </div>
      <div className="cal-grid">
        {(getLanguage() === "zh"
          ? ["一", "二", "三", "四", "五", "六", "日"]
          : ["M", "T", "W", "T", "F", "S", "S"]
        ).map((d, i) => (
          <div className="weekday" key={"w" + i}>
            {d}
          </div>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span className="blank" key={"b" + i} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const key = `${month}-${String(i + 1).padStart(2, "0")}`;
          return (
            <button
              key={key}
              aria-label={"Select " + key}
              className={
                (date === key ? "selected " : "") +
                (marked.includes(key) ? "has" : "")
              }
              onClick={() => onDate(key)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function WeekCalendar({ date, onDate, marked = [] }) {
  const shift = (value, n) => {
    const d = new Date(value + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const day = new Date(date + "T12:00:00Z").getUTCDay();
  const start = shift(date, -((day + 6) % 7));
  const labels =
    getLanguage() === "zh"
      ? ["一", "二", "三", "四", "五", "六", "日"]
      : ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <section className="week-calendar" aria-label="Weekly calendar">
      <div className="row between">
        <button
          className="iconbtn"
          aria-label="Previous week"
          onClick={() => onDate(shift(date, -7))}
        >
          <Icon name="back" size={16} />
        </button>
        <span className="month-title">
          {new Date(date + "T12:00:00Z").toLocaleDateString(
            getLanguage() === "zh" ? "zh-CN" : "en-US",
            { year: "numeric", month: "long" },
          )}
        </span>
        <button
          className="iconbtn"
          aria-label="Next week"
          onClick={() => onDate(shift(date, 7))}
        >
          <Icon size={16} />
        </button>
      </div>
      <div className="week-days">
        {labels.map((label, i) => {
          const key = shift(start, i);
          return (
            <button
              key={key}
              aria-label={"Select " + key}
              aria-pressed={date === key}
              className={
                (key === date ? "selected " : "") +
                (marked.includes(key) ? "has" : "")
              }
              onClick={() => onDate(key)}
            >
              <small>{label}</small>
              <strong>{+key.slice(-2)}</strong>
              <i />
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function CycleCalendar({
  start,
  date,
  onDate,
  trainingDates,
  completed,
  agenda = false,
  revealSelected = false,
}) {
  const scroll = React.useRef(null),
    drag = React.useRef(null),
    dragged = React.useRef(false);
  const add = (day, n) => {
    const d = new Date(day + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const end = trainingDates.at(-1) || start;
  const count = Math.max(
    14,
    Math.ceil((Date.parse(end) - Date.parse(start)) / 86400000) + 8,
  );
  const dates = Array.from({ length: count }, (_, i) => add(start, i));
  const [firstVisible, setFirstVisible] = React.useState(0);
  const first = Math.min(firstVisible, count - 7);
  const monthLabel = day => new Date(day+"T12:00:00").toLocaleDateString(
    getLanguage() === "zh" ? "zh-CN" : "en-US", {year:"numeric",month:"long"});
  const firstMonth = monthLabel(dates[first]);
  const lastMonth = monthLabel(dates[first + 6]);
  function moveWeek(direction) {
    const strip = scroll.current;
    strip.scrollBy({left:direction * strip.clientWidth,behavior:"smooth"});
  }
  React.useLayoutEffect(() => {
    if (!agenda && !revealSelected) return;
    const strip = scroll.current;
    const cell = strip.querySelector('[aria-pressed="true"]');
    if (!cell || !strip.clientWidth) return;
    const offset = cell.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    if (offset < 0 || offset + cell.offsetWidth > strip.clientWidth + 1) {
      strip.scrollLeft = Math.floor(dates.indexOf(date) / 7) * strip.clientWidth;
    }
  }, [agenda, revealSelected, start, date]);
  return (
    <section className="cycle-calendar" aria-label="Cycle calendar">
      {agenda && <div className="agenda-month">
        <strong>{firstMonth}{firstMonth !== lastMonth && " – " + lastMonth}</strong>
        <button type="button" aria-label="上一周" disabled={first===0} onClick={()=>moveWeek(-1)}><Icon name="back" size={16}/></button>
        <button type="button" aria-label="下一周" disabled={first>=count-7} onClick={()=>moveWeek(1)}><Icon name="back" size={16} style={{transform:"rotate(180deg)"}}/></button>
      </div>}
      <div
        ref={scroll}
        className="cycle-dates"
        onScroll={agenda ? e => {
          const strip=e.currentTarget;
          if (strip.clientWidth) setFirstVisible(Math.round(strip.scrollLeft * 7 / strip.clientWidth));
        } : undefined}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          dragged.current = false;
          drag.current = { x: e.clientX, left: scroll.current.scrollLeft };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const delta = e.clientX - drag.current.x;
          if (Math.abs(delta) > 5) {
            dragged.current = true;
            scroll.current.scrollLeft = drag.current.left - delta;
          }
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerLeave={() => {
          drag.current = null;
        }}
        onClickCapture={(e) => {
          if (dragged.current) {
            e.preventDefault();
            e.stopPropagation();
            dragged.current = false;
          }
        }}
      >
        {dates.map((day) => {
          const done = completed.includes(day),
            train = trainingDates.includes(day),
            dow = new Date(day + "T12:00:00Z").getUTCDay();
          const label =
            getLanguage() === "zh"
              ? ["日", "一", "二", "三", "四", "五", "六"][dow]
              : ["S", "M", "T", "W", "T", "F", "S"][dow];
          return (
            <button
              key={day}
              className={
                "cycle-day " +
                (done ? "completed" : train ? "training-day" : "rest-day") +
                (date === day ? " selected" : "")
              }
              aria-label={"Select " + day}
              aria-pressed={date === day}
              onClick={() => onDate(day)}
            >
              <small>{agenda && day === start ? "今天" : label}</small>
              <strong>{+day.slice(-2)}</strong>
              <span>{done ? <Icon name="check" className="lb-icon-indicator"/> : train ? "•" : agenda ? "" : "–"}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
