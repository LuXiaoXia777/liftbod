// Review-only destinations. A local action is a real change within a screen, not a new page.
const reviewControlSelector =
  "button,input,select,textarea,summary,a[href],[role=button],[role=slider],[role=switch],[role=spinbutton],[role=checkbox],[data-review-control]:not(.cycle-movement-strip)";

const movementDetailSources = new Map([
  ["P21-10", "从场次详情进入"],
  ["P21-12", "从已开启热身和放松的场次进入"],
  ["P21-22", "从未完成的场次回看"],
  ["P21-08", "从替换动作进入，未选动作"],
  ["P21-14", "从替换动作进入，保留已选动作"],
  ["P20-17", "从计划预览的单日动作进入"],
  ["P22-02", "从官方训练详情进入"],
  ["P22-06", "从未解锁的官方训练详情进入"],
  ["P22-09", "从已加入的官方训练详情进入"],
  ["P22-11", "从个人计划的动作库进入"],
  ["P22-12", "从保留选择的动作库进入"],
  ["P22-14", "从个人计划详情进入"],
]);
const preWorkoutSwapStates = new Set(["P21-08", "P21-14", "P21-15", "P21-16"]);
const workoutSwapStates = new Set(["P07-19", "P07-20", "P07-21", "P07-22"]);
const planSettingsStates = new Set(["P20-16","P20-18","P20-19","P20-20","P20-21","P20-22","P20-23","P20-24"]);
const cycleSummaryStates = new Set(["P21-18","P21-20","P21-23","P21-24","P21-25","P21-26","P21-27","P21-28","P21-29","P21-30","P21-31","P21-32"]);

const reviewEventAnchors = {
  "P21-01": ".plan-week-heading",
  "P21-11": ".plan-week-heading",
  "P21-21": ".plan-week-heading",
  "P07-01": ".training-elapsed",
  "P07-03": ".workout-break [role=status]",
};
function reviewEventAnchor(id, tree) {
  if (id === "P20-10" || id === "P08-07") return tree.querySelector(".sheet") || tree.querySelector(".phone");
  const selector = reviewEventAnchors[id];
  return selector ? tree.querySelector(selector) : null;
}
const workoutMovementDetailSources = new Map([
  ["P07-19", "从训练中换动作进入，尚未选择"],
  ["P07-20", "从训练中换动作进入，保留已选动作"],
]);
function detailSources(id) {
  if (id === "P21-07") return movementDetailSources;
  if (id === "P07-23") return workoutMovementDetailSources;
  return null;
}

function reviewReturnGroup(id) {
  if (preWorkoutSwapStates.has(id)) return "session-swap";
  if (workoutSwapStates.has(id)) return "workout-swap";
  if (planSettingsStates.has(id)) return "plan-settings";
  if (["P21-10","P21-12"].includes(id)) return "session-detail";
  if (["P21-04","P21-17"].includes(id)) return "move-session";
  return id;
}

function usesReviewOrigin(id,label) {
  if (preWorkoutSwapStates.has(id)) return ["返回","确认替换"].includes(label);
  if (["P05-07","P06-06","P06-08"].includes(id)) return ["返回","返回训练","取消"].includes(label) || label.startsWith("加入本次训练");
  if (workoutSwapStates.has(id)) return ["返回","确认替换"].includes(label);
  return /^返回(?:上一步)?$/.test(label) && (Boolean(detailSources(id)) ||
    planSettingsStates.has(id) ||
    ["P20-11","P21-04","P21-10","P21-12","P21-17","P21-22","P22-02","P22-06","P22-09","P22-10","P22-11","P22-12","P23-05","P23-06","P09-14","P10-01","P14-01"].includes(id));
}

function reviewOutcomesAtSource(id,label,outcomes,source,showAlternatives = false) {
  if (!usesReviewOrigin(id,label)) return outcomes;
  const target = outcomes.find(outcome => outcome.page === source) ||
    (!showAlternatives && outcomes.find(outcome => outcome.page));
  return target ? outcomes.filter(outcome => !outcome.page || outcome.page === target.page) : outcomes;
}

function reviewCanReturnTo(id,items,source) {
  return items.some(({label,outcomes,routes}) => usesReviewOrigin(id,label) &&
    (outcomes || routes).some(outcome => outcome.page === source));
}

function reviewWorkoutReturns(via,primary = "P07-03") {
  return [primary,...["P07-01","P07-02","P07-03","P07-17"].filter(id => id !== primary)]
    .map(page => ({page,via}));
}

function reviewControlLabel(node) {
  if (node.matches(".phone,.sheet")) return "自动跳转";
  if (node.matches(".plan-week-heading")) return "训练周日期";
  if (node.matches(".training-elapsed")) return "训练计时";
  if (node.matches(".library-overlay")) return "点击面板外部";
  return (
    node.getAttribute("aria-label") || node.getAttribute("placeholder") ||
    (node.matches("input,select,textarea") ? node.closest("label")?.textContent : node.textContent) ||
    node.title || node.type || "操作"
  ).trim().replace(/\s+/g, " ").slice(0, 100);
}

function reviewDestinations(id, node, label, context = {}) {
  const has = (name) => node.classList.contains(name);
  const to = (page, via = "") => ({ page, via });
  const local = (action, via = "") => ({ action, via });
  if (node.matches(".plan-week-heading")) return id === "P21-21"
    ? [to("P21-20","第 4 周到期且仍有未完成场次"),local("随日期继续开启后续训练周")]
    : [to("P21-21","训练周到期且仍有未完成场次")];
  if (id === "P07-01" && has("training-elapsed")) return [to("P07-12", "付费官方训练中，Pro 权益到期")];
  if (id === "P07-03" && node.matches(".workout-break [role=status]")) return [to("P07-17", "组间休息倒计时结束")];
  if (id === "P07-03" && label === "跳过" && node.closest(".workout-break")) return [to("P07-17", "跳过组间休息")];
  const membershipReturn = () => [
    to("P22-06","从官方训练详情进入"), to("P21-10","从场次详情进入"),
    to("P22-07","从我的计划卡片进入"), to("P23-06","从设置进入"),
  ];
  const workoutSwap = workoutSwapStates.has(id);
  const swap = workoutSwap || preWorkoutSwapStates.has(id);
  const swapDefault = workoutSwap ? "P07-19" : "P21-08";
  const swapSelected = workoutSwap ? "P07-20" : "P21-14";
  if (swap && node.closest(".library-overlay")) {
    const count = label.match(/^查看 (\d+) 个动作$/)?.[1];
    if (label === "关闭面板" || label === "点击面板外部" || count !== undefined) {
      const outcome = count === undefined
        ? "放弃本次筛选修改，保留原列表"
        : "应用筛选，列表显示 " + count + " 个匹配动作";
      return [to(swapDefault,outcome+" · 未选替换动作"),to(swapSelected,outcome+" · 保留已选动作")];
    }
    if (label === "重置") return [local("清空本面板尚未应用的选择，重新计算匹配数量")];
    return [local("切换「" + label + "」的勾选，更新底部匹配数量")];
  }
  if (swap && label === "确认替换" && node.disabled)
    return [local("先选中一个可替换动作，确认按钮才可点击")];
  if (swap && label === "肌群筛选") return [to(workoutSwap ? "P07-21" : "P21-15")];
  if (swap && label === "器械筛选") return [to(workoutSwap ? "P07-22" : "P21-16")];
  const home = ["P21-01","P21-11","P21-18","P21-21"].includes(id);
  const questions = [
    "P20-11",
    "P20-12",
    "P20-13",
    "P20-14",
    "P20-01",
    "P20-03",
    "P20-09",
    "P20-04",
    "P20-05",
    "P20-08",
    "P20-15",
  ];
  const q = questions.indexOf(id);
  if (q >= 0) {
    if (label === "返回") return q ? [to(questions[q - 1])] : [
      to("P21-09","从训练首页进入"),to("P23-06","从设置进入"),
    ];
    if (has("btn")) return [to(questions[q + 1] || "P20-10")];
    return [];
  }
  if (id === "P20-17") {
    if (has("movement-main")) return [to("P21-07")];
    if (has("movement-action")) return [to("P21-08","替换草稿中的动作")];
    if (label === "返回四周计划") return [to("P20-06")];
    if (node.dataset.sessionOption) return [local("开关本场热身或放松，保存在计划草稿")];
    if (node.matches("summary")) return [local("展开或收起本次主题和时长")];
    if (label === "本次时长") return [local("更新本次时长", "离开输入框，输入 10–180 的整数"), local("恢复原值并提示范围", "输入无效")];
    return [local("替换本次主题并重新排动作")];
  }
  if (planSettingsStates.has(id)) {
    if (label === "返回") return [
      to("P21-01","从训练首页进入"),
      to("P21-11","从训练完成后的首页进入"),
      to("P21-21","从已进入新训练周的首页进入"),
      to("P21-18","从全部打卡的本轮总结进入"),
      to("P21-20","从有未完成训练日的本轮总结进入"),
      ...["P21-23","P21-24","P21-25","P21-26","P21-29"].map(page => to(page,"保留本轮打卡已保存的数据")),
    ];
    if (label === "生成计划") return [
      to("P20-10","设置有效"),
      ...(["P20-18","P20-21"].includes(id) ? [to("P20-22","已清空每周训练日")] : []),
      ...(["P20-19","P20-20"].includes(id) ? [to("P20-23","自定义时长超出范围")] : []),
    ];
    if (label === "按次数安排" && id !== "P20-19") return [to("P20-19")];
    if (label === "固定训练日" && id === "P20-19") return [to("P20-18")];
    if (label === "提升力量" && id === "P20-16") return [to("P20-18","调整固定训练日计划")];
    if (label === "自定义" && node.getAttribute("aria-pressed") !== "true") return [to("P20-20")];
    if (node.matches("summary")) return id === "P20-21" ? [local("收起按训练日设置")] : [to("P20-21")];
    if (["P20-18","P20-21"].includes(id) && node.closest('[aria-label="重点部位"]') && node.getAttribute("aria-pressed") === "false" && label !== "全身")
      return [local("选择重点部位"),to("P20-24","已有三个重点部位")];
    return [local("更新计划设置")];
  }
  if (id === "P20-07" && label === "修改答案") return [to("P20-11","首次填写"),to("P20-16","从计划设置生成")];
  if (cycleSummaryStates.has(id)) {
    if (label === "制定下一轮训练计划") return [to("P20-16","沿用当前设置，可调整训练目标与重点部位")];
    if (node.matches(".cycle-weight-edit")) return node.disabled || id === "P21-20"
      ? [local(label + "，在当前行展开输入框")]
      : [to(node.dataset.weightEdit === "baseline" ? "P21-30" : "P21-31")];
    if (node.closest(".cycle-weight-form")) {
      if (node.matches("input")) {
        if (["P21-18","P21-23","P21-24","P21-25","P21-26"].includes(id) && /结训体重/.test(label))
          return [to("P21-27","填写体重")];
        if (id === "P21-31") return [local("在当前卡片修改体重"),to("P21-32","修改为超出范围的体重并提交")];
        return [local("在当前卡片修改体重")];
      }
      if (label === "取消") return id === "P21-20" ? [local("收起输入框并保留原数值")] : [to("P21-29","收起输入框并保留原数值")];
      if (node.disabled) return [local("填写或修改体重后可保存")];
      if (id === "P21-20") return [local("保存并收起输入框，更新体重变化")];
      return [to("P21-29","输入有效"),...(
        id === "P21-27" ? [to("P21-28","输入超出范围")] :
        id === "P21-31" ? [to("P21-32","输入超出范围")] : []
      )];
    }
    if (node.closest(".cycle-feedback-difficulty")) {
      const match = [["偏轻","P21-23"],["刚刚好","P21-24"],["偏难","P21-25"]].find(([name])=>label.includes(name));
      if (match && ["P21-18","P21-23","P21-24","P21-25"].includes(id) && match[1] !== id) return [to(match[1])];
      return [local("更新并保存本轮训练难度")];
    }
    if (label === "本轮训练心得") return ["P21-18","P21-23","P21-24","P21-25"].includes(id)
      ? [to("P21-26","填写心得并自动保存")] : [local("编辑并自动保存本轮心得")];
  }
  if (id === "P21-21" && label === "开始训练") return [
    to("P07-02","有历史训练数据"),to("P07-01","首次记录这些动作"),
  ];
  if (id === "P20-10")
    return [to("P20-06", "生成成功"), to("P20-07", "生成失败")];
  if (id === "P08-07" && label === "自动跳转")
    return [to("P08-01", "保存成功")];
  if (node.closest(".nav-bottom")) {
    if (node.getAttribute("aria-current") === "page") return [];
    if (label === "训练") return [
      to("P21-09", "暂无生效计划"),
      to("P21-01", "有计划，尚未完成第 1 天"),
      to("P21-11", "第 1 天全部完成"),
      to("P21-21", "进入新的训练周，上一周有未完成场次"),
      to("P21-18", "四周场次已记录"),
      to("P21-20", "周期到期，仍有未打卡日"),
      to("P07-14", "训练最小化后仍在进行"),
    ];
    if (label === "发现") return [to("P22-01")];
    if (label === "日历") return [to("P23-01", "打开月历")];
  }
  if (/^返回$|返回上一步/.test(label)) {
    if (id === "P22-19") return [to("P22-15","从编辑进入"),to("P22-13","从新建进入")];
    if (["P21-04","P21-17"].includes(id)) return [to("P23-01","原日期是当天或过去"),to("P23-02","原日期是未来")];
    if (swap) return workoutSwap ? reviewWorkoutReturns("返回原场次","P07-01") :
      [to("P21-10","从场次详情进入"),to("P21-12","从已开启热身和放松的场次进入"),to("P20-17","从计划预览进入")];
    if (detailSources(id)) return [...detailSources(id)].map(([page, via]) => to(page,via));
    if (id === "P10-01") return [to("P21-11","从训练计划的已练卡片进入"),to("P21-21","从新训练周的已练卡片进入"),to("P23-01","从日历进入"),to("P23-04","从月统计进入"),to("P23-08","从年统计进入")];
    if (id === "P21-22") return [to("P21-21","从训练首页进入"),to("P23-01","从日历进入")];
    if (["P21-10", "P21-12"].includes(id)) return [to("P21-01","返回训练首页"),to("P21-11","第 1 天完成后"),to("P21-21","从新训练周进入"),to("P23-01","从当日或过去的日历进入"),to("P23-02","从未来日期的日历进入")];
    if (["P22-02","P22-06","P22-09"].includes(id)) return id === "P22-09"
      ? [to("P22-07","从我的计划进入"),to("P22-01","从官方列表进入")]
      : id === "P22-06" ? [to("P22-01","从官方列表进入"),to("P22-07","从我的计划进入")] : [to("P22-01","从官方列表进入")];
    if (["P22-10","P22-13"].includes(id)) return [to("P22-08","原列表为空"),to("P22-07","已有其他计划")];
    if (["P22-11","P22-12"].includes(id)) return [to("P22-10","新建时取消"),to("P22-13","保留原有动作"),to("P22-15","编辑时取消")];
    if (id === "P22-15") return [to("P22-14")];
    if (id === "P22-14") return [to("P22-07")];
    if (id === "P23-05") return [
      to("P23-04","返回月统计"),to("P23-08","返回年统计"),to("P20-06","从计划预览进入"),to("P23-06","从设置进入"),
    ];
    if (id === "P23-06") return [
      to("P21-09","还没有训练计划"),to("P21-01","回到训练安排"),to("P23-01","返回月历"),to("P23-07","返回年历"),to("P23-04","返回月统计"),to("P23-08","返回年统计"),
    ];
    if (["P24-02","P24-03","P24-05","P24-06"].includes(id)) return [to("P23-06")];
    if (id === "P06-08") return [to("P09-07","从训练安排进入"),to("P09-14","从选择动作进入")];
    if (id === "P09-14") return [
      to("P09-07","从已有动作的安排进入"),to("P09-06","从空白安排进入"),to("P23-01","从日历当日直接进入"),
    ];
    if (["P05-07","P06-06"].includes(id)) return reviewWorkoutReturns("回到正在进行的训练");
    if (id === "P14-01") return membershipReturn();
    const back = {
      "P06-07": "P05-07",
      "P09-06": "P23-01",
      "P09-07": "P23-01",
      "P10-02": "P10-01",
      "P10-03": "P23-01",
    };
    return back[id] ? [to(back[id], "返回来源页")] : [local("返回来源页")];
  }
  if (has("plan-day-link")) {
    if (id === "P20-06") return [to("P20-17")];
    const status = node.dataset.sessionStatus;
    return [to(status === "已完成" ? "P10-01" : status === "未完成" ? "P21-22" : "P21-10")];
  }
  if (node.matches(".move-calendar [data-date]"))
    return [local(node.disabled ? "过去的日期不可选" : "预览新日期和同日训练")];
  if (node.dataset.sessionOption) {
    if (id === "P21-12") return [to("P21-10","关闭该项"), local("隐藏该项动作")];
    return [local("显示该项动作"), to("P21-12","两项都开启后")];
  }
  if (has("movement-select")) {
    if (node.getAttribute("aria-pressed") === "true") return [to(swapDefault,"取消当前选择")];
    return id === swapDefault ? [to(swapSelected,"选中这个动作")] : [local("改选这个动作")];
  }
  if (has("movement-preview"))
    return [to(workoutSwap ? "P07-23" : "P21-07","点动作图片查看示范与肌群")];
  if (has("movement-main")) return [to("P21-07")];
  if (has("movement-action")) return [to("P21-08")];
  if (has("discover-plan-open")) return [to(node.dataset.planSource === "personal" ? "P22-14" :
    node.dataset.planLocked === "true" ? "P22-06" : id === "P22-07" ? "P22-09" : "P22-02")];
  if (has("discover-plan-more")) return [to(node.getAttribute("aria-expanded") === "true" ? "P22-07" :
    node.dataset.planSource === "official" ? "P22-17" : "P22-18")];
  if (node.closest(".discover-tabs")) return node.getAttribute("aria-pressed") === "true" ? [] :
    label === "我的计划" ? [to("P22-08","暂无计划"),to("P22-07","已有计划")] : [to("P22-01")];
  if (label === "加入我的计划") return [to("P22-09","更新加入状态"),local("提示稍后重试","保存失败")];
  if (has("discover-plan-remove")) return [
    to("P22-07","移出后仍有计划"),to("P22-08","移出了最后一个计划"),local("提示稍后重试","保存失败")
  ];
  if (id === "P22-18" && label === "编辑计划") return [to("P22-15")];
  if (has("discover-plan-delete")) return [to("P22-16")];
  if (label === "新建个人计划") return [to("P22-10")];
  if (["P22-10","P22-13","P22-15"].includes(id)) {
    if (label === "调整动作顺序") return [to("P22-19")];
    if (has("editor-remove-action")) return [local("从当前表单移除动作，保存计划后生效")];
    if (label === "添加动作") return [to(id === "P22-10" ? "P22-11" : "P22-12")];
    if (label === "保存") return id === "P22-10" ? [local("提示填写名称并选择动作")] :
      [to(id === "P22-15" ? "P22-14" : "P22-07","表单通过校验"),local("提示补齐计划名称和动作","校验失败")];
    if (label === "删除计划") return [to("P22-16")];
    if (label === "开始训练") return [to("P07-02","先保存个人计划，再开练"),local("提示先填写计划名称","校验失败")];
  }
  if (["P22-11","P22-12"].includes(id)) {
    if (label === "取消") return [to("P22-10","从空白表单进入"),to("P22-13","保留原有动作"),to("P22-15","返回正在编辑的计划")];
    if (has("exercise-result-toggle")) {
      if (id === "P22-11") return [to("P22-12")];
      const last = node.getAttribute("aria-pressed") === "true" &&
        node.closest(".exercise-results").querySelectorAll('.exercise-result-toggle[aria-pressed="true"]').length === 1;
      return last ? [to("P22-11","取消最后一项")] : [local("更新动作选择")];
    }
    if (has("exercise-result-detail")) return [to("P21-07")];
    if (label.startsWith("添加动作")) return [to("P22-13","从新建进入"),to("P22-15","从编辑进入")];
  }
  if (id === "P22-14") {
    if (label === "编辑计划") return [to("P22-15")];
    if (label.startsWith("开始训练")) return [to("P07-02")];
  }
  if (id === "P22-19" && label === "完成") return [to("P22-15","从编辑进入"),to("P22-13","从新建进入")];
  if (id === "P22-19" && has("personal-sort-handle")) return [local("拖动手柄调整动作顺序")];
  if (id === "P22-16" && node.closest(".sheet")) return label === "确认删除"
    ? [to("P22-07","还有计划"),to("P22-08","移除后列表为空")] :
      [to("P22-15","从编辑进入"),to("P22-07","从卡片更多菜单进入")];
  if (has("calendar-schedule-open")) return [to("P23-09")];
  if (id === "P23-09" && label === "关闭安排") return [to("P23-02","未来日期"),to("P23-01","当日或过去")];
  if (has("calendar-schedule-move")) return [to("P21-04")];
  if (has("cycle-pick") && label.includes("改期")) return [to("P21-04")];
  if (has("cycle-pick"))
    return [to(node.dataset.sessionStatus === "未完成" ? "P21-22" : "P21-10")];
  if (has("cycle-wide") && label.includes("改期")) return [to("P21-04")];
  if (node.matches(".calendar-record-list .cycle-list-item") || has("cycle-wide")) return [to("P10-01")];
  if (has("cycle-ex-name")) return [to("P10-01")];
  if (has("exercise-result-detail"))
    return [to(id === "P09-14" ? "P06-08" : "P06-07","展示所点动作的配图与肌群")];
  if (id === "P06-07" && label === "选择动作") return [to("P05-07","在动作库勾选该动作，等待加入训练")];
  if (id === "P06-07" && label === "已在本次训练") return [local("该动作已在训练列表，返回可继续浏览")];
  if (id === "P05-07" && label === "取消") return reviewWorkoutReturns("放弃本次追加，返回原训练");
  if (has("exercise-result-toggle")) return [local("切换选中并更新数量")];
  if (has("training-exercise-toggle"))
    return id === "P09-07"
      ? [local("展开或折叠训练组")]
      : node.getAttribute("aria-expanded") === "true"
        ? [to("P07-05","折叠当前动作")]
        : [local("展开此动作并切换要录入的组")];
  if (has("set-num"))
    return [local("打开本组更多操作"), ...(node.closest(".set-row")?.classList.contains("done")
      ? [to("P07-08", "在组菜单中选择删除已完成组")] : [])];
  if (has("check"))
    return id === "P09-07"
      ? [local("切换本组完成状态")]
      : node.disabled ? []
      : node.getAttribute("aria-pressed") === "true"
        ? [local("撤销本组完成；若本组触发休息则停止该计时")]
        : [to("P07-03", "记录本组；仍有正式组时启动休息计时")];
  if (has("session-minimize")) return [to("P07-14")];
  if (has("session-pause")) return [local("暂停或继续计时")];
  if (has("workout-mini-bar")) return reviewWorkoutReturns("回到正在进行的训练",id === "P07-23" ? "P07-01" : "P07-03");
  if (id === "P07-17" && label === "开始下一组") return [to("P07-03","结束组间休息，继续录入下一组")];
  if (node.closest('[aria-label="日历内容"]')) {
    if (node.getAttribute("aria-pressed") === "true") return [];
    if (label === "统计") return [to(id === "P23-07" ? "P23-08" : "P23-04")];
    return [to(id === "P23-08" ? "P23-07" : "P23-01")];
  }
  if (node.closest('[aria-label="日历周期"]')) {
    if (node.getAttribute("aria-pressed") === "true") return [];
    const stats = ["P23-04","P23-08"].includes(id);
    if (label === "年") return [to(stats ? "P23-08" : "P23-07")];
    return [to(stats ? "P23-04" : "P23-01")];
  }
  if (node.closest(".calendar-year")) return [to("P23-01","打开所选月份")];
  if (node.closest(".calendar-metric-tabs")) return [local("切换折线的统计指标")];
  if (node.closest(".calendar-chart-plot")) return [local("查看选中数据点的数值")];
  if (node.matches(".calendar-record-list summary")) return [local("展开或收起所选时段的训练记录")];
  if (label === "结束训练")
    return node.closest(".sheet")
      ? [to("P08-07","通过保存校验"),to("P08-08","保存请求失败")]
      : [
          to("P07-13", "规定训练组未完成"),
          to("P07-16", "已完成规定训练组"),
        ];
  if (label === "编辑")
    return [to(home ? "P20-16" : "P10-02")];
  if (label === "删除训练")
    return node.closest(".sheet")
      ? [to("P21-01","从计划进入"),to("P23-01","从日历进入"),to("P23-04","从月统计进入"),to("P23-08","从年统计进入")]
      : [to("P10-03")];
  if (label === "取消" && id === "P07-16") return [to("P07-03","关闭确认，保留本次训练数据")];
  if (["确定","取消"].includes(label) && id === "P07-18")
    return reviewWorkoutReturns(label === "确定" ? "应用休息设置并回到训练" : "关闭设置，回到训练");
  if (label === "删除本组" && id === "P07-08")
    return reviewWorkoutReturns("移除这一组并回到训练");
  if (label === "取消") return [to(id === "P10-02" ? "P10-01" : "P07-01")];
  if (label === "确定") return [to("P23-01")];
  if (["P08-01", "P08-09"].includes(id)) {
    if (label === "返回日历") return [to("P23-01","查看实际训练日")];
    if (["返回计划","保存心得"].includes(label)) {
      const destinations = [to("P21-11","第 1 天完成后"),to("P21-18","四周场次已记录"),to("P21-20","周期结束且有未完成场次"),to("P21-21","新训练周，上一周有未完成场次"),to("P21-01","其他 AI 训练记录")];
      if (label === "保存心得") destinations.push(to("P23-01","官方计划或临时训练"));
      return destinations;
    }
  }
  if (label === "返回训练" && id === "P08-08") return [to("P07-03","关闭提示，保留本次训练数据")];
  if (label === "返回训练") return id === "P06-08"
    ? [to("P09-07","从训练安排进入"),to("P09-14","从选择动作进入")]
    : reviewWorkoutReturns("回到正在进行的训练");
  if (label.includes("查看记录")) return [to("P23-01")];
  if (label.includes("查看动作教程") || node.matches(".workout-movement-info"))
    return [to(id === "P09-07" ? "P06-08" : "P06-06")];
  if (label.includes("添加一组"))
    return ["P07-04","P07-17"].includes(id) || /P09|P10/.test(id)
      ? [local("在当前训练中追加一组")] : [to("P07-06")];
  if (label.includes("添加动作") && id === "P10-02") return [local("追加一条动作及待填训练组")];
  if (label.includes("添加动作"))
    return [
      to(id === "P09-14" ? "P09-07" : /P09|P10/.test(id) ? "P09-14" : "P05-07"),
    ];
  if (label.includes("加入本次训练")) return reviewWorkoutReturns("加入动作后返回当前训练");
  if (label === "替换动作") return [to("P07-19")];
  if (label === "确认替换" && swap) return workoutSwap ? reviewWorkoutReturns("仅更新本次训练中的动作","P07-01") :
    [to("P21-10","更新原场次"),to("P21-12","更新并保留热身和放松"),to("P20-17","仅更新计划草稿")];
  if (label === "查看 Pro 权益") return [to("P14-01")];
  if (label === "选择动作" && node.closest(".calendar-trends")) return [local("查看所选时段内的动作记录")];
  if (label === "继续训练" && id === "P07-13") return [
    to("P07-01","还没有完成组，回到本次训练"),
    to("P07-03","保留本次数据和当前计时"),
    to("P07-17","休息倒计时已结束，等待开始下一组"),
  ];
  if (label === "保存修改" && id === "P10-02") return [to("P23-01","记录通过校验"),local("提示补充有效组、名称或日期","校验失败")];
  if (label === "重试保存" && id === "P08-08") return [
    to("P08-07","重新提交"),local("再次保存失败，保留当前训练数据"),
  ];
  if (label === "退出训练" && id === "P07-13") return [
    to("P21-01","丢弃本次数据，返回训练首页"),
    to("P21-11","丢弃本次数据，返回已有完成记录的训练首页"),
    to("P21-21","丢弃本次数据，返回新训练周"),
    to("P23-01","丢弃本次数据，返回日历原日期（当日或过去）"),
    to("P23-02","丢弃本次数据，返回日历原日期（未来）"),
    to("P22-02","从发现开练时，返回官方训练详情"),
    to("P22-09","从已加入的官方计划开练"),
    to("P22-07","从我的计划卡片开练"),
    to("P22-14","从个人计划开练"),
  ];
  if (label === "保存" && ["P09-06", "P09-07"].includes(id)) return [
    to("P23-01","至少有一组数据有效并勾选完成"),local("提示勾选一组有效数据","校验失败"),
  ];
  if (label === "开始训练" && ["P21-01","P21-10","P21-11","P21-12","P22-02","P22-07","P22-09"].includes(id))
    return [to("P07-01","首次记录这些动作"),to("P07-02","有历史训练数据"),
      ...(["P21-10","P21-12"].includes(id) || node.closest(".discover-official-plan")
        ? [to("P14-01","未解锁该官方计划")] : [])];
  if (/^\d{4}-\d\d-\d\d/.test(label)) {
    const today = context.calendarDate || document
      .querySelector('[data-preview-id="P23-01"]')
      ?.shadowRoot?.querySelector('.cycle-month [aria-pressed="true"]')
      ?.getAttribute("aria-label");
    return today
      ? [to(label > today ? "P23-02" : "P23-01")]
      : [local("查看所选日期的记录与安排")];
  }
  if (label === "保存改期" || label === "确认同日安排")
    return [
      ...(label === "保存改期" ? [to("P21-17","所选日期已有场次")] : []),
      to("P23-01","新日期为当日"),
      to("P23-02","新日期为未来"),
    ];
  const pages = {
    修改答案: "P20-11",
    重新生成: "P20-10",
    采用计划: "P21-01",
    开始训练: "P07-01",
    定制我的计划: "P20-11",
    偏好与设置: "P23-06",
    训练提醒: "P24-02",
    数据与帮助: "P24-03",
    隐私政策: "P24-05",
    用户协议: "P24-06",
    默认组间休息: "P24-04",
    记录身体指标: "P23-05",
    "Liftbod Pro": "P14-01",
    浏览官方计划: "P22-01",
    记录起点: "P23-05",
    记录下一次: "P23-05",
    保存测量: "P23-04",
    补录训练: "P09-14",
    调整训练偏好: "P20-11",
    选择动作: "P05-07",
    设置组间休息时长: "P07-18",
    继续训练: "P07-01",
    删除本组: "P07-01",
    保留本组: "P07-03",
    开始下一组: "P07-01",
    重试保存: "P08-07",
    保存心得: "P23-01",
    关闭: "P23-01",
    保存: "P23-01",
    保存修改: "P10-01",
    保留训练: "P10-01",
    "返回 计划": "P22-01",
    继续: "P22-01",
  };
  if (label === "查看本轮打卡") return [to("P21-18","全部打卡"),to("P21-20","周期到期，仍有未打卡日")];
  if (id === "P23-05" && label === "保存测量") return [
    to("P23-04","返回月统计"),to("P23-08","返回年统计"),to("P23-06","从设置进入"),
  ];
  if (id === "P24-04" && ["确定","取消"].includes(label)) return [to("P23-06")];
  if (id === "P24-03" && label === "导出训练和测量记录") return [local("下载 JSON 文件")];
  if (pages[label]) return [to(pages[label])];
  if (node.matches("textarea") && id === "P08-01") return [to("P08-09","输入非空心得")];
  if (node.matches("textarea") && id === "P08-09") return [local("更新心得"),to("P08-01","清空心得")];
  if (node.matches("input,textarea,select")) return [];
  if (id === "P22-01" && (node.closest('[aria-label="官方计划筛选"]') || label === "查看全部推荐"))
    return [local(label === "按恢复情况" ? "参考已保存的训练记录更新推荐" : "更新官方计划列表")];
  if (node.matches("path")) return [local("查看" + label + "的发力提示")];
  if (label === "重播") return [local("重新播放动作示范")];
  if (/^删除动作/.test(label)) return [local("移除该动作并更新记录")];
  if (/^删除已记录/.test(label)) return [local("删除本组并重算训练量")];
  if (label.includes("筛选")) return [local("打开" + label + "面板")];
  if (has("calendar-journal-line") || /写心得|编辑今日心得/.test(label)) return [local("编辑当天的训练心得")];
  if (/上个月|下个月/.test(label)) return [local("切换日历月份")];
  if (/上一年|下一年/.test(label)) return [local("切换所选年份")];
  if (/正面|背面/.test(label)) return [local("切换肌群视图")];
  if (/仅本次|本次及后续/.test(label)) return [local("更新影响范围")];
  if (["P23-06","P24-02"].includes(id)) return [local("更新设置")];
  if (["P23-04","P23-08"].includes(id)) return [local("更新趋势图")];
  if (id === "P23-05") return [local("选择身体指标")];
  if (["P08-01","P08-09"].includes(id)) return [local("记录训练感受")];
  if (/秒|跳过|暂停/.test(label)) return [local("调整休息计时")];
  return [];
}
