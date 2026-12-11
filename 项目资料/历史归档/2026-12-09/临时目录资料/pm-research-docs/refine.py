import subprocess,json
M='SMzZdnfPCoW74fxDOoach5qYnTd'; A='XmuNd5FQTorgKCxLlZmcWxugnse'
edits=[(M,'力量训练应用的市场范围、需求变化、市场规模与增长趋势；训练工具、课程订阅、教练服务及免费替代方案的竞争关系。','目标国家、语言与研究时间范围；力量训练应用的需求变化、可服务市场及增长趋势；训练工具、课程订阅、教练服务和免费替代方案的竞争关系。'),(M,'目标人群和使用场景建议；首版核心能力、后续功能与暂不投入的方向；关键假设及验证方式。','目标人群和使用场景建议；首版核心能力、后续功能与暂不投入的方向；定价与试用建议、交付成本及获客成本可承受范围的测算假设；开发前优先验证的需求、付费意愿与产品能力。'),(A,'每项需求包含：业务目标、目标人群与场景、核心卖点、真实功能证明、参考素材、制作要求、行动引导、承接页面、优先级及产品与运营分工。','开发前共同输入：目标国家与语言、优先人群与场景、待验证卖点、首版能力与未上线边界、原型或演示、价格与试用假设、测试目标及预算上限。\nAds＋SEO：搜索需求与关键词方向、页面主题和信息结构、搜索广告文案、落地页及网站开发需求。Ads 的具体渠道以团队职责为准。\nMeta：人群与使用场景、卖点与证明方式、代表素材、首批创意测试方向、脚本和素材需求。\n共同交付：广告或内容→承接页面→预约、报名或试用的路径，转化事件与来源记录、上线条件、优先级、负责人及时间。产品提供事实与业务目标，运营制定渠道执行方案并反馈所需页面和素材，研发实现承接与数据记录。'),(A,'首批测试方向、对照方案、关键转化事件和判断条件；后续依据我方实际曝光、点击、注册、试用与付费数据调整。','开发前：验证人群、问题、卖点与报名意愿；有明确标注产品状态的承接页、可用表单和数据记录后，再决定是否小额投放。\n开发中：准备内容与素材，建设 SEO 页面，联调落地页、来源归因和转化事件。\n上线后：验证激活、试用、付费与留存，结合实际成本决定继续、调整或停止；开发前的点击和报名不能代替付费与留存结果。\n各轮测试的主要变量、预算上限、观察周期和判断条件；SEO 与付费广告分别评估。')]
for token,old,new in edits:
 r=subprocess.run(['lark-cli','docs','+update','--doc',token,'--command','str_replace','--pattern',old,'--content',new.replace('\n','<br/>'),'--as','user'],capture_output=True,text=True)
 if r.returncode: raise RuntimeError(r.stdout+r.stderr)
 j=json.loads(r.stdout); assert j.get('ok'),j
 print(token,j['data'].get('result'))
for key,token in [('market',M),('ads',A)]:
 r=subprocess.run(['lark-cli','docs','+fetch','--doc',token,'--as','user'],capture_output=True,text=True,check=True)
 open('/tmp/pm-research-docs/'+key+'-refined.json','w').write(r.stdout)
 c=json.loads(r.stdout)['data']['document']['content']
 assert ('获客成本可承受范围' if key=='market' else '开发前：验证人群') in c
 print(key,'verified')
