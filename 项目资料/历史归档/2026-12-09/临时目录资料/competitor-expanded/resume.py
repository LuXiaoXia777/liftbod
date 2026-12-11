import subprocess,re,json,pathlib,time
p=pathlib.Path('/tmp/competitor-expanded');pw='/Users/design/.codex/skills/playwright/scripts/playwright_cli.sh';out=json.load(open(p/'links.json'));audit=json.load(open(p/'audit.json'))
def run(*args):
 r=subprocess.run([pw,'--session','fitbod-research',*args],capture_output=True,text=True,timeout=75)
 if r.returncode:raise RuntimeError(r.stderr+r.stdout)
 return r.stdout
for b,h in [('Hevy','hevyapp'),('LADDER','Joinladder'),('Boostcamp','TrainWithBoostcamp')]:
 out[b]={}
 for section in ['videos','shorts']:
  try:run('tab-new',f'https://www.youtube.com/@{h}/{section}')
  except RuntimeError:run('tab-new',f'https://www.youtube.com/@{h}/{section}')
  stable=0;prev=0;entries={}
  for step in range(18):
   snap=run('snapshot');(p/f'{b}-{section}-{step}.txt').write_text(snap)
   for m in re.finditer(r'link "([^"\n]+)"[^\n]*\n\s+- /url: ((?:/watch\?v=|/shorts/)[^\n]+)',snap):
    t,u=m.groups()
    if t in ['全部播放','了解详情','Shorts']:continue
    vid=re.search(r'(?:v=|/shorts/)([\w-]+)',u).group(1)
    entries[vid]={'title':t,'url':'https://www.youtube.com/'+('shorts/'+vid if '/shorts/' in u else 'watch?v='+vid),'section':section}
   stable=stable+1 if len(entries)==prev else 0;prev=len(entries)
   if stable>=3:break
   run('press','End')
  out[b].update(entries);audit.append({'brand':b,'section':section,'count':len(entries),'scroll_rounds':step,'no_new_links_rounds':stable,'url':f'https://www.youtube.com/@{h}/{section}'})
  json.dump(out,open(p/'links.json','w'),ensure_ascii=False,indent=2);json.dump(audit,open(p/'audit.json','w'),ensure_ascii=False,indent=2)
  print(b,section,len(entries),'scrolls',step,'stable',stable,flush=True)
