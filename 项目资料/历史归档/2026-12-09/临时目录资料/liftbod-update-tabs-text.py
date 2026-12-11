import json,subprocess,xml.etree.ElementTree as E
from html import escape
from pathlib import Path
doc='https://my.feishu.cn/wiki/D5HIwx2K3ip9Pek6S2Ecxv9Qn8S'
r=E.fromstring('<r>'+json.load(open('/tmp/liftbod-tabs-live.json'))['data']['document']['content']+'</r>')
ops=[]
def block(key,payload):
 ops.append(('block_replace',key,payload))
def after(key,payload):
 ops.append(('block_insert_after',key,payload))
block('doxcnkUBR3XFTKLfs94hic0TO2b','<p><b>底部导航依次为「训练」「日历」「进展」。</b> 训练是首页，用户在这里选官方力量计划、定训练日或开始今天的训练。日历按日期查看已练内容和待练场次。进展把身体记录、训练量和单个动作的表现放在一起，供用户回顾。</p><p><b>首发范围。</b> iPhone App 提供英文界面，支持 kg/lb。包含首次引导与登录、官方计划推荐和排期、场次调整与动作库、训练记录、日历、进展、设置和 Pro 订阅。</p>')
block('doxcnFBGII2oU6NDevPHaU3CY4c','<p><b>先选计划，再选训练日。</b> 用户可以加入一套或多套官方计划，分别选择每周哪几天练。计划预设本周期需完成的场次数，用户确认前可预览每套计划的首次训练日、预计末次训练日和全部场次。例如一套计划共 8 场，选择每周一、周四各练一次，正常排满 4 周。实际打卡随训练完成累计。</p><p><b>多套计划共用一张日历。</b> 保存后，各计划的场次按日期汇入日历「安排」。日期条从今天起可左右滑动，并显示年月。同日有多场时逐场列出计划名，点开可看当次动作与日期，返回保留选中日。每场的完成情况只计入所属计划。</p>')
block('doxcnno3BQCdExtLaq5Pi8gw3vf','<p><b>记录。</b> 从底部第二个 Tab「日历」进入，默认打开「记录」月历。今天及之前的日期可选，未来日期呈普通样式且不可选。选中日期后，顶部显示可输入或编辑的当日心得，下面按场列出已保存的动作、组数和训练时长。有已保存训练的日期显示圆点。</p><p><b>安排。</b> 从日历顶部切换，或从训练首页点「查看安排」直达。按设备当地日期展示今天及以后待练的官方场次。用户可查看动作、调整训练日或换动作。同一天可以同时有已保存训练和待练场次，分别在「记录」和「安排」查看。</p>')
block('doxcnDXoh95IYqShujbn21J7NCd','<p><b>页面顺序为目标进展 → 训练概览 → 动作进步。</b> 目标进展对照身体测量记录。训练概览按周／月／年汇总训练量，其下的周期回顾按所选计划的周期展示。动作进步按所选动作查看历史。</p>')
after('doxcn0OxqAn1uG7qWE2SNgoSQBd','<h2>6.3 周期回顾与下一次安排</h2><p>在「进展」的训练概览下展示「周期回顾」。加入多套计划时按计划分别查看。卡片注明计划名称、本周期起止日期和官方打卡进度，例如「肩背力量 · 已完成 3/8 场」。进行中的周期使用预计结束日期。部分完成并保存会计入训练概览，完成该场全部规定动作与组数并保存才增加一次官方打卡。</p><p>优先展示该计划中可比较的同一动作，例如列出首次与最近一次划船的日期、重量和次数。只有一条记录时展示实绩。若周期内有两次同指标的身体测量，可另列「同期身体记录」，注明日期与变化量。多个计划并行时共用这组身体记录。身体变化与动作表现分别呈现，用户可以结合自己的目标判断。</p><p>尚有待练场次时，点「调整训练日」进入该计划在日历中的安排，选择场次后默认只改本次，也可以应用到本周期后续场次。周期完成后，点「继续这套计划」预填原来的每周训练日，确认日期后生成新周期，打卡从零累计，上一周期仍可回看。</p>')
after('doxcnegCWKpPtLI6S2AAq1Ay9Lh','<p><b>导航与多计划验收。</b> 分别从底部「日历」和首页「查看安排」进入，前者落在「记录」，后者落在「安排」。将两套计划排在同一天，只完整完成并保存其中一场，核对该场移入记录、所属计划打卡加一，另一场仍在安排。重复提交同一场保存只记一次。</p><p><b>周期回顾验收。</b> 核对部分完成和完整完成时的训练量与打卡数。分别用零条、一条、两条同指标测量验证身体变化展示，只有两条可比数据才计算差值。切换计划后核对各自打卡次数。点「继续这套计划」后取消应保留原排期，确认后仅新增一个周期，上一周期的训练和打卡可回看。</p>')
used={op[1] for op in ops if op[0]=='block_replace'}
for e in r.iter():
 if e.tag not in ('p','h1','h2','h3') or e.get('id') in used: continue
 for raw in e.itertext():
  old=raw.strip()
  if '统计' not in old: continue
  new=old.replace('6. 统计：','6. 进展 · ').replace('统计页','进展页').replace('日历与统计','日历与进展').replace('日历、统计','日历、进展').replace('历史、统计','历史、进展').replace('记录和统计','记录和进展数据').replace('「记录」与统计','「记录」与进展页').replace('统计计入','训练概览计入').replace('日历和统计','日历和进展页')
  if old!=new: ops.append(('str_replace',old,escape(new)))
log=Path('/tmp/liftbod-tabs-applied-v2.txt')
done=set(log.read_text().splitlines()) if log.exists() else set()
for i,(typ,key,body) in enumerate(ops):
 if str(i) in done:continue
 p=subprocess.run(['lark-cli','docs','+update','--as','user','--doc',doc,'--command',typ,'--pattern' if typ=='str_replace' else '--block-id',key,'--content',body],capture_output=True,text=True)
 j=json.loads(p.stdout or '{}')
 if p.returncode or j.get('data',{}).get('result')!='success':
  print(i,typ,key,p.stdout,p.stderr,flush=True);raise SystemExit(1)
 with log.open('a') as f:f.write(str(i)+'\n')
print('completed',len(ops))
