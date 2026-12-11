import json,subprocess,pathlib,copy
p=pathlib.Path('/tmp/competitor-video-review');old=json.load(open('/tmp/competitor-expanded/deep-data.json'));new=json.load(open(p/'revised-data.json'));T='NhPps7wJbhcbPUteGXic1Fe1nps'
ids=['gYPYnH','tpONvI','ibUh9y'];files=['samples','patterns','briefs'];ops=[];expected=[]
assert [len(x[2]) for x in new]==[16,8,4]
for ix,((name,heads,rows),(_,oldheads,oldrows)) in enumerate(zip(new,old)):
 live=json.load(open(p/(files[ix]+'-live.json')))['ranges'][0]['cells'];sid=ids[ix]
 for i,(a,b) in enumerate(zip([oldheads]+oldrows,live)):
  for j,(v,c) in enumerate(zip(a,b)):
   actual=c.get('rich_text',[{}])[0].get('link') if v.startswith('https://') else c.get('value','')
   assert actual==v,(name,i,j,actual,v)
 cells=[]
 for ri,row in enumerate([heads]+rows):
  line=[]
  for j,v in enumerate(row):
   c=copy.deepcopy(live[ri][j]);c.pop('value',None);c.pop('rich_text',None)
   if v.startswith('https://'):c['rich_text']=[{'type':'link','text':'查看原始素材','link':v}]
   else:c['value']=v
   line.append(c)
  cells.append(line)
 note='本轮原有16条样本含12条视频。11条完成覆盖全时段的画面抽帧核对，部分结合音轨转写/字幕；不是逐帧连续视听。B02长播客尚未完整核验，已排除其未核验结论。4条图文/文章保留原阅读深度。请看I列核验限制。规律仅指这些样本表达，不代表预算、频次或效果。'
 cells[0][0]['note']=note
 ops.append({'shortcut':'+cells-set','input':{'sheet_id':sid,'range':f'A1:{chr(64+len(heads))}{len(cells)}','cells':cells}})
 ops.append({'shortcut':'+rows-resize','input':{'sheet_id':sid,'range':f'1:{len(cells)}','type':'auto'}})
 expected.append([sid,cells])
# Add one evidence column, no new sheets.
ops.append({'shortcut':'+dim-insert','input':{'sheet_id':ids[0],'position':'M','count':1,'inherit_style':'before'}})
ops.append({'shortcut':'+cells-set','input':{'sheet_id':ids[0],'range':'M1:M17','cells':[[c[12]] for c in expected[0][1]]}})
imagecells=[];times=json.load(open(p/'key-times.json'))
for i,row in enumerate([new[0][1]]+new[0][2]):
 c={'cell_styles':copy.deepcopy(json.load(open(p/'samples-live.json'))['ranges'][0]['cells'][i][11]['cell_styles'])}
 if i==0:c['value']='关键帧截图｜点击放大'
 elif row[0] in times:c['note']='真实视频截帧拼图，未重绘内容。左/中/右时间：'+str(times[row[0]])+'秒；原始链接见M列。';c['value']='截图待写入'
 elif row[0]=='B02':c['value']='长播客未完成完整核验，不附完整拆解截图。'
 else:c['value']='本条非视频；保留原始链接与阅读深度。'
 imagecells.append([c])
ops.extend([{'shortcut':'+cells-set','input':{'sheet_id':ids[0],'range':'N1:N17','cells':imagecells}},{'shortcut':'+cols-resize','input':{'sheet_id':ids[0],'range':'N','width':420}}])
# Correct overview, retain links and all other cells.
ov=json.load(open(p/'overview-live.json'))['ranges'][0]['cells']
changes={'F5':'广告：乱练情节→计划/器械UI→下载尾卡；约3分钟臀腿跟练，安装按钮在页面。\n运营：用户故事、力量测试录屏、知识内容。','G5':'F01视频尾卡Download Now＋广告页安装按钮；F02安装在页面。\nF03片内先引导下载测试结果图片/分享，不能直接写成App安装。官网另有体验入口。','B7':'Meta广告库已确认：Kelly教练合作、Hilary读用户评价。\n7天免费/无需信用卡是广告页面文案；不是所有视频共同片尾。','F7':'广告：Kelly教练训练混剪＋邀请体验；Hilary拿手机读Mel B评价（非Hilary本人减重自述）。\n运营：训练生活品牌片、多步骤营养功能演示等。','G8':'官网→免费计划目录。\n代表视频B01片内：Facebook群→免费Excel；随后相关视频/订阅。\nB02长播客尚未完整核验，不补写安装链路。','A12':'阅读顺序：先概览，再看“代表素材拆解”G–J列的时间轴和核验范围，N列可放大真实截帧；再看规律与运营需求。11条视频做了全时段画面核对，长播客B02仍未完整核验。'}
for cell,value in changes.items():
 col=ord(cell[0])-65;row=int(cell[1:])-1;c=copy.deepcopy(ov[row][col]);c['value']=value;c.pop('rich_text',None)
 ops.append({'shortcut':'+cells-set','input':{'sheet_id':'i9UBDa','range':cell,'cells':[[c]]}})
ops.append({'shortcut':'+rows-resize','input':{'sheet_id':'i9UBDa','range':'1:12','type':'auto'}})
(p/'write-ops.json').write_text(json.dumps(ops,ensure_ascii=False));(p/'expected.json').write_text(json.dumps(expected,ensure_ascii=False));(p/'overview-changes.json').write_text(json.dumps(changes,ensure_ascii=False))
r=subprocess.run(['lark-cli','sheets','+batch-update','--spreadsheet-token',T,'--operations','-','--as','user','--yes'],input=json.dumps(ops,ensure_ascii=False),capture_output=True,text=True);(p/'write-result.json').write_text(r.stdout+r.stderr);assert r.returncode==0,r.stdout+r.stderr;d=json.loads(r.stdout);assert d['ok'] and d['data']['failed']==0,d;print('updated',len(ops),'operations')
