import subprocess,json,pathlib
p=pathlib.Path('/tmp/competitor-expanded');pw='/Users/design/.codex/skills/playwright/scripts/playwright_cli.sh'
targets=[('boostcamp-ins','https://www.instagram.com/trainwithboostcamp/'),('ladder-fb','https://www.facebook.com/joinladder/'),('ladder-blog','https://blog.joinladder.com/'),('boostcamp-blog2','https://www.boostcamp.app/blogs?page=2'),('boostcamp-blog3','https://www.boostcamp.app/blogs?page=3')]
for name,u in targets:
 r=subprocess.run([pw,'--session','fitbod-research','tab-new',u],capture_output=True,text=True,timeout=65)
 (p/(name+'-nav.txt')).write_text(r.stdout+r.stderr)
 r=subprocess.run([pw,'--session','fitbod-research','snapshot'],capture_output=True,text=True,timeout=65);(p/(name+'.txt')).write_text(r.stdout)
 print(name,'saved',flush=True)
