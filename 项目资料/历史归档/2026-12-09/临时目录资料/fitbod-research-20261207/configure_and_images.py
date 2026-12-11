import subprocess,json
B='OKQXbovnZafOGisOkMGcQWc0nJf';T='tblwo8345ghrotx8'
def run(args):
 p=subprocess.run(['lark-cli']+args+['--as','user'],capture_output=True,text=True);r=json.loads(p.stdout);assert r.get('ok'),p.stdout;return r
for v in ['vewjrTmY84','vewikGE3vl']:
 for op in ['filter','visible-fields']:
  run(['base','+view-get-'+op,'--base-token',B,'--table-id',T,'--view-id',v])
 config={'logic':'and','conditions':[['记录性质','intersects',['实际样本']]]}
 run(['base','+view-set-filter','--base-token',B,'--table-id',T,'--view-id',v,'--json',json.dumps(config,ensure_ascii=False)])
 fields=['标题','截图与录屏','平台','中文摘要','观察事实','Liftbod可借鉴与能力核对','缺失信息与未访问环节','原始链接','采集或复查时间']
 run(['base','+view-set-visible-fields','--base-token',B,'--table-id',T,'--view-id',v,'--json',json.dumps({'visible_fields':fields},ensure_ascii=False)])
 print('configured',v,flush=True)
run(['base','+view-set-card','--base-token',B,'--table-id',T,'--view-id','vewjrTmY84','--json',json.dumps({'cover_field':'截图与录屏'},ensure_ascii=False)])
imgs=[('01-homepage.png','E01｜官网首屏：减少规划、持续进步；2026-12-07实际页面截图。',1000),('02-quiz-entry.png','E02｜点击官网主按钮后进入年龄问卷；只实测到第一步。',1000),('04-comparison-article.png','E03｜Fitbod官方比较文章及上方目标选择；品牌内容，不是独立评测。',1000),('05-meta-brand.png','E04｜Meta品牌广告卡片：1324156818652081；文案、状态与安装按钮。',420),('06-meta-creator.png','E05｜Meta联名广告卡片：1287937086852147；居家少器械训练场景。',420)]
for f,c,w in imgs:
 r=run(['docs','+media-insert','--doc','E0Dfdw7oOoSFhHx09DJcvZxXnoe','--file','output/playwright/'+f,'--width',str(w),'--caption',c]);open('doc-image-'+f+'.json','w').write(json.dumps(r,ensure_ascii=False));print('inserted',f,flush=True)
