import subprocess,json,pathlib
p=pathlib.Path('/tmp/competitor-expanded');pw='/Users/design/.codex/skills/playwright/scripts/playwright_cli.sh'
targets=[('fitbod-blog','https://fitbod.me/blog/'),('hevy-blog','https://www.hevyapp.com/articles/'),('ladder-home','https://www.joinladder.com/'),('boostcamp-blog','https://www.boostcamp.app/blogs'),('fitbod-ins','https://www.instagram.com/fitbodapp/'),('hevy-ins','https://www.instagram.com/hevyapp/'),('ladder-ins','https://www.instagram.com/joinladder/'),('fitbod-tk','https://www.tiktok.com/@fitbodapp'),('hevy-tk','https://www.tiktok.com/@hevyapp'),('ladder-tk','https://www.tiktok.com/@joinladder'),('fitbod-fb','https://www.facebook.com/fitbodapp/'),('hevy-fb','https://www.facebook.com/hevyapp/')]
for name,u in targets:
 r=subprocess.run([pw,'--session','fitbod-research','tab-new',u],capture_output=True,text=True,timeout=65)
 (p/(name+'-nav.txt')).write_text(r.stdout+r.stderr)
 r=subprocess.run([pw,'--session','fitbod-research','snapshot'],capture_output=True,text=True,timeout=65);(p/(name+'.txt')).write_text(r.stdout)
 print(name,'saved',flush=True)
