import React, { useId, useLayoutEffect, useRef } from "react";
import * as E from "../../engine.js";
import { translate as t } from "../../i18n.js";
import { SessionDetails } from "./SessionDetails.jsx";
import { Button, Page, useHorizontalDrag } from "./ui.jsx";
import { FilterFeedback, ProgramFilterBar } from "../home/OfficialProgramList.jsx";
import { officialResults } from "../home/program-filters.js";
import { Icon } from "../../visuals.jsx";
import { MovementArt } from "../library/MovementRow.jsx";
import full from "./images/full-body.jpg";
import upper from "./images/upper-body.jpg";
import lower from "./images/lower-body.jpg";
import chest from "./images/chest-core.jpg";
import pull from "./images/shoulder-back.jpg";

const covers = { full, upper, lower, chest, pull };

function PlanBadge({plan, savedList}) {
  const label = savedList ? (plan.free ? "官方" : "官方 Pro") : (plan.free ? "免费" : "Pro");
  return <span className={plan.free ? "pill" : "pill gold"}>{label}</span>;
}

function DiscoverPlanCard({plan, locked, onOpen, savedList = false}) {
  return <button type="button" className="cycle-plan discover-plan discover-plan-open"
    aria-label={"查看" + t(plan.name) + "详情"} data-plan-locked={locked || undefined}
    data-plan-source="official" onClick={onOpen}>
    <img src={covers[plan.id]} alt="" />
    <span className="discover-plan-copy">
      <span className="discover-plan-title"><strong>{t(plan.name)}</strong>
        <PlanBadge plan={plan} savedList={savedList}/>
      </span>
      <span className="discover-plan-meta">{plan.exercises.length} 个动作 · 约 {plan.minutes} 分钟</span>
    </span>
    {!savedList && <Icon name="forward" className="lb-icon-inline lb-icon-emphasis discover-plan-indicator"/>}
  </button>;
}

function PlanMore({name, source, open, onToggle, onDismiss, onEdit, onRemove, error}) {
  const optionsRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();
  const official = source === "official";

  useLayoutEffect(() => {
    if (!open) return;
    const options = optionsRef.current;
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    const screen = options.closest(".screen");
    const nav = screen.parentElement.querySelector(".nav-bottom");
    const createButton = screen.querySelector(".cycle-footer-floating .btn");
    const owner = options.ownerDocument;

    const position = () => {
      const bounds = screen.getBoundingClientRect();
      const anchor = trigger.getBoundingClientRect();
      const navTop = nav?.getBoundingClientRect().top ?? bounds.bottom;
      const createTop = createButton?.getBoundingClientRect().top ?? bounds.bottom;
      const popupHeight = menu.getBoundingClientRect().height;
      const roomBelow = Math.min(bounds.bottom, navTop, createTop) - anchor.bottom;
      const roomAbove = anchor.top - bounds.top;
      options.dataset.placement = roomBelow < popupHeight + 8 && roomAbove > roomBelow ? "above" : "below";
    };
    const closeOutside = event => {
      if (!event.composedPath().includes(options)) onDismiss();
    };
    const closeOnEscape = event => {
      if (event.key !== "Escape") return;
      onDismiss();
      trigger.focus({preventScroll:true});
    };

    position();
    screen.addEventListener("scroll", position, {passive:true});
    owner.addEventListener("pointerdown", closeOutside);
    owner.addEventListener("keydown", closeOnEscape);
    return () => {
      screen.removeEventListener("scroll", position);
      owner.removeEventListener("pointerdown", closeOutside);
      owner.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, onDismiss, error]);

  return <div className="discover-plan-options" ref={optionsRef}>
    <button type="button" className="discover-plan-more" ref={triggerRef} data-plan-source={source}
      aria-label={name + "的更多操作"} aria-expanded={open} aria-controls={open ? menuId : undefined}
      onClick={onToggle}>
      <Icon name="more" className="lb-icon-control"/>
    </button>
    {open && <div className="discover-plan-actions" id={menuId} ref={menuRef}
      role="group" aria-label={name + "的操作"}>
      {onEdit && <button type="button" onClick={onEdit}>
        编辑计划<Icon name="edit" className="lb-icon-inline"/>
      </button>}
      <button type="button" className={official ? "discover-plan-remove" : "discover-plan-delete"}
        onClick={onRemove}>
        {official ? "移出我的计划" : "删除计划"}
        <Icon name={official ? "close" : "trash"} className="lb-icon-inline"/>
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </div>}
  </div>;
}

function PlanStart({locked, onStart}) {
  return <Button onClick={onStart}>
    {locked && <Icon name="lock" className="lb-icon-inline lb-icon-emphasis"/>}
    {locked ? "查看 Pro 权益" : "开始训练"}
  </Button>;
}

function PersonalPlanCard({plan, onOpen, onStart, actions}) {
  const drag = useHorizontalDrag();
  return <article className="discover-saved-plan discover-personal-plan" aria-label={plan.name}>
    <div className="discover-personal-heading">
      <button type="button" className="discover-plan-open discover-personal-name"
        aria-label={"查看" + plan.name + "详情"} data-plan-source="personal" onClick={onOpen}>
        {plan.name}
      </button>
      <PlanMore name={plan.name} source="personal" {...actions}/>
    </div>
    <ul className="cycle-movement-strip" role="list" tabIndex={0}
      aria-label={plan.name + "的动作，可横向滚动"} {...drag}>
      {plan.exercises.map(id => {
        const exercise = E.ex(id);
        return <li key={id} aria-label={t(exercise.name)}><MovementArt exercise={exercise}/></li>;
      })}
    </ul>
    <PlanStart onStart={onStart}/>
  </article>;
}

export function Discover({s, u, go, patch, onSaveOfficial, onStart, onCreate, onEditPersonal}) {
  const savedIds = s.savedOfficialPlanIds || [];
  const openOfficial = id => go("officialDetail", {planId:id});
  const dismissActions = () => patch({sheet:null,error:""});
  const actionsFor = plan => {
    const open = u.sheet === "discoverPlanActions" && u.planId === plan.id;
    return {
      open,
      onDismiss:dismissActions,
      onToggle:() => open ? dismissActions()
        : patch({sheet:"discoverPlanActions",planId:plan.id,error:"",editingId:null}),
      error:open ? u.error : undefined,
    };
  };
  const startOfficial = plan => E.allowed(s,plan) ? onStart(plan)
    : go("pro", {purchaseFrom:u.route,planId:plan.id});
  if (u.route === "discover") {
    const mine = u.discoverTab === "mine";
    const savedPlans = E.OFFICIAL.filter(plan => savedIds.includes(plan.id));
    const filter = u.discoverFilter || "all";
    const {plans:matches,muscles} = officialResults(s,filter);
    const recoveryFallback = filter === "recovery" && !matches.length;
    const plans = [...(recoveryFallback ? officialResults(s).plans : matches)]
      .sort((a,b) => Number(b.free) - Number(a.free));
    const onFilter = discoverFilter => patch({discoverFilter});
    const header = (
      <header className="cycle-header discover-header">
        <div className="discover-tabs" role="group" aria-label="发现内容">
          <button type="button" aria-pressed={!mine}
            onClick={() => go("discover", {discoverTab:"official"})}>官方计划</button>
          <button type="button" aria-pressed={mine}
            onClick={() => go("discover", {discoverTab:"mine"})}>我的计划</button>
        </div>
      </header>
    );
    return <Page header={header} floatingFooter
      footer={mine && <Button className="discover-create-plan" onClick={onCreate}>新建个人计划</Button>}
      error={mine && u.sheet !== "discoverPlanActions" ? u.error : undefined}>
      {!mine && <>
        <ProgramFilterBar value={filter} onChange={onFilter}/>
        {recoveryFallback
          ? <p className="sub program-filter-note">训练记录暂不足，先展示与你当前目标匹配的计划。</p>
          : <FilterFeedback filter={filter} muscles={muscles} empty={!plans.length} onReset={() => onFilter("all")}/>}
      </>}
      {mine ? <>
        {savedPlans.map(plan => <article className="discover-saved-plan discover-official-plan" key={plan.id}
          aria-label={t(plan.name)}>
          <DiscoverPlanCard plan={plan} locked={!E.allowed(s,plan)} savedList onOpen={() => openOfficial(plan.id)}/>
          <PlanMore name={t(plan.name)} source="official" {...actionsFor(plan)}
            onRemove={() => onSaveOfficial(plan.id, false)}/>
          <PlanStart onStart={() => startOfficial(plan)}/>
        </article>)}
        {s.plans.map(plan => <PersonalPlanCard key={plan.id} plan={plan}
          onOpen={() => go("detail", {planId:plan.id, personalPlanReturn:"discover"})}
          onStart={() => onStart(plan)} actions={{...actionsFor(plan),
            onEdit:() => onEditPersonal(plan),
            onRemove:() => patch({sheet:"deletePlan",personalPlanReturn:"discover",toast:""}),
          }}/>)}
        {!s.plans.length && !savedPlans.length &&
          <p className="cycle-note">从官方计划加入喜欢的训练，或新建自己的计划。</p>}
      </> : plans.map(plan => <DiscoverPlanCard key={plan.id} plan={plan} locked={!E.allowed(s,plan)}
        onOpen={() => openOfficial(plan.id)}/>)}
    </Page>;
  }

  const plan = E.OFFICIAL.find(p => p.id === u.planId) || E.OFFICIAL[0];
  const allowed = E.allowed(s,plan);
  const saved = savedIds.includes(plan.id);
  const openExercise = exercise => go("exercise", {exerciseId:exercise.id, detailReturn:"officialDetail",
    back:exercise.muscle === "Back", tutorialFailed:false});
  return <SessionDetails session={{...plan,source:"官方计划"}} back={() => go("discover")}
    error={u.error} onView={openExercise} footer={<>
      {!saved && <Button secondary onClick={() => onSaveOfficial(plan.id, true)}>加入我的计划</Button>}
      <PlanStart locked={!allowed} onStart={() => startOfficial(plan)}/>
    </>}/>;
}
