import json,re
from urllib.parse import urlsplit,parse_qs
brands=['Fitbod','Hevy','LADDER','Boostcamp']; data={x:[] for x in brands}
def add(b,p,t,a,k,u,n):data[b].append([p,t,a,k,u,n,'2026-12-07'])
for b,f,lim in [('Fitbod','fitbod-channel-snapshot',7),('Hevy','hevy-channel-snapshot',9),('LADDER','ladder-channel-snapshot',14),('Boostcamp','boost-snapshot',10)]:
 s=open('/tmp/'+f+'.txt').read();seen=set()
 for m in re.finditer(r'link "([^"\n]+)"[^\n]*\n\s+- /url: ((?:/watch\?v=|/shorts/)[^\n]+)',s):
  t,u=m.groups()
  if t in ['了解详情','全部播放','New Product Features']:continue
  video=u.split('/shorts/')[-1] if '/shorts/' in u else parse_qs(urlsplit(u).query)['v'][0]
  if video in seen:continue
  seen.add(video)
  if len(seen)>lim:break
  t=re.sub(r' \d+(?:小时\d+分钟|分钟\d*秒?钟?|秒钟)$','',t)
  u='https://www.youtube.com/'+('shorts/'+video if '/shorts/' in u else 'watch?v='+video)
  add(b,'YouTube',t,b if b!='LADDER' else 'Ladder | Strength Training Plans','官方发布｜短视频' if '/shorts/' in u else '官方发布｜视频',u,'已在官方频道页面核对标题与直达链接；未完整播放，不标记为付费广告。')
add('Fitbod','Meta广告资料库','品牌广告｜资料库编号1324156818652081','Fitbod','广告卡片','https://www.facebook.com/ads/library/?id=1324156818652081','本次浏览器已核对广告卡片；访问状态可能随地区、登录或广告状态变化。')
add('Fitbod','Meta广告资料库','品牌广告｜资料库编号1547696619192601','Fitbod','广告卡片','https://www.facebook.com/ads/library/?id=1547696619192601','已在广告资料库页面核对编号与账号；视频未完整播放。')
add('Fitbod','Meta广告资料库','联名广告｜资料库编号1287937086852147','ArielYu.Fit和Fitbod','广告卡片','https://www.facebook.com/ads/library/?id=1287937086852147','本次浏览器已核对联名账号与广告卡片；视频未完整播放。')
add('Fitbod','官网内容','Fitbod Vs. Hevy: 9 Reasons Fitbod Beats Hevy For Smarter Strength Training','Fitbod','官方文章','https://fitbod.me/blog/fitbod-vs-hevy-9-reasons-fitbod-beats-hevy/','已打开原站文章。')
add('Fitbod','官网内容','Fitbod 官网首页','Fitbod','产品宣传页面','https://fitbod.me/','已打开原站。')
add('Hevy','Reddit','Hevy Community Update #2: Better notes, Trainer grows up, Hevy in ChatGPT, and more','Hevy产品团队（帖子自述）','产品更新帖','https://www.reddit.com/r/Hevy/comments/1xg5xc1/hevy_community_update_2_better_notes_trainer/','公开文本可检索；浏览器可能需要登录或人机验证。')
add('Hevy','Reddit','Hevy Community Update #1: Trainer, native redesign, faster app, and more','Gustavo｜Head of Product（帖子自述）','产品更新帖','https://www.reddit.com/r/Hevy/comments/1umaz02/hevy_community_update_1_trainer_native_redesign/','公开文本可检索；浏览器可能需要登录或人机验证。')
add('Hevy','Reddit','2025 Hevy Recap & Update','Hevy团队（帖子自述）','年度更新帖','https://www.reddit.com/r/Hevy/comments/1q6e2fx/2025_hevy_recap_update/','公开文本可检索；历史发布内容。')
add('Hevy','官网内容','How to Log & Track Workouts Easier and Faster','Hevy','功能介绍','https://www.hevyapp.com/features/track-workouts/','原站公开页面可检索。')
add('Hevy','官网内容','Social Media Shareables - Show off Your Gym Progress With Hevy','Hevy','功能介绍','https://www.hevyapp.com/features/shareable/','原站公开页面可检索。')
add('LADDER','Instagram','Sustain starts November 2nd.','@joinladder','活动发布帖','https://www.instagram.com/p/De9tDlRJoIr/','原站访问受限；由公开索引定位，未独立核验原帖。定位来源：https://imginn.com/p/De9tDlRJoIr/')
add('LADDER','Instagram','It’s glute day– which exercise is Coach Kelly picking?','@joinladder','训练内容帖','https://www.instagram.com/p/DUlde1EDoBI/','原站访问受限；由公开索引定位，未独立核验原帖。定位来源：https://imginn.com/p/DUlde1EDoBI/')
add('LADDER','官网内容','Ladder | Your Daily Workout Plan','Ladder','产品宣传页面','https://www.joinladder.com/','原站公开页面可读取。')
add('LADDER','官网内容','Ladder｜Vitality','Ladder','推广落地页面','https://www.joinladder.com/youtube/vitality','原站页面可检索；仅记录原始页面，不推断流量来源。')
add('Boostcamp','官网内容','Functional Strength 101','Justina Ercole / Boostcamp','教练计划介绍','https://www.boostcamp.app/programs/functional-strength-101','已打开原站页面。')
add('Boostcamp','官网内容','SuperGains (Superset Program)','Dr. Pak / Boostcamp','教练计划介绍','https://www.boostcamp.app/programs/supergains-superset-program','已打开原站页面。')
add('Boostcamp','Reddit','I made a free workout app with the Recommended Routine + Primer. Use it to kickstart your fitness journey!','Boostcamp联合创作者（帖子自述）','产品推广帖','https://www.reddit.com/r/bodyweightfitness/comments/stxlat/i_made_a_free_workout_app_with_the_recommended/','历史内容；公开文本可检索，浏览器可能需要人机验证；文中优惠以原发布时点为准。')
add('Boostcamp','Reddit','10-week mobility program: Length & Strength','Boostcamp社区发布者','训练计划发布帖','https://www.reddit.com/r/Boostcamp/comments/ofplc6/10week_mobility_program_length_strength/','历史内容；公开文本可检索，当前计划及权益可能已变化。')
add('Boostcamp','Apple Podcasts','4. Workout Programs 101 with Eric Helms','The Boostcamp Podcast','播客节目','https://podcasts.apple.com/gb/podcast/4-workout-programs-101-with-eric-helms/id1543740378?i=1000590329575','原平台节目页可检索；未完整收听。')
# 具体素材列表不混入账号主页；无证据的广告不补占位链接。
for b,rows in data.items():
 rows.sort(key=lambda x:({'Meta广告资料库':0,'YouTube':1,'Instagram':2,'Reddit':3,'Apple Podcasts':4,'官网内容':5}[x[0]]))
 assert len({r[4] for r in rows})==len(rows)
 print(b,len(rows))
json.dump(data,open('/tmp/competitor-raw-materials/materials.json','w'),ensure_ascii=False,indent=2)
