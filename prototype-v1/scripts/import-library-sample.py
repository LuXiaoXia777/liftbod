from pathlib import Path
import json,hashlib
root=Path(__file__).resolve().parents[1]
source=json.loads((root/'research/feishu-library-sample-2026-12-02.json').read_text())
gear={'哑铃':'Dumbbell','杠铃':'Barbell','绳索':'Cable','固定器械':'Machine','史密斯机':'Smith machine','自重':'Bodyweight','弹力带':'Resistance band','壶铃':'Kettlebell','其他器械':'Other equipment'}
muscles={'胸大肌':'Chest','背阔肌':'Back','上背肌群':'Back','斜方肌':'Back','菱形肌':'Back','三角肌':'Shoulders','三角肌中束':'Shoulders','三角肌前束':'Shoulders','三角肌后束':'Shoulders','肱二头肌':'Biceps','肱三头肌':'Triceps','股四头肌':'Quads','腘绳肌':'Hamstrings','臀大肌':'Glutes','臀中肌':'Glutes','臀肌':'Glutes','髋外展肌群':'Glutes','髋内收肌群':'Adductors','腓肠肌':'Calves','比目鱼肌':'Calves','腹直肌':'Core','腹斜肌':'Core'}
# Preserve the original exercise IDs already referenced by saved plans/history.
existing={'Barbell Bench Press':'bench','Barbell Squat':'squat','Barbell Romanian Deadlift':'rdl','Cable seated row':'row'}
added=[];seen=set();duplicates=[]
for rows in source['groups'].values():
 for row in rows:
  english=row['英文原名'];key=row['原库动作 ID']
  if key in seen:continue
  seen.add(key)
  if english in existing:duplicates.append({'sourceName':english,'existingId':existing[english],'recordId':row['recordId']});continue
  groups=list(dict.fromkeys(muscles[x] for x in row['主要肌群']))
  added.append({'id':'library-'+hashlib.sha256(key.encode()).hexdigest()[:12],'name':row['动作名称'],'englishName':english,'equipment':gear[row['器械'][0]],'equipmentTags':[gear[x] for x in row['器械']],'muscle':groups[0],'primaryGroups':groups,'primaryMuscles':row['主要肌群'],'assist':[],'kind':'time' if english=='Side Plank' else 'weight','tip':'动作说明待补充；当前原型仅用于动作查找、选择与训练记录流程评审。','source':{'url':source['source'],'table':source['table'],'tableId':source['tableId'],'recordId':row['recordId'],'exerciseId':key}})
out=root/'app/pages/library/catalog.json';out.write_text(json.dumps(added,ensure_ascii=False,indent=2)+'\n')
(root/'research/library-import-report.json').write_text(json.dumps({'source':source['source'],'readRows':sum(map(len,source['groups'].values())),'added':len(added),'existing':12,'total':12+len(added),'reused':duplicates},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'added':len(added),'total':12+len(added),'reused':duplicates},ensure_ascii=False))
