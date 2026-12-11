import React, { useEffect } from "react";
import * as E from "../../engine.js";
import { PlanSettings } from "./PlanSettings.jsx";
import { PlanPreview } from "./PlanPreview.jsx";
import { Icon } from "../../visuals.jsx";
import { MuscleMap } from "../stats/MuscleMap.jsx";
import { Button, Choices, Page, Field, toggle } from "./ui.jsx";
import { activeProfile, buildCycle, weekdays, equipment } from "./model.js";

import { Answer, BodyQuestion, GearQuestion } from "./IntakeFields.jsx";
const questions = [
  "你的性别是什么？",
  "你的生日是哪一天？",
  "你现在的体重是多少？",
  "你的身高是多少？",
  "你最想达到什么训练目标？",
  "你的力量训练经验如何？",
  "过去 4 周，你做了几次力量训练？",
  "你打算从哪天开始，每周练几次？",
  "每次能练多长时间？",
  "你希望重点训练哪些肌群？",
  "你可以使用哪些器械？",
];
const intakeSections = [
  { name: "身体信息", end: 4 },
  { name: "训练目标与近况", end: 7 },
  { name: "训练安排", end: questions.length },
];

function IntakeProgress({ stage }) {
  const step = stage + 1;
  const section = intakeSections.find(({ end }) => step <= end);
  return (
    <>
      <div
        className="cycle-progress"
        role="progressbar"
        aria-label="定制计划引导进度"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={step}
        aria-valuetext={`${section.name}，第 ${step} 题，共 ${questions.length} 题`}
      >
        {intakeSections.map(({ name, end }, i) => {
          const start = intakeSections[i - 1]?.end ?? 0;
          const fraction = Math.max(
            0,
            Math.min(1, (step - start) / (end - start)),
          );
          return (
            <span key={name}>
              <i style={{ width: fraction * 100 + "%" }} />
            </span>
          );
        })}
      </div>
      <small className="intake-count" title={section.name}>
        {step}/{questions.length}
      </small>
    </>
  );
}

const goalCards = [
  ["减脂", "整体更精瘦，想减掉一些体脂"],
  ["增肌", "肌肉更饱满，想让身形更壮实"],
  ["提升力量", "身材保持现在，想让力量更强"],
  ["恢复规律训练", "暂时没有明确的身材目标，想先恢复规律训练", "calendar"],
];
const levels = [
  ["需要动作指导", "需要跟着示范，才知道动作怎么做"],
  ["能独立使用常见器械", "常见动作能自己做，但不知道怎么搭配"],
  ["能独立安排和调整训练", "能独立完成一套训练，也会调整重量"],
];
const names = {
  Shoulders: "肩",
  Back: "背",
  Chest: "胸",
  Triceps: "手臂",
  Biceps: "手臂",
  Core: "腰腹",
  Glutes: "臀",
  Quads: "腿",
  Hamstrings: "腿",
  Calves: "腿",
};
const label = (r) => (r === "核心" ? "腰腹" : r);
function Focus({ p, change, patch }) {
  function choose(r) {
    const focus =
      r === "全身均衡" ? [] : toggle(p.focus, r === "腰腹" ? "核心" : r);
    if (focus.length > 3) return patch({ error: "最多选择三个优先部位。" });
    change({ focus });
  }
  const values = Object.fromEntries(
    Object.entries(names).map(([muscle, region]) => [
      muscle,
      { volume: p.focus.map(label).includes(region) ? 1 : 0 },
    ]),
  );
  return (
    <>
      <p className="intake-hint">最多选 3 个部位，其他部位也会安排训练。</p>
      <div className="intake-body">
        {[false, true].map((back) => (
          <MuscleMap
            key={String(back)}
            sex={p.sex === "女" ? "female" : "male"}
            back={back}
            values={values}
            regionLabels={names}
            onSelect={(m) => choose(names[m])}
          />
        ))}
      </div>
      {p.focus.length > 1 && (
        <Field title="最在意的部位">
          <Choices
            items={p.focus.map((r) => [r, label(r)])}
            value={p.focus[0]}
            onChange={(v) =>
              change({ focus: [v, ...p.focus.filter((r) => r !== v)] })
            }
          />
        </Field>
      )}
      <div
        className="intake-answers intake-regions"
        role="group"
        aria-label="训练部位"
      >
        {["全身均衡", "肩", "背", "胸", "手臂", "腰腹", "臀", "腿"].map((r) => (
          <Answer
            key={r}
            title={r}
            multiple={r !== "全身均衡"}
            selected={
              r === "全身均衡"
                ? !p.focus.length
                : p.focus.map(label).includes(r)
            }
            onClick={() => choose(r)}
          />
        ))}
      </div>
    </>
  );
}
const validMinutes = (n) =>
  Number.isInteger(Number(n)) && +n >= 10 && +n <= 180;
function TimeInput({ name, value, onChange }) {
  return (
    <input
      className="input"
      aria-label={name}
      type="number"
      min="10"
      max="180"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
export function Setup({ s, u, go, patch, mutate, snapshot }) {
  const p = u.prefs || activeProfile(s),
    stage = u.stage || 0;
  const change = (fields) =>
    patch({
      prefs: { ...p, ...fields },
      error: "",
      gearConfirmed: false,
      replaceWeight: false,
      confirmWeight: false,
    });
  const preview = u.route === "preview";
  const cycle = preview ? buildCycle(p) : null;
  const revising = !!u.replacesCycle;
  const nextCycle = !!u.nextCycleStart;
  const minStart = u.nextCycleStart > E.today() ? u.nextCycleStart : E.today();
  const cancelRevision = () => go("home", { replacesCycle:null, nextCycleStart:null, settingsSource:null });
  function generate() {
    if (u.route === "planSettings" || revising || nextCycle) {
      if (!p.start || p.start < minStart || p.count < 1 || p.count > 7 || (!p.flex && p.days.length !== p.count))
        return patch({error:"请选择 " + minStart + " 或以后的开始日期，并安排每周至少一次训练。"});
      if (!validMinutes(p.minutes) || (!p.flex && p.days.some(d=>!validMinutes(p.dayMinutes[d] ?? p.minutes))))
        return patch({error:"训练时长需为 10–180 分钟。"});
    }
    const invalid = [
      !p.sex,
      !p.birthday || p.birthday > E.today(),
      !(p.weightKg > 0),
      !(p.heightCm > 0),
      !p.goal,
      !p.level,
      !p.recent,
    ].findIndex(Boolean);
    if (invalid >= 0 && !revising && !nextCycle) {
      go("setup", { stage: invalid, error: "请先完成这一项，再生成计划。" });
      return;
    }

    go("generating", { generationAttempt: (u.generationAttempt || 0) + 1 });
  }
  useEffect(() => {
    if (u.route !== "generating") return;
    const timer = setTimeout(() => {
      const result = buildCycle(p);
      if (s.failPlan || result.error)
        go("generationError", {
          error: result.error || "你的答案已保留，可以直接重试。",
        });
      else
        go("preview", {
          expandedDate: result.sessions[0].date,
          previewPanel: null,
          settingsSource: null,
        });
    }, 900);
    return () => clearTimeout(timer);
  }, [u.route, u.generationAttempt, u.reviewInstance, s.failPlan]);
  function next() {
    if (
      stage === 7 &&
      (!p.start || p.start < E.today() || (!p.flex && !p.days.length))
    ) {
      patch({ error: "请选择今天或以后的开始日期，并至少选择一个训练日。" });
      return;
    }
    if (stage === 8) {
      if (
        !validMinutes(p.minutes) ||
        (!p.flex &&
          p.days.some((d) => !validMinutes(p.dayMinutes[d] ?? p.minutes)))
      ) {
        patch({ error: "请输入 10–180 分钟的训练时长。" });
        return;
      }
      patch({ stage: 9, error: "" });
      return;
    }
    if (stage === 1 && (!p.birthday || p.birthday > E.today()))
      return patch({ error: "请选择有效生日，不能晚于今天。" });
    if (
      (stage === 2 && !(p.weightKg > 0)) ||
      (stage === 3 && !(p.heightCm > 0))
    )
      return patch({ error: "请输入大于0的数值。" });
    if (stage === 10) {
      generate();
      return;
    }
    patch({ stage: stage + 1, error: "" });
  }
  function adopt() {
    if (s.draft) {
      patch({ error: "请先保存或结束正在进行的训练，再更新计划。" });
      return;
    }
    if (s.failPlan) {
      patch({ error: "保存失败，请重试。" });
      return;
    }
    if (p.gearUnknown && !u.gearConfirmed)
      return patch({ error: "请先确认计划所需的器械。" });
    const previous = (s.measurements || []).find(
      (m) => m.metric === "体重" && m.date === E.today(),
    );
    if (!revising && !nextCycle && previous && previous.value !== p.weightKg && !u.replaceWeight)
      return patch({
        confirmWeight: true,
        error: "今天已有体重记录，请确认是否更新。",
      });
    mutate((x) => {
      const adoptedPrefs = p.gearUnknown
        ? {
            ...p,
            gearUnknown: false,
            gear: [
              ...new Set([
                "Bodyweight",
                ...cycle.sessions.flatMap((o) =>
                  o.exercises.map((id) => E.ex(id).equipment),
                ),
              ]),
            ],
            support: ["训练凳", "深蹲架", "单杠", "双杠"],
            machineTypes: undefined,
          }
        : p;
      x.preferences = E.clone(adoptedPrefs);
      x.profile.goal = p.goal;
      if (!revising && !nextCycle) Object.assign(x.profile, {
        sex: p.sex,
        birthday: p.birthday,
        weight: p.weightKg,
        height: p.heightCm,
      });
      const date = E.today(),
        old = (x.measurements || []).find(
          (m) => m.metric === "体重" && m.date === date,
        );
      if (!revising && !nextCycle && (!old || u.replaceWeight))
        x.measurements = [
          ...(x.measurements || []).filter(
            (m) => m.metric !== "体重" || m.date !== date,
          ),
          { metric: "体重", date, value: p.weightKg },
        ];
      x.sessions = (x.sessions || []).filter(o => {
        if (o.source !== "AI 定制" || x.history.some(h => h.occurrenceId === o.id)) return true;
        if (revising) {
          const belongsToOriginal = o.series?.startsWith("ai-" + u.replacesCycle + "-") || o.movedFromCycle === u.replacesCycle;
          return o.date < date || !belongsToOriginal;
        }
        return o.date < p.start || o.date > cycle.end;
      });
      const taken = new Set(x.sessions.map((o) => o.id));
      x.sessions.push(...cycle.sessions.filter((o) => !taken.has(o.id)));
      const adopted = {
        start: p.start,
        end: cycle.end,
        preferences: E.clone(adoptedPrefs),
      };
      x.cyclesAI = [
        ...(x.cyclesAI || [x.cycle].filter(Boolean)).filter(
          (c) => c.start !== p.start,
        ).map(c => revising && c.start === u.replacesCycle
          ? { ...c, replaced:true, end:c.end < p.start ? c.end : E.addDays(p.start,-1) } : c)
          .filter(c => c.end >= c.start),
        adopted,
      ].sort((a, b) => a.start.localeCompare(b.start));
      x.cycle =
        x.cyclesAI.find((c) => !c.replaced && c.start <= E.today() && c.end >= E.today()) ||
        adopted;
    });
    const first = cycle.sessions[0];
    go("home", {
      cycleStart: p.start,
      replacesCycle: null,
      nextCycleStart: null,
      settingsSource: null,
      date: first.date,
      month: first.date.slice(0, 7),
      weekStart: E.weekStart(first.date),
      chosen: first.id,
      toast: "四周计划已加入日程",
    });
  }
  if (u.route === "planSettings")
    return <PlanSettings {...{p,u,change,patch,generate,minStart}} back={cancelRevision} floatingFooter={!s.draft}/>;
  if (u.route === "generating" || u.route === "generationError") {
    const failed = u.route === "generationError";
    return (
      <Page
        title="生成四周计划"
        footer={
          failed && (
            <>
              <Button secondary onClick={() => revising || nextCycle || u.settingsSource ? go("planSettings",{settingsSource:nextCycle ? "home" : u.settingsSource}) : go("setup", { stage: 0 })}>
                修改答案
              </Button>
              <Button onClick={generate}>重新生成</Button>
            </>
          )
        }
      >
        <div className="intake-status" role="status">
          {failed ? (
            <Icon name="clock" size={32} />
          ) : (
            <div className="intake-spinner" />
          )}
          <h1>{failed ? "计划暂时没有生成" : "正在生成你的四周计划"}</h1>
          <p>
            {failed
              ? u.error || "你的答案已保留，可以直接重试。"
              : [
                  p.goal,
                  p.focus.map(label).join("、") || "全身均衡",
                  "每周 " + p.count + " 练",
                  "每次 " + p.minutes + " 分钟",
                ].join(" · ")}
          </p>
        </div>
      </Page>
    );
  }
  if (preview && !cycle.error)
    return <PlanPreview {...{ p,u,cycle,go,patch,change,adopt,snapshot }} cancelRevision={revising || nextCycle ? cancelRevision : undefined}/>;
  const back = stage
    ? () => patch({ stage: stage - 1, error: "" })
    : u.setupReturn
      ? () => go(u.setupReturn)
      : null;
  const required = [
    p.sex,
    p.birthday,
    p.weightKg,
    p.heightCm,
    p.goal,
    p.level,
    p.recent,
  ];
  const disabled = stage < required.length && !required[stage];
  const hints = [
    "你也可以选择「不愿透露」。",
    "滑动选择生日，或轻点日期。",
    "左右滑动刻度尺，或点数字输入体重。",
    "上下滑动或轻点数值选择身高。",
  ];
  return (
    <>
      <header className="intake-top">
        {back && (
          <button type="button" aria-label="返回" onClick={back}>
            <Icon name="back" className="lb-icon-control"/>
          </button>
        )}
        <IntakeProgress stage={stage} />
      </header>
      <div key={stage} className="screen cycle-page intake-page">
        <h1 className="intake-title">{questions[stage]}</h1>
        {stage < 4 && (
          <BodyQuestion {...{ stage, p, change }} today={E.today()} />
        )}
        {stage === 4 && (
          <div className="intake-answers">
            {goalCards.map(([v, text, icon]) => (
              <Answer
                key={v}
                icon={icon || v}
                title={v}
                description={text}
                selected={p.goal === v}
                onClick={() => change({ goal: v })}
              />
            ))}
          </div>
        )}
        {stage === 5 && (
          <div className="intake-answers">
            {levels.map(([v, text], i) => (
              <Answer
                key={v}
                title={["刚开始训练", "有一些基础", "能独立训练"][i]}
                description={text}
                selected={p.level === v}
                onClick={() => change({ level: v })}
              />
            ))}
          </div>
        )}
        {stage === 6 && (
          <div className="intake-answers">
            {["0 次", "1–3 次", "4–7 次", "8 次及以上"].map((recent) => (
              <Answer
                key={recent}
                title={recent}
                selected={p.recent === recent}
                onClick={() => change({ recent })}
              />
            ))}
          </div>
        )}
        {stage === 7 && (
          <>
            <label className="intake-date">
              开始日期
              <input
                type="date"
                aria-label="开始日期"
                min={E.today()}
                value={p.start}
                onChange={(e) => change({ start: e.target.value })}
              />
            </label>
            <div className="intake-answers">
              {[
                [false, "日子比较固定", "选择每周去健身房的日子"],
                [true, "每周不太一样", "只选次数，训练日由计划安排"],
              ].map(([flex, title, description]) => (
                <Answer
                  key={String(flex)}
                  title={title}
                  description={description}
                  selected={p.flex === flex}
                  onClick={() =>
                    change({ flex, count: flex ? p.count || 3 : p.days.length })
                  }
                />
              ))}
            </div>
            <div className="intake-frequency">
              {p.flex ? (
                <Field title="每周能练几次？">
                  <Choices
                    items={[1, 2, 3, 4, 5, 6, 7]}
                    value={p.count}
                    onChange={(count) => change({ count })}
                  />
                </Field>
              ) : (
                <Field title={"每周 " + p.days.length + " 练"}>
                  <Choices
                    items={[1, 2, 3, 4, 5, 6, 0].map((d) => [
                      d,
                      "周" + weekdays[d],
                    ])}
                    value={p.days}
                    onChange={(d) => {
                      const days = toggle(p.days, d);
                      change({ days, count: days.length });
                    }}
                  />
                </Field>
              )}
            </div>
          </>
        )}
        {stage === 8 && (
          <>
            <div className="intake-answers">
              {[20, 30, 45, 60, "custom"].map((v) => (
                <Answer
                  key={v}
                  title={v === "custom" ? "自定义" : v + " 分钟"}
                  selected={(u.customDuration ? "custom" : +p.minutes) === v}
                  onClick={() =>
                    patch({
                      customDuration: v === "custom",
                      prefs: { ...p, minutes: v === "custom" ? p.minutes : v },
                      error: "",
                    })
                  }
                />
              ))}
            </div>
            {u.customDuration && (
              <label className="intake-custom">
                训练时长（分钟）
                <TimeInput
                  name="自定义时长"
                  value={p.minutes}
                  onChange={(minutes) => change({ minutes })}
                />
              </label>
            )}
            {!p.flex && (
              <details className="intake-edit">
                <summary>有一天时间不一样</summary>
                {p.days.map((d) => (
                  <label key={d}>
                    周{weekdays[d]}
                    <TimeInput
                      name={"周" + weekdays[d] + "时长"}
                      value={p.dayMinutes[d] ?? p.minutes}
                      onChange={(v) =>
                        change({ dayMinutes: { ...p.dayMinutes, [d]: v } })
                      }
                    />
                  </label>
                ))}
              </details>
            )}
          </>
        )}
        {stage === 9 && <Focus {...{ p, change, patch }} />}
        {stage === 10 && <GearQuestion {...{ p, change }} />}
      </div>
      <footer className="intake-footer">
        {u.error ? (
          <p role="alert" className="error">
            {u.error}
          </p>
        ) : (
          stage < 4 && <small>{hints[stage]}</small>
        )}
        <Button disabled={disabled} onClick={next}>
          {stage === 10 ? "生成我的四周计划" : "继续"}
        </Button>
      </footer>
    </>
  );
}
