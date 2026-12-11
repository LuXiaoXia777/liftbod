import json,xml.etree.ElementTree as E,copy,re,subprocess
from pathlib import Path
D='PdvAduoEHouxzXx1eYmc8GA9nRc'
def root(f):return E.fromstring('<r>'+json.load(open(f))['data']['document']['content']+'</r>')
old=root('product/process-rev40.json');cur=root('product/process-log-before.json')
table=copy.deepcopy(cur.find('table'));body=table.find('tbody');body.clear()
rows=[]
# Preserve the text and links of every surviving and recovered historical entry.
for source in (old,cur):
 for row in source.findall('.//tbody/tr'):rows.append(copy.deepcopy(row))
def newrow(date,title,desc,links):
 row=E.Element('tr')
 for text in (date,title,desc):
  td=E.SubElement(row,'td',{'vertical-align':'top'});E.SubElement(td,'p').text=text
 td=E.SubElement(row,'td',{'vertical-align':'top'})
 for label,url in links:E.SubElement(E.SubElement(td,'p'),'a',{'href':url}).text=label
 return row
prd='https://my.feishu.cn/wiki/QnSiw34wWiAhiBkUzN5cqrZFn6d'
mvp='https://my.feishu.cn/wiki/XTPuwB5h7iPChWkBDu8c5EPBnRG'
rows.extend([
newrow('2026-11-19','明确MVP定位与产品规则','明确面向海外英语用户、30岁以上男女、健身房场景。确定训练／日历／统计三个Tab；官方计划为单次动作组合，由系统推荐，一个免费；免费用户可建12个个人计划，动作库全开放。确定Pro订阅、到期锁定付费官方组合、肌群训练量着色、继续／跳过及训练后私人心得。形成PRD v0.1—v0.2。',[('MVP方向讨论',mvp),('产品PRD',prd)]),
newrow('2026-11-19','完善可生成交互原型的PRD','将PRD更新至v0.3，补功能架构图、核心流程图、15个页面说明、12条业务规则和16个验收场景；明确按钮跳转、返回、空状态、训练中断、保存失败和订阅分支。增加AI生成原型的交付要求；未确认细节标为原型暂定，接口、数据库与技术选型留待后续。',[('PRD v0.3',prd)])])
def key(pair):
 i,r=pair;t=''.join(r[0].itertext());m=re.search(r'(\d{4})-(\d{2})-(\d{2})(?:～(\d{2}))?',t)
 return (int(m[1]),int(m[2]),int(m[4] or m[3]),i)
rows=[r for _,r in sorted(enumerate(rows),key=key,reverse=True)]
for row in rows:body.append(row)
for el in table.iter():el.attrib.pop('id',None)
p=Path('product/process-restored-table.xml');p.write_text(E.tostring(table,encoding='unicode'))
# Store exact historical fingerprints for readback, including original link labels and URLs.
def fingerprint(row):return (tuple(''.join(td.itertext()) for td in row),tuple((a.get('href'),''.join(a.itertext())) for a in row.iter('a')))
Path('product/process-preservation-check.json').write_text(json.dumps([fingerprint(r) for s in (old,cur) for r in s.findall('.//tbody/tr')],ensure_ascii=False))
r=subprocess.run(['lark-cli','docs','+update','--as','user','--doc',D,'--command','block_replace','--block-id',cur.find('table').get('id'),'--content','@'+str(p)],capture_output=True,text=True)
Path('product/process-restore-result.json').write_text(r.stdout);print(r.stdout)
