import React, { useState } from "react";

const chartWidth = 280;
const chartHeight = 128;
const edge = 5;
const formatNumber = value => new Intl.NumberFormat("zh-CN",{maximumFractionDigits:1}).format(value);

export function TrendLine({ points, range, unit, label, domain, zeroBased = false, empty }) {
  const [selection,setSelection] = useState(null);
  if (!points.length) return <p className="calendar-chart-empty">{empty}</p>;

  const values = points.map(point => point.value);
  const maximum = Math.max(...values);
  const minimum = zeroBased ? 0 : Math.min(...values);
  const difference = maximum - minimum;
  const step = difference <= 4 ? (zeroBased && values.every(Number.isInteger) ? 1 : .5)
    : 10 ** Math.floor(Math.log10(difference / 2));
  const tickSize = Math.max(step, Math.ceil(difference / (step * 2)) * step);
  const lower = zeroBased ? 0 : Math.floor(minimum / tickSize) * tickSize;
  const upper = Math.max(lower + 2 * tickSize, Math.ceil(maximum / tickSize) * tickSize);
  const x = date => {
    const fraction = range === "year" ? (Number(date.slice(5,7)) - 1) / 11
      : (Number(date.slice(-2)) - 1) / (domain - 1);
    return edge + fraction * (chartWidth - edge * 2);
  };
  const y = value => edge + (upper - value) / (upper - lower) * (chartHeight - edge * 2);
  const index = Math.min(selection ?? points.length - 1, points.length - 1);
  const current = points[index];
  const ticks = [upper,(upper + lower) / 2,lower];
  const labels = range === "year" ? [1,4,7,10,12] : [1,8,15,22,domain];

  const handlePointer = event => {
    const plot = event.currentTarget.getBoundingClientRect();
    const position = (event.clientX - plot.left) / plot.width * chartWidth;
    const nearest = points.reduce((best,point,i) =>
      Math.abs(x(point.date) - position) <= Math.abs(x(points[best].date) - position) ? i : best,0);
    setSelection(nearest);
  };

  return <div className="calendar-trend-line" role="group" aria-label={label}>
    <div className="calendar-chart-reading">
      <time dateTime={current.date.length === 7 ? current.date + "-01" : current.date}>{current.label}</time>
      <output>{formatNumber(current.value)} <small>{unit}</small></output>
    </div>
    <div className="calendar-chart-grid">
      <div className="calendar-chart-scale" aria-hidden="true">
        {ticks.map(value => <span key={value}>{formatNumber(value)}</span>)}
      </div>
      <div className="calendar-chart-plot" onPointerDown={handlePointer}>
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none" aria-hidden="true">
          {ticks.map(value => <line key={value} className="calendar-chart-rule" x1={0} x2={chartWidth} y1={y(value)} y2={y(value)}/>)}
          <line className="calendar-chart-marker" x1={x(current.date)} x2={x(current.date)} y1={edge} y2={chartHeight - edge}/>
          <polyline className="calendar-chart-path" points={points.map(point => `${x(point.date)},${y(point.value)}`).join(" ")}/>
          {points.map((point,i) => <circle key={point.date} className={i === index ? "is-selected" : undefined}
            cx={x(point.date)} cy={y(point.value)} r={i === index ? 4 : 2}/>)}
        </svg>
        {points.length > 1 && <input type="range" min={0} max={points.length - 1} value={index}
          aria-label={label + "数据点"} aria-valuetext={`${current.label}，${formatNumber(current.value)} ${unit}`}
          onChange={event => setSelection(Number(event.target.value))}/>}
      </div>
      <div className="calendar-chart-dates" aria-hidden="true">
        {labels.map(value => <span key={value} style={{left:`${(value - 1) / ((range === "year" ? 12 : domain) - 1) * 100}%`}}>{value}{range === "year" ? "月" : "日"}</span>)}
      </div>
    </div>
  </div>;
}
