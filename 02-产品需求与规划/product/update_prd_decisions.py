import json,subprocess,pathlib
D='KWUJdGZVQo4mGZxDbrccevjzn5c'
changes={
'doxcnxZjCNyP9iy963eMCU84ZMd':'版本：v0.2 · 2026年11月19日 · 已补充产品规则，待确认项见第8节。',
'doxcnfjesBciJ4wYCWubXnxCbCS':'面向海外英语用户，首批关注30岁以上、在健身房训练、希望练出并维持肌肉和线条的男女。通过系统推荐的单次动作组合或个人计划，完成训练、积累记录，并看清各部位训练分布。年龄是初始用户范围，尚未验证为独立付费理由。',
'doxcnSs57jGJ70ZFiYNzSet83Xf':'官方计划是一套单次训练动作组合，由系统推荐；只有一个免费，其他需 Pro。<br/>免费用户最多创建12个个人计划，动作库全部开放。<br/>Pro采用订阅，到期后不能再练已加入的付费官方计划。<br/>日历记录打卡与历史；人体图用颜色深浅显示肌群训练量；训练结束后可写心得。',
'doxcn4xJ3swvMPkVBqklSAklZ3e':'推荐先采用明确规则，不自动生成未经审核的动作组合。<br/>人体图先按已完成正式组数着色。<br/>历史记录、个人计划及训练心得不因订阅到期而删除。<br/>具体交互默认值均在对应章节标为建议。',
'doxcnh35YZYEnqeNFFGnxGkjyJf':'<b>官方计划。</b>一套计划就是一次训练的动作组合，例如肩背、臀腿或胸部训练。由系统推荐，用户决定是否加入及开始。卡片展示名称、目标肌群、经验要求、器械、预计时长和免费／Pro标识；详情展示动作顺序、组数、次数与休息时间。',
'doxcn0bvQ1aUh0ONDBQwJpqZHle':'<b>统一定义。</b>官方计划是系统提供的单次动作组合；个人计划是用户保存的单次动作组合；训练记录是实际完成的一次训练。不同次训练可以轮换部位，本版不把单个计划定义为多日课表或阶段内只练一个部位。',
'doxcnfFDzhtkrR6bY6zvZlF7G3c':'<b>个人计划。</b>免费用户最多创建12个个人计划，动作库全部开放。支持命名、编辑、复制、调整动作顺序、组数、次数、重量和休息时间。建议按当前保留的个人计划计数，删除后释放名额，复制同样占一个名额；已加入的官方计划独立存放、不占12个名额。Pro个人计划上限仍待确认。',
'doxcnTwiqJMGVxmuoeVERcTMerd':'<b>动作库与添加。</b>建议按名称、部位和器械搜索筛选，详情含示范、主要／辅助肌群及动作要点。选动作后添加到个人计划；从官方库加入整套组合时保留官方来源及会员权限，不直接转成普通个人计划。动作库开放意味着用户可以手动搭配类似动作，Pro必须靠编排和推荐质量体现价值。',
'doxcneCaar5HiHVlTEhrJxb10Wf':'<b>继续或跳过。</b>用户没有按原计划练，下次打开需提供继续原计划或跳过的选择。交互建议：未开始的组合保留在首页，继续即打开原组合；跳过后返回推荐列表，不记为完成，也不打卡。若已有训练草稿，继续恢复已填组数；跳过前可保存已完成部分或确认放弃。关闭提示保留原状态，跳过不删除计划模板。',
'doxcn3SfUacwvcoppjZdCYO6aUb':'历史详情展示计划名称、起止时间、完成动作、逐组重量与次数、心得。建议支持编辑、补录或删除；删除需确认，修改后日历和统计一并重新计算。删除计划模板不删除历史训练快照。',
'doxcn5vOOCBFQurZex7632N5VAc':'<b>训练心得。</b>训练保存后提供可跳过的文字输入区，记录当次感受。第一版只做个人记录，不做公开动态、评论和关注。建议从历史详情查看和修改；不写心得也正常保存训练和打卡。补录记录单独标识。',
'doxcniq9jjyULaqg4Y8t7zcoJrQ':'<b>人体图表达训练分布。</b>同一统计范围内，某部位训练量越多颜色越红，训练量较少则较浅；没有记录显示中性色。它回答“练过哪里、练了多少”，不表示肌肉恢复、增肌量或体脂率。',
'doxcnZqA7nBQ53dUORUKwk1D8Uc':'支持正面／背面。建议先用已完成正式组数衡量：0组灰色、1–4组浅红、5–9组中红、10组及以上深红。此分档仅为原型展示建议，不是科学训练量目标；切换统计范围后重新汇总，并显示组数与图例。',
'doxcnMoselBt20HAnsQGlorFaLd':'已确定：一个官方组合免费，其余官方组合需 Pro；免费用户最多12个个人计划，完整动作库开放；Pro按订阅提供，到期后已加入的付费官方组合不能继续训练。以下标注“建议”的细节仍需确认。',
'doxcnRzkcWTqlB1l6Jf1hWsf2Xg':'最多12个个人计划；完整动作库开放。建议第13个的保存／复制入口说明上限，允许返回管理已有计划，并保留未保存内容。',
'doxcn7f6smlYoJQfmKpnVf571pf':'动作库全部开放；个人计划数量上限待确认，暂不承诺无限。',
'doxcnDBjl51SA3Vn2GjFrb6uAoe':'已加入的付费官方计划不能再开始训练。建议保留列表、历史和个人修改，显示“Pro已到期”；续订后恢复使用。跨到期时刻的进行中训练如何处理待确认。',
'doxcnvqcozuluzprHhe6h1oYwkg':'<b>Pro为订阅。</b>售卖周期、价格、试用天数和优惠尚未确定。原型用明确的待定占位，不编造已确认价格；正式支付接入前必须补齐。',
'doxcntETft8xCupa3UAzc9mUglh':'订阅页需展示解锁的官方组合权益、扣款金额与周期、试用后金额（如有）、自动续费与取消方式，以及恢复购买入口。建议取消续费后保留已付费期内权益；购买失败、用户取消或网络异常时不显示成功。重新登录或恢复购买后应恢复同账号有效权益。',
'doxcnxNUi8ebdYpkP0V0zjb4QHg':'建议免费官方组合固定为一套，具体组合待选；不要把“每次任选一个免费”默认为需求。付费详情需要讲清适合谁、动作如何搭配、需要哪些器械以及一次练多久。模板修改与会员权限分开保存，修改不解除付费标识。',
'doxcndByDYCxvONQ72ibZGuLquf':'能搜索动作、排序和保存，再次打开内容一致；免费用户可创建12个，第13个不能保存，原内容不丢失；删除后是否释放名额按最终规则验证。',
'doxcnQrwe6NSarBsJ8mA4odwyth':'到期后付费官方组合不能开始训练；免费组合和个人记录不受影响；恢复有效订阅后无需重新加入官方计划。',
'doxcniUf3t8SmyyNQDYPAEQytee':'首批官方组合：免费哪一套、付费有哪些；各自适用经验、器械与时长。',
'doxcnfHwMKfiLcsc0BUAN1ag3Ph':'推荐输入与规则：是否采集经验、目标、可用时长和器械；仅推荐组合，还是也提示部位轮换顺序。',
'doxcnf0CYQGWmQKqUfXPLESHLwh':'确认建议细节：Pro个人计划上限；删除是否释放12个名额；会员训练进行中到期如何处理。',
'doxcnhrYYNDXq8y8kqHI98ZAZ3e':'订阅价格、售卖周期、是否试用；原型阶段可暂用待定文案。',
}
pathlib.Path('product/prd-patches').mkdir(exist_ok=True)
for i,(bid,txt) in enumerate(changes.items()):
 tag='checkbox done="false"' if bid in ['doxcniUf3t8SmyyNQDYPAEQytee','doxcnfHwMKfiLcsc0BUAN1ag3Ph','doxcnf0CYQGWmQKqUfXPLESHLwh','doxcnhrYYNDXq8y8kqHI98ZAZ3e'] else 'p'
 xml=f'<{tag}>{txt}</{tag.split()[0]}>'
 p=pathlib.Path(f'product/prd-patches/{i:02}.xml');p.write_text(xml)
 r=subprocess.run(['lark-cli','docs','+update','--as','user','--doc',D,'--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True)
 try: j=json.loads(r.stdout)
 except: print(r.stderr or r.stdout,flush=True);raise SystemExit(1)
 pathlib.Path(f'product/prd-patches/{i:02}-result.json').write_text(r.stdout)
 print(i,j.get('ok'),j.get('data',{}).get('result'),flush=True)
 if not j.get('ok') or j.get('data',{}).get('result') not in ['success']: raise SystemExit(1)
