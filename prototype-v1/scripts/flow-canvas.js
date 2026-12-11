(() => {
  if (new URLSearchParams(location.search).has("boards")) return;
  const root = allPagesView,
    $ = (sel) => root.querySelector(sel),
    el = (tag, cls) =>
      Object.assign(document.createElement(tag), { className: cls });
  const prefsKey = "liftbod.flow.v5";
  const viewKey = "liftbod.flow.view.v1";
  const prefs = { wires: true, links: {} };
  try {
    const current = JSON.parse(localStorage.getItem(prefsKey));
    const previous = JSON.parse(localStorage.getItem("liftbod.flow.v4"));
    const earlier = JSON.parse(localStorage.getItem("liftbod.flow.v3"));
    const legacy = JSON.parse(localStorage.getItem("liftbod.flow.v2"));
    const saved = current || previous || earlier || legacy;
    if (saved) prefs.links = saved.links || {};
  } catch {}
  const save = () => {
    try {
      localStorage.setItem(prefsKey, JSON.stringify({links:prefs.links}));
    } catch {}
  };
  const icons = {
    menu: "M3 5h18v14H3z M9 5v14",
    line: "M4 18h3c6 0 4-12 10-12h4 M17 2l4 4-4 4",
    link: "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2",
    minus: "M5 12h14",
    plus: "M5 12h14 M12 5v14",
    fit: "M8 4H4v4 M16 4h4v4 M8 20H4v-4 M16 20h4v-4",
    reset: "M4 5v6h6 M4 11a8 8 0 1 1 2 6",
  };
  const tool = (id, label, title) =>
    '<button class="flow-tool" id="flow-' +
    id +
    '" title="' +
    title +
    '" aria-label="' +
    title +
    '">' +
    (icons[id]
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        icons[id] +
        '"/></svg>'
      : "") +
    label +
    "</button>";
  const viewport = el("div", ""),
    world = el("div", ""),
    bar = el("div", "flow-bar"),
    note = el("div", "flow-note");
  viewport.id = "flow-viewport";
  world.id = "flow-world";
  note.hidden = true;
  note.setAttribute("aria-live", "polite");
  bar.innerHTML =
    '<div class="flow-group">' +
    tool("menu", "", "切换页面目录") +
    '<i class="flow-sep"></i>' +
    tool("line", "连线", "显示或隐藏连线") +
    '<select id="flow-scope" aria-label="连线范围"><option value="selection" selected>按点击显示</option><option value="main">主流程</option><option value="all">全部跳转</option></select>' +
    tool("link", "手动连接", "手动连接两个控件或页面") +
    '<span id="flow-help">页面位置固定 · 手机内上下滑动 · 空白处拖动平移、滚轮缩放</span></div><div class="flow-group">' +
    tool("reset", "复位", "回到起点") +
    '<i class="flow-sep"></i>' +
    tool("minus", "", "缩小") +
    tool("percent", "100%", "原始大小") +
    tool("plus", "", "放大") +
    tool("fit", "全览", "适应全部页面") +
    "</div>";
  for (const group of root.querySelectorAll(".journey")) {
    group.querySelector("h2").dataset.count =
      group.querySelectorAll(".screen-card").length + " 个状态";
    world.append(group);
  }
  viewport.append(world);
  viewport.insertAdjacentHTML(
    "beforeend",
    '<svg id="flow-wires" aria-hidden="true"><defs><marker id="flow-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#ff781e"/></marker><clipPath id="flow-gutters"><path clip-rule="evenodd"/></clipPath></defs><g/></svg>',
  );
  root.append(bar, viewport, note);
  const lines = $("#flow-wires g"),
    wires = $("#flow-line"),
    connect = $("#flow-link");
  const scope = $("#flow-scope");
  scope.value = "selection";
  scope.onchange = () => {
    prefs.wires = true;
    clear();
  };
  const screens = new Map(),
    ports = new Map(),
    byNode = new WeakMap();
  let x = 0,
    y = 0,
    z = 1,
    started = false,
    selected = null,
    selectedDestination = null,
    focus = "",
    editing = false,
    pending = null,
    frame = 0,
    cameraDirty = false,
    atOverview = true,
    overviewWheel = null,
    fold = innerWidth <= 720;
  let savedView;
  try {
    savedView = JSON.parse(sessionStorage.getItem(viewKey));
  } catch {}
  if (typeof savedView?.fold === "boolean") fold = savedView.fold;

  window.addEventListener("pagehide", () => {
    if (!started) return;
    try {
      sessionStorage.setItem(viewKey, JSON.stringify({fold, camera: atOverview ? null : {x, y, z}}));
    } catch {}
  });
  const returnOrigins = new Map();
  const sharedVariants = new Map();
  for (const screen of SCREENS) {
    if (!screen.sharedLayout || !screen.mergedInto) continue;
    if (!sharedVariants.has(screen.mergedInto)) sharedVariants.set(screen.mergedInto, []);
    sharedVariants.get(screen.mergedInto).push(screen.id);
  }
  for (const s of appScreens) {
    const card = $("#screen-" + s.id),
      host = card.querySelector(".source-preview"),
      tree = host.shadowRoot;
    const record = {
      ...s,
      card,
      host,
      tree,
      modal: tree.querySelector('[aria-modal="true"],.sheet'),
      nav: tree.querySelector(".nav-bottom"),
      controls: [],
    };
    screens.set(s.id, record);
    const style = el("style", "");
    style.textContent =
      ".preview-canvas{pointer-events:auto!important;cursor:default}.phone .screen,.phone .sheet{overscroll-behavior-y:contain}.phone [data-port]{cursor:pointer!important}.phone [data-port]:hover,.phone [data-port].outgoing{outline:2px solid #ff781e!important;outline-offset:-2px}.phone [data-port].destination{outline:3px solid #ff781e!important;outline-offset:-3px}.phone [data-port]:disabled{pointer-events:auto!important}";
    tree.append(style);
    tree.addEventListener("scroll", render, true);
    const elements = [...tree.querySelectorAll(reviewControlSelector)];
    // Keep existing wire IDs when the create button moves from the list to the footer.
    const discoverCreate = elements.findIndex(node =>
      node.matches(".cycle-footer-floating .btn") && reviewControlLabel(node) === "新建个人计划");
    if (discoverCreate >= 0) {
      const endOfTabs = elements.findLastIndex(node => node.closest(".discover-tabs")) + 1;
      elements.splice(endOfTabs, 0, ...elements.splice(discoverCreate, 1));
    }
    // Keep saved connections when the minimized workout control moves below the page.
    const workoutBar = elements.findIndex(node => node.matches(".workout-mini-bar"));
    if (workoutBar > 0) elements.unshift(...elements.splice(workoutBar, 1));
    if (record.modal?.matches(".library-panel")) elements.push(record.modal.closest(".library-overlay"));
    const eventAnchor = reviewEventAnchor(s.id, tree);
    if (eventAnchor) elements.push(eventAnchor);
    // Preserve old manual wire IDs when adding the scheduled workout controls.
    // The preview's original edit button used port 0.
    let portIndex = s.id === "P20-06" ? 1 : 0;
    let retiredMovementPorts = tree.querySelectorAll(".cycle-completion .cycle-movement-strip > li").length;
    // Keep the original port numbers for surviving day cards and tab buttons.
    const fourthMove = tree.querySelectorAll(".training-exercise-toggle:not([data-warmup], [data-cooldown])")[3];
    for (const node of elements) {
      if (retiredMovementPorts && node.closest(".cycle-feedback-difficulty")) {
        // Read-only movement cards no longer have ports. Keep the following IDs.
        portIndex += retiredMovementPorts;
        retiredMovementPorts = 0;
      }
      const label = reviewControlLabel(node);
      const supplementPort = node.dataset.sessionOption
        ? node.dataset.sessionOption + "-switch"
        : node.closest("[data-warmup]") ? "warmup" : node.closest("[data-cooldown]") ? "cooldown" : null;
      const addedPort =
        s.id === "P07-01" &&
        (label === "替换动作" ? "swap" : node === fourthMove ? "move4" : null);
      if (s.id === "P21-01") {
        // Older boards allocated a port for every date, including days off.
        if (node.matches(".plan-day-link")) {
          const offset = Number(node.dataset.dayOffset);
          portIndex = offset === 0 ? 1 : offset + 2;
        } else if (node.closest(".nav-bottom")) portIndex = Math.max(portIndex,30);
      }
      const movePort = s.id === "P21-04" && node.closest(".move-calendar")
        ? "date-" + (node.dataset.date || label) : null;
      if (s.id === "P21-04" && node.closest(".cycle-choices") && portIndex===1) portIndex++;
      // The adoption button moved out of the first card. Keep its original wire ID.
      const previewPort = s.id === "P20-06" && label === "采用计划" ? "2" : null;
      if (s.id === "P20-06" && portIndex===2) portIndex++;
      const key = s.id + ":" + (supplementPort || previewPort || addedPort || movePort || portIndex++);
      const port = {
        key,
        node,
        id: s.id,
        label,
        family: componentFamily(node, label, key),
        routes: boardDestinations(s.id, node, label),
      };
      node.setAttribute("data-port", key);
      byNode.set(node, port);
      ports.set(key, port);
      record.controls.push(port);
    }
  }
  function boardDestinations(id,node,label) {
    const variants = sharedVariants.get(id) || [];
    const states = [id, ...variants];
    const outcomes = states.flatMap(state => reviewDestinations(state,node,label)).map(outcome=>{
      const target = boardPage(outcome.page);
      if (target === outcome.page) return outcome;
      if (id === "P22-07" && outcome.page === "P22-14")
        return {page:target, via:"个人计划详情沿用此版式"};
      if (id === "P22-10" && outcome.page === "P22-11")
        return {page:target, via:"打开动作库"};
      if (screenById.get(outcome.page)?.sharedLayout || usesReviewOrigin(id,label)) return {...outcome,page:target};
      return {action:outcome.via || screenById.get(outcome.page).summary};
    });
    if (id === "P21-18" && label === "结训体重（kg）")
      outcomes.push({page:"P21-29",via:"填写有效体重并保存"});
    // Shared screens can return to the same card from multiple entry variants.
    const sharedReturn = variants.length > 0 && usesReviewOrigin(id,label);
    return outcomes.filter((outcome,index)=>outcomes.findIndex(other=>
      other.page===outcome.page && other.action===outcome.action &&
      ((sharedReturn && outcome.page) || other.via===outcome.via))===index);
  }
  function canUsePort(screen, node) {
    return !screen.modal || screen.modal.contains(node) || node === screen.modal.closest(".library-overlay");
  }
  function routes(p) {
    const custom = prefs.links[p.key];
    const isSwap = workoutSwapStates.has(p.id) || preWorkoutSwapStates.has(p.id);
    const isReturn = usesReviewOrigin(p.id,p.label);
    const available = reviewOutcomesAtSource(p.id,p.label,p.routes,
      returnOrigins.get(reviewReturnGroup(p.id)),scope.value === "all" && !focus && !selected);
    if (custom && screens.has(custom.page) && (!isReturn || available.some(route => route.page === custom.page)) &&
        (!custom.sourceLabel || custom.sourceLabel === p.label) &&
        (!isSwap || p.routes.some(route=>route.page === custom.page))) return [custom];
    return available;
  }
  function followEdge(p,d) {
    const from = reviewReturnGroup(p.id), to = reviewReturnGroup(d.page);
    if (from !== to) {
      if (usesReviewOrigin(p.id,p.label)) returnOrigins.delete(from);
      else if (reviewCanReturnTo(d.page,screens.get(d.page).controls,p.id)) returnOrigins.set(to,p.id);
    }
    choose(p,p.id,d);
    locate(d.page,d.key,true);
  }
  // Group repeated list controls by their role, never by destination alone.
  function componentFamily(node, label, key) {
    const repeated = ["plan-day-link", "movement-main", "movement-select", "movement-preview", "movement-action",
      "discover-plan-open", "cycle-pick", "cycle-wide",
      "cycle-ex-name", "exercise-result-detail", "exercise-result-toggle",
      "training-exercise-toggle", "set-num", "check"];
    if (node.closest(".cycle-month")) return "calendar-day";
    if (node.matches(".add-row")) return "add-row:"+label;
    return repeated.find(name=>node.classList.contains(name)) || key;
  }
  function edgeKey(p, d) {
    return [p.id, prefs.links[p.key] ? p.key : p.family, d.key || d.page, d.via].join("|");
  }
  function pageEdges(screen, available = routes) {
    const groups = new Map();
    for (const p of screen.controls) {
      if (!canUsePort(screen, p.node)) continue;
      for (const d of available(p)) {
        if (!d.page || !screens.has(d.page) || (d.page === p.id && !d.key)) continue;
        const key = edgeKey(p, d);
        if (!groups.has(key)) groups.set(key, { p, d, members: [] });
        groups.get(key).members.push(p);
      }
    }
    return [...groups.values()];
  }
  let focusedPorts = null;
  const linksPanel = el("div", "flow-directions");
  $("#flow-help").after(linksPanel);
  function collectLinks(id) {
    linksPanel.replaceChildren();
    focusedPorts = null;
    if (!id || selected || editing || !prefs.wires) return;
    focusedPorts = pageEdges(screens.get(id));
    addDirectionMenu(focusedPorts, "out");
    addDirectionMenu(incomingByPage.get(id) || [], "in");
  }
  function addDirectionMenu(edges, direction) {
    if (!edges.length) return;
    const incoming = direction === "in";
    const menu = el("select", direction);
    menu.setAttribute("aria-label", incoming ? "进入本页的连线" : "跳出页面的连线");
    menu.add(new Option((incoming ? "来源 " : "跳出 ") + edges.length, ""));
    edges.forEach(({ p, d }, index) => {
      const id = incoming ? p.id : d.page;
      menu.add(new Option(
        id + " " + title(id) + " · " + p.label + (d.via ? "（" + d.via + "）" : ""),
        String(index),
      ));
    });
    menu.onchange = () => {
      const edge = edges[menu.value];
      if (!edge) return;
      const p = edge.members.find(p => box(p)) || edge.p;
      choose(p, p.id, edge.d);
      if (incoming) locate(p.id, p.key, true);
    };
    linksPanel.append(menu);
  }
  const rect = (n) => n.getBoundingClientRect();
  const title = (id) => screens.get(id)?.name || id;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const safeScale = (v) => clamp(v, 0.016, 2.5);
  const zoomStep = 1.35;
  const minPreviewScale = 0.22;
  // Below 20%, the space above each row is too small for readable titles.
  // Use a left column and keep the font legible down to the minimum zoom.
  const sideHeadings = (scale) => scale < 0.2;
  const headingSize = (scale) =>
    sideHeadings(scale)
      ? clamp(1060 * scale, 16, 20)
      : clamp(44 * scale, 23, 42);
  const headings = [...world.querySelectorAll(".journey > h2")];
  const headingGap = 12;
  function headingColumn(scale) {
    if (!sideHeadings(scale)) return 0;
    const widest = Math.max(...headings.map((heading) => heading.offsetWidth));
    // Include the gap and allow for the slightly larger count in overview.
    return widest * headingSize(scale) / 44 + headingGap + 10;
  }
  function applyTransform() {
    const narrow = viewport.clientWidth < 560;
    const size = headingSize(z);
    const offset = x >= 18 ? 0 : clamp(
      (18 - x) / z,
      0,
      Math.max(0, world.offsetWidth - (16 * size) / z),
    );
    world.classList.toggle("side-headings", sideHeadings(z));
    world.classList.toggle("narrow-headings", narrow);
    // Only headings use these values. Keep them off the phone preview trees.
    for (const heading of headings) {
      heading.style.setProperty("--side-heading-gap", headingGap / z + "px");
      heading.style.setProperty("--heading-scale", size / (44 * z));
      heading.style.setProperty("--heading-offset", offset + "px");
    }
    world.style.transform =
      "translate(" + x + "px," + y + "px) scale(" + z + ")";
    const step = 24 * z * 2 ** Math.ceil(Math.log2(16 / (24 * z)));
    viewport.style.backgroundPosition = x + "px " + y + "px";
    viewport.style.backgroundSize = step + "px " + step + "px";
    const percent = $("#flow-percent");
    const label = (z < 0.1 ? (z * 100).toFixed(1) : Math.round(z * 100)) + "%";
    if (percent.textContent !== label) percent.textContent = label;
    cameraDirty = false;
  }
  function transform() {
    overviewWheel = null;
    applyTransform();
    render();
  }
  function scheduleTransform() {
    atOverview = false;
    cameraDirty = true;
    render();
  }
  function zoom(
    next,
    cx = viewport.clientWidth / 2,
    cy = viewport.clientHeight / 2,
  ) {
    const nextScale = safeScale(next);
    const enteringOverview = !sideHeadings(z) && sideHeadings(nextScale);
    const k = nextScale / z;
    x = cx - (cx - x) * k;
    y = cy - (cy - y) * k;
    z = nextScale;
    if (enteringOverview && x > -20)
      x = Math.max(
        x,
        Math.min(headingColumn(z) + 16, viewport.clientWidth - 40),
      );
    scheduleTransform();
  }
  function zoomFromCenter(next) {
    overviewWheel = null;
    zoom(next);
    applyTransform();
  }
  function reset() {
    clear();
    atOverview = false;
    x = 32;
    y = 28;
    z = safeScale(
      Math.min(
        0.8,
        (viewport.clientHeight - 52) / 1210,
        (viewport.clientWidth - 46) / 393,
      ),
    );
    transform();
  }
  function fit() {
    clear();
    atOverview = true;
    if (cameraDirty) applyTransform();
    const a = rect(world),
      all = [a, ...[...screens.values()].map((s) => rect(s.card))];
    const minX = (Math.min(...all.map((r) => r.left)) - a.left) / z,
      minY = (Math.min(...all.map((r) => r.top)) - a.top) / z;
    const w = (Math.max(...all.map((r) => r.right)) - a.left) / z - minX,
      h = (Math.max(...all.map((r) => r.bottom)) - a.top) / z - minY;
    z = safeScale(
      Math.min(
        (viewport.clientWidth - 60) / w,
        (viewport.clientHeight - 60) / h,
      ),
    );
    if (sideHeadings(z))
      z = safeScale(
        Math.min(z, (viewport.clientWidth - headingColumn(z) - 32) / w),
      );
    x = (viewport.clientWidth + headingColumn(z) - w * z) / 2 - minX * z;
    y = (viewport.clientHeight - h * z) / 2 - minY * z;
    transform();
  }
  function locate(id, key, keepSelectedWire = false) {
    const s = screens.get(id);
    if (!s) return;
    if (innerWidth <= 720) {
      fold = true;
      document.body.classList.add("flow-fold");
    }
    if (!editing && !keepSelectedWire) {
      returnOrigins.clear();
      choose(null, id);
    }
    if (cameraDirty) applyTransform();
    const a = rect(world),
      b = rect(s.card),
      phoneHeight = rect(s.host).bottom - b.top,
      dx = (b.left - a.left) / z,
      dy = (b.top - a.top) / z;
    z = safeScale(
      Math.min(
        1,
        (viewport.clientHeight - 48) / (Math.max(1030, phoneHeight / z) + 96),
        (viewport.clientWidth - 60) / 393,
      ),
    );
    x = (viewport.clientWidth - 393 * z) / 2 - dx * z;
    y = 24 + (96 - dy) * z;
    atOverview = false;
    transform();
    const p = ports.get(key);
    if (p) {
      p.node.scrollIntoView({ block: "center", inline: "nearest" });
      p.node.classList.add("destination");
      setTimeout(() => p.node.classList.remove("destination"), 1600);
    }
  }
  function locateGroup(id) {
    const group = world.querySelector('.journey[data-group="' + id + '"]');
    if (!group) return;
    if (cameraDirty) applyTransform();
    const previous = rect(world);
    const bounds = rect(group);
    const top = (bounds.top - previous.top) / z;
    clear();
    z = safeScale(Math.min(0.8, (viewport.clientWidth - 64) / 393, (viewport.clientHeight - 75) / 1100));
    x = 32;
    y = 20 - top * z;
    atOverview = false;
    history.replaceState(null, "", "#all-" + id);
    transform();
  }
  function render() {
    if (!frame && !root.hidden)
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (cameraDirty) applyTransform();
        draw();
      });
  }
  // Clip ports against the displayed portion of long screens and modal sheets.
  function box(p) {
    const b = rect(p.node),
      s = screens.get(p.id),
      h = rect(s.host);
    if (
      !b.width ||
      !b.height ||
      b.bottom <= h.top ||
      b.top >= h.bottom ||
      b.right <= h.left ||
      b.left >= h.right
    )
      return null;
    const sheet = s.modal;
    if (!canUsePort(s,p.node)) return null;
    const clip = p.node.closest(".library-panel-content,.screen,.sheet");
    if (clip) {
      const c = rect(clip);
      let top = c.top;
      const masthead = clip.querySelector(":scope > .plan-masthead-sticky");
      if (masthead && !masthead.contains(p.node)) {
        top = rect(masthead).bottom;
        const week = p.node.closest(".plan-week");
        if (week && !p.node.closest(".plan-week-heading"))
          top = Math.max(top, rect(week.querySelector(".plan-week-heading")).bottom);
      }
      const bottom = Math.min(c.bottom, s.nav && !sheet ? rect(s.nav).top : c.bottom);
      if (b.bottom <= top || b.top >= bottom) return null;
      return {left:b.left, right:b.right, top:Math.max(top,b.top), bottom:Math.min(bottom,b.bottom)};
    }
    return b;
  }
  function point(r, a, left) {
    return [(left ? r.left : r.right) - a.left, (r.top + r.bottom) / 2 - a.top];
  }
  function routeFor(start, end, from, to, a, side, nearby, sameColumn, remote, laneOffset) {
    const [sx, sy] = start;
    const [tx, ty] = end;
    const gutter = (side > 0 ? from.right : from.left) - a.left + side * (24 * z + laneOffset);
    if (nearby) return "M" + start + " L" + end;
    if (sameColumn) return "M" + start + " H" + gutter + " V" + ty + " H" + tx;
    const lane = to.top - a.top - 48 * z - laneOffset;
    // Enter from the gap beside the phone so the wire leaves its title clickable.
    const entry = (side > 0 ? to.left : to.right) - a.left - side * (24 * z + laneOffset);
    const targetY = remote ? ty : to.top - a.top + 14 * z;
    return "M" + [sx, sy] + " H" + gutter + " V" + lane + " H" + entry + " V" + targetY + " H" + tx;
  }

  // One real entry per state keeps the overview readable. Extra entry points remain in the source menu.
  const preferredEntries = {
    "P20-11": ["P21-09", /^定制我的计划$/],
    "P20-10": ["P20-15"],
    "P20-06": ["P20-10", /^自动跳转$/],
    "P20-07": ["P20-10", /^自动跳转$/],
    "P20-17": ["P20-06"],
    "P21-01": ["P20-06"],
    "P21-11": ["P08-01", /^返回计划$/],
    "P21-18": ["P08-01", /^返回计划$/],
    "P21-29": ["P21-18", /^结训体重（kg）$/],
    "P20-16": ["P21-18", /^制定下一轮训练计划$/],
    "P20-19": ["P20-16", /^按次数安排$/],
    "P20-21": ["P20-16", /^按训练日调整主题和时长$/],
    "P21-09": ["P22-01", /^训练$/],
    "P21-10": ["P21-01", /^查看第 1 天/],
    "P21-12": ["P21-10", /^放松动作$/],
    "P21-07": ["P21-10", /^查看动作：坐姿绳索划船$/],
    "P21-08": ["P21-10", /^替换 坐姿绳索划船$/],
    "P21-14": ["P21-08", /^俯身杠铃划船$/],
    "P21-15": ["P21-08", /^肌群筛选$/],
    "P21-16": ["P21-08", /^器械筛选$/],
    "P21-20": ["P21-21", /^训练周日期$/],
    "P21-21": ["P21-11", /^训练周日期$/],
    "P21-22": ["P21-21", /未完成/],
    "P07-01": ["P21-10", /^开始训练$/],
    "P05-07": ["P07-01", /添加动作/],
    "P07-02": ["P21-21", /^开始训练$/],
    "P07-03": ["P07-01", /^完成第1组$/],
    "P07-05": ["P07-02", /杠铃卧推/],
    "P07-06": ["P07-03", /添加一组/],
    "P07-08": ["P07-03", /^第1组操作$/],
    "P07-17": ["P07-03", /^组间休息$/],
    "P07-18": ["P07-03", /^设置组间休息时长$/],
    "P07-14": ["P07-01", /^最小化训练/],
    "P07-12": ["P07-01", /^训练计时$/],
    "P07-13": ["P07-01", /^结束训练$/],
    "P07-16": ["P07-03", /^结束训练$/],
    "P08-07": ["P07-16", /^结束训练$/],
    "P08-08": ["P07-16", /^结束训练$/],
    "P08-01": ["P08-07", /^自动跳转$/],
    "P22-01": ["P21-09", /^浏览官方计划$/],
    "P22-02": ["P22-01", /^查看全身基础训练详情$/],
    "P22-07": ["P22-01", /^我的计划$/],
    "P22-17": ["P22-07", /^全身基础训练的更多操作$/],
    "P22-18": ["P22-07", /^周末上肢训练的更多操作$/],
    "P22-08": ["P22-01", /^我的计划$/],
    "P22-10": ["P22-07", /^新建个人计划$/],
    "P22-12": ["P22-10", /^添加动作$/],
    "P22-13": ["P22-12", /^添加动作 · \d+/],
    "P22-15": ["P22-18", /^编辑计划$/],
    "P22-19": ["P22-15", /^调整动作顺序$/],
    "P22-16": ["P22-15", /^删除计划$/],
    "P23-01": ["P08-01", /^返回日历$/],
    "P23-02": ["P23-01", /^\d{4}-\d{2}-\d{2}$/],
    "P23-09": ["P23-02", /^查看安排$/],
    "P21-04": ["P23-09", /^改期/],
    "P21-17": ["P21-04", /^保存改期$/],
    "P09-06": ["P09-14", /^返回上一步$/],
    "P09-07": ["P09-14", /添加动作/],
    "P09-14": ["P23-01", /^补录训练$/],
    "P10-01": ["P21-11", /^查看第 1 天.*已完成/],
    "P10-02": ["P10-01", /^编辑$/],
    "P10-03": ["P10-01", /^删除训练$/],
    "P23-07": ["P23-01", /^年$/],
    "P23-04": ["P23-01", /^统计$/],
    "P23-08": ["P23-04", /^年$/],
    "P23-05": ["P23-04", /^记录下一次$/],
    "P23-06": ["P21-09", /^偏好与设置$/],
    "P24-02": ["P23-06", /^训练提醒/],
    "P24-03": ["P23-06", /^数据与帮助$/],
    "P24-04": ["P23-06", /^默认组间休息/],
    "P24-05": ["P23-06", /^隐私政策$/],
    "P24-06": ["P23-06", /^用户协议$/],
  };
  const incomingByPage = new Map();
  for (const screen of screens.values()) {
    for (const edge of pageEdges(screen, p => p.node.disabled && p.id !== "P20-11" ? [] : p.routes)) {
      if (!incomingByPage.has(edge.d.page)) incomingByPage.set(edge.d.page, []);
      incomingByPage.get(edge.d.page).push(edge);
    }
  }
  const mainByPage = new Map();
  for (const [id, entries] of incomingByPage) {
    const [source, label] = preferredEntries[id] || [];
    const preferred = entries.find(({p,members}) => p.id === source &&
      (!label || members.some(member => label.test(member.label))));
    const forward = entries.filter(({p}) => !usesReviewOrigin(p.id,p.label));
    const candidates = forward.length ? forward : entries;
    const entry = preferred || candidates.find(({p}) => screens.get(p.id).card.nextElementSibling === screens.get(id).card)
      || candidates[0];
    mainByPage.set(id, preferred && label ? {...entry, p:entry.members.find(p => label.test(p.label)),
      members:entry.members.filter(p => label.test(p.label))} : entry);
  }
  const overviewEntries = [...mainByPage.values()];
  for (const [from, to, matches] of [
    ["P21-14","P21-08", ({d}) => d.via === "取消当前选择"],
    ["P07-01","P21-08", ({p}) => p.label === "替换动作"],
    ["P09-07","P21-07", ({p}) => p.label === "查看动作教程"],
  ]) {
    const entry = incomingByPage.get(to)?.find(edge => edge.p.id === from && matches(edge));
    if (entry) overviewEntries.push(entry);
  }

  function draw() {
    lines.replaceChildren();
    if (!prefs.wires || root.hidden) return;
    if (!selected && !focusedPorts && scope.value === "selection") return;
    const a = rect(viewport), w = a.width, h = a.height;
    const bounds = new Map();
    function screenBox(id) {
      if (!bounds.has(id)) bounds.set(id, rect(screens.get(id).host));
      return bounds.get(id);
    }
    // Wire hit areas are limited to the gaps between phones so the controls stay clickable.
    let gutters = `M0 0H${w}V${h}H0Z`;
    for (const id of screens.keys()) {
      const r = screenBox(id);
      const left = Math.max(0,r.left - a.left), right = Math.min(w,r.right - a.left);
      const top = Math.max(0,r.top - a.top), bottom = Math.min(h,r.bottom - a.top);
      if (left < right && top < bottom) gutters += `M${left} ${top}H${right}V${bottom}H${left}Z`;
    }
    $("#flow-gutters path").setAttribute("d",gutters);
    const inView = ({p,d}) => [p.id,d.page].some(id => {
      const r = screenBox(id);
      return r.right >= a.left && r.left <= a.right && r.bottom >= a.top && r.top <= a.bottom;
    });
    const custom = Object.keys(prefs.links).flatMap(key => {
      const p = ports.get(key);
      return p && canUsePort(screens.get(p.id), p.node)
        ? routes(p).filter(d => d === prefs.links[key] && (d.page !== p.id || d.key))
          .map(d => ({p,d,members:[p]}))
        : [];
    });
    const incoming = focusedPorts && mainByPage.get(focus);
    const entries = selected
      ? (selectedDestination ? [selectedDestination] : routes(selected)).map(d => ({p:selected,d,members:[selected]}))
      : focusedPorts
        ? [...focusedPorts, ...(incoming ? [{...incoming,incoming:true}] : [])]
        : scope.value === "all"
          ? [...screens.values()].flatMap(screen => pageEdges(screen))
          : [...overviewEntries,...custom].filter(inView);
    const paths = [], drawn = new Set();
    for (const entry of entries) {
      const {d} = entry;
      let p = entry.p;
      if (!d.page || (d.page === p.id && !d.key) || !canUsePort(screens.get(p.id), p.node)) continue;
      const key = edgeKey(p,d);
      if (drawn.has(key)) continue;
      let r = box(p);
      for (const member of entry.members) {
        if (r) break;
        const visible = box(member);
        if (visible) { p = member; r = visible; }
      }
      const from = screenBox(p.id);
      if (!r) {
        // Keep the real origin identifiable when it is clipped inside its phone.
        const b = rect(p.node);
        const edge = b.top < from.top + from.height / 2 ? from.top + 30 * z : from.bottom - 30 * z;
        r = {left:from.left,right:from.right,top:edge,bottom:edge};
      }
      const remote = ports.get(d.key);
      const to = screenBox(d.page);
      const sameColumn = Math.abs(to.left - from.left) < from.width / 2;
      const nearby = Math.abs(to.top - from.top) < 3 * z &&
        Math.abs(to.left - from.left) < from.width + 166 * z;
      const pair = p.node.closest(".cycle-footer");
      const headerBack = /^返回(?:上一步|四周计划)?$/.test(p.label) &&
        p.node.matches(".cycle-header .iconbtn,.back");
      const side = headerBack ? -1
        : nearby || sameColumn ? (to.left >= from.left ? 1 : -1)
        : pair?.children.length === 2 && p.node.parentElement === pair
          ? (p.node === pair.firstElementChild ? -1 : 1)
          : (to.left >= from.left ? 1 : -1);
      const start = point(r, a, side < 0);
      if (p.node.matches(".movement-main,.exercise-result-detail") && side > 0) start[0] -= 18 * z;
      if (p.node.classList.contains("movement-main") && side > 0) start[1] = r.top - a.top + 12 * z;
      if (nearby && d.via === "取消当前选择") start[1] += 9 * z;
      const remoteBox = remote && box(remote);
      const end = point(remoteBox || to, a, sameColumn ? side < 0 : side > 0);
      if (!remoteBox) {
        const pad = 10 * z;
        end[1] = clamp(start[1], to.top - a.top + pad, to.bottom - a.top - pad);
      }
      const lane = (paths.length % 5) * 5 * z;
      const crossesSource = headerBack && to.left > from.left;
      const path = routeFor(start, end, from, to, a, side, nearby && !crossesSource,sameColumn,remoteBox,lane);
      drawn.add(key);
      const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
      group.dataset.source = p.key;
      group.dataset.direction = entry.incoming ? "in" : "out";
      if (selectedDestination) group.dataset.selected = "true";
      group.dataset.target = d.page;
      const weight = selectedDestination ? 2.6 : selected ? 2.2 : clamp(3.2 * z, 0.9, 1.7);
      const dot = selected ? 4 : clamp(7 * z, 1.6, 4);
      const event = p.node === reviewEventAnchor(p.id, screens.get(p.id).tree);
      group.innerHTML =
        '<path class="hit" clip-path="url(#flow-gutters)" fill="none" stroke="transparent" stroke-width="9" d="' + path +
        '"/><path fill="none" stroke="#ff781e" stroke-width="' + weight +
        (event ? '" stroke-dasharray="4 3' : '') +
        '" marker-end="url(#flow-tip)" d="' + path +
        '"/><circle cx="' + start[0] + '" cy="' + start[1] + '" r="' + dot +
        '" fill="#ff781e" stroke="white" stroke-width="' + Math.min(1.5,dot * 0.4) + '"/>';
      const caption = document.createElementNS(group.namespaceURI,"title");
      caption.textContent = p.id + " · " + p.label + " → " + d.page + " " + title(d.page)
        + (d.via ? " · " + d.via : "");
      group.prepend(caption);
      group.querySelector(".hit").addEventListener("click", () => choose(p, p.id, d));
      paths.push(group);
    }
    lines.append(...paths);
  }
  function button(label, fn, cls = "") {
    const b = el("button", cls);
    b.textContent = label;
    b.onclick = fn;
    note.append(b);
  }
  function caption(text) {
    const label = el("span", "");
    label.textContent = label.title = text;
    note.append(label);
  }
  function choose(p, id = "", destination = null) {
    selected?.node.classList.remove("outgoing");
    selected = p;
    selectedDestination = destination;
    focus = id;
    collectLinks(id);
    for (const s of screens.values())
      s.card.classList.remove("flow-focus", "flow-target");
    for (const link of pageMap.querySelectorAll("a"))
      link.classList.toggle("located", link.dataset.screenId === id);
    if (focus) screens.get(id).card.classList.add("flow-focus");
    note.replaceChildren();
    const outcomes = p ? (destination ? [destination] : routes(p)) : [];
    const showDetails = prefs.wires && p && (outcomes.length || prefs.links[p.key]);
    note.hidden = !editing && !showDetails;
    connect.setAttribute("aria-pressed", String(editing));
    viewport.classList.toggle("linking", editing);
    wires.setAttribute("aria-pressed", String(prefs.wires));
    if (p && (editing || showDetails)) p.node.classList.add("outgoing");
    if (editing) {
      caption(
        p
          ? "已选「" + p.label + "」 · 再点目标页面或控件"
          : "点击起点按钮或卡片，再点目标页面或控件",
      );
      button("取消", clear);
    } else if (showDetails) {
      caption(p.id + " · " + p.label);
      for (const d of outcomes) {
        if (!d.page) {
          caption([d.via, d.action].filter(Boolean).join(" · "));
          continue;
        }
        screens.get(d.page).card.classList.add("flow-target");
        const target = ports.get(d.key);
        const label = [d.page + " " + title(d.page), target?.label, d.via].filter(Boolean).join(" · ");
        button("→ " + label, () => followEdge(p,d), "flow-goto");
        note.lastChild.title = label;
      }
      if (prefs.links[p.key])
        button("恢复默认连线", () => {
          delete prefs.links[p.key];
          save();
          choose(p, id);
        });
      button("×", clear);
      note.lastChild.setAttribute("aria-label", "关闭连线详情");
    }
    render();
  }
  function clear() {
    editing = false;
    pending = null;
    returnOrigins.clear();
    choose(null);
  }
  function toggleWires() {
    prefs.wires = !prefs.wires;
    if (editing) clear();
    else choose(selected, focus, selectedDestination);
  }
  wires.onclick = toggleWires;
  connect.onclick = () => {
    if (editing) return clear();
    editing = true;
    prefs.wires = true;
    pending = selected;
    choose(selected, focus);
  };
  $("#flow-menu").onclick = () => {
    fold = !fold;
    document.body.classList.toggle("flow-fold", fold);
    render();
  };
  $("#flow-plus").onclick = () => zoomFromCenter(z * zoomStep);
  $("#flow-minus").onclick = () => zoomFromCenter(z / zoomStep);
  $("#flow-percent").onclick = () => zoomFromCenter(1);
  $("#flow-fit").onclick = fit;
  $("#flow-reset").onclick = reset;
  function pick(e) {
    const chain = e.composedPath(),
      p = chain.map((n) => byNode.get(n)).find(Boolean);
    const card = chain.find((n) => n.classList?.contains("screen-card"));
    const id = card?.id.slice(7);
    if (editing) {
      if (!pending) {
        if (p) {
          pending = p;
          choose(p, id);
        }
        return;
      }
      if (!id || pending === p) return;
      prefs.links[pending.key] = { page: id, key: p?.key, via: "手动连接", sourceLabel:pending.label };
      save();
      const start = pending;
      editing = false;
      pending = null;
      choose(start, start.id);
      return;
    }
    if (!id) {
      clear();
      return;
    }
    if (z < minPreviewScale) {
      const showPort = !!p && prefs.wires;
      locate(id, undefined, showPort);
      if (showPort) choose(p, id);
      return;
    }
    if (!prefs.wires) {
      choose(null, id);
      return;
    }
    choose(p || null, id);
  }
  const pointers = new Map();
  let drag = null,
    blockClick = false,
    space = false;
  const pair = () => {
    const [a, b] = [...pointers.values()];
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      d: Math.hypot(a.x - b.x, a.y - b.y),
    };
  };
  // Each fixed-size phone owns its scroll, including when the pointer is over
  // a fixed footer or a wire. A sheet takes precedence over the page behind it.
  function previewScroll(e) {
    const path = e.composedPath();
    let host = path.find((n) => n.classList?.contains("source-preview"));
    if (!host && e.target.closest(".hit")) {
      host = document
        .elementsFromPoint(e.clientX, e.clientY)
        .find((n) => n.classList.contains("source-preview"));
    }
    if (!host) return null;
    const tree = host.shadowRoot;
    const panel = tree.querySelector('.sheet, [aria-modal="true"]');
    const canScroll = (n) =>
      n instanceof HTMLElement &&
      n.scrollHeight > n.clientHeight &&
      /^(auto|scroll)$/.test(getComputedStyle(n).overflowY);
    const inner = path.find(
      (n) => canScroll(n) && (!panel || panel.contains(n)),
    );
    const region = panel?.querySelector(".library-panel-content") || panel || tree.querySelector(".screen");
    const strip = path.find(n => n instanceof HTMLElement &&
      n.matches(".cycle-movement-strip,.official-category-tabs") && n.scrollWidth > n.clientWidth);
    return { node: inner || (canScroll(region) ? region : null), strip };
  }
  viewport.addEventListener("pointerdown", (e) => {
    if (e.button > 1 || e.target.closest("a,.hit")) return;
    viewport.setPointerCapture(e.pointerId);
    const a = rect(viewport);
    pointers.set(e.pointerId, { x: e.clientX - a.left, y: e.clientY - a.top });
    if (pointers.size === 2) {
      drag = null;
      blockClick = true;
      viewport.setPointerCapture(e.pointerId);
      return;
    }
    blockClick = false;
    const preview = !space && e.button === 0 ? previewScroll(e) : null;
    drag = {
      preview,
      top: preview?.node?.scrollTop || 0,
      left: preview?.strip?.scrollLeft || 0,
      x: e.clientX,
      y: e.clientY,
      pan: [x, y],
      canPan: space || e.button === 1 || !e.target.closest(".screen-card"),
      origin: e.composedPath(),
    };
    e.preventDefault();
  });
  viewport.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    const a = rect(viewport),
      prev = pointers.size === 2 && pair();
    pointers.set(e.pointerId, { x: e.clientX - a.left, y: e.clientY - a.top });
    if (prev) {
      const now = pair();
      x += now.x - prev.x;
      y += now.y - prev.y;
      zoom((z * now.d) / Math.max(1, prev.d), now.x, now.y);
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!blockClick && Math.hypot(dx, dy) < 4) return;
    blockClick = true;
    viewport.setPointerCapture(e.pointerId);
    if (drag.preview) {
      if (drag.preview.strip && Math.abs(dx) > Math.abs(dy)) drag.preview.strip.scrollLeft = drag.left - dx / z;
      else if (drag.preview.node) drag.preview.node.scrollTop = drag.top - dy / z;
      return;
    }
    if (!drag.canPan) return;
    viewport.classList.add("dragging");
    x = drag.pan[0] + dx;
    y = drag.pan[1] + dy;
    scheduleTransform();
  });
  function up(e) {
    if (!pointers.delete(e.pointerId)) return;
    if (drag && !blockClick && e.type === "pointerup")
      pick({ composedPath: () => drag.origin });
    drag = null;
    viewport.classList.remove("dragging");
  }
  window.addEventListener("pointerup", up, true);
  window.addEventListener("pointercancel", up, true);
  viewport.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("a,.hit")) return;
      e.preventDefault();
      if (!e.detail) pick(e);
    },
    true,
  );
  viewport.addEventListener("dblclick", (e) => {
    const card = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest(".screen-card");
    if (card && !editing && !blockClick) navigateToScreen(card.id.slice(7));
  });
  viewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const forceZoom = e.ctrlKey || e.metaKey;
      const horizontal = !forceZoom && (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY));
      // Keep a continuous overview zoom on the canvas even as a phone grows under the pointer.
      const zoomingFromOverview = !horizontal && (z < minPreviewScale || (
        overviewWheel && e.timeStamp - overviewWheel.time < 200 &&
        Math.hypot(e.clientX - overviewWheel.x, e.clientY - overviewWheel.y) < 4
      ));
      overviewWheel = zoomingFromOverview ? {time:e.timeStamp,x:e.clientX,y:e.clientY} : null;
      const preview = (horizontal || z >= minPreviewScale) && !forceZoom && !zoomingFromOverview && !space && previewScroll(e);
      if (preview?.strip && horizontal) {
        preview.strip.scrollLeft += (e.deltaX || e.deltaY) / z;
        return;
      }
      if (preview && z >= minPreviewScale) {
        const scroller = preview.node;
        if (scroller) {
          const delta = e.deltaY || (e.shiftKey ? e.deltaX : 0);
          const unit =
            e.deltaMode === 1
              ? 16
              : e.deltaMode === 2
                ? scroller.clientHeight
                : 1 / z;
          scroller.scrollTop += delta * unit;
        }
        // At either end of a page, don't pass residual scroll to the canvas.
        return;
      }
      const a = rect(viewport);
      if (horizontal) {
        x -= e.deltaX || e.deltaY;
        y -= e.shiftKey ? 0 : e.deltaY;
        scheduleTransform();
        return;
      }
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1);
      zoom(
        z *
          Math.exp(-clamp(delta * (forceZoom ? 0.009 : 0.0045), -0.54, 0.54)),
        e.clientX - a.left,
        e.clientY - a.top,
      );
    },
    { passive: false },
  );
  window.addEventListener("keydown", (e) => {
    if (root.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") clear();
    if (e.code === "Space" && e.target === document.body) {
      space = true;
      e.preventDefault();
    }
    if (e.key === "=" || e.key === "+") zoomFromCenter(z * zoomStep);
    if (e.key === "-") zoomFromCenter(z / zoomStep);
    if (e.key === "0") reset();
    if (e.key === "1") fit();
    if (e.key.toLowerCase() === "l") toggleWires();
  });
  window.addEventListener("keyup", () => (space = false));
  new ResizeObserver(render).observe(viewport);
  window.flowCanvas = {
    locate,
    locateGroup,
    enter() {
      document.body.classList.add("flow-active");
      document.body.classList.toggle("flow-fold", fold);
      if (!started) {
        started = true;
        const camera = savedView?.camera;
        if (camera && [camera.x,camera.y,camera.z].every(Number.isFinite) && camera.z === safeScale(camera.z)) {
          ({x, y, z} = camera);
          atOverview = false;
          transform();
        } else fit();
      } else render();
    },
    exit() {
      document.body.classList.remove("flow-active", "flow-fold");
      if (/^#all(?:-G\d{2})?$/.test(location.hash))
        history.replaceState(null, "", location.pathname + location.search);
    },
  };
})();
