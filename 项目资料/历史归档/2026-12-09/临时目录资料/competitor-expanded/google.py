import subprocess,json,pathlib
p=pathlib.Path('/tmp/competitor-expanded');pw='/Users/design/.codex/skills/playwright/scripts/playwright_cli.sh'
targets=[('google-fitbod','https://www.google.com/search?q=site%3Afitbod.me%2Fblog%2F'),('google-hevy','https://www.google.com/search?q=site%3Ahevyapp.com+workout'),('google-ladder','https://www.google.com/search?q=site%3Ablog.joinladder.com'),('google-boostcamp','https://www.google.com/search?q=site%3Aboostcamp.app%2Fblogs%2F')]
for name,u in targets:
 r=subprocess.run([pw,'--session','fitbod-research','tab-new',u],capture_output=True,text=True,timeout=65)
 (p/(name+'-nav.txt')).write_text(r.stdout+r.stderr)
 r=subprocess.run([pw,'--session','fitbod-research','snapshot'],capture_output=True,text=True,timeout=65);(p/(name+'.txt')).write_text(r.stdout)
 print(name,'saved',flush=True)
