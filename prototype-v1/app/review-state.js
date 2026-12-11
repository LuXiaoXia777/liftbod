import * as E from "./engine.js";
export function reviewKey(s, u) {
  const sessionOptions = u.route === "sessionDay" && (s.sessions || [])
    .filter(item => item.date === (u.date || E.today()))
    .map(item => [item.id, !!item.warmupEnabled, !!item.cooldownEnabled]);
  return JSON.stringify([
    sessionOptions,
    u.stage,u.previewPanel,u.chosen,u.metric,u.route,u.programFilter,u.fromAgenda,u.programDate,u.programIds,u.selection,u.swapId,u.swapFilterPanel,u.moveDate,u.moveConfirm,u.applyLater,
    u.source,u.detailReturn,u.fromTraining,u.editorSorting,u.journal,u.settingsSection,
    u.discoverTab,u.discoverFilter,u.personalPlanReturn,s.savedOfficialPlanIds,u.editorIds,
    u.sheet,
    u.step,
    u.error,
    u.selected,
    u.search,
    u.muscle,
    u.equipment,
    u.back,
    u.range,
    u.statsExercise,
    u.exerciseIndex,
    u.playing,
    u.tutorialFailed,
    u.editingId,
    u.formName,
    u.date,
    u.calendarView,
    u.agendaDate,
    u.historyId,
    u.toast,
    u.showDemo,
    u.route === "planSettings" && [u.prefs,u.settingsTouched,u.settingsDetailsOpen,u.customDuration],
    u.route === "home" && [u.cycleWeightEditor,s.cycleFeedback,s.measurements],
    u.arrangementView?.selecting,
    u.arrangementDraft?.length,
    s.draft?.exercises?.[u.exerciseIndex]?.visibleSets,
    s.draft?.exercises?.[u.exerciseIndex]?.sets.find(set => !set.done)?.reps,
    s.member,
    s.plans.length,
    E.completed(s.draft),
  ]);
}
export function currentScreenId(s, u) {
  if (u.route === "auth")
    return u.error ? "P01-11" : u.sheet === "email" ? "P01-10" : "P01-09";
  if(u.sheet === "cycleSetup") return "P03-06";
  const modal = {
    moveOccurrence:"P03-16",swapOccurrence:"P03-15",agendaReminders:"P03-11",cycleSettings:"P03-07", regenerateCycle:"P03-08", withdrawCycle:"P03-09",
    target: "P06-09",
    newTarget: "P05-05",
    limit: "P04-05",
    deletePlan: "P04-04",
    confirmExitWorkout: "P07-13",
    deleteSet: "P07-08",
    discard: "P07-11",
    zero: "P07-13",
    login: u.error ? "P08-06" : "P08-04",
    email: "P08-05",
    saving: "P08-07",
    saveFailed: "P08-08",
    bodyRecord: "P11-05",
    deleteHistory: "P10-03",
    units: "P15-04",
    export: "P15-05",
    account: "P15-05",
    reset: "D00-03",
  };
  if (modal[u.sheet]) return modal[u.sheet];
  if (u.showDemo || u.route === "demo")
    return s.failSave || s.loginFail || s.failPlan ? "D00-02" : "D00-01";
  switch (u.route) {
    case "onboard":
      return u.error
        ? "P01-08"
        : "P01-" + String(Math.min((u.step ?? s.step) + 1, 7)).padStart(2, "0");
    case "programSelect": return "P03-12";
    case "programDates": return "P03-13";
    case "home":
      if (u.programFilter === "lower") return "P02-11";

      if (E.officialAgenda(s).has(E.today())) return "P02-10";
      return s.history.length || s.draft ? "P02-01" : "P02-08";
    case "personalPlans":
      if (!s.plans.length) return "P02-02";
      if (s.member === "expired") return "P02-06";
      if (s.plans.length >= 12 && s.member !== "pro") return "P02-04";
      return s.history.length ? "P02-03" : "P02-09";
    case "detail": {
      if(u.fromAgenda) return "P03-14";
      const p = E.planOf(s, u.planId);
      if (p && !E.official(p.id)) return "P03-05";
      if (p && !p.free) return s.member==="pro"?"P03-10":"P03-02";
      if (E.progress(s, p?.id) > 0) return "P03-03";
      return "P03-01";
    }
    case "editor":
      return u.editorSorting ? "P04-07" : u.error ? "P04-06" : u.editingId ? "P04-02" : !u.editorIds?.length ? "P04-08" : "P04-01";
    case "library": {
      if(u.source==="editor" && u.selected.some(id=>!u.editorIds.includes(id)))return "P05-09";
      if(u.source==="editor")return "P05-08";
      if (u.source === "training" || u.source === "replace") return "P05-07";
      return u.selected.length ? "P05-03" : u.source === "create" || u.source === "editor" ? "P05-02" : "P05-01";
    }
    case "exercise":
      if(u.detailReturn==="training")return "P06-06";
      if(u.detailReturn==="arrangement")return "P06-08";
      if(u.detailReturn==="detail")return E.official(u.planId)?"P06-04":"P06-05";
      if(u.source!=="home")return "P06-07";
      return u.tutorialFailed ? "P06-03" : u.playing ? "P06-01" : "P06-02";
    case "training": {
      if(u.exerciseCollapsed)return "P07-05";
      const d = s.draft;
      if (!d) return "P07-01";
      if (
        E.official(d.planId) &&
        !E.OFFICIAL.find((p) => p.id === d.planId)?.free &&
        s.member !== "pro"
      )
        return "P07-12";
      if (u.toast?.includes("restored")) return "P07-09";
      if (u.rest > 0) return "P07-05";
      if (d.exercises.some((e) => e.skipped)) return "P07-07";
      const exercise = d.exercises[u.exerciseIndex];
      const nextSet = exercise?.sets.find(set => !set.done);
      if (!d.breakTimer && d.pausedAt == null && Number.parseFloat(nextSet?.reps) === 0)
        return "P07-04";
      if (exercise && exercise.visibleSets > exercise.sets.findLastIndex(set => set.done) + 2)
        return "P07-06";
      const usesWorkoutHistory = d.occurrenceId || d.source === "官方计划";
      return E.completed(d)
        ? "P07-03"
        : d.exercises.some((e) => usesWorkoutHistory ? E.latest(s,e.id) : e.sets.some((t) => t.reps !== ""))
          ? "P07-02"
          : "P07-01";
    }
    case "finish":
      return E.workoutComplete(s.draft) ? "P07-16" : "P07-13";
    case "journal":
      return u.journal?.trim()?"P08-09":"P08-01";
    case "arrangement":
      if (u.arrangementView?.selecting) return "P09-14";
      return (u.arrangementDraft??s.calendarEntries?.[u.date]?.exercises??[]).length ? "P09-07" : "P09-06";
    case "calendar":
      if (u.calendarView === "schedule") {
        const today = E.today();
        const date = u.agendaDate >= today ? u.agendaDate : today;
        const joined = E.OFFICIAL.filter(p => E.allowed(s,p) && s.cycles?.[p.id]);
        if (!joined.length) return "P09-17";
        const planned = E.officialAgenda(s,today).get(date) || [];
        if (!planned.length && joined.some(p => E.cycleCompleted(s,p.id).includes(date))) return "P09-16";
        if (planned.some(p => s.history.some(h =>
          h.date === date && h.planId === p.id && h.cycleId === s.cycles[p.id].id && !h.manual && !E.qualifies(h)
        ))) return "P09-15";
        return "P03-11";
      }
      if(s.calendarEntries?.[u.date]?.type==="rest") return "P09-04";
      if(s.calendarEntries?.[u.date]?.exercises?.length) return "P09-05";
      return !s.history.length
        ? "P09-01"
        : s.history.some((h) => h.date === u.date)
          ? "P09-03"
          : "P09-02";
    case "history":
      return "P10-01";
    case "historyEdit":
      return u.error ? "P10-05" : u.historyEdit?.id ? "P10-02" : "P10-04";
    case "stats":
      return !s.history.length ? "P11-01" : u.range === "year" ? "P11-03" : u.range === "week" ? "P11-04" : "P11-02";
    case "pro":
      return "P14-01";
    case "settings":
      return "P15-01";
    case "body":
      return "P15-03";
    default:
      return "P02-01";
  }
}
