import React from "react";
import * as E from "../../engine.js";
import { Icon } from "../../visuals.jsx";
import { activeProfile, bodyMetric, equipment, setupEntry } from "../cycle/model.js";
import { Choices, Page } from "../cycle/ui.jsx";

export const reminderTime = s => s.notifyTime || s.profile.reminderTime || "19:00";

const agreements = {
  privacy: {
    title: "隐私政策",
    sections: [
      ["使用哪些数据", "你填写的身体信息和训练偏好用于生成计划。训练记录、心得和身体测量用于在日历和统计中回看。"],
      ["数据保存在哪里", "本离线原型将已保存的数据留在当前浏览器。计划生成和统计在本地运行。"],
      ["如何管理数据", "在「设置 → 数据与帮助」可导出训练和测量记录。清理此原型的浏览器存储会移除本地数据。已导出的文件由你管理。"],
    ],
  },
  terms: {
    title: "用户协议",
    sections: [
      ["原型用途", "此版本用于体验训练计划、训练记录和日历等流程。请按自己的训练经验和身体状况选择动作与负荷。"],
      ["训练记录", "完成训练后保存，才能在日历和统计中回看。需要备份时，可在「设置 → 数据与帮助」导出记录。"],
    ],
  },
};

function SettingsRow({ label, detail, onClick, disabled }) {
  const detailId = React.useId();
  return <button type="button" className="setting-row settings-link" aria-label={label}
    aria-describedby={detail ? detailId : undefined} onClick={onClick} disabled={disabled}>
    <span>{label}</span>{detail && <small id={detailId}>{detail}</small>}<Icon name="arrow" className="lb-icon-inline"/>
  </button>;
}

function SettingsGroup({ title, children }) {
  return <section className="settings-group">
    {title && <h3>{title}</h3>}
    <div className="settings-card">{children}</div>
  </section>;
}

function downloadRecords(s) {
  const records = { version:1, weightUnit:"kg", circumferenceUnit:"cm", workouts:s.history, measurements:s.measurements || [] };
  const url = URL.createObjectURL(new Blob([JSON.stringify(records,null,2)], {type:"application/json"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = `Liftbod-${E.today()}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Preferences({ s, u, go, patch, mutate, requestReminderPermission }) {
  const open = settingsSection => go("preferences", {settingsSection});
  const back = () => open(null);
  const profile = activeProfile(s);
  const gear = s.gearPreference || profile.gear;
  const rest = s.restSeconds ?? 90;
  const restLabel = rest ? E.formatWorkoutDuration(rest) : "关闭";
  const remind = !!(s.notifications || s.profile.reminders);
  const recordCount = s.history.length;
  const measureCount = s.measurements?.length || 0;
  const agreement = agreements[u.settingsSection];

  if (agreement) return <Page title={agreement.title} back={back}>
    <p className="settings-note">离线原型说明 · 正式条款待确认</p>
    {agreement.sections.map(([title, body]) => <SettingsGroup title={title} key={title}>
      <p className="setting-row">{body}</p>
    </SettingsGroup>)}
  </Page>;

  if (u.settingsSection === "reminders") return <Page title="训练提醒" back={back}>
    <SettingsGroup title="提醒范围">
      <label className="setting-row cycle-toggle"><span>四周计划</span><input type="checkbox" role="switch" checked={!!s.notifications}
        onChange={event => {
          const enabled = event.target.checked;
          mutate(x => { x.notifications = enabled; });
          if (enabled) requestReminderPermission();
        }}/></label>
      <label className="setting-row cycle-toggle"><span>已安排的官方训练</span><input type="checkbox" role="switch" checked={!!s.profile.reminders}
        onChange={event => {
          const enabled = event.target.checked;
          mutate(x => { x.profile.reminders = enabled; });
          if (enabled) requestReminderPermission();
        }}/></label>
    </SettingsGroup>
    <SettingsGroup title="提醒时间">
      <label className="setting-row"><span>每天</span><input className="input" type="time" aria-label="提醒时间" disabled={!remind}
        value={reminderTime(s)} onChange={event => {
          const time = event.target.value;
          if (time) mutate(x => { x.notifyTime = time; x.profile.reminderTime = time; });
        }}/></label>
    </SettingsGroup>
    <p className="settings-note">当天还有待练安排时提醒一次。离线原型须保持页面打开，系统通知需浏览器授权。</p>
  </Page>;

  if (u.settingsSection === "data") return <Page title="数据与帮助" back={back}>
    <SettingsGroup title="数据与隐私">
      <div className="setting-row"><span>数据存储</span><small>当前浏览器</small></div>
      <div className="setting-row"><span>已保存训练</span><small>{recordCount} 场</small></div>
      <div className="setting-row"><span>身体测量</span><small>{measureCount} 条</small></div>
      <SettingsRow label="导出训练和测量记录" detail="JSON" disabled={!recordCount && !measureCount} onClick={() => downloadRecords(s)}/>
    </SettingsGroup>
    <SettingsGroup title="使用帮助">
      <details className="settings-detail"><summary>如何保存训练？</summary><p>完成一组后勾选该组，结束训练时保存。保存的记录会出现在日历和统计中。</p></details>
      <details className="settings-detail"><summary>如何补录或查找训练？</summary><p>在日历点选日期，可查看已保存的训练或补录当天的动作和组数。</p></details>
      <details className="settings-detail"><summary>数据会同步到其他设备吗？</summary><p>当前原型将数据保存在本浏览器。清理浏览器数据前可以先导出记录。</p></details>
    </SettingsGroup>
  </Page>;

  const metric = bodyMetric(s.preferences);
  return <Page title="设置" back={() => go(u.preferencesReturn === "calendar" ? "calendar" : "home")}>
    <SettingsGroup title="训练">
      <SettingsRow label="调整训练偏好" detail={s.preferences?.goal || "尚未定制"}
        onClick={() => go("setup",setupEntry(s,"preferences"))}/>
      <details className="settings-detail">
        <summary>可用器械 <small>已选 {gear.length} 项</small></summary>
        <Choices label="可用器械" items={Object.entries(equipment)} value={gear} onChange={item => mutate(x => {
          const selected = x.gearPreference || activeProfile(x).gear;
          x.gearPreference = selected.includes(item) ? selected.filter(value => value !== item) : [...selected,item];
        })}/>
        <p>用于下一次定制计划。</p>
      </details>
      <div className="setting-row settings-choice"><span>重量单位</span>
        <Choices label="重量单位" items={[["kg","千克"],["lb","磅"]]} value={s.unit}
          onChange={unit => mutate(x => { x.unit = unit; x.profile.bodyUnit = unit; })}/>
      </div>
      <SettingsRow label="默认组间休息" detail={restLabel}
        onClick={() => patch({sheet:"restSettings",restChoice:rest})}/>
      <SettingsRow label="训练提醒" detail={remind ? reminderTime(s) : "关闭"} onClick={() => open("reminders")}/>
    </SettingsGroup>
    <SettingsGroup title="记录与数据">
      <SettingsRow label="记录身体指标" detail="体重、围度" onClick={() => go("measure", {
        measureDate:E.today(),measureReturn:"preferences",measureValue:"",metric,goalValue:s.bodyTargets?.[metric] || "",
      })}/>
      <SettingsRow label="数据与帮助" onClick={() => open("data")}/>
    </SettingsGroup>
    <SettingsGroup>
      <SettingsRow label="Liftbod Pro" detail={s.member === "pro" ? "已开通" : s.member === "expired" ? "已到期" : "查看权益"}
        onClick={() => go("pro",{purchaseFrom:"preferences"})}/>
    </SettingsGroup>
    <SettingsGroup title="关于 Liftbod">
      <SettingsRow label={agreements.privacy.title} onClick={() => open("privacy")}/>
      <SettingsRow label={agreements.terms.title} onClick={() => open("terms")}/>
    </SettingsGroup>
  </Page>;
}
