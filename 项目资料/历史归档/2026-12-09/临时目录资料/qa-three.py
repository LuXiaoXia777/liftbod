import json,subprocess,xml.etree.ElementTree as E
r=E.fromstring(json.load(open('/tmp/qa-three-before.json'))['data']['document']['content']); t=r.find('table'); old=t.attrib['id']
rows=t.find('tbody').findall('tr');assert len(rows)==8
summaries=[
'有，用户已在为训练安排和持续指导付费；但品类有生意，不等于我们的产品已有购买需求。',
'优先争取已经持续训练、买过训练指导、不想自己编排，却经常需要修改现有计划的人。',
'品类已有付费规模，但我们选定的细分客户有多少、能获得多少，目前还不能确认。',
'他们最值得花钱解决的是：不必反复研究和修改，就能执行适合自己的训练计划。',
'部分用户虽已购买计划，仍需大量自行调整；机会在适配与执行体验，而不是新增一套常见功能。',
'候选优势是少改就能开练、变化后能继续、调整理由看得懂；目前尚未证明我们比竞品做得更好。',
'靠持续训练安排与调整服务收费，固定计划可按阶段出售。能否赚钱取决于收入能否覆盖获客与服务等成本。',
'值得优先评估这个细分机会，但尚不足以认定可以规模化盈利。'
]
cols=t.find('colgroup');cols.clear()
for w in ['200','320','480']:E.SubElement(cols,'col',{'width':w})
head=t.find('thead');head.clear();tr=E.SubElement(head,'tr')
for s in ['Q：核心问题','A：简短结论','解释与依据']:
 E.SubElement(E.SubElement(tr,'th',{'vertical-align':'top'}),'p').text=s
for i,row in enumerate(rows):
 cells=row.findall('td'); detail=cells[1]; pars=detail.findall('p')
 detail.remove(pars[0])
 answer=E.Element('td',{'vertical-align':'top'});E.SubElement(answer,'p').text=summaries[i]
 row.insert(1,answer)
for el in t.iter():el.attrib.pop('id',None)
xml=E.tostring(t,encoding='unicode')
p=subprocess.run(['lark-cli','docs','+update','--doc','SMzZdnfPCoW74fxDOoach5qYnTd','--command','block_replace','--block-id',old,'--content',xml,'--as','user'],capture_output=True,text=True)
j=json.loads(p.stdout);assert j.get('ok') and j['data']['result']=='success',(p.stdout,p.stderr)
print('Updated 8 rows to 3 columns.')
