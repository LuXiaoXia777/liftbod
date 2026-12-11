import React from "react";
import * as E from "../../engine.js";
import { translate as t } from "../../i18n.js";
import { cycleProgress, cycleReviewState, trainingPlan } from "../cycle/model.js";
import { Button, Field } from "../cycle/ui.jsx";
import { actionProgress, bodyMeasurements, calendarStatistics } from "./stats-data.js";
import { TrendLine } from "./TrendLine.jsx";

const metricLabels = { workouts:"场次", minutes:"时长", volume:"容量", sets:"组数" };
const dateLabel = key => key.length === 7 ? Number(key.slice(5,7)) + "月"
  : Number(key.slice(5,7)) + "月" + Number(key.slice(-2)) + "日";

function readingsByPeriod(readings, range, selectReading) {
  const readingsByDate = new Map();
  for (const reading of readings) {
    const date = range === "year" ? reading.date.slice(0,7) : reading.date;
    const previous = readingsByDate.get(date);
    if (!previous || selectReading(reading,previous))
      readingsByDate.set(date,{...reading, date, label:dateLabel(date)});
  }
  return [...readingsByDate.values()].sort((a,b) => a.date.localeCompare(b.date));
}

function formatTotalTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return seconds + " 秒";
  if (minutes < 60) return minutes + " 分钟";
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours + " 小时" + (remainder ? " " + remainder + " 分" : "");
}

export function CalendarStatistics({ s, u, range, date, now, metric, metrics, metricUnit, onMeasure, onRecord, onCycle, patch }) {
  const {start,end,records,bins,totals,daysInMonth} = calendarStatistics(s.history,range,date,now);
  const selected = u.calendarStatsMetric || "workouts";
  const volume = value => E.kgTo(value,s.unit);
  const labels = {workouts:"场",minutes:"分钟",volume:s.unit,sets:"组"};
  const bodyHistory = bodyMeasurements(s,now).filter(item => item.metric === metric && item.date <= now)
    .sort((a,b) => a.date.localeCompare(b.date));
  const bodyReadings = bodyHistory.filter(item => item.date >= start && item.date < end);
  const bodyPoints = readingsByPeriod(bodyReadings,range,() => true);
  const last = bodyReadings.at(-1);
  const delta = last && Number((last.value - bodyReadings[0].value).toFixed(1));
  const target = s.bodyTargets?.[metric];
  const actions = actionProgress(records,now);
  const movement = actions.find(item => item.id === u.statsExercise) || actions[0];
  const timed = movement?.kind === "time";
  const weighted = !timed && movement?.sessions.some(session => Number(session.set.weight) > 0);
  const movementLabel = timed ? "单组最长时间" : weighted ? "单组最高重量" : "单组最多次数";
  const moveUnit = timed ? "秒" : weighted ? s.unit : "次";
  const movePoints = readingsByPeriod((movement?.sessions || []).map(session => ({
    date:session.date,
    value:weighted ? E.kgTo(session.set.weight,s.unit) : Number(session.set.reps),
  })),range,(next,previous) => next.value > previous.value);
  const {period,ordered} = trainingPlan(s,u.cycleStart,now);
  const cycle = cycleProgress(s,period,ordered);
  const chartProps = {range,domain:daysInMonth};
  return <section className="calendar-trends" aria-label="训练统计" data-period={range}
    data-period-start={start} data-period-end={end}>
    <Field title="训练趋势">
      <div className="cycle-plan calendar-chart-card">
        <div className="calendar-metric-tabs" role="group" aria-label="趋势指标">
          {Object.entries(metricLabels).map(([key,name]) => <button key={key} type="button"
            aria-pressed={key === selected} onClick={() => patch({calendarStatsMetric:key})}>{name}</button>)}
        </div>
        <TrendLine key={`${start}-${range}-${selected}`} {...chartProps} zeroBased
          label={"训练" + metricLabels[selected]} unit={labels[selected]}
          empty="这个时段暂无训练记录。" points={records.length ? bins.map(bin => ({
            ...bin,label:dateLabel(bin.date),value:selected === "minutes" ? Math.round(bin.seconds / 6) / 10
              : selected === "volume" ? volume(bin.volume) : bin[selected],
          })) : []}/>
        <dl className="calendar-stat-totals">
          {[
            ["训练天数",new Set(records.map(record => record.date)).size],
            ["训练场次",totals.workouts],
            ["总时长",formatTotalTime(totals.seconds)],
            ["总容量 " + s.unit,volume(totals.volume)],
          ].map(([heading,value]) => <div key={heading}><dt>{heading}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
    </Field>
    <Field title="身体变化">
      <div className="cycle-plan calendar-chart-card">
        <div className="calendar-stat-select">
          <select className="input" aria-label="身体指标" value={metric} onChange={e => patch({metric:e.target.value})}>
            {metrics.map(name => <option key={name}>{name}</option>)}
          </select>
          <button type="button" className="tap-link" onClick={onMeasure}>{bodyHistory.length ? "记录下一次" : "记录起点"}</button>
        </div>
        <TrendLine key={`${start}-${range}-${metric}`} {...chartProps}
          label={metric + "趋势"} unit={metricUnit} points={bodyPoints} empty={`这个时段暂无${metric}记录。`}/>
        {bodyReadings.length > 1 && <p className="calendar-chart-caption">
          较期内首次 {delta > 0 ? "+" : ""}{delta} {metricUnit}
        </p>}
        {target && last && <p className="calendar-chart-caption">
          距目标 {target} {metricUnit} 还差 {Math.abs(last.value-target).toFixed(1)} {metricUnit}
        </p>}
      </div>
    </Field>
    <Field title="动作进步">
      <div className="cycle-plan calendar-chart-card">
        {movement && <div className="calendar-stat-select">
          <select className="input" aria-label="选择动作" value={movement.id}
            onChange={e => patch({statsExercise:e.target.value})}>
            {actions.map(action => <option value={action.id} key={action.id}>{t(action.name)}</option>)}
          </select>
          <span>{movementLabel}</span>
        </div>}
        <TrendLine key={`${start}-${range}-${movement?.id || ""}`} {...chartProps}
          label={movementLabel} unit={moveUnit} points={movePoints} empty="这个时段暂无动作记录。"/>
        {movement && <details className="calendar-record-list">
          <summary>查看 {movement.sessions.length} 场动作记录</summary>
          {movement.sessions.map(session => <button type="button" key={session.id}
            className="cycle-wide cycle-list-item" onClick={() => onRecord(session)}>
            <small>{session.date}</small>
            <b>{timed ? session.set.reps + " 秒" : (weighted ? E.kgTo(session.set.weight,s.unit) + " " + s.unit + " × " : "") + session.set.reps + " 次"}</b>
          </button>)}
        </details>}
      </div>
    </Field>
    {cycle.total > 0 && <Field title="四周计划进度">
      <div className="cycle-plan"><b>已完成 {cycle.records.length} / {cycle.total} 场</b></div>
      {cycleReviewState(period,cycle,now) && <Button secondary onClick={() => onCycle(period.start)}>查看本轮打卡</Button>}
    </Field>}
  </section>;
}
