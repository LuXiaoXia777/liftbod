import json,subprocess
from pathlib import Path
from html import escape
root=Path('/tmp/pm-research-docs')
reports=[('market','SMzZdnfPCoW74fxDOoach5qYnTd','市场调研报告',[
('一、核心结论与产品建议','优先服务的人群、最值得解决的问题、竞争机会及产品优先级。'),
('二、市场概况','力量训练应用的市场范围、需求变化、市场规模与增长趋势；训练工具、课程订阅、教练服务及免费替代方案的竞争关系。'),
('三、用户需求','不同训练经验、训练目标、器械条件和时间安排下的需求；开始训练、制定计划、执行训练、查看进步和中断恢复时的困难；付费动机与放弃原因。'),
('四、竞争格局','直接竞品、间接竞品及替代方案；各类产品服务的人群、核心价值与价格区间。重点比较 Fitbod、Hevy、LADDER、Boostcamp，并补充影响用户选择的其他方案。'),
('五、重点竞品对比','定位与目标用户、核心训练流程、计划与记录能力、持续使用机制、免费与付费权益、定价、体验优势和不足；用户好评与差评中的共同问题。'),
('六、市场机会与差异化','尚未被充分满足的需求、现有解决方案的不足、我们能够提供的独特价值；机会成立的依据与不确定性。'),
('七、产品方向与优先级','目标人群和使用场景建议；首版核心能力、后续功能与暂不投入的方向；关键假设及验证方式。'),
('八、资料来源','市场数据、产品页面、价格页面、用户评价和体验记录的原始链接及必要截图。')]),
('ads','XmuNd5FQTorgKCxLlZmcWxugnse','投放调研报告',[
('一、竞品推广概览','各竞品的推广平台、内容面向人群、主推卖点、素材形式和转化路径；付费广告与日常运营分别呈现。'),
('二、渠道布局','TikTok、Instagram、Facebook、YouTube、Google 搜索与 SEO、官网及社区的使用情况；账号、内容主题、更新节奏与引流入口。'),
('三、付费广告与商业合作','可确认的广告和达人合作；投放主题、创意变体、所示上线时间、优惠权益、行动按钮与落地页。'),
('四、日常运营与 SEO','社媒内容栏目、教练与用户内容、互动方式；搜索关键词、文章、训练计划页和工具页如何吸引用户并引导下一步行动。'),
('五、推广人群与素材规律','跨平台、跨时间反复出现的人群、场景和卖点；素材主题与形式、发布节奏和复用方式。代表视频的开头吸引、产品展示、可信依据与转化引导，附截图和链接。'),
('六、转化路径','从素材到主页、落地页、应用商店、注册、试用和付费的实际路径；推广承诺与产品体验是否一致、哪些步骤可能造成流失。'),
('七、可借鉴的方向','各竞品的推广规律及对应素材；适合我们的渠道、表达方式与承接方式，以及采用这些方向所需的产品能力。'),
('八、给运营的投放需求','每项需求包含：业务目标、目标人群与场景、核心卖点、真实功能证明、参考素材、制作要求、行动引导、承接页面、优先级及产品与运营分工。'),
('九、测试与效果判断','首批测试方向、对照方案、关键转化事件和判断条件；后续依据我方实际曝光、点击、注册、试用与付费数据调整。'),
('十、素材来源','原始素材链接、发布日期、代表截图及广告身份依据。')])]
for key,token,title,sections in reports:
    xml='<title>'+title+'</title><p>调研大纲</p>'+''.join('<h1>'+escape(h)+'</h1><p>'+escape(p)+'</p>' for h,p in sections)
    if key=='ads': xml+='<p><a href="https://my.feishu.cn/wiki/VzjYwlqzviLt2bkiX6wcZc8UnIX">竞品原始投放与运营素材</a></p>'
    (root/(key+'-clean.xml')).write_text(xml)
    revision=json.loads((root/(key+'-now.json')).read_text())['data']['document']['revision_id']
    result=subprocess.run(['lark-cli','docs','+update','--doc',token,'--command','overwrite','--revision-id',str(revision),'--content','-','--as','user'],input=xml,text=True,capture_output=True)
    (root/(key+'-clean-result.json')).write_text(result.stdout)
    if result.returncode: raise RuntimeError(result.stderr+result.stdout)
    data=json.loads(result.stdout)
    print(key,json.dumps(data,ensure_ascii=False))
