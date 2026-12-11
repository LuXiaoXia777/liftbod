const navigationModules = [
  {
    name:"训练", target:"#group-2",
    features:[
      ["四周训练计划", [["当前计划","P21-01"],["计划设置","P20-16"]]],
      ["场次与进度", [["场次详情","P21-10"],["本轮打卡","P21-18"]]],
    ],
  },
  {
    name:"发现", target:"#group-3",
    features:[
      ["官方计划", [["浏览与筛选","P22-01"],["查看详情与加入","P22-02"]]],
      ["我的计划", [["已加入及个人计划","P22-07"],["新建个人计划","P22-10"],["编辑个人计划","P22-15"]]],
    ],
  },
  {
    name:"日历", target:"#group-4",
    features:[
      ["日历", [["月历","P23-01"],["年历","P23-07"],["训练记录","P10-01"],["补录训练","P09-14"],["查看安排","P23-09"]]],
      ["统计", [["月度趋势","P23-04"],["年度趋势","P23-08"],["身体指标","P23-05"]]],
    ],
  },
];

const sharedCapabilities = [
  {
    name:"AI 定制计划", target:"#group-1",
    description:"初次定制、调整计划和制定下一轮时使用。",
    links:[["定制问卷","P20-11"],["预览与采用","P20-06"]],
  },
  {
    name:"训练执行", target:"#group-6",
    description:"从训练计划、发现或日历开练，进入同一套训练界面。",
    links:[["逐组记录","P07-01"],["计时与休息","P07-03"],["最小化与恢复","P07-14"],["训练总结","P08-01"]],
  },
  {
    name:"动作库与教程", target:"#P22-12",
    description:"练前准备、训练中换动作和编辑个人计划共用。",
    links:[["替换动作","P21-08"],["动作详情与示范","P21-07"]],
  },
  {
    name:"设置", target:"#group-5",
    description:"从训练或日历打开设置，管理训练和本地数据，查看协议。",
    links:[["默认组间休息","P24-04"],["训练提醒","P24-02"],["记录身体指标","P23-05"],["数据与帮助","P24-03"],["隐私政策","P24-05"],["用户协议","P24-06"]],
  },
  {
    name:"会员", target:"#group-7",
    description:"从设置中的 Liftbod Pro 入口或受限官方训练进入。",
    links:[["Liftbod Pro","P14-01"]],
  },
];

const architectureDataFlows = [
  {
    inputs:[["采用四周计划","P20-06"],["调整训练日期","P21-04"]],
    data:"当前计划与待练安排",
    outputs:[["训练 · 四周计划","P21-01"],["日历 · 待练日期","P23-02"]],
  },
  {
    inputs:[["完成并保存训练","P07-16"],["补录训练","P09-14"]],
    data:"实际训练记录",
    outputs:[["日历 · 训练记录","P10-01"],["统计 · 训练与动作趋势","P23-04"]],
  },
  {
    inputs:[["保存身体测量","P23-05"]],
    data:"按日期记录的身体指标",
    outputs:[["统计 · 身体变化","P23-04"]],
  },
];

function architectureLinks(items) {
  const list = el("ul","architecture-links");
  for (const [label,id] of items) {
    const item = el("li","");
    item.append(link("#"+id,label));
    list.append(item);
  }
  return list;
}

function architectureView() {
  const section = el("section","board-section");
  section.id = "board-architecture";
  const heading = el("header","architecture-heading");
  heading.append(el("h2","board-title","功能架构图"),link("#flows","查看总功能流程图","architecture-flow-link"));
  section.append(heading);

  function band(title,id,content) {
    const group = el("section","architecture-band");
    const label = el("h3","",title);
    label.id = id;
    group.setAttribute("aria-labelledby",id);
    group.append(label,content);
    section.append(group);
  }
  function moduleCard({name,target}) {
    const card = el("li","architecture-card");
    const title = el("h4","");
    title.append(link(target,name,"module"));
    card.append(title);
    return card;
  }

  const navigation = el("ul","architecture-grid");
  for (const module of navigationModules) {
    const card = moduleCard(module);
    for (const [name,items] of module.features) {
      const feature = el("section","architecture-feature");
      feature.append(el("h5","",name),architectureLinks(items));
      card.append(feature);
    }
    navigation.append(card);
  }
  band("底部导航","architecture-navigation",navigation);

  const shared = el("ul","architecture-grid shared");
  for (const capability of sharedCapabilities) {
    const card = moduleCard(capability);
    card.append(el("p","",capability.description),architectureLinks(capability.links));
    shared.append(card);
  }
  band("共用功能","architecture-shared",shared);

  const table = el("table","architecture-data");
  table.setAttribute("aria-labelledby","architecture-data-flow");
  const head = table.createTHead().insertRow();
  for (const label of ["触发操作","写入的数据","可查看的位置"]) {
    const cell = el("th","",label);
    cell.scope = "col";
    head.append(cell);
  }
  const body = table.createTBody();
  for (const {inputs,data,outputs} of architectureDataFlows) {
    const row = body.insertRow();
    row.insertCell().append(architectureLinks(inputs));
    row.insertCell().textContent = data;
    row.insertCell().append(architectureLinks(outputs));
  }
  band("数据流向","architecture-data-flow",table);
  return section;
}

const STRIP_WIDTH = 764;
const NODE_WIDTH = 196;
const NODE_HEIGHT = 80;
const INPUT_SLANT = 24;
const COLUMN_STEP = 244;
const ROW_STEP = 146;
const SIDE_PADDING = 40;
const TOP_PADDING = 28;

const flowModules = [
  {
    id:"plan", title:"AI 定制计划",
    rows:[
      [null,["intake","首次使用引导","P20-11","start"]],
      [null,["generate","生成四周计划","P20-10"]],
      [null,["generated","生成成功？",null,"decision"]],
      [null,["preview","预览四周计划","P20-06"],["planError","生成失败\n答案保留","P20-07","error"]],
      [["previewDay","查看单日场次详情","P20-17"],["adoptPlan","采用并写入排期","P20-06","result"],["retryPlan","重试生成","@generate"]],
      [["settings","调整计划设置","P20-16","input"],["openPlan","打开四周计划","@home"],["intakeAnswers","回到引导改答案","@intake"]],
      [["generateAgain","重新生成预览","@generate"]],
    ],
    edges:[
      ["intake","generate"],["generate","generated"],
      ["generated","preview","成功"],["preview","adoptPlan","采用"],["adoptPlan","openPlan"],
      ["generated","planError","失败","error"],["planError","retryPlan","重试","branch"],
      ["planError","intakeAnswers","修改首次答案","branch"],
      ["preview","previewDay","点训练卡","branch"],["previewDay","preview","返回","branch"],
      ["planError","settings","编辑后重试","branch"],
      ["settings","generateAgain"],
    ],
  },
  {
    id:"home", title:"训练 Tab",
    rows:[
      [null,["home","查看四周安排","P21-01","start"]],
      [["openSettings","编辑并重新生成","@settings"],["session","查看单日场次详情","P21-10"],["openCompleted","查看日历训练记录","@record"]],
      [["actionDetail","查看动作示范","P21-07"],["startSession","开始训练","@workout"],["exerciseLibrary","替换动作","P21-08","input"]],
      [null,["weekAdvance","未练场次标为未完成\n下一周按排期开始","P21-21","result"]],
      [["expiredSession","回看未完成场次","P21-22"],["newWeekWorkout","开始新一周训练","@workout"],["cycleIncomplete","本轮结束\n有训练日未完成","P21-20","result"]],
      [null,null,["nextAfterIncomplete","制定下一轮训练计划","@settings"]],
    ],
    edges:[
      ["home","session"],["session","startSession"],
      ["home","startSession","直接开始","branch"],["home","openSettings","编辑","branch"],
      ["home","openCompleted","点已完成场次","handoff"],
      ["session","actionDetail","点动作","branch"],["actionDetail","session","返回","branch"],
      ["session","exerciseLibrary","换动作","branch"],["exerciseLibrary","session","确认或取消","branch"],
      ["home","weekAdvance","训练周到期","branch"],
      ["weekAdvance","newWeekWorkout"],["weekAdvance","expiredSession","点未完成场次","branch"],
      ["weekAdvance","cycleIncomplete","第 4 周到期","branch"],["cycleIncomplete","nextAfterIncomplete"],
    ],
  },
  {
    id:"workout", title:"训练中",
    rows:[
      [null,["workout","计时、记录训练组","P07-01","start"]],
      [["swap","训练中换动作","P07-19","input"],["done","规定组已完成？",null,"decision"],["minimized","最小化，保留当前训练","P07-14"]],
      [["unfinished","训练未完成","P07-13"],["save","确认结束并保存","P07-16"],["resume","回到当前训练","@workout"]],
      [["exit","丢弃本次数据\n返回来源页",null,"end"],["saved","保存成功？",null,"decision"]],
      [null,["summary","查看整页训练总结","P08-01","result"],["saveError","保存失败\n本次数据暂存","P08-08","error"]],
      [["workoutRecord","返回日历","@calendar"],["afterWorkout","AI 四周都练完？",null,"decision"]],
      [["next","训练 Tab · 下一场","@home"],["cycleFinish","全部训练日已打卡\n可填写结训体重","P21-18","result"]],
      [null,["nextCycle","制定下一轮训练计划","@settings"]],
    ],
    edges:[
      ["workout","done","结束"],["done","save","是"],["save","saved"],["saved","summary","成功"],["summary","afterWorkout","AI"],
      ["workout","swap","换动作","branch"],["swap","workout","返回","branch"],
      ["workout","minimized","最小化","branch"],["minimized","resume","点返回训练","branch"],
      ["done","unfinished","否","branch"],["unfinished","workout","继续练","branch"],["unfinished","exit","退出训练","branch"],
      ["save","workout","取消结束","branch"],["saved","saveError","失败","error"],
      ["saveError","save","重试","branch"],["saveError","resume","返回训练","branch"],
      ["summary","workoutRecord","官方或临时训练","handoff"],
      ["afterWorkout","cycleFinish","是"],["afterWorkout","next","否","branch"],["cycleFinish","nextCycle","下一轮"],
    ],
  },
  {
    id:"discover", title:"发现与我的计划",
    rows:[
      [null,["discover","按部位浏览官方训练","P22-01","start"]],
      [["officialDetail","查看官方训练详情","P22-02"],null,["discoverMine","我的计划","P22-07"]],
      [["entitled","可开练？",null,"decision"],["officialJoin","加入我的计划","P22-09"],["personalCreate","新建个人计划","P22-10"]],
      [["member","查看 Pro 权益","@membership"],["officialWorkout","开始本次训练","@workout"],["personalMovements","选择训练动作","P22-11","input"]],
      [null,["officialCalendar","保存后查看日历记录","@record","result"],["personalSave","保存并回到我的计划","P22-07","result"]],
    ],
    edges:[
      ["discover","officialDetail","点卡片"],["officialDetail","entitled"],
      ["discover","discoverMine","切换"],["officialDetail","officialJoin","加入","branch"],
      ["officialJoin","discoverMine","查看已加入","branch"],
      ["entitled","officialWorkout","已解锁","handoff"],["entitled","member","需 Pro","handoff"],
      ["officialWorkout","officialCalendar","完成并保存","handoff"],
      ["discoverMine","officialWorkout","卡片开练","handoff"],
      ["discoverMine","personalCreate","新建"],["personalCreate","personalMovements","添加动作"],
      ["personalMovements","personalSave","命名后保存"],
    ],
  },
  {
    id:"calendar", title:"日历与统计",
    rows:[
      [null,["calendar","按月或按年浏览日历","P23-01","start"]],
      [["record","查看训练记录","P10-01","result"],["calendarSchedule","查看训练安排","P23-09"],["calendarSession","打开单日场次详情","@session"]],
      [["trends","查看月度或年度折线","P23-04"],["reschedule","选择改期日期和作用范围","P21-04","input"]],
      [["measure","录入身体指标","P23-05","input"],["hasSession","同日已有场次？",null,"decision"],["calendarSummary","全部训练日已打卡","@cycleFinish"]],
      [["validMeasure","数据有效？",null,"decision"],["confirmDate","确认同日安排","P21-17"],["calendarCycleEnd","周期到期\n有未完成场次","@cycleIncomplete"]],
      [["trendResult","保存并更新趋势","P23-04","result"],["fixMeasure","修改测量数据","P23-05","error"],["updatedDate","更新并定位新日期","P23-02","result"]],
    ],
    edges:[
      ["calendar","calendarSchedule","查看安排"],["calendarSchedule","reschedule","改期"],["reschedule","hasSession"],["hasSession","confirmDate","有"],["confirmDate","updatedDate"],
      ["hasSession","updatedDate","无","branch"],
      ["calendar","record","点记录"],["calendarSchedule","calendarSession","点待练场次","handoff"],
      ["calendar","trends","切换到统计","branch"],
      ["trends","measure"],["measure","validMeasure"],["validMeasure","trendResult","有效"],
      ["validMeasure","fixMeasure","需修正","error"],["fixMeasure","measure","重新提交","branch"],
      ["trends","calendarSummary","全部打卡","handoff"],["trends","calendarCycleEnd","周期到期","handoff"],
    ],
  },
  {
    id:"settings", title:"设置",
    rows:[
      [null,["preferences","打开设置","P23-06","start"]],
      [["trainingPrefs","调整训练偏好","P20-11"],["reminders","训练提醒","P24-02"],["localData","数据与帮助","P24-03"]],
      [["defaultRest","设置组间休息","P24-04","input"],["settingsMeasure","记录身体指标","P23-05","input"]],
      [["privacyPolicy","隐私政策","P24-05"],null,["termsOfUse","用户协议","P24-06"]],
    ],
    edges:[
      ["preferences","trainingPrefs"],["preferences","reminders"],["preferences","localData"],
      ["preferences","defaultRest"],["preferences","settingsMeasure"],
      ["preferences","privacyPolicy"],["preferences","termsOfUse"],
    ],
  },
  {
    id:"membership", title:"会员",
    rows:[
      [null,["membership","Liftbod Pro","P14-01","start"]],
    ],
    edges:[],
  },
];

const nodeShapes = {start:"terminal",end:"terminal",decision:"decision",input:"input",jump:"subprocess"};
const flowLegend = [
  ["start","开始／结束"],["step","步骤／结果"],["decision","条件判断"],
  ["input","输入／选择"],["jump","跳转到其他流程"],
];
const flowLocations = new Map(flowModules.flatMap(module => module.rows
  .flat().filter(Boolean).map(([id]) => [id,module.id])));

function svgNode(tag, attributes = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg",tag);
  for (const [name,value] of Object.entries(attributes)) node.setAttribute(name,value);
  return node;
}
function flowView() {
  const section = el("section","board-section flow-panel");
  section.id = "board-flows";
  const header = el("div","flow-heading");
  header.append(el("h2","board-title","总功能流程图"));
  const legend = el("ul","process-legend");
  for (const [kind,label] of flowLegend) {
    const item = el("li");
    const swatch = el("span","process-mark process-swatch");
    swatch.dataset.kind = kind;
    swatch.dataset.shape = nodeShapes[kind] || "step";
    swatch.setAttribute("aria-hidden","true");
    item.append(swatch,el("span","",label));
    legend.append(item);
  }
  header.append(legend);
  const modules = el("div","flow-modules");
  for (const module of flowModules) modules.append(flowModuleView(module));
  section.append(header,modules);
  return section;
}

function flowModuleView(module) {
  const section = el("section","flow-module");
  section.id = "flow-module-"+module.id;
  section.dataset.module = module.id;
  section.append(el("h3","route-name",module.title));
  const surface = el("div","flow-surface");
  const height = TOP_PADDING + (module.rows.length-1)*ROW_STEP + NODE_HEIGHT + 24;
  Object.assign(surface.style,{width:STRIP_WIDTH+"px",height:height+"px"});
  const svg = svgNode("svg",{class:"process-wires",viewBox:`0 0 ${STRIP_WIDTH} ${height}`,"aria-hidden":"true"});
  const defs = svgNode("defs");
  for (const kind of ["main","branch","handoff","error"]) {
    const marker = svgNode("marker",{id:`arrow-${module.id}-${kind}`,
      viewBox:"0 0 9 9",refX:8.3,refY:4.5,markerWidth:8,markerHeight:8,markerUnits:"userSpaceOnUse",orient:"auto"});
    marker.append(svgNode("path",{d:"M0 0L9 4.5L0 9Z",class:"marker-"+kind}));
    defs.append(marker);
  }
  svg.append(defs);
  const labels = el("div","process-labels");
  surface.append(svg,labels);
  const locations = new Map();
  function at(node,x,y) {
    Object.assign(node.style,{left:x+"px",top:y+"px"});
    return node;
  }
  module.rows.forEach((row,r) => row.forEach((data,c) => {
    if (!data) return;
    const [id,title,destination,type = "step"] = data;
    const x = SIDE_PADDING + c * COLUMN_STEP, y = TOP_PADDING + r * ROW_STEP;
    const target = destination?.startsWith("@") ? destination.slice(1) : null;
    const kind = target ? "jump" : type;
    const shape = nodeShapes[kind] || "step";
    const sideInset = shape === "input" ? INPUT_SLANT/2 : 0;
    locations.set(id,{x,y,row:r,column:c,sideInset});
    const className = "process-mark process-node";
    const node = destination ? link(target ? "#flow-node/"+target : "#"+destination,"",className) : el("div",className);
    node.id = "flow-node-"+id;
    node.dataset.node = id;
    node.dataset.level = r;
    node.dataset.kind = kind;
    node.dataset.shape = shape;
    if (shape === "input") node.style.setProperty("--shape-slant",INPUT_SLANT+"px");
    if (target) {
      node.dataset.target = target;
      if (flowLocations.get(target) === module.id) node.title = "定位至本模块的对应步骤";
      else node.title = "定位至"+flowModules.find(item=>item.id===flowLocations.get(target)).title;
    }
    node.append(el("span","process-node-text",title));
    if (target) {
      const arrow = el("span","process-jump-arrow","↗");
      arrow.setAttribute("aria-hidden","true");
      node.append(arrow);
    }
    Object.assign(node.style,{width:NODE_WIDTH+"px",height:NODE_HEIGHT+"px"});
    surface.append(at(node,x,y));
  }));

  const lanes = [16, 28, ...[0,1].flatMap(column => {
    const right = SIDE_PADDING + column * COLUMN_STEP + NODE_WIDTH;
    return [right+14,right+32];
  }), STRIP_WIDTH-28, STRIP_WIDTH-16].map(x => ({x,spans:[]}));
  function route(from,to) {
    const a = locations.get(from), b = locations.get(to);
    const ax = a.x+NODE_WIDTH/2, bx = b.x+NODE_WIDTH/2;
    if (a.row === b.row) {
      const y = a.y+NODE_HEIGHT/2;
      return a.column < b.column
        ? [[a.x+NODE_WIDTH-a.sideInset,y],[b.x+b.sideInset,y]]
        : [[a.x+a.sideInset,y],[b.x+NODE_WIDTH-b.sideInset,y]];
    }
    const forward = b.row > a.row;
    const ay = forward ? a.y+NODE_HEIGHT : a.y;
    const by = forward ? b.y : b.y+NODE_HEIGHT;
    if (forward && b.row === a.row+1) {
      const middle = (ay+by)/2;
      return ax === bx ? [[ax,ay],[bx,by]] : [[ax,ay],[ax,middle],[bx,middle],[bx,by]];
    }
    if (!forward && a.row === b.row+1 && ax !== bx) {
      const offset = Math.sign(bx-ax)*26, middle = ay-17;
      return [[ax+offset,ay],[ax+offset,middle],[bx-offset,middle],[bx-offset,by]];
    }
    const startY = ay + (forward ? 16 : -16);
    const endY = by + (forward ? -16 : 16);
    const top = Math.min(startY,endY), bottom = Math.max(startY,endY);
    // Longer links and return arrows use the gutters between columns.
    const overlap = lane => lane.spans.reduce((sum,[lo,hi]) => sum+Math.max(0,Math.min(hi,bottom)-Math.max(lo,top)),0);
    const cost = lane => Math.abs(ax-lane.x)+Math.abs(bx-lane.x)+2*overlap(lane);
    const lane = lanes.reduce((best,item) => cost(item)<cost(best) ? item : best);
    lane.spans.push([top,bottom]);
    const offset = x => forward ? x : x+Math.sign(lane.x-x)*26;
    return [[offset(ax),ay],[offset(ax),startY],[lane.x,startY],[lane.x,endY],[offset(bx),endY],[offset(bx),by]];
  }
  const occupied = [...locations.values()].map(({x,y})=>[x-3,y-3,x+NODE_WIDTH+3,y+NODE_HEIGHT+3]);
  function labelPosition(text,points) {
    const halfWidth = (text.length*15+8)/2, halfHeight = 10;
    const options = [];
    for (const [i,[ax,ay]] of points.slice(0,-1).entries()) {
      const [bx,by] = points[i+1];
      if (ax===bx && ay===by) continue;
      const horizontal = ay===by;
      const length = horizontal ? Math.abs(bx-ax) : Math.abs(by-ay);
      if (length < 20) continue;
      for (const fraction of [.5,.32,.68,.17,.83]) {
        for (const side of horizontal ? [-1,1] : [1,-1]) {
          const x = ax+(bx-ax)*fraction+(horizontal ? 0 : side*(halfWidth+7));
          const y = ay+(by-ay)*fraction+(horizontal ? side*14 : 0);
          const box = [x-halfWidth,y-halfHeight,x+halfWidth,y+halfHeight];
          const weight = Math.min(length,horizontal ? 200 : 80) - Math.abs(fraction-.5)*30;
          options.push({x,y,box,weight});
        }
      }
    }
    options.sort((a,b)=>b.weight-a.weight);
    const {x,y,box} = options.find(({box:[l,t,r,b]})=> l>=0 && r<=STRIP_WIDTH && t>=0 && b<=height &&
      occupied.every(([ol,ot,or,ob])=>r<=ol || l>=or || b<=ot || t>=ob)) || options[0];
    occupied.push(box);
    return [x,y];
  }
  for (const [from,to,caption,requestedStyle] of module.edges) {
    const kind = requestedStyle || (surface.querySelector("#flow-node-"+to)?.dataset.kind === "jump" ? "handoff" : "main");
    const points = route(from,to);
    const path = svgNode("polyline",{
      points:points.map(point=>point.join(",")).join(" "),class:"process-line",
      "data-from":from,"data-to":to,"data-kind":kind,"marker-end":`url(#arrow-${module.id}-${kind})`,
    });
    if (caption) {
      path.dataset.condition = caption;
      const label = el("span","process-label",caption);
      label.dataset.kind = kind;
      labels.append(at(label,...labelPosition(caption,points)));
    }
    svg.append(path);
  }
  section.append(surface);
  return section;
}

function mountBoard() {
  const zoomStep = 1.35;
  const viewport = el("div","diagram-viewport");
  viewport.tabIndex = 0;
  viewport.setAttribute("aria-label","Liftbod 功能架构和总流程画板");
  const world = el("div","diagram-world");
  const structure = architectureView();
  const process = flowView();
  world.append(structure,process);
  viewport.append(world);
  const toolbar = el("div","board-tools");
  const zoomLabel = el("output","board-zoom");
  const instruction = el("span","board-instruction","拖动空白处平移，滚轮缩放，点节点查看原型");
  function tool(text,label,action) {
    const button = el("button","",text);
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.onclick = action;
    return button;
  }
  const picker = el("select","module-picker");
  picker.setAttribute("aria-label","定位功能模块");
  picker.append(new Option("定位功能模块",""),new Option("功能架构图","architecture"),new Option("总功能流程图","flows"));
  for (const module of flowModules) picker.append(new Option(module.title,module.id));
  picker.onchange = () => {
    const key = picker.value;
    if (!key) return;
    const route = key === "architecture" || key === "flows" ? "#"+key : "#flows/"+key;
    if (location.hash !== route) location.hash = route;
    else if (key === "architecture") focusArchitecture();
    else focusFlow(key === "flows" ? undefined : key);
  };
  toolbar.append(instruction,picker,
    tool("−","缩小画板",()=>zoom(scale/zoomStep)),zoomLabel,
    tool("+","放大画板",()=>zoom(scale*zoomStep)),tool("全览","全览画板",()=>fit()));
  app.replaceChildren(toolbar,viewport);

  let x = 0, y = 0, scale = 1, fitted = null, moved = false;
  const pointers = new Map();
  function draw() {
    world.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    viewport.style.backgroundPosition = `${x}px ${y}px`;
    const grid = 24 * scale * 2 ** Math.ceil(Math.log2(16/(24*scale)));
    viewport.style.backgroundSize = `${grid}px ${grid}px`;
    zoomLabel.textContent = `${Math.round(scale*100)}%`;
  }
  function fit(region = world) {
    if (region === world) {
      clearTarget();
      picker.value = "";
    }
    const margin = 48;
    const frame = world.getBoundingClientRect();
    const target = region.getBoundingClientRect();
    const top = (target.top-frame.top)/scale;
    const left = (target.left-frame.left)/scale;
    const height = (target.bottom-frame.top)/scale-top;
    const narrowArchitecture = region === structure && viewport.clientWidth <= 720;
    const heightFit = narrowArchitecture ? 1 : (viewport.clientHeight-margin)/height;
    scale = Math.max(.06,Math.min(1,(viewport.clientWidth-margin)/region.offsetWidth,heightFit));
    x = Math.max(margin/2,(viewport.clientWidth-region.offsetWidth*scale)/2)-left*scale;
    y = (region === world ? Math.max(margin/2,(viewport.clientHeight-height*scale)/2) : margin/2)-top*scale;
    fitted = region;
    draw();
  }
  function clearTarget() {
    process.querySelector(".process-target")?.classList.remove("process-target");
  }
  function focusArchitecture() {
    clearTarget();
    picker.value = "architecture";
    fit(structure);
  }
  function focusFlow(key) {
    clearTarget();
    const module = document.getElementById("flow-module-"+key);
    picker.value = module?.dataset.module || "flows";
    fit(module || process);
  }
  function focusNode(key) {
    const node = document.getElementById("flow-node-"+key);
    if (!node) return;
    const module = node.closest(".flow-module");
    focusFlow(module.dataset.module);
    node.classList.add("process-target");
    const view = viewport.getBoundingClientRect();
    const target = node.getBoundingClientRect();
    if (target.left < view.left || target.right > view.right) {
      x += (view.left+view.right-target.left-target.right)/2;
      fitted = false;
      draw();
    }
  }
  function zoom(next,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2) {
    const limited = Math.min(2.8,Math.max(.06,next));
    const ratio = limited/scale;
    x = cx-(cx-x)*ratio;
    y = cy-(cy-y)*ratio;
    scale = limited;
    fitted = false;
    draw();
  }
  viewport.addEventListener("wheel",event=>{
    event.preventDefault();
    const rect = viewport.getBoundingClientRect();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1);
    const exponent = delta * (event.ctrlKey ? .004 : .006);
    zoom(scale*Math.exp(-Math.max(-.64,Math.min(.64,exponent))),
      event.clientX-rect.left,event.clientY-rect.top);
  },{passive:false});
  viewport.addEventListener("pointerdown",event=>{
    if (!pointers.size) moved = false;
    if (event.button > 1 || (event.pointerType !== "touch" && event.target.closest("a"))) return;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (!event.target.closest("a") || pointers.size > 1) viewport.setPointerCapture(event.pointerId);
    viewport.classList.add("panning");
  });
  function pair() {
    const [a,b] = [...pointers.values()];
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  viewport.addEventListener("pointermove",event=>{
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const point = {x:event.clientX,y:event.clientY};
    const dx = point.x-previous.x, dy = point.y-previous.y;
    if (!moved && pointers.size === 1 && Math.hypot(dx,dy)<4) return;
    const two = pointers.size === 2 ? pair() : null;
    pointers.set(event.pointerId,point);
    moved = true;
    if (two) {
      const now = pair(), rect = viewport.getBoundingClientRect();
      x += now.x-two.x;
      y += now.y-two.y;
      zoom(scale*now.d/Math.max(1,two.d),now.x-rect.left,now.y-rect.top);
    } else {
      x += dx;
      y += dy;
      fitted = false;
      draw();
    }
  });
  function finishPointer(event) {
    pointers.delete(event.pointerId);
    if (!pointers.size) viewport.classList.remove("panning");
  }
  viewport.addEventListener("pointerup",finishPointer);
  viewport.addEventListener("pointercancel",finishPointer);
  viewport.addEventListener("click",event=>{
    if (!moved) return;
    event.preventDefault();
    event.stopPropagation();
    moved = false;
  },true);
  viewport.addEventListener("keydown",event=>{
    const directions = {ArrowLeft:[56,0],ArrowRight:[-56,0],ArrowUp:[0,56],ArrowDown:[0,-56]};
    const shift = directions[event.key];
    if (shift) {
      x += shift[0]; y += shift[1]; fitted = false; draw();
    } else if (event.key === "+" || event.key === "=") zoom(scale*zoomStep);
    else if (event.key === "-") zoom(scale/zoomStep);
    else if (event.key === "0") fit();
    else return;
    event.preventDefault();
  });
  new ResizeObserver(()=>{if(fitted)fit(fitted)}).observe(viewport);
  fit(structure);
  return {focusArchitecture,focusFlow,focusNode};
}
