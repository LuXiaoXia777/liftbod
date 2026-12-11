import json,subprocess,pathlib,re
p=pathlib.Path('/tmp/competitor-video-review');pw='/Users/design/.codex/skills/playwright/scripts/playwright_cli.sh';rs=json.load(open('/tmp/competitor-expanded/deep-data.json'))[0][2]
for r in rs:
 if r[0]=='F04' or not ('视频' in r[8] or 'Reel' in r[8] or '播客' in r[8]):continue
 out=p/r[0];out.mkdir(exist_ok=True)
 def call(c,a):
  try:
   x=subprocess.run([pw,'--session','fitbod-research',c,a],capture_output=True,text=True,timeout=65);return x.stdout+x.stderr
  except subprocess.TimeoutExpired:return 'TIMEOUT'
 (out/'nav.txt').write_text(call('tab-new',r[-1]))
 (out/'snapshot.txt').write_text(call('snapshot',''))
 s=call('eval','JSON.stringify({url:location.href,videos:Array.from(document.querySelectorAll("video")).map(v=>({duration:v.duration,time:v.currentTime,paused:v.paused,ready:v.readyState,src:v.currentSrc})),text:document.body.innerText.slice(-3000)})')
 (out/'media.txt').write_text(s);print(r[0],s[:600].replace('\n',' '),flush=True)
