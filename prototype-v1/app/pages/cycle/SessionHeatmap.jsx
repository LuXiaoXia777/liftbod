import React from "react";
import { ex } from "../../engine.js";

// Count a set once per targeted area even if the exercise lists overlapping muscle names.
const families = {
  三角肌中束: "三角肌",
  三角肌后束: "三角肌",
  臀大肌: "臀肌",
  髋外展肌群: "臀中肌",
  菱形肌: "上背肌群",
  斜方肌: "上背肌群",
};
const areas = {
  front: ["胸大肌", "腹直肌", "腹斜肌", "肱二头肌"],
  back: ["背阔肌", "上背肌群", "肱三头肌"],
  quads: ["股四头肌", "髋内收肌群"],
  posterior: ["臀肌", "臀中肌", "腘绳肌", "腓肠肌", "比目鱼肌"],
};
const views = {
  front: "胸腹与手臂",
  back: "肩背与手臂",
  quads: "大腿前侧",
  posterior: "臀腿后侧",
};

function countsFor(session, record, includeSupplement) {
  const entries = record
    ? record.exercises
    : session.exercises.map((id) => ({ id }));
  const counts = new Map();
  for (const entry of entries) {
    const exercise = ex(entry.id);
    if (exercise.purpose && !includeSupplement) continue;
    const n = record
      ? entry.sets.filter((set) => set.done !== false && !set.warmup).length
      : session.sets;
    if (!n) continue;
    const names = exercise.primaryMuscles.map(
      (name) => families[name] || name,
    );
    for (const name of new Set(names))
      counts.set(name, (counts.get(name) || 0) + n);
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
}

// Each mirrored half is a local anatomical view. Blank regions provide orientation only.
function Region({ view, shade, counts }) {
  const upper = view === "front" || view === "back";
  const muscles = (name, d) => (
    <path data-muscle={name} fill={shade(name)} d={d} />
  );
  const shoulder = muscles(
    "三角肌",
    "M38 21C23 19 13 27 10 39L7 55Q13 47 25 44C34 40 37 31 38 21Z",
  );
  const half = {
    back: (
      <>
        <path d="M69 4L78 4V124L48 121Q48 103 41 89L30 56 25 75 7 73Q3 63 7 52L11 35Q16 24 31 21Q49 19 63 13Z" />
        {muscles(
          "上背肌群",
          "M68 4L77 4V78C68 69 67 54 54 41L37 22C49 20 61 15 68 4Z",
        )}
        {muscles("上背肌群", "M39 27Q43 38 32 46L50 54L61 51Q51 36 39 27Z")}
        {muscles(
          "背阔肌",
          "M29 46Q46 57 61 52C69 60 68 72 76 80L75 118C70 101 53 95 45 82Q39 71 36 57Z",
        )}
        {muscles(
          "肱三头肌",
          "M8 55Q13 47 26 45C32 55 27 68 23 76L15 70 10 76Q4 67 8 55Z",
        )}
        {shoulder}
        <path
          className="session-fibers"
          d="M73 10Q68 21 50 24M74 24L55 29M74 42L60 38M44 62Q53 77 68 87M48 60Q61 73 66 76M54 91L69 102M16 42Q18 30 29 26M48 94L60 101M55 107L62 111"
        />
      </>
    ),
    front: (
      <>
        <path d="M68 4H78V123L46 118Q50 101 43 84L32 55 25 77 6 75Q3 58 9 45L12 34Q20 20 35 21L59 15Z" />
        {muscles(
          "胸大肌",
          "M40 22C52 20 62 26 77 26L76 53C73 61 54 62 42 55L28 45Q36 37 40 22Z",
        )}
        {muscles("肱二头肌", "M10 55L26 45Q33 63 16 79Q7 75 10 55Z")}
        {shoulder}
        {muscles(
          "腹直肌",
          "M60 62L76 61V74H60ZM60 76H76V89H60ZM60 91H76V104H60ZM60 106H76V125L63 118Z",
        )}
        {muscles("腹斜肌", "M37 54L58 63 57 91 61 118 47 109Q49 90 42 76Z")}
        <path
          className="session-fibers"
          d="M44 29L66 31M39 38Q53 47 71 44M52 18L71 23M15 42Q20 29 29 26M43 64L53 72M45 74L54 81M47 85L54 91"
        />
      </>
    ),
    quads: (
      <>
        <path d="M47 5Q32 36 40 69L48 107 47 121 66 122Q65 111 69 99L78 45V20Z" />
        {muscles(
          "髋内收肌群",
          "M54 12L77 27C77 52 73 68 68 81C69 51 60 31 54 12Z",
        )}
        {muscles(
          "股四头肌",
          "M45 12Q30 49 48 98L56 102C45 67 47 37 45 12ZM48 12C60 25 66 57 57 94C50 72 47 32 48 12ZM67 55C70 79 71 99 63 104Q57 99 60 90Z",
        )}
        <path
          className="session-fibers"
          d="M52 106Q56 102 62 107L59 116H54ZM42 38Q39 60 46 76M53 36L57 66"
        />
      </>
    ),
    posterior: (
      <>
        <path d="M48 5H78V40L69 74 70 94 61 125 50 125 50 111Q42 95 47 75C41 56 33 28 48 5Z" />
        {muscles("臀中肌", "M48 4L66 10Q44 17 41 29Q41 13 48 4Z")}
        {muscles("臀肌", "M42 29Q46 12 76 10L77 33C71 46 48 39 42 29Z")}
        {muscles(
          "腘绳肌",
          "M42 33Q47 39 58 40L50 76Q44 65 42 33ZM60 41Q70 41 76 36L67 75 62 62 52 75Z",
        )}
        {muscles(
          "比目鱼肌",
          "M47 81L69 81Q72 98 60 117L57 125 53 116Q45 104 47 81Z",
        )}
        {muscles(
          "腓肠肌",
          "M47 80L56 76 56 99Q52 107 46 100Q43 91 47 80ZM58 77L66 79Q76 102 60 105L58 97Z",
        )}
        <path
          className="session-fibers"
          d="M50 25L68 15M53 32L70 22M49 43L51 60M66 44L63 56M51 82L50 96"
        />
      </>
    ),
  }[view];
  const calves = counts.has("腓肠肌") || counts.has("比目鱼肌");
  const hips =
    counts.has("臀肌") || counts.has("臀中肌") || counts.has("腘绳肌");
  let bounds = upper ? "0 0 156 130" : "28 0 100 130";
  if (view === "posterior" && !calves) bounds = "28 0 100 78";
  if (view === "posterior" && !hips) bounds = "28 74 100 56";
  return (
    <svg
      viewBox={bounds}
      aria-hidden="true"
      data-region={view}
      className="session-anatomy"
    >
      <title>{views[view]}</title>
      <g>{half}</g>
      <g transform="translate(156 0) scale(-1 1)">{half}</g>
    </svg>
  );
}

export function SessionHeatmap({ session, record, diagramOnly, includeSupplement = false }) {
  const rows = countsFor(session, record, diagramOnly && includeSupplement);
  if (!rows.length) return null;
  const counts = new Map(rows);
  const panels = Object.keys(areas).filter((key) =>
    areas[key].some((name) => counts.has(name)),
  );
  if (
    counts.has("三角肌") &&
    !panels.includes("front") &&
    !panels.includes("back")
  )
    panels.unshift("back");
  const shade = (name) =>
    counts.has(name)
      ? `color-mix(in srgb, var(--lb-accent) ${Math.round((100 * counts.get(name)) / rows[0][1])}%, var(--lb-card))`
      : "var(--lb-line)";
  const diagram = (
      <div className="session-regions" data-panels={panels.length}>
        {panels.map((view) => (
          <Region key={view} view={view} shade={shade} counts={counts} />
        ))}
      </div>
  );
  if (diagramOnly) return diagram;
  const label = record ? "已练肌群" : "主练肌群";
  return (
    <section className="session-heatmap" aria-label={label}>
      {diagram}
      <div className="session-key">
        <strong>{label}</strong>
        {rows.map(([name, n]) => (
          <div className="session-key-row" key={name}>
            <i style={{ background: shade(name) }} />
            {name}
            <span>{n} 组</span>
          </div>
        ))}
      </div>
    </section>
  );
}
