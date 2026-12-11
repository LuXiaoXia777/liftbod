"""Read current Feishu charts and regenerate the private mobile dashboard data.
Run from this folder, then publish the Site through its normal source workflow.
No credentials are stored in this project.
"""
import json
import subprocess
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

BASE = 'HAhvbbnvsajtq9smSrYc8Uncn8e'
PEOPLE = [('露十七',96,'chtcn4A0tbCJJNOwIDPJnErRNWe'),('太阳雨',95,'chtcnC52FiURbsHYbV90u9fTfsc'),('雪',99,'chtcnN8NYzCRIMHhrinxkr61Fec'),('与乐',95,'chtcnykzEG1g5BfUQvx4g5gnxFf'),('可乐',95,'chtcnDwmGnNXnnVHPC226ffv9jb')]
people = []
for name, target, block in PEOPLE:
    raw = subprocess.run(['lark-cli','base','+dashboard-block-get-data','--base-token',BASE,'--block-id',block,'--as','user'], capture_output=True,text=True,check=True)
    result = json.loads(raw.stdout)
    assert result['ok'], name
    data = result['data']
    x, y = data['dimensions'][0]['alias'], data['measures'][0]['alias']
    records = sorted([{'date':r[x]['value'], 'weight':r[y]['value']} for r in data['main_data'] if r[y].get('value') is not None],key=lambda r:r['date'])
    assert all(isinstance(r['weight'],(int,float)) for r in records)
    people.append({'name':name,'target':target,'records':records})
payload = {'updatedAt':datetime.now(ZoneInfo('Asia/Shanghai')).isoformat(),'people':people}
root = Path(__file__).resolve().parent
(root/'dist'/'data.js').write_text('window.WEIGHT_DATA = '+json.dumps(payload,ensure_ascii=False)+';\n')
print('Updated',len(people),'people;',sum(len(p['records']) for p in people),'records')
