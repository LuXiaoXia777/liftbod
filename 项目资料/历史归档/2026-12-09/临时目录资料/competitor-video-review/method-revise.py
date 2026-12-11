import subprocess,json,pathlib,html
p=pathlib.Path('/tmp/competitor-video-review');D='JSrHdJKQfourzTxyfG5cFFDon1v';e=html.escape
replacements=[
('一条素材拆为：平台与账号、推广性质、原始表达、内容指向的人群、痛点、开头/标题、价值承诺、证明方式、素材形式、行动引导、实际承接页、发布日期、原始链接和证据局限。未完整播放的视频，只拆可见标题与卡片文案，不还原镜头或前三秒；没有商业标识的运营内容记作未确认付费，不能反向断言未投流。','视频拆解必须同时记录画面、口播/字幕和时间点：前0–3秒用什么吸引；产品首次何时出现；主体如何用操作或人物陈述证明价值；结尾要求什么行动。片内CTA、帖文CTA、页面按钮、实际落地分别记录，不能混成一个已走通的漏斗。核验范围要明写：连续观看、覆盖全时段抽帧、字幕/转写、局部抽样、仅标题。仅标题或未核验部分只能作为线索，不能据此还原分镜或发布运营脚本。没有商业标识的运营内容记为未确认付费，不能反向断言未投流。'),
('本轮从现有846条链接中目的抽样16条代表素材，归纳8条推广模式，形成4份运营需求。不是846条视频的完整观看报告，也不是随机样本统计；暂不能推断各品牌的预算占比、发布频次、连续加投趋势或哪种创意表现最好。原始素材日期沿用原库，未核实的不补写。','本轮保留现有16条代表样本（12条视频、4条图文/文章），修订8条模式和4份运营需求。11条视频已沿完整时长核对抽帧画面，结合可取得的字幕或音轨转写；不是连续逐帧视听。B02长播客1:44:37尚未完整核验，已明确标记并排除其未核验观点；抽样可见右下角Boostcamp二维码，不把尾段嘉宾资源推荐当作全片唯一CTA。每条阅读深度见表格I列，11条视频的3张带时间关键帧见N列。四条非视频保留原阅读深度。此轮不是846条全量研究，也不能推断预算、频次或效果。'),
('两条LADDER广告使用不同人物，都显示免费试用入口。','L01教练广告有口播邀请及App Store尾卡；L02是Hilary读Mel B用户评价，试用权益在广告页面，不是相同的片尾镜头。'),
('R2：解释生活变化后如何继续；仅在能力可用时宣传，不照搬其免费权益或明星证言。','R2：先讲忙碌时减少训练决策，并展示真实今日计划。视频未证明自动缩短时长或漏练重排，这两项撤出本轮投放需求；不照搬免费权益或明星/用户证言。')]
for old,new in replacements:
 r=subprocess.run(['lark-cli','docs','+update','--doc',D,'--command','str_replace','--pattern',old,'--content',e(new),'--as','user'],capture_output=True,text=True);assert r.returncode==0,r.stdout+r.stderr;assert json.loads(r.stdout)['ok'];print('replaced',old[:18],flush=True)
# Insert practical example immediately after current method paragraph, refreshed ID.
r=subprocess.run(['lark-cli','docs','+fetch','--doc',D,'--scope','keyword','--keyword','视频拆解必须同时记录','--detail','full','--as','user'],capture_output=True,text=True);j=json.loads(r.stdout);content=j['data']['document']['content'];import re
bid=re.search(r'<p id="([^"]+)"[^>]*>视频拆解必须',content).group(1)
x='<p><b>怎样转成运营分镜：</b>以F01为例，0–6秒拍乱练和刷手机，12–18秒用计划/器械UI证明，35–40秒下载尾卡；R1据此设计25秒素材：0–3秒情境问题，3–15秒真实计划操作，15–21秒开始训练，21–25秒进入计划预览。借的是结构，不是复制竞品的身材变化或未实现功能。运营交付逐镜脚本、字幕版/无字幕版、封面和CTA；产品逐镜验收界面、数据、承诺与承接页，再约定实验指标。</p>'
r=subprocess.run(['lark-cli','docs','+update','--doc',D,'--command','block_insert_after','--block-id',bid,'--content',x,'--as','user'],capture_output=True,text=True);assert r.returncode==0,r.stdout+r.stderr;assert json.loads(r.stdout)['ok'];print('inserted example',flush=True)
r=subprocess.run(['lark-cli','docs','+fetch','--doc',D,'--scope','keyword','--keyword','视频拆解必须|本轮保留现有16|R2：先讲|怎样转成运营分镜','--detail','full','--as','user'],capture_output=True,text=True);j=json.loads(r.stdout);(p/'method-verified.json').write_text(json.dumps(j,ensure_ascii=False));c=j['data']['document']['content'];assert all(t in c for t in ['连续逐帧视听','撤出本轮投放需求','怎样转成运营分镜']);print('method verified')
