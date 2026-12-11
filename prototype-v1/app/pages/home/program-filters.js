import {EXERCISES, recommendedPlans, today} from "../../engine.js";

export const programFilters = [
  ["all", "全部推荐"], ["recovery", "按恢复情况"], ["push", "推"],
  ["pull", "拉"], ["upper", "上肢"], ["lower", "下肢"], ["full", "全身"],
];

const musclesByExercise = new Map(EXERCISES.map(e => [e.id, e.primaryMuscles || []]));

function lessRecentlyTrained(history) {
  const latest = new Map();
  const currentDate = today();
  for (const session of history) {
    if (!session.date || session.date > currentDate) continue;
    for (const exercise of session.exercises || []) {
      if (!exercise.sets?.some(set => set.done !== false)) continue;
      for (const muscle of musclesByExercise.get(exercise.id) || []) {
        if (!latest.has(muscle) || session.date > latest.get(muscle)) latest.set(muscle, session.date);
      }
    }
  }
  const eligible = [...latest].filter(([, date]) => date < currentDate)
    .sort((a, b) => a[1].localeCompare(b[1]));
  return eligible.slice(0, 2).map(([muscle]) => muscle);
}

export function officialResults(state, filter = "all") {
  const ranked = recommendedPlans(state.profile);
  if (filter === "all") return {plans: ranked, muscles: []};
  if (filter !== "recovery") return {plans: ranked.filter(p => p.splits.includes(filter)), muscles: []};
  const muscles = lessRecentlyTrained(state.history);
  const plans = ranked.filter(p => p.exercises.some(id =>
    (musclesByExercise.get(id) || []).some(m => muscles.includes(m))));
  return {plans, muscles};
}
