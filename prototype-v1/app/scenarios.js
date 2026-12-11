import * as E from "./engine.js";
import {prepareArrangement,saveArrangement} from "./pages/calendar/arrangement-data.js";
import {cycleFixture} from "./pages/cycle/review.js";
export function fixture(id) {
  if (["P07-01","P07-13","P07-16","P07-19","P07-20","P07-21","P07-22","P07-23","P08-01","P08-07","P08-08","P08-09","P10-01","P10-02","P10-03"].includes(id) || /^P2[0-4]-/.test(id)) return cycleFixture(id);
  let s = E.seeded("history"),
    u = { route: "home" };
  const [p, nstr] = id.split("-"),
    n = +nstr;
  function train(kind = "personal", done = 2) {
    s.draft = null;
    const plan =
      kind === "personal" ? s.plans[0] : E.OFFICIAL.find((p) => p.id === kind);
    if (kind === "upper") s.member = "pro";
    E.start(s, plan);
    s.draft.elapsed = 732;
    s.draft.startedAt = Date.now()-732000;
    if (done > 1) for (const exercise of s.draft.exercises) {
      while (exercise.sets.length < done + (done === 2 ? 1 : 0)) exercise.sets.push({...exercise.sets[0]});
    }
    s.draft.exercises.forEach((e) =>
      e.sets.forEach((t, i) => {
        t.done = i < done;
      }),
    );
    u = { ...u, route: "training", exerciseIndex: 0, exerciseCollapsed: false };
  }
  switch (p) {
    case "P01":
      s = E.blank();
      u = {
        route: "onboard",
        step: n === 1 ? 0 : n === 7 ? 6 : n === 8 ? 3 : n - 1,
      };
      if (n >= 7)
        s.profile = {
          ...s.profile,
          goal: "Build muscle",
          frequency: "3 days",
          age: "29",
          sex:"male",reminders:false,
          fatUnknown: true,
          height: "175",
          weight: "72",
        };
      if (n >= 9) {
        s.loginFail = n === 11;
        s.onboarded = true;
        s.profile.fatUnknown = true;
        u = {
          route: "auth",
          sheet: n === 10 ? "email" : null,
          error:
            n === 11
              ? "Unable to sign in. Your details are safe. Please try again."
              : "",
        };
      }
      if (n === 8) {
        s.profile.sex = "";
        u.error =
          "请选择一项";
      }
      break;
    case "P02":
      if (n === 2) s = E.seeded("new");
      if (n === 3) s = E.seeded("free11");
      if (n === 4) s = E.seeded("free12");
      if (n === 6) s = E.seeded("expired");
      u = {
        route: [2, 3, 4, 6, 9].includes(n) ? "personalPlans" : "home",
      };
      if (n === 11) u.programFilter = "lower";
      if (n === 7) s.pending = "upper";
      if (n === 10) {
        s = E.seeded("pro");s.history=[];s.draft=null;s.pending=null;s.cycles={};
        for(const id of ["full","upper","lower"]) E.createCycle(s,id,3,E.today());
      }
      if(n===8 || n===9){
        s.history=[];s.draft=null;s.pending=null;s.cycles={};s.calendarEntries={};
        s.plans=n===9?s.plans.slice(0,1):[];
      }
      break;
    case "P03":
      u = {
        route: "detail",
        planId: n === 2 || n===10 ? "upper" : n === 5 ? "p0" : "full",
      };
      if (n >= 7) s.member = "pro";
      if (n !== 5) {
        E.createCycle(s, u.planId, 3, n === 3 ? E.addDays(E.today(),-4) : E.today());
        if (n === 3) {
          s.cycles[u.planId].autoShift = false;
          s.history.forEach((h) => {
            if (h.planId === u.planId && h.date >= E.addDays(E.today(),-4))
              h.cycleId = s.cycles[u.planId].id;
          });
        }
      }
      if (n === 6) {
        delete s.cycles.full;
        u = {
          route: "home",
          sheet: "cycleSetup",
          planId: "full",
          cycleFrequency: 3,
        };
      }
      if (n === 11) {
        const today = E.today();
        E.createCycle(s, "upper", 3, today);
        E.createCycle(s, "lower", 3, today);
        u = {route:"calendar",calendarView:"schedule",agendaDate:today};
      }
      if (n >= 7 && n<=9)
        u.sheet = {
          7: "cycleSettings",
          8: "regenerateCycle",
          9: "withdrawCycle",
        }[n];
      if (n === 1) {s.history = [];delete s.cycles.full;}
      if(n===7) s.cycles.full.explicit=true;
      if(n>=12 && n<=16){
        s.member="pro";s.cycles={};s.pending=null;
        const day=new Date().getDay(), selection={full:[day],upper:[(day+2)%7]};
        if(n===12) u={route:"programSelect",programIds:["full","upper"]};
        else if(n===13) u={route:"programDates",programIds:Object.keys(selection),selection};
        else {
          E.schedulePrograms(s,selection);
          u={route:"detail",planId:"full",fromAgenda:true,programDate:E.today(),agendaDate:E.today()};
          if(n===15) Object.assign(u,{sheet:"swapOccurrence",swapIndex:0,swapId:"split",applyLater:false});
          if(n===16) Object.assign(u,{sheet:"moveOccurrence",moveDate:E.addDays(E.today(),1),applyLater:false});
        }
      }
      if (n === 4) {
        s.history = [];
        train("full", 2);
        s.loggedIn = true;
        E.save(s);
        u = { route: "detail", planId: "full" };
      }
      break;
    case "P04":
      u = {
        route: "editor",
        formName: n === 1 ? "周一力量训练" : "上肢训练 A",
        editorIds: n === 1 ? ["squat", "bench"] : s.plans[0].exercises,
        editingId: n === 1 ? null : "p0",
      };
      if (n === 3) {
        u.formName = "Upper Body A copy";
        u.editingId = null;
      }
      if (n === 4) u.sheet = "deletePlan";
      if (n === 5) {
        s = E.seeded("free12");
        u.sheet = "limit";
        u.editingId = null;
      }
      if (n === 7) u.editorSorting = true;
      if(n===8){u.editorIds=[];u.formName="";u.editingId=null;}
      if (n === 6) {
        u.formName = "";
        u.error = "Add a name (1–40 characters) and at least one exercise.";
      }
      break;
    case "P05":
      u = {
        route: "library",
        source: n === 7 ? "training" : n >= 2 ? "create" : "home",
        returnRoute: n === 7 ? "training" : "home",
      };
      if (n === 2) u.selected = [];
      if (n >= 3) u.selected = ["squat", "bench"];
      if (n === 4) u.sheet = "target";
      if (n === 5) {
        u.sheet = "newTarget";
        u.formName = "周一力量训练";
      }
      if (n === 6) {
        u.toast = "Exercises added · Existing movements kept once";
        u.selected = ["bench"];
      }
      if (n === 7) {
        train("personal", 2);
        u = {
          route: "library",
          source: "training",
          returnRoute: "training",
          selected: ["curl"],
        };
      }
      if(n===8||n===9){u.source="editor";u.returnRoute="editor";u.planId="p0";u.editingId="p0";u.formName="上肢训练 A";u.editorIds=[...s.plans[0].exercises];u.selected=[...s.plans[0].exercises];if(n===9)u.selected.push(E.EXERCISES.find(e=>!u.selected.includes(e.id)).id);}
      break;
    case "P06":
      u = {
        route: "exercise",
        exerciseId: "squat",
        detailReturn: "library",
        playing: n !== 2,
        tutorialFailed: n === 3,
        source:"home",
      };
      if(n===4||n===5){u.detailReturn="detail";u.planId=n===4?"full":"p0";if(n===4)E.createCycle(s,"full",3);}
      if(n===6){train("personal",2);u={route:"exercise",exerciseId:"bench",detailReturn:"training",playing:true};}
      if(n===7){train("personal",2);u={route:"exercise",exerciseId:"curl",detailReturn:"library",source:"training",returnRoute:"training",selected:[]};}
      if(n===8){u.detailReturn="arrangement";u.date=E.today();u.arrangementDraft=[E.newExercise(s,"squat")];}
      if(n===9){u.sheet="target";u.selected=["squat"];}
      break;
    case "P07":
      train("personal", n === 1 || n === 2 ? 0 : 2);
      if (n === 2) {
        s.draft.exercises[0].sets = s.draft.exercises[0].sets.slice(0, 1);
      }
      if (n === 4) {
        s.draft.exercises[0].sets[2] = { weight: 0, reps: 0, done: false };
      }
      if (n === 3) s.draft.breakTimer = {owner:s.draft.exercises[0].id + ":1", end:Date.now()+90000};
      if (n === 5) u.exerciseCollapsed = true;
      if (n === 6) {
        const exercise = s.draft.exercises[0];
        exercise.sets.push({...exercise.sets.at(-1),done:false});
        exercise.visibleSets = exercise.sets.length;
      }
      if (n === 7) s.draft.exercises[0].skipped = true;
      if (n === 8) {
        u.sheet = "deleteSet";
        u.removeIndex = 0;
      }
      if (n === 9) {
        u.toast = "Draft restored · Your inputs are kept";
        s.draft.exercises[0].sets[2].weight = 32.5;
      }
      if (n === 11) u.sheet = "skipDraft";
      if (n === 12) {
        train("upper", 2);
        s.member = "expired";
      }
      if(n===17)s.draft.breakTimer={owner:s.draft.exercises[0].id+":0",left:0,end:null};
      if(n===18){u.sheet="restSettings";u.restChoice=90;}
      if(n===14){u.route="home";s.draft.breakTimer={end:Date.now()+45000};}
      break;
    case "P08":
      train("full", n === 1 ? 4 : n === 3 ? 0 : 2);
      u.route = "training";
      if (n === 4 || n === 5 || n === 6) {
        s.loggedIn = false;
        u.sheet = n === 5 ? "email" : "login";
        if (n === 5) {
          u.email = "alex@example.test";
          u.password = "demo123";
        }
        if (n === 6) {
          s.loginFail = true;
          u.error = "Unable to sign in. Your workout draft is safe.";
        }
      }
      if (n === 7) u.sheet = "saving";
      if (n === 8) {
        s.failSave = true;
        u.sheet = "saveFailed";
      }
      if ([1,2,9].includes(n)) {
        const r = E.save(s);
        u = {
          route: "journal",
          historyId: r.id,
          journal: n===1 ? "" : "今天状态不错，稳稳完成了训练。",
        };
      }
      break;
    case "P09":
      if (n >= 15 && n <= 17) {
        const today = E.today();
        s.history = [];
        s.cycles = {};
        u = {route:"calendar",calendarView:"schedule",date:today,agendaDate:today};
        if (n !== 17) {
          const plan = E.OFFICIAL.find(p => p.id === "full");
          E.createCycle(s, plan.id, 3, today);
          E.start(s, plan);
          const exercises = n === 15 ? s.draft.exercises.slice(0,1) : s.draft.exercises;
          exercises.forEach(exercise => exercise.sets.forEach(set => { set.done = true; }));
          E.save(s);
        }
        break;
      }
      u = { route: "calendar", date: n === 2 ? E.addDays(E.today(),-1) : E.today() };
      if (n === 1) s.history = [];
      if (n === 3) {
        const h = E.clone(s.history.at(-1));
        E.createCycle(s,"full",3);
        h.id = "extra";
        h.journal = "今天状态不错，稳稳完成了训练。";
        h.name = "Upper Body A";
        h.planId = "p0";
        h.cycleId = null;
        h.start = "18:10";
        s.history.push(h);
      }
      if(n===8||n===9) u.calendarExercisePreview=n===8?"edit":"delete";
      if (n >= 4 && n <= 7) {
        u.date = E.addDays(E.today(),-8);
        const exercises=["squat","bench"].map(id=>E.newExercise(s,id));
        s.calendarEntries = {[u.date]:n===4?{type:"rest",reason:"工作繁忙"}:{type:"training",name:"训练安排",exercises}};
        if(n===5) {const prepared=prepareArrangement(exercises);prepared[0].sets[0].done=true;saveArrangement(s,u.date,prepared);}
        if(n===6||n===7) {u.route="arrangement";u.arrangementDraft=n===6?[]:exercises;}
      }
      if(n===10||n===11){s.history.at(-1).journal="今天状态不错，稳稳完成了训练。";u.journalPreview=n===10?"edit":"delete";}
      if(n===12||n===13){s.calendarEntries={[u.date]:{type:"rest",reason:n===12?"工作繁忙":"调整恢复节奏"}};u.restPreview=true;}
      if(n===14){u.route="arrangement";u.arrangementDraft=[E.newExercise(s,"squat")];u.arrangementView={selecting:true,selected:["squat"],expanded:0};}
      break;
    case "P10":
      u = { route: "history", historyId: s.history.at(-1).id };
      if (n === 2 || n >= 4) {
        u.route = "historyEdit";
        u.historyEdit =
          n === 2
            ? E.clone(s.history.at(-1))
            : {
                id: null,
                name: "Evening Strength",
                date: E.addDays(E.today(),-1),
                start: "18:10",
                journal: "",
                manual: true,
                requirements: [],
                exercises: [
                  {
                    id: "squat",
                    sets: [{ weight: n === 5 ? -5 : 40, reps: 8, done: true }],
                  },
                ],
              };
        if (n === 5) u.error = "Add a valid weight (0–999.9) and reps (1–999).";
      }
      if (n === 3) u.sheet = "deleteHistory";
      break;
    case "P11":
      u = { route: "stats", range: n === 3 ? "year" : n === 2 ? "month" : "week" };
      if (n === 1 || n === 5) {
        s.history = [];
        s.bodyRecords = [];
        s.profile.weight = "";
      } else if (n !== 2) {
        s.bodyRecords = [
          {date: E.addDays(E.today(), -24), weightKg: 72, bodyFat: null},
          {date: E.today(), weightKg: 71.2, bodyFat: null},
        ];
      }
      if (n === 5) {
        u.sheet = "bodyRecord";
        u.bodyRecordDraft = {date: E.today(), weight: "", bodyFat: ""};
      }
      break;
    case "P14":
      u = { route: "pro", planId: "upper", purchaseFrom: "discover" };
      break;
    case "P15":
      u = { route: "settings" };
      if (n === 2) u = { route: "onboard", step: 2, editProfile: true };
      if (n === 3) u.route = "body";
      if (n === 4) {
        s.unit = "lb";
        u.sheet = "units";
      }
      if (n === 5) u.sheet = "export";
      break;
    case "D00":
      u = { route: "demo", showDemo: true, resetKind: "history" };
      if (n === 2) {
        s.failSave = true;
        u.route = "demo";
      }
      if (n === 3) u.sheet = "reset";
      break;
  }
  if(u.date) u.month=u.date.slice(0,7);
  return { s, u };
}
