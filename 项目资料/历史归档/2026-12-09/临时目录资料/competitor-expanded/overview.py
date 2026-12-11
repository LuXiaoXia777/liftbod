import json,subprocess,pathlib
p=pathlib.Path('/tmp/competitor-expanded');sid='i9UBDa';token='NhPps7wJbhcbPUteGXic1Fe1nps'
headers=['产品／推广主线','已确认广告','日常运营平台','目标人群｜内容归纳','主推卖点','素材形式｜广告与运营','公开转化入口','代表素材｜点击查看']
rows=[
['Fitbod\n个性化训练，减少计划负担','Meta 广告库：已确认品牌及合作广告。\n样本按钮：Install Now。\n其他平台付费推广未核实。','TikTok、Instagram、Facebook、YouTube；官网训练／营养／产品文章。','不确定练什么、希望计划适应目标与器械的人；居家哑铃训练人群。\n官网同时覆盖新手和进阶训练者。','根据目标、水平、器械安排训练；推荐组数、次数、重量；突出突破个人纪录和减少训练猜测。','广告：训练算法介绍视频、居家臀腿合作素材。\n运营：训练知识、用户演示、力量测试互动、官网科普。','广告→Install Now 安装入口。\n官网→Try Fitbod 体验入口。\nTikTok 力量测试内容→Strength Tester。'],
['Hevy\n记录训练，让进步可见','本次样本未确认 Hevy 为广告主的卡片。\n不能据此认定没有投放；普通帖子不计为广告。','TikTok、Instagram、Facebook、YouTube；官网训练指南与动作内容。','需要记住训练重量、管理计划和查看进步的健身用户；希望与朋友互相激励的人。','便捷记录训练与计划；追踪进步；与朋友分享和保持动力。\n官网以免费训练记录器作为入口。','广告：未确认，暂不归纳。\n运营：功能痛点短视频、训练数据图文、健身趣味内容、好友互动、训练指南。','官网→Download 下载入口，或 Sign Up 注册。\n官网文章→App 引导。\n社媒到下载的完整链路未逐条核验。'],
['LADDER\n教练安排计划，帮助持续训练','Meta 广告库：已确认品牌及教练合作广告。\n样本含 Hilary Duff 证言；7 天免费试用、无需信用卡。','TikTok、Instagram、Facebook、YouTube；官网与壶铃教学博客。','忙碌但重视健身、希望省去计划时间的人；素材也面向希望建立力量训练习惯的女性。\n不是仅限女性。','每天知道练什么；专家教练制定计划、每周更新；强调指导、节省时间和坚持；试用降低体验门槛。','广告：教练合作视频、名人使用证言、试用引导。\n运营：教练团队课程片段、动作教学、训练知识、功能发布。','广告→joinladder.com→免费试用入口。\n官网→Find your plan 选择计划入口。\n样本承诺：7 天试用、无需信用卡。'],
['Boostcamp\n专业计划与训练知识吸引用户','本次样本未确认 Boostcamp 为广告主的卡片。\n其他品牌广告文案提到 Boostcamp，不计为其广告。','已确认：YouTube、Instagram、官网文章／训练计划页。\nTikTok、Facebook 官方账号尚未确认。','寻找成体系增肌／力量计划的训练者；关注训练分化、进阶方法和专业教练内容的人；官网也覆盖新手。','跟随成熟训练计划；记录训练、建立自己的计划、查看进步；以免费计划和专业教练内容吸引用户。','广告：未确认，暂不归纳。\n运营：训练知识 Shorts、长视频／播客访谈、Instagram 帖子、计划比较与动作文章。','官网→Start a Free Program 免费计划入口。\n计划目录→按目标、经验与时间选计划。\n视频到安装的完整链路未逐条核验。']]
links=[
[('广告｜算法与安装引导','https://www.facebook.com/ads/library/?id=1324156818652081'),('合作广告｜居家臀腿','https://www.facebook.com/ads/library/?id=1287937086852147'),('运营｜力量测试互动','https://www.tiktok.com/@fitbodapp/video/7638775088375958798'),('官网｜产品与体验入口','https://fitbod.me/')],
[('运营｜忘记训练重量的痛点','https://www.tiktok.com/@hevyapp/video/7439025855621385504'),('运营｜好友互相激励','https://www.facebook.com/reel/1464936928440997/'),('文章｜新手第一天去健身房','https://www.hevyapp.com/first-day-at-the-gym/'),('官网｜记录、进步、好友','https://www.hevyapp.com/')],
[('广告｜教练合作与免费试用','https://www.facebook.com/ads/library/?id=1275280095069959'),('广告｜Hilary Duff 使用证言','https://www.facebook.com/ads/library/?id=2258309931652807'),('运营｜教练团队课程','https://www.youtube.com/watch?v=WbOu6EIdwqo'),('官网｜选择训练计划','https://www.joinladder.com/')],
[('运营｜上下肢四日训练计划','https://www.youtube.com/watch?v=JExR3o_ITaA'),('运营｜Eric Helms 播客','https://www.youtube.com/watch?v=Mxtzpp5_A3I'),('文章｜Upper Lower 与 PPL','https://www.boostcamp.app/blogs/upper-lower-split-vs-push-pull-legs-routine'),('官网｜免费计划入口','https://www.boostcamp.app/')]]
assert len(rows)==4 and all(len(r)==7 for r in rows)
style={'font_size':10,'vertical_alignment':'top','word_wrap':'auto-wrap','horizontal_alignment':'left'}
cells=[]
for ri in range(12):
 line=[]
 for ci in range(8):
  c={'value':'','cell_styles':dict(style)}
  if ri==0 and ci==0:c['value']='竞品投放概览｜先看推广方式，再点代表素材';c['cell_styles'].update(font_weight='bold',background_color='#17365D',font_color='#FFFFFF')
  elif ri==1 and ci==0:c['value']='依据：现有素材库（2026-12-07 采集）＋2026-12-08 官网核验。广告状态仅代表采集时的美国在投样本；不代表当前或全球全量。'
  elif ri==2 and ci==0:c['value']='阅读口径：目标人群为内容归纳，不是后台定向；“主推”指样本突出表达，不代表预算占比。日常运营＝未确认付费推广，不等于确定未投流。'
  elif ri==3:c['value']=headers[ci];c['cell_styles'].update(font_weight='bold',background_color='#DDEBF7')
  elif 4<=ri<=7:
   j=ri-4;c['cell_styles']['background_color']='#F3F7FB' if j%2==0 else '#FFFFFF'
   if ci<7:c['value']=rows[j][ci]
   else:
    del c['value'];c['rich_text']=[]
    for k,(label,url) in enumerate(links[j]):
     if k:c['rich_text'].append({'type':'text','text':'\n'})
     c['rich_text'].append({'type':'link','text':label,'link':url})
    c['cell_styles'].update(font_color='#1765C1',font_line='underline')
   if ci==0:c['cell_styles']['font_weight']='bold'
  elif ri==9 and ci==0:c['value']='转化路径口径：只归纳公开按钮与引导去向，未注册、付费或测量转化率；图中箭头不代表已完整走通漏斗。'
  elif ri==10 and ci==0:c['value']='SEO 口径：收集到官网文章与计划页；尚无可靠的 Google 排名、搜索流量或获客效果数据。不能根据素材条数比较投放力度。'
  elif ri==11 and ci==0:c['value']='使用方式：先读每个产品的推广主线，再看广告与运营两列；需要理解表达细节时，点击右侧 4 条代表链接。后面四个 Sheet 保留完整素材库。'
  line.append(c)
 cells.append(line)
ops=[{'shortcut':'+cells-set','input':{'sheet_id':sid,'range':'A1:H12','cells':cells}}]
for row in [1,2,3,10,11,12]:ops.append({'shortcut':'+cells-merge','input':{'sheet_id':sid,'range':f'A{row}:H{row}'}})
for col,w in zip('ABCDEFGH',[130,220,190,230,230,240,230,240]):ops.append({'shortcut':'+cols-resize','input':{'sheet_id':sid,'range':col,'width':w}})
ops += [{'shortcut':'+rows-resize','input':{'sheet_id':sid,'range':'1:12','type':'auto'}},{'shortcut':'+dim-freeze','input':{'sheet_id':sid,'dimension':'row','count':4}},{'shortcut':'+dim-freeze','input':{'sheet_id':sid,'dimension':'column','count':1}}]
json.dump(cells,open(p/'overview-expected.json','w'),ensure_ascii=False)
r=subprocess.run(['lark-cli','sheets','+batch-update','--spreadsheet-token',token,'--operations','-','--yes','--as','user'],input=json.dumps(ops,ensure_ascii=False),text=True,capture_output=True);(p/'overview-write.json').write_text(r.stdout);print(r.returncode,r.stderr,r.stdout[:700]);assert r.returncode==0
