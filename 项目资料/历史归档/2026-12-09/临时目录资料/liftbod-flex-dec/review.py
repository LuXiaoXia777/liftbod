from pathlib import Path
import json,re
p=Path('app/inventory.json');data=json.loads(p.read_text());drop=set('P02-02 P02-03 P02-04 P02-06 P02-09 P03-05 P03-06 P03-08 P06-05 P05-02 P05-03 P05-05 P05-08 P05-09 P06-09 P02-07'.split())
data=[r for r in data if not r['ID'].startswith('P04-') and r['ID'] not in drop]
new=[
('P03-12','选择一套或多套官方计划','训练首页 → 选择计划','勾选计划 → 安排训练日'),
('P03-13','逐套安排每周训练日','选择计划后或从官方详情单独加入','确认日期 → 日历安排'),
('P03-14','待练场次详情','今天练什么／日历安排','更换动作、改训练日或当日开练'),
('P03-15','更换场次动作','待练场次 → 动作旁的更换','选择替代动作和应用范围 → 保存'),
('P03-16','调整场次训练日','待练场次 → 改训练日','选择日期和应用范围 → 保存')]
i=next(i for i,r in enumerate(data) if r['ID']=='P03-07')
for rid,title,entry,exit in reversed(new):
 data.insert(i,dict(data[i],ID=rid,流程='官方计划｜选择、排期与调整',页面或状态=title,入口=entry,主要操作与出口=exit,依据='V2 PRD §3.3、§4.1'))
for r in data:
 if r['ID']=='P06-01':r.update(页面或状态='动作库查看教程与单动作开练',入口='动作库 → 查看动作',主要操作与出口='查看教程或开始单动作训练')
 if r['ID']=='P06-07':r.update(入口='训练中添加动作 → 查看教程',主要操作与出口='选择动作并返回训练动作库')
 if r['ID']=='P03-07':r.update(页面或状态='已加入计划的周期设置',入口='已加入计划详情 → 设置',主要操作与出口='撤销本计划的训练周期')
 if r['ID']=='P03-01':r.update(页面或状态='免费官方计划详情与单独加入',入口='训练首页 → 免费官方计划',主要操作与出口='加入训练计划 → 安排训练日')
p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
p=Path('scripts/review-shell.template');s=p.read_text()
rows=[dict(id=r['ID'],journey=r['流程'],name=r['页面或状态'],image='',purpose=r['页面或状态'],entry=r['入口'],exit=r['主要操作与出口'],notes=r['依据']) for r in data]
s=re.sub(r'const SCREENS = .*?;\n','const SCREENS = '+json.dumps(rows,ensure_ascii=False)+';\n',s,count=1)
s=re.sub(r'\d+个评审状态',str(len(rows))+'个评审状态',s);s=re.sub(r'\d+ 个页面与状态',str(len(rows))+' 个页面与状态',s)
s=re.sub(r'<option value="free1[12]">.*?</option>','',s);p.write_text(s)

p=Path('app/scenarios.js');s=p.read_text().replace('if (n === 1) s.history = [];\n      if (n === 4)', '''if (n === 1) {s.history = [];delete s.cycles.full;}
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
      if (n === 4)''').replace('if(n===7){u.source="editor";u.selected=["bench"];u.editorIds=["bench"];u.formName="上肢训练 A";u.editingId="p0";u.returnRoute="editor";}', 'if(n===7){train("full",0);u={route:"exercise",exerciseId:"curl",detailReturn:"library",source:"training",returnRoute:"training",selected:s.draft.exercises.map(e=>e.id)};}')
p.write_text(s)
p=Path('app/review-state.js');s=p.read_text().replace('    u.route,','    u.route,u.fromAgenda,u.programDate,u.programIds,u.selection,u.swapId,u.moveDate,u.applyLater,',1).replace('    agendaReminders:', '    moveOccurrence:"P03-16",swapOccurrence:"P03-15",agendaReminders:').replace('    case "home":','    case "programSelect": return "P03-12";\n    case "programDates": return "P03-13";\n    case "home":').replace('      if (s.pending) return "P02-07";','').replace('    case "detail": {','    case "detail": {\n      if(u.fromAgenda) return "P03-14";');p.write_text(s)
p=Path('app/annotations.js');s=p.read_text().replace('顶部点击「我的计划」进入独立列表，返回时保留首页浏览位置。','点「选择计划」单选或多选，再为各计划安排训练日。').replace('浏览不生成待练；官方计划不占个人计划名额。','确认日期后生成场次，浏览推荐时保留现有安排。').replace('首次加入前检查权益，确认每周频次并生成周期后即可开始训练。','选择每周训练日并确认，从「查看安排」进入某次训练。').replace('官方详情始终完整可见，不需要加入个人计划。','动作更换与改期默认仅本次，可应用到本周期同计划的后续场次。').replace('顶部进度行右侧设置提供自动顺延、重新生成周期、撤销计划。后两项二次确认。','从场次详情调整训练日、替换动作，周期设置可撤销计划。').replace('按训练肌群浏览动作，创建计划时选择动作。','按肌群和器械浏览动作。').replace('浏览时点击卡片查看教程；点击创建计划进入多选模式。','点击动作查看教程，训练中可选择追加动作。').replace('动作库可选择动作并命名新计划；编辑页添加后返回编辑，通过右上角保存；训练页添加只影响本次。','训练中追加只影响本次，日历补录可重新选择当日已练动作。').replace('到期保留个人计划和历史；达到12个时限制新建和复制。','到期可继续查看训练历史和使用免费官方计划。').replace('自动顺延开关决定错过训练是否后移。','可撤销当前计划的训练周期。').replace('再次加入需重新选择频次。','再次加入时重新选择每周训练日。')
s=s.replace('    personalPlans: [','''    programSelect:["P03-12","选择官方计划","按目标推荐的顺序选一套或多套计划。",["勾选后点安排训练日。"],["已加入的计划可从日历找到。"]],
    programDates:["P03-13","安排训练日","为每套计划选择每周训练日。",["逐套选择日期并确认。"],["确认后统一写入日历安排。"]],
    personalPlans: [''').replace('    agendaReminders:[','''    moveOccurrence:["改训练日","选择今天或以后的日期后保存。","默认仅本次，可将该计划本周期后续待练场次按相同天数平移。"],
    swapOccurrence:["更换动作","选择替代动作后保存。","默认仅本次，可替换该计划本周期后续场次同一位置的动作。已保存训练保留原记录。"],
    agendaReminders:[''')
p.write_text(s)
