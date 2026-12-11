import json,re,pathlib,datetime,urllib.parse,collections
p=pathlib.Path('/tmp/competitor-expanded'); brands=['Fitbod','Hevy','LADDER','Boostcamp']; out={b:[] for b in brands}
def snap(n):
 f=p/(n+'.txt');return f.read_text().split('### Snapshot')[-1] if f.exists() else ''
def add(b,platform,title,acct,typ,url,note,date=''):
 out[b].append([platform,title,acct,typ,url,note,date])
def key(u):
 m=re.search(r'(?:youtu.be/|[?&]v=|/shorts/)([\w-]{11})',u)
 if m:return 'yt:'+m[1]
 return u.rstrip('/')
seen={}
for b in brands:
 cells=json.load(open(p/(b+'+cells-get.json')))['data']['ranges'][0]['cells'];seen[b]={key(r[4]['rich_text'][0]['link']) for r in cells[1:] if r[4].get('rich_text')}
for b,vs in json.load(open(p/'links.json')).items():
 for v in vs.values():
  u=v['url'];d=json.load(open(p/'dates.json')).get(u,{}).get('date','')
  add(b,'YouTube',re.sub(r' \d+(?:小时\d+分钟|分钟\d*秒?钟?|秒钟)$','',v['title']),b,'Shorts' if '/shorts/' in u else '视频',u,'官方频道历史列表已核对标题及链接；未完整播放，未确认付费投放。'+('发布日期来自原页。' if d else '未取得准确发布日期。'),d)
for b,n,acct in [('Fitbod','fitbod','fitbodapp'),('Hevy','hevy','hevyapp'),('LADDER','ladder','joinladder'),('Boostcamp','boostcamp','trainwithboostcamp')]:
 for account,typ,code in re.findall(r'/url: /([^/]+)/((?:p|reel))/([\w-]+)/',snap(n+'-ins')):
  add(b,'Instagram','Instagram '+('Reel' if typ=='reel' else '帖子')+'｜'+code,account,'Reel' if typ=='reel' else '帖子','https://www.instagram.com/'+account+'/'+typ+'/'+code+'/','从品牌官方主页公开作品区定位；原帖正文及准确发布日期未读取。'+('此链接账号与品牌不同，合作或转发关系未核实。' if account!=acct else ''))
 for fn in [n+'-tk',n+'-tk-recheck']:
  ls=snap(fn).splitlines()
  for i,line in enumerate(ls):
   m=re.search(r'/url: (https://www.tiktok.com/@[^/]+/(?:video|photo)/\d+)',line)
   if not m:continue
   caption='';block='\n'.join(ls[i+1:i+6]);im=re.search(r'img "(.*?)" \[',block)
   if im:caption=im[1].split('创作的 ',1)[-1]
   title=(caption[:150]+('…' if len(caption)>150 else '')) if caption else 'TikTok 视频｜'+m[1].split('/')[-1]
   add(b,'TikTok',title,acct,'图文' if '/photo/' in m[1] else '短视频',m[1],'官方账号作品列表已读到链接；文案为卡片可见原文节选；未完整播放，准确发布日期未取得。')
 fbtitle={'Fitbod':"Injuries don't always mean starting over.",'Hevy':'Tag a person who motivates you You can also support each other on @hevyapp','LADDER':'pov: the world’s best coaches'}
 if b in fbtitle:
  urls=re.findall(r'/url: (https://www.facebook.com/(?:[^/]+/posts/[^?\s]+|reel/\d+/))',snap(n+'-fb'))
  for u in urls:add(b,'Facebook',fbtitle[b],acct,'Reel' if '/reel/' in u else '帖子',u,'公开主页已看到帖子原文及直达链接；页面仅显示相对发布时间，日期留空。更多历史内容受登录限制。')
# Official article directories: only individual links, no guessed slugs.
for b,files,base in [('Fitbod',['fitbod-blog'],'https://fitbod.me'),('Boostcamp',['boostcamp-blog','boostcamp-blog2','boostcamp-blog3'],'https://www.boostcamp.app'),('LADDER',['ladder-blog','ladder-blog2'],'https://blog.joinladder.com')]:
 for fn in files:
  ls=snap(fn).splitlines()
  for i,line in enumerate(ls):
   m=re.search(r'/url: (\S+)',line)
   if not m:continue
   u=urllib.parse.urljoin(base,m[1]);path=urllib.parse.urlsplit(u).path
   good=(b=='Fitbod' and re.fullmatch(r'/blog/[^/]+/',path) and '/tag/' not in u) or (b=='Boostcamp' and re.fullmatch(r'/blogs/[^/]+',path)) or (b=='LADDER' and 'blog.joinladder.com' in u and 'kettlebell-' in path)
   if not good:continue
   end=next((j for j in range(i+1,len(ls)) if re.search(r'- .?link ',ls[j])),min(i+15,len(ls)));block='\n'.join(ls[i+1:end]);title='';d=''
   h=re.search(r'heading "(.*?)"',block)
   if h:title=h[1]
   if not title and b=='Fitbod':
    gs=re.findall(r'- generic \[ref=\w+\]: (.+)',block);gs=[x.strip('"') for x in gs if x not in ['TRAINING','NUTRITION','CARDIO','PRODUCT']];title=gs[0] if gs else ''
   if not title:
    lm=re.search(r'link "(.*?)"',ls[i-1]);title=lm[1] if lm else path.rsplit('/',2)[-2]
   tm=re.search(r'time(?: \[ref=\w+\])?: ([A-Za-z]+ \d+, \d{4})',block)
   if tm:
    try:d=datetime.datetime.strptime(tm[1],'%b %d, %Y').date().isoformat()
    except:pass
   add(b,'官网／SEO内容',title,b+' 官网','文章',u,'官网文章目录或正文链接已核对；未核对 Google 排名和搜索流量。'+('日期为目录显示日期，尚未区分首次发布与更新。' if d else '准确发布日期未取得。'),'') # directory dates may be modified, don't assert publication
# Hevy official category dates and exact linked URLs
items=[('deload-week','Deload Week: What It Is, and How to Do It','2026-10-28'),('pull-up-progression','Pull-Up Progression: How to Get Your First Pull-Up','2026-10-15'),('first-day-at-the-gym','Your First Day at the Gym: Step-By-Step Guide','2026-09-30'),('gym-mistakes','11 Gym Mistakes Beginners Make and How to Fix Them','2026-09-23'),('strength-training-over-40','Strength Training Over 40: A 10-Point Checklist Before You Start','2026-09-16'),('powerbuilding','Powerbuilding: Full Guide (+4-Day Split With Progression)','2026-09-09'),('beginner-gains','Beginner Gains: Maximize Your First Year of Training','2026-09-01'),('junk-volume',"Can ‘Junk Volume’ Stop Muscle Building Progress?",'2026-08-13'),('volume-vs-intensity','Volume vs. Intensity: A Veteran Coach’s Final Take','2026-08-06'),('gym-plateau','Gym Plateau: What It Is and How To Push Past One','2026-07-30')]
for slug,title,d in items:add('Hevy','官网／SEO内容',title,'Hevy 官网','文章','https://www.hevyapp.com/'+slug+'/','官方博客分类页及文章链接已核对；日期为分类页作者署名旁日期；未核对 Google 排名和搜索流量。',d)
# Ad library: retain only confirmed named advertisers, not keyword mentions.
for b,fn in [('LADDER',p/'meta-ladder.txt'),('Fitbod',pathlib.Path('/tmp/fitbod-research-20261207/meta-snapshot.txt'))]:
 if not fn.exists():continue
 text=fn.read_text().split('### Snapshot')[-1]
 for m in re.finditer(r'资料库编号：(\d+)(.*?)(?=资料库编号：|$)',text,re.S):
  names=re.findall(r'link "([^"]+)"[^\n]*\n\s*- /url: https://www.facebook.com/[^\n]+',m[2])
  if not any(x.lower()==b.lower() for x in names):continue
  start=re.search(r'(\d{4}年\d+月\d+日)开始投放',m[2])
  add(b,'Meta广告资料库','广告卡片｜资料库编号'+m[1],' / '.join(names[:3]),'广告卡片','https://www.facebook.com/ads/library/?id='+m[1],'已核对广告主；美国、在投筛选下的公开结果，非全球全历史。素材原始发布日期未知。'+('广告开始投放：'+start[1]+'。' if start else ''))
for b in brands:
 final=[]
 for row in out[b]:
  k=key(row[4])
  if k not in seen[b]:seen[b].add(k);final.append(row)
 out[b]=final
json.dump(out,open(p/'new-rows.json','w'),ensure_ascii=False,indent=2)
print({b:dict(collections.Counter(r[0] for r in rows)) for b,rows in out.items()})
