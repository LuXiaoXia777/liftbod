import subprocess,json,pathlib
p=pathlib.Path('/tmp/competitor-video-review');pw='/Users/design/.codex/skills/playwright/scripts/playwright_cli.sh'
for name,tab,d,step in [('B01',53,122,2),('B02',54,6277,60)]:
 r=subprocess.run([pw,'--session','fitbod-research','tab-select',str(tab)],capture_output=True,text=True,timeout=90)
 times=sorted(set(range(0,d,step))|set(range(max(0,d-30),d,2)))
 for i in range(0,len(times),20):
  ts=times[i:i+20]
  js='''async () => { const v=page.locator('video').first();await v.evaluate(v=>{v.pause();v.loop=false});for(const t of TIMES){await v.evaluate((v,t)=>new Promise(r=>{v.addEventListener('seeked',()=>r(),{once:true});v.currentTime=t+0.01}),t);await page.waitForTimeout(200);await v.screenshot({path:ROOT+'/'+String(t).padStart(4,'0')+'.png'});}return TIMES;}'''.replace('TIMES',json.dumps(ts)).replace('ROOT',json.dumps(str(p/name)))
  r=subprocess.run([pw,'--session','fitbod-research','run-code',js],capture_output=True,text=True,timeout=150);(p/name/f'capture{i}.txt').write_text(r.stdout+r.stderr);print(name,ts[0],ts[-1],r.returncode,flush=True)
 subprocess.run(['ffmpeg','-y','-loglevel','error','-pattern_type','glob','-i',str(p/name/'[0-9]*.png'),'-vf','scale=480:-1,tile=4x4','-q:v','3',str(p/name/'contact%02d.jpg')],check=True)
