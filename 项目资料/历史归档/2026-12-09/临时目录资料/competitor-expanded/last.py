import subprocess,json,pathlib
p=pathlib.Path('/tmp/competitor-expanded');pw='/Users/design/.codex/skills/playwright/scripts/playwright_cli.sh'
targets=[('hevy-tk-recheck','https://www.tiktok.com/@hevyapp'),('ladder-blog2','https://blog.joinladder.com/page/2/'),('meta-hevy','https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&q=Hevy&search_type=keyword_unordered'),('meta-ladder','https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&q=joinladder&search_type=keyword_unordered'),('meta-boostcamp','https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&q=Boostcamp&search_type=keyword_unordered')]
for name,u in targets:
 r=subprocess.run([pw,'--session','fitbod-research','tab-new',u],capture_output=True,text=True,timeout=65)
 (p/(name+'-nav.txt')).write_text(r.stdout+r.stderr)
 r=subprocess.run([pw,'--session','fitbod-research','snapshot'],capture_output=True,text=True,timeout=65);(p/(name+'.txt')).write_text(r.stdout)
 print(name,'saved',flush=True)
