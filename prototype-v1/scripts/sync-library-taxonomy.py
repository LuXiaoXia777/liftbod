"""Apply the reviewed live Feishu snapshot; never infer regions from muscle names."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
snapshot=json.loads((root/'research/feishu-taxonomy-current.json').read_text())
by_record={r['recordId']:r for r in snapshot['rows']}
by_name={r['英文原名']:r for r in snapshot['rows']}
legacy={'squat':'Barbell Squat','bench':'Barbell Bench Press','row':'Cable seated row','rdl':'Barbell Romanian Deadlift','press':'Dumbbell Seated Shoulder Press','curl':'Dumbbell Biceps Curl','pulldown':'Cable Lat Pulldown Full Range Of Motion','plank':'Front Plank','split':'Dumbbell Split Squat','triceps':'Cable Pushdown (with rope attachment)','raise':'Dumbbell Standing Lateral Raise','calf':'Lever Standing Calf Raise'}
catalog=json.loads((root/'app/pages/library/catalog.json').read_text());entries={}
def entry(row,reference=False):
 return {'trainingRegions':row['训练部位'],'primaryMuscles':row['主要肌群明细'],'taxonomySource':{'recordId':row['recordId'],'name':row['动作名称'],'referenceOnly':reference}}
for e in catalog:entries[e['id']]=entry(by_record[e['source']['recordId']])
for id,name in legacy.items():entries[id]=entry(by_name[name],True)
assert len(entries)==112
(root/'app/pages/library/taxonomy.json').write_text(json.dumps({'regions':snapshot['regions'],'muscles':snapshot['muscles'],'filterField':'主要肌群明细','sourceUrl':snapshot['url'],'revision':snapshot['revision'],'exercises':entries},ensure_ascii=False,indent=2)+'\n')
print('分类同步:',len(entries),'个动作；顶部顺序:',snapshot['regions'])
