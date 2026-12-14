"""Composite the scanner and end card, then deliver H.264/AAC with fast start."""
from PIL import Image,ImageFont,ImageDraw,ImageFilter,ImageChops
from pathlib import Path
import json,sys,subprocess,math
frames,fonts,audio,dest=map(Path,sys.argv[1:5])
def face(name,size): return ImageFont.truetype(str(fonts/name),size)
display=face('ZenDots-Regular.ttf',46)
label=face('ChakraPetch-Bold.ttf',22)
small=face('ChakraPetch-Bold.ttf',17)
width,height=1280,720
black=Image.new('RGB',(width,height))
def clamp(x):return max(0,min(1,x))
def ease(x):
    a=clamp(x)
    return a*a*(3-2*a)
def title(draw,y,text,font,level,spacing):
    length=sum(font.getlength(c) for c in text)+(len(text)-1)*spacing
    x=(width-length)/2
    for c in text:
        draw.text((round(x),y),c,font=font,fill=(level,)*3,anchor='lm')
        x+=font.getlength(c)+spacing
def frame(i):
    t=i/24
    if t>=17:
        # One second of pure black, fade up, hold, fade out and rest.
        img=black.copy()
        bright=round(255*ease((t-18)/1.25)*ease((22.5-t)/1.25))
        title(ImageDraw.Draw(img),360,'TO BE CONTINUED',display,bright,8)
        return img
    img=Image.open(frames/f'{i:03}.jpg').convert('RGB')
    bloom=img.resize((320,180)).point(lambda a:max(0,a-125)*.60).filter(ImageFilter.GaussianBlur(4))
    img=ImageChops.screen(img,bloom.resize(img.size))
    draw=ImageDraw.Draw(img,'RGBA')
    # Projected anchors use the actual positions of the Skiffs in the take.
    targets=json.loads((frames/f'{i:03}.json').read_text())
    def ink(col,p=1):return (*col,round(clamp(p)*255))
    cyan=(96,247,255)
    white=(250,250,255)
    def banner(msg,y,opacity):
        w=label.getlength(msg)/2+27
        draw.rectangle((640-w,y-22,640+w,y+22),ink((7,4,20),opacity*.9))
        draw.rectangle((640-w,y-22,643-w,y+22),ink(cyan,opacity))
        draw.text((640,y),msg,anchor='mm',font=label,fill=ink(white,opacity))
    if 1.1<t<4.6:
        banner('OVERMIND   /   OFFLINE',608,ease((t-1.1)*2)*ease((4.6-t)*2))
    if 5.5<t<8.55:
        banner('FRIENDLY TRANSPONDER DETECTED',608,ease((t-5.5)*4)*ease((8.55-t)*3))
    times={159:8.6,161:9.8,160:11,158:12.4,162:12.4,169:13.15,170:13.15,168:14.49,171:16.1}
    for idx,x,y,r in targets:
        start=times.get(idx,99)
        if t<start:continue
        x,y=round(x),round(y)
        if x<51 or x>1229:continue
        a=ease((t-start)*5)*clamp((min(x,1280-x)-51)/27)
        sign=1 if idx>=168 else -1
        h=y+sign*56
        draw.line((x,y+sign*11,x,h),fill=ink(cyan,a*.82),width=2)
        for side in [-1,1]:
            draw.line((x+side*8,y-6,x+side*13,y-6,x+side*13,y+6,x+side*8,y+6),ink(cyan,a),2)
        draw.rectangle((x-50,h-14,x+50,h+14),ink((4,8,23),a*.91))
        draw.text((x,h),'SKIFF 01',anchor='mm',fill=ink(cyan,a),font=small)
    if t>13.7:
        count=round(9*2**((t-13.7)*2.85))
        banner(f'MATCHING CALL SIGNS    /    {count:04d}',608,ease((t-13.7)*3))
    return img
if len(sys.argv)>5:
    for n in sys.argv[5:]: frame(int(n)).save('/tmp/check'+n+'.png')
else:
    with subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','24','-i','-','-i',str(audio),'-c:v','libx264','-crf','17','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',str(dest)],stdin=subprocess.PIPE) as proc:
        for i in range(552):
            proc.stdin.write(frame(i).tobytes())
    if proc.returncode: raise SystemExit(proc.returncode)
