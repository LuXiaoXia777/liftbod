import pathlib,subprocess,json
from PIL import Image,ImageDraw,ImageFont
p=pathlib.Path('/tmp/competitor-video-review')
times={'F01':[1,13,38],'F02':[1,66,177],'F03':[1,11,19],'F04':[0,6,60],'H01':[1,10,21],'H03':[0,16,28],'L01':[1,17,28],'L02':[1,12,27],'L03':[1,6,59],'L04':[1,43,69],'B01':[0,40,104]}
for name,ts in times.items():
 ims=[]
 for k,t in enumerate(ts):
  out=p/name/f'key{k}.jpg';args=['ffmpeg','-y','-loglevel','error']
  if name in ['F04','B01']:args+=['-i',str(p/name/f'{t:04d}.png')]
  else:args+=['-ss',str(t),'-i',str(p/name/'source.mp4')]
  vf="scale=480:854:force_original_aspect_ratio=decrease,pad=480:900:(ow-iw)/2:0:color=black"
  subprocess.run(args+['-vf',vf,'-frames:v','1','-q:v','2',str(out)],check=True);im=Image.open(out);draw=ImageDraw.Draw(im);draw.text((20,862),f'{name} - {t}s',font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',24),fill='white');im.save(out,quality=95);ims.append(out)
 args=['ffmpeg','-y','-loglevel','error']
 for im in ims:args+=['-i',str(im)]
 subprocess.run(args+['-filter_complex','[0:v][1:v][2:v]hstack=inputs=3','-frames:v','1','-q:v','2',str(p/name/'storyboard.jpg')],check=True)
 print(name,'ready',flush=True)
(p/'key-times.json').write_text(json.dumps(times))
