import React from "react";
import { goals, regions, themes, weekdays } from "./model.js";
import { Button, Choices, Field, Page, toggle } from "./ui.jsx";

const daysOfWeek = [1, 2, 3, 4, 5, 6, 0];
const standardMinutes = [20, 30, 45, 60];

export function PlanSettings({ p, u, change: changePrefs, patch, back, generate, minStart, floatingFooter }) {
  const duration = u.customDuration ? "custom" : +p.minutes;
  const change = fields => {
    patch({settingsTouched:true});
    changePrefs(fields);
  };
  const chooseDays = (days) =>
    change({ days, count: days.length, dateOverrides: {} });
  const chooseRegion = (region) => {
    const focus = region === "全身" ? [] : toggle(p.focus, region);
    if (focus.length > 3) return patch({ error: "最多选择三个重点部位。" });
    change({ focus });
  };
  return (
    <Page
      title="计划设置"
      back={back}
      floatingFooter={floatingFooter}
      footer={<div className="plan-settings-actions">
        {u.error && <p className="error" role="alert">{u.error}</p>}
        <Button onClick={generate}>生成计划</Button>
      </div>}
    >
      <div className="plan-settings">
        <Field title="训练目标">
          <Choices
            label="训练目标"
            items={goals}
            value={p.goal}
            onChange={(goal) => change({ goal })}
          />
        </Field>
        <Field title="训练水平">
          <Choices
            label="训练水平"
            value={p.level}
            items={[
              ["需要动作指导", "入门"],
              ["能独立使用常见器械", "有基础"],
              ["能独立安排和调整训练", "进阶"],
            ]}
            onChange={(level) => change({ level })}
          />
        </Field>
        <Field title="重点部位（多选）">
          <Choices
            label="重点部位"
            items={[
              "全身",
              ...regions.map((region) => [
                region,
                region === "核心" ? "腰腹" : region,
              ]),
            ]}
            value={p.focus.length ? p.focus : "全身"}
            onChange={chooseRegion}
          />
        </Field>
        <Field title="训练节奏">
          <Choices
            label="排期方式"
            value={p.flex}
            items={[
              [false, "固定训练日"],
              [true, "按次数安排"],
            ]}
            onChange={(flex) => {
              if (flex) patch({settingsDetailsOpen:false});
              change({
                flex,
                count: flex ? p.count || 3 : p.days.length,
                dateOverrides: {},
              });
            }}
          />
          <div className="plan-settings-schedule">
            <b>{p.flex ? "每周训练次数" : "每周训练日"}</b>
            <Choices
              label={p.flex ? "每周训练次数" : "每周训练日"}
              items={
                p.flex
                  ? daysOfWeek.map((_, i) => [i + 1, i + 1 + " 次"])
                  : daysOfWeek.map((d) => [d, "周" + weekdays[d]])
              }
              value={p.flex ? p.count : p.days}
              onChange={(value) =>
                p.flex
                  ? change({ count: value, dateOverrides: {} })
                  : chooseDays(toggle(p.days, value))
              }
            />
          </div>
          <label className="intake-date">
            开始日期
            <input
              type="date"
              min={minStart}
              value={p.start}
              onChange={(event) =>
                change({ start: event.target.value, dateOverrides: {} })
              }
            />
          </label>
        </Field>
        <Field title="单次时长">
          <Choices
            label="单次时长"
            items={[
              ...standardMinutes.map((n) => [n, n + " 分钟"]),
              ["custom", "自定义"],
            ]}
            value={duration}
            onChange={(value) => {
              patch({customDuration:value === "custom",settingsTouched:true,error:""});
              if (value !== "custom")
                change({ minutes: value, dayMinutes: {}, dateOverrides: {} });
            }}
          />
          {duration === "custom" && (
            <label className="intake-date">
              训练分钟数
              <input
                type="number"
                min="10"
                max="180"
                value={p.minutes}
                onChange={(event) =>
                  change({
                    minutes: event.target.value,
                    dayMinutes: {},
                    dateOverrides: {},
                  })
                }
              />
            </label>
          )}
        </Field>
        {!p.flex && p.days.length > 0 && (
          <details className="plan-detail-block" open={!!u.settingsDetailsOpen}
            onToggle={event => {
              if (event.currentTarget.open !== !!u.settingsDetailsOpen)
                patch({settingsDetailsOpen:event.currentTarget.open});
            }}>
            <summary>按训练日调整主题和时长</summary>
            {daysOfWeek
              .filter((d) => p.days.includes(d))
              .map((d) => (
                <div key={d}>
                  <label>
                    周{weekdays[d]}主题
                    <select
                      value={p.topics[d] || ""}
                      onChange={(event) =>
                        change({
                          topics: { ...p.topics, [d]: event.target.value },
                        })
                      }
                    >
                      <option value="">AI 分配</option>
                      {Object.keys(themes).map((topic) => (
                        <option key={topic}>{topic}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    周{weekdays[d]}时长
                    <input
                      type="number"
                      min="10"
                      max="180"
                      value={p.dayMinutes[d] ?? p.minutes}
                      onChange={(event) =>
                        change({
                          dayMinutes: {
                            ...p.dayMinutes,
                            [d]: event.target.value,
                          },
                        })
                      }
                    />
                  </label>
                </div>
              ))}
          </details>
        )}
      </div>
    </Page>
  );
}
