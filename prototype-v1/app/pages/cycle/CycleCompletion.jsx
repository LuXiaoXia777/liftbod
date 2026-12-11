import React from "react";
import * as E from "../../engine.js";
import { Icon } from "../../visuals.jsx";
import { translate } from "../../i18n.js";
import { cycleWeightReadings } from "./model.js";
import { useHorizontalDrag } from "./ui.jsx";
import { MovementArt } from "../library/MovementRow.jsx";

const difficulties = [["easy","偏轻","😌"],["right","刚刚好","🙂"],["hard","偏难","😮‍💨"]];

const formatDuration = seconds => {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours ? hours + " 小时 " + minutes % 60 + " 分" :
    seconds > 0 && !minutes ? "少于 1 分钟" : minutes + " 分钟";
};

function CycleWeightCard({ baseline, closing, today, onSave, editor, setEditor }) {
  const card = React.useRef(null);
  const [status, setStatus] = React.useState("");
  const {initialValue = "",edit = null,error = false} = editor || {};
  const point = edit?.point || "closing";
  const measurement = point === "baseline" ? baseline : closing;
  const value = edit?.value ?? initialValue;
  const weightLabel = point === "baseline" ? "起点体重" : "结训体重";
  const change = baseline && closing && baseline.date < closing.date
    ? Number((closing.value - baseline.value).toFixed(1)) : null;

  function closeEditor(clearInitial = false) {
    setEditor(clearInitial ? {} : {initialValue});
    requestAnimationFrame(() => card.current?.querySelector('[data-weight-edit="' + point + '"]')
      ?.focus({preventScroll:true}));
  }

  function submit(event) {
    event.preventDefault();
    const weight = Number(value);
    if (!value || weight === measurement?.value) return;
    if (!(weight >= 20 && weight <= 400)) {
      setEditor({...editor,error:true});
      return;
    }
    onSave({date:measurement?.date || today,value:weight,point});
    closeEditor(!edit);
    setStatus(weightLabel + "已保存");
  }

  const form = <form className="cycle-weight-form" onSubmit={submit} noValidate>
      <div className="cycle-weight-input">
        <input type="number" inputMode="decimal" step="any" min={20} max={400}
          aria-label={weightLabel + "（kg）"} aria-invalid={error || undefined} autoFocus={!!edit}
          aria-describedby={error ? "cycle-weight-error" : undefined}
          className={"input" + (error ? " invalid" : "")} placeholder="输入体重" value={value}
          onChange={event => {
            const value = event.target.value;
            setEditor(edit ? {initialValue,edit:{...edit,value}} : {initialValue:value});
            setStatus("");
          }}/>
        <span aria-hidden="true">kg</span>
      </div>
      {edit && <button className="btn secondary" type="button" onClick={() => closeEditor()}>取消</button>}
      <button className="btn" type="submit" disabled={!value || Number(value) === measurement?.value}>保存</button>
      {error && <p id="cycle-weight-error" role="alert">请输入 20–400 kg 之间的体重。</p>}
    </form>;

  return <section ref={card} className="cycle-completion-card cycle-weight-card" aria-labelledby="cycle-weight-title">
    <h3 id="cycle-weight-title">结训体重 <small>选填</small></h3>
    {(baseline || closing) && <dl className="cycle-review-stats cycle-weight-stats">
      {[["baseline","起点",baseline],["closing","结训",closing]].map(([id,label,record]) => record &&
        <div key={id}>
          <dt>{label}</dt>
          {edit?.point === id ? <dd className="cycle-weight-editor">{form}</dd> :
            <dd className="cycle-weight-value">
              <span>{record.value} kg</span>
              <button type="button" className="cycle-weight-edit" data-weight-edit={id}
                aria-label={"编辑" + label + "体重"} disabled={!!edit}
                onClick={() => {
                  setEditor({initialValue,edit:{point:id,value:String(record.value)}});
                  setStatus("");
                }}>
                <Icon name="edit" className="lb-icon-inline lb-icon-emphasis"/>
              </button>
            </dd>}
        </div>)}
      {change !== null && <div className="cycle-weight-change"><dt>变化</dt><dd>{change > 0 ? "+" : ""}{change} kg</dd></div>}
    </dl>}
    {!closing && !edit && form}
    <p className="cycle-weight-status" role="status">{status}</p>
  </section>;
}

export function CycleCompletion({ s, period, progress, today, onSaveWeight, onFeedback, editor, setEditor }) {
  const drag = useHorizontalDrag();
  const records = progress.records.slice().sort((a,b) => a.date.localeCompare(b.date));
  const seconds = records.reduce((sum,record) => sum + Math.max(0,Number(record.elapsed) || 0),0);
  const trained = new Map();
  let sets = 0;
  for (const record of records) {
    for (const exercise of record.exercises) {
      const movement = E.ex(exercise.id);
      const valid = exercise.sets.filter(set => set.done !== false && E.validSet(set,movement.kind));
      if (valid.length && !trained.has(exercise.id)) trained.set(exercise.id,movement);
      if (!movement.purpose) sets += valid.filter(set => !set.warmup).length;
    }
  }
  const {baseline,closing} = cycleWeightReadings(s,period,records,today);
  const checked = progress.days.filter(Boolean).length;
  const remaining = progress.days.length - checked;
  const feedback = s.cycleFeedback?.[period.start] || {};
  return <div className="cycle-completion">
    <section className="cycle-completion-card cycle-achievement" data-complete={progress.complete}
      aria-labelledby="cycle-completion-title">
      <span className="cycle-status-mark" aria-hidden="true">
        <Icon name={progress.complete ? "check" : "calendar"} className="lb-icon-control"/>
      </span>
      <h2 id="cycle-completion-title">{progress.complete ? "你做到了！" : "每一次都算数"}</h2>
      <p className="cycle-achievement-status">{progress.complete
        ? "本轮计划全部打卡"
        : "本轮计划已结束，" + remaining + " 个训练日未完成。下一轮继续努力！"}</p>
      <p className="cycle-achievement-count"><strong>{checked} / {progress.days.length}</strong><span>训练日已打卡</span></p>
      <div className="cycle-achievement-track" role="progressbar" aria-label="打卡天数"
        aria-valuemin={0} aria-valuemax={progress.days.length} aria-valuenow={checked}>
        <i style={{width:(checked / progress.days.length * 100) + "%"}}/>
      </div>
    </section>
    <section className="cycle-completion-card" aria-labelledby="cycle-stats-title">
      <h3 id="cycle-stats-title">本轮训练数据</h3>
      <dl className="cycle-review-stats">
        <div><dt>完成场次</dt><dd>{records.length} / {progress.total} 场</dd></div>
        <div><dt>训练总时长</dt><dd>{formatDuration(seconds)}</dd></div>
        <div><dt>有效训练组</dt><dd>{sets} 组</dd></div>
      </dl>
    </section>
    <section className="cycle-completion-card" aria-labelledby="cycle-movements-title">
      <h3 id="cycle-movements-title">练过的动作</h3>
      {trained.size ? (
        <ul className="cycle-movement-strip" role="list" aria-label="已练动作，可横向滚动" tabIndex={0} {...drag}>
          {[...trained].map(([id,movement]) => (
            <li key={id}>
              <MovementArt exercise={movement}/><span>{translate(movement.name)}</span>
            </li>
          ))}
        </ul>
      ) : <p>完成并保存训练后，动作会显示在这里。</p>}
    </section>
    <section className="cycle-completion-card cycle-review-feedback" aria-labelledby="cycle-feedback-title">
      <h3 id="cycle-feedback-title">这轮练起来怎么样？</h3>
      <div className="workout-summary-feelings cycle-feedback-difficulty" role="group" aria-label="本轮训练难度">
        {difficulties.map(([id,label,emoji]) => (
          <button type="button" key={id} aria-pressed={feedback.difficulty === id}
            onClick={() => onFeedback({difficulty:feedback.difficulty === id ? null : id})}>
            <span aria-hidden="true">{emoji}</span>{label}
          </button>
        ))}
      </div>
      <label className="workout-summary-journal">
        <span>本轮训练心得</span>
        <textarea className="input" aria-label="本轮训练心得" maxLength={2000} value={feedback.journal || ""}
          placeholder="这几周有什么变化？下次想继续做什么？"
          onChange={event => onFeedback({journal:event.target.value})}/>
        <small>选填 · 自动保存</small>
      </label>
    </section>
    <CycleWeightCard {...{baseline,closing,today,editor,setEditor}} onSave={onSaveWeight}/>
  </div>;
}
