import React from "react";
import * as E from "../../engine.js";
import { translate as t } from "../../i18n.js";
import { Icon } from "../../visuals.jsx";
import { JournalCard } from "../calendar/JournalCard.jsx";
import { RecordedMovement } from "../calendar/RecordedMovement.jsx";
import {
  saveBodyMeasurement,
} from "../stats/stats-data.js";
import { CalendarStatistics } from "../stats/CalendarStatistics.jsx";
import { Button, Choices, Page, Field } from "./ui.jsx";
import {
  sessionRecord, sessionWindow, trainingDaySessions,
  isRestDay,
  span,
  weekDay,
  weekdays,
  bodyMetric,
} from "./model.js";
const metrics = ["腰围", "臀围", "胸围", "上臂围", "大腿围", "体重"];
const unit = (m) => (m === "体重" ? "kg" : "cm");
function Segments({ items, value, label, onChange }) {
  return <div className="segments" role="group" aria-label={label}>
    {items.map(([key, text]) => <button key={key} type="button"
      className={key === value ? "on" : ""} aria-pressed={key === value}
      onClick={() => { if (key !== value) onChange(key); }}>{text}</button>)}
  </div>;
}

export function CalendarSchedule({ s, u, go, patch }) {
  const now = E.today();
  const date = u.date || now;
  const scheduled = trainingDaySessions(s,date);
  return <>
    <h2>训练安排</h2>
    <p className="sub">{date}</p>
    {scheduled.map((o) => {
      const missed = sessionWindow(s,o,now) === "missed";
      return (
        <div className="cycle-plan calendar-schedule-item" key={o.id}>
          <button
            className="cycle-pick"
            data-session-status={missed ? "未完成" : undefined}
            onClick={() =>
              go("sessionDay", { chosen: o.id, date, weekStart: null, dayReturn: { route: "calendar", date } })
            }
          >
            <b>{t(o.name)}</b>
            <small>{o.source} · {o.minutes} 分钟{missed && " · 未完成"}</small>
          </button>
          {!missed && s.draft?.occurrenceId !== o.id && (
            <button
              className="tap-link calendar-schedule-move"
              aria-label={"改期 · " + t(o.name)}
              onClick={() => go("move", {
                chosen: o.id, date, newDate: date < now ? now : date,
                dayReturn: null, fromTraining: false,
                later: false, moveConfirm: false,
              })}
            >
              改期
            </button>
          )}
        </div>
      );
    })}
    <Button secondary onClick={() => patch({sheet:null})}>关闭安排</Button>
  </>;
}

export function CalendarHub({ s, u, go, patch, mutate }) {
  const now = E.today();
  const date = u.date || now;
  const range = u.calendarPeriod === "year" ? "year" : "month";
  const section = u.calendarSection === "statistics" ? "statistics" : "calendar";
  const month = date.slice(0, 7);
  const first = month + "-01";
  const days = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
  const metric = u.metric || bodyMetric(s.preferences);
  const target = s.bodyTargets?.[metric];
  const openMeasure = () => go("measure", {
    measureDate: date <= now ? date : now,
    measureReturn: "calendar",
    measureValue: "",
    metric,
    goalValue: target || "",
    error: "",
  });
  const closeMeasure = (toast) => go(u.measureReturn || "calendar", {
    measureReturn:null, ...(toast ? {toast} : {}),
  });
  const openRecord = (h) => go("history", {historyId:h.id, historyReturn:"calendar"});
  function flip(n) {
    const dd = new Date((range === "year" ? date.slice(0,4) + "-01-01" : first) + "T12:00:00");
    dd.setMonth(dd.getMonth() + n * (range === "year" ? 12 : 1));
    const d = E.localDate(dd);
    patch({ month: d.slice(0, 7), date: d });
  }
  if (u.route === "measure")
    return (
      <Page
        title="记录身体指标"
        back={() => closeMeasure()}
        error={u.error}
        footer={
          <Button
            disabled={
              !u.measureDate ||
              u.measureDate > now ||
              !(Number(u.measureValue) > 0)
            }
            onClick={() => {
              mutate((x) => {
                if (u.goalValue && Number(u.goalValue) > 0)
                  x.bodyTargets = {
                    ...x.bodyTargets,
                    [metric]: Number(u.goalValue),
                  };
                saveBodyMeasurement(x,{metric,date:u.measureDate,value:Number(u.measureValue)});
              });
              closeMeasure("已保存身体测量");
            }}
          >
            保存测量
          </Button>
        }
      >
        <Field title="测量项目">
          <Choices
            items={metrics}
            value={metric}
            onChange={(v) =>
              patch({
                metric: v,
                measureValue: "",
                goalValue: s.bodyTargets?.[v] || "",
              })
            }
          />
        </Field>
        <Field title="测量日期">
          <input
            className="input"
            aria-label="测量日期"
            type="date"
            max={now}
            value={u.measureDate || now}
            onChange={(e) => patch({ measureDate: e.target.value })}
          />
        </Field>
        <Field title={metric + "（" + unit(metric) + "）"}>
          <input
            className="input"
            aria-label="测量数值"
            type="number"
            step=".1"
            min={.1}
            value={u.measureValue || ""}
            onChange={(e) => patch({ measureValue: e.target.value })}
          />
        </Field>
        <Field title="目标数值（选填）">
          <input
            className="input"
            aria-label="目标数值"
            type="number"
            min="0.1"
            step="0.1"
            value={u.goalValue || ""}
            onChange={(e) => patch({ goalValue: e.target.value })}
          />
        </Field>
      </Page>
    );
  const header = <div className="calendar-masthead">
    <div className="calendar-nav">
      <Segments items={[["calendar","日历"],["statistics","统计"]]} label="日历内容" value={section}
        onChange={calendarSection => go("calendar",{calendarSection})}/>
      <button type="button" className="iconbtn" aria-label="偏好与设置" onClick={() => go("preferences")}>
        <Icon name="settings" className="lb-icon-control"/>
      </button>
    </div>
    <div className="calendar-period-row">
      <div className="calendar-date-stepper">
        <button type="button" aria-label={range === "year" ? "上一年" : "上个月"} onClick={() => flip(-1)}>
          <Icon name="back" className="lb-icon-inline"/>
        </button>
        <h2>{range === "year" ? date.slice(0,4) + " 年" : month.slice(0,4) + " 年 " + Number(month.slice(5)) + " 月"}</h2>
        <button type="button" aria-label={range === "year" ? "下一年" : "下个月"} onClick={() => flip(1)}>
          <Icon name="forward" className="lb-icon-inline"/>
        </button>
      </div>
      <Segments items={[["month","月"],["year","年"]]} label="日历周期" value={range}
        onChange={calendarPeriod => go("calendar",{calendarPeriod})}/>
    </div>
  </div>;
  if (section === "statistics") return <Page header={header}>
    <CalendarStatistics s={s} u={u} range={range} date={date} now={now} metric={metric}
      metrics={metrics} metricUnit={unit(metric)} onMeasure={openMeasure} onRecord={openRecord}
      onCycle={cycleStart => go("home",{cycleStart})} patch={patch}/>
  </Page>;

  const sessions = s.sessions || [];
  const records = s.history.filter(h => h.date === date);
  const journals = [...records, ...(s.calendarJournals || []).filter(item => item.date === date)]
    .filter(item => item.journal?.trim());
  const scheduled = trainingDaySessions(s,date);
  const completedDays = new Set(s.history.filter(item => item.date <= now).map(item => item.date));
  const plannedDays = new Set(sessions.filter(item => !sessionRecord(s,item) &&
    sessionWindow(s,item,now) !== "missed").map(item => item.date));
  const rangePrefix = range === "year" ? date.slice(0,4) : month;
  const periodRecords = range === "year" ? s.history.filter(item => item.date <= now && item.date.startsWith(rangePrefix))
    .sort((a,b) => b.date.localeCompare(a.date)) : [];
  return (
    <Page header={header}>
      {range === "year" ? (
        <section className="calendar-year-overview" aria-label="全年训练分布">
          <div className="calendar-year-summary">
            <strong>训练 {[...completedDays].filter(day => day.startsWith(rangePrefix)).length} 天</strong>
            <span><i aria-hidden="true"/>已记录</span>
          </div>
          <div className="calendar-year" role="group" aria-label="选择月份">
            {Array.from({length:12}, (_,i) => {
              const year = Number(rangePrefix);
              const key = rangePrefix + "-" + String(i+1).padStart(2,"0");
              const start = key + "-01";
              const dates = span(start, new Date(year,i+1,0).getDate());
              return <button key={key} type="button" aria-label={key}
                aria-description={dates.filter(day => completedDays.has(day)).length + " 天训练，查看月历"}
                aria-current={key === month ? "date" : undefined}
                onClick={() => go("calendar",{calendarPeriod:"month", date:key === month ? date : start})}>
                <b>{i+1} 月</b>
                <span className="calendar-year-days" aria-hidden="true">
                  {Array.from({length:(weekDay(start) + 6) % 7},(_,j) => <i key={"blank-" + j}/>)}
                  {dates.map(day => <i key={day} data-trained={completedDays.has(day)}/>)}
                </span>
              </button>;
            })}
          </div>
        </section>
      ) : <><div className="cycle-month">
        {[1, 2, 3, 4, 5, 6, 0].map((i) => (
          <small key={i}>{weekdays[i]}</small>
        ))}
        {Array.from({ length: (weekDay(first) + 6) % 7 }, (_, i) => (
          <i key={"b" + i} />
        ))}
        {span(first, days).map((d) => (
          <button
            key={d}
            aria-label={d}
            aria-description={[completedDays.has(d) && "已记录",plannedDays.has(d) && "有安排"].filter(Boolean).join("，") || undefined}
            aria-pressed={date === d}
            onClick={() => patch({ date:d })}
          >
            {Number(d.slice(-2))}
            <small>
              {completedDays.has(d) ? "●" : ""}
              {plannedDays.has(d) ? "○" : ""}
            </small>
          </button>
        ))}
      </div>
      <div className="calendar-legend"><span>● 已记录</span><span>○ 有安排</span></div>
      <section className="cycle-field">
        <div className="calendar-selected-day">
          <h3>{date + (date === now ? " · 今天" : "")}</h3>
          {scheduled.length > 0 && <button type="button" className="tap-link calendar-schedule-open"
            onClick={() => patch({sheet:"calendarSchedule"})}>查看安排</button>}
        </div>
        {date <= now && (
          <JournalCard
            key={date}
            date={date}
            journals={journals}
            onSave={(notes) =>
              mutate((x) => {
                for (const note of notes) {
                  const item = [
                    ...x.history,
                    ...(x.calendarJournals || []),
                  ].find((a) => a.id === note.id);
                  if (item) item.journal = note.text;
                  else
                    (x.calendarJournals ||= []).push({
                      id: note.id,
                      date,
                      journal: note.text,
                    });
                }
              })
            }
            onDelete={(id) =>
              mutate((x) => {
                const item = [...x.history, ...(x.calendarJournals || [])].find(
                  (a) => a.id === id,
                );
                if (item) item.journal = "";
              })
            }
          />
        )}
      </section>
      {records.length > 0 && (
        <Field title="训练记录">
          {records.map((h) => (
            <div className="cycle-plan calendar-workout-record" key={h.id}>
              <button
                className="cycle-ex-name"
                onClick={() => openRecord(h)}
              >
                <b>{t(h.name)}</b>
                <small>
                  {E.qualifies(h) ? "已完成" : h.manual ? "补录" : "部分完成"} ·{" "}
                  {E.completed(h)} 组
                </small>
              </button>
              {h.exercises.map((movement, index) => (
                <RecordedMovement key={index} movement={movement} unit={s.unit}/>
              ))}
            </div>
          ))}
        </Field>
      )}
      {!scheduled.length && !records.length && (isRestDay(s,date)
        ? <p className="cycle-muted">休息日</p> : date>now && <p>当天暂无安排</p>)}
      {date <= now && (
        <Button
          onClick={() =>
            go("arrangement", {
              arrangementDraft: [],
              arrangementView: {
                selecting: true,
                fromCalendar: true,
                selected: [],
              },
            })
          }
        >
          补录训练
        </Button>
      )}
      </>}
      {periodRecords.length > 0 && <Field title="全年训练记录">
        <details className="cycle-plan calendar-record-list">
          <summary>查看 {periodRecords.length} 场训练</summary>
          {periodRecords.map(item => <button type="button" key={item.id}
            className="cycle-wide cycle-list-item" onClick={() => openRecord(item)}>
            <b>{t(item.name)}</b><small>{item.date}</small>
          </button>)}
        </details>
      </Field>}
    </Page>
  );
}
