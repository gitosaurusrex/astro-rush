"""Composite the navicomputer and end card. Encode a single inline H.264/AAC film."""
from bisect import bisect_right
from functools import lru_cache
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
from timing import FPS, CUT, DURATION, ZIP, READY, PRINT, STEP, HEADER, CALL, ID, RETURNS, CLOSE, REVEAL

frames, fonts, audio, dest = map(Path,sys.argv[1:5])
def face(name,size):
    return ImageFont.truetype(str(fonts/name),size)

display=face('ZenDots-Regular.ttf',44)
heading=face('ChakraPetch-Bold.ttf',20)
small=face('ChakraPetch-Bold.ttf',16)
ident=face('ChakraPetch-Bold.ttf',23)
black=Image.new('RGB',(1280,720))
def ease(x):
    a=max(0,min(1,x))
    return a*a*(3-2*a)

def title(img,t):
    # Black for one second. Up for 1.25, hold three, down for 1.25.
    text='TO BE CONTINUED...'
    level=round(255*ease((t-CUT-1)/1.25)*ease((DURATION-.5-t)/1.25))
    pen=ImageDraw.Draw(img)
    x=(1280-sum(display.getlength(c) for c in text)-(len(text)-1)*7)/2
    for c in text:
        pen.text((round(x),360),c,font=display,fill=(level,)*3,anchor='lm')
        x+=display.getlength(c)+7

def cursor(pen,x,y):
    pen.rectangle((round(x),y-11,round(x)+13,y+11),'white')

W, H = 432, 212
MARGIN, COLUMN, LINE = 22, 244, 26
ROWS = 5

@lru_cache(None)
def row_image(length,active):
    im=Image.new('RGB',(W,LINE))
    pen=ImageDraw.Draw(im)
    name,code=CALL[:length],ID[:max(0,length-len(CALL))]
    color='white' if active else '#ccd3fa'
    pen.text((MARGIN,13),name,font=ident,anchor='lm',fill=color)
    pen.text((COLUMN,13),code,font=ident,anchor='lm',fill=color)
    if active:
        x=COLUMN+ident.getlength(code) if code else MARGIN+ident.getlength(name)
        cursor(pen,x+5,13)
    return im

def terminal(img,t):
    if t<ZIP or t>=REVEAL:
        return
    left,top=(img.width-W)//2, img.height-H-28
    if t<READY or t>=CLOSE:
        # Unfold from a point. Reverse the motion before the wide reveal.
        progress=(t-ZIP)/(READY-ZIP) if t<READY else (REVEAL-t)/(REVEAL-CLOSE)
        rx=2+round((W/2-2)*ease((progress-.4)/.6))
        ry=2+round((H/2-2)*ease(progress/.4))
        img.paste((0,0,0),(640-rx,top+H//2-ry,640+rx,top+H//2+ry))
        return
    panel=Image.new('RGB',(W,H))
    pen=ImageDraw.Draw(panel)
    # Keep the familiar ship details secondary to the incoming messages.
    pen.text((MARGIN,20),CALL,font=small,fill='#a29dc5',anchor='lm')
    pen.text((W-MARGIN,20),ID,font=small,fill='#a29dc5',anchor='rm')
    k=min(len(HEADER),int((t-PRINT)/STEP+1e-6)+1) if t>=PRINT else 0
    prefix=HEADER[:k]
    pen.text((MARGIN,49),prefix,font=heading,anchor='lm',fill='white')
    count=bisect_right(RETURNS,t)
    if not count and ((t-READY)%.5<.29 or 0<k<len(HEADER)):
        cursor(pen,MARGIN+heading.getlength(prefix)+4,49)
    if count:
        # Leave the local identity pinned as incoming records scroll underneath.
        area=Image.new('RGB',(W,LINE*ROWS))
        elapsed=t-RETURNS[count-1]
        period=RETURNS[count]-RETURNS[count-1] if count<len(RETURNS) else CLOSE-RETURNS[-1]
        scroll=max(0,count-ROWS)*LINE
        if count>ROWS:
            fraction=elapsed/period if period<.25 else ease(elapsed/.16)
            scroll-=round(LINE*(1-fraction))
        total=len(CALL)+len(ID)
        for i in range(max(0,count-ROWS-1),count):
            active=i==count-1
            length=total
            if active and period>=.25:
                length=min(total,1+int(total*elapsed/min(.46,period*.55)))
            area.paste(row_image(length,active),(0,i*LINE-scroll))
        # A short fade at the two edges softens the scroll at eight rows per second.
        mask=Image.new('L',area.size,255)
        for y in range(6):
            for edge in [y,area.height-1-y]:
                mask.paste(round(255*ease(y/6)),(0,edge,W,edge+1))
        panel.paste(area,(0,69),mask)
    soft=panel.filter(ImageFilter.GaussianBlur(3)).point(lambda x:x*.41)
    screen=ImageChops.screen(panel,soft)
    if t>CLOSE-.125:
        screen=screen.point(lambda x:x*ease((CLOSE-t)/.125))
    img.paste(screen,(left,top))

def frame(i):
    t=i/FPS
    if t>=CUT:
        img=black.copy()
        title(img,t)
        return img
    img=Image.open(frames/f'{i:04}.jpg').convert('RGB')
    if t<1.45:
        img=Image.blend(black,img,ease(t/1.45))
    terminal(img,t)
    return img

if len(sys.argv)>5:
    for n in sys.argv[5:]:
        frame(int(n)).save(dest.parent/f'check-{int(n):04}.png')
else:
    with subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24',
        '-s','1280x720','-r',str(FPS),'-i','-','-i',str(audio),'-c:v','libx264','-crf','18',
        '-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k',
        '-movflags','+faststart',str(dest)],stdin=subprocess.PIPE) as proc:
        for i in range(FPS*DURATION):
            proc.stdin.write(frame(i).tobytes())
    if proc.returncode:
        raise SystemExit(proc.returncode)
