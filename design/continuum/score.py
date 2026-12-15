"""Stereo score, scanner Foley and transponder tones, followed by digital silence."""
import numpy as np
from scipy import signal
from scipy.io.wavfile import write
from timing import FPS, CUT, DURATION, FIRST_MATCH, INTRO_END, ZIP, READY, PRINT, STEP, HEADER, RETURNS, CLOSE, REVEAL
import sys
rate=48000
rng=np.random.default_rng(71)
out=np.zeros((rate*DURATION,2))
pi=np.pi
def time(duration):
    return np.arange(round(rate*duration))/rate

def mix(start,x,pan=0):
    i=round(start*rate)
    n=min(len(x),CUT*rate-i)
    out[i:i+n]+=x[:n,None]*np.sqrt([1-pan,1+pan])

def noise(t,lo,hi):
    y=signal.sosfilt(signal.butter(3,[lo,hi],fs=rate,btype='bandpass',output='sos'),rng.normal(size=len(t)))
    return y/y.std()

def hz(midi): return 440*2**((midi-69)/12)

def bell(start,midi,amp,pan,decay=1.4):
    t=time(4)
    f=hz(midi)*2*pi*t
    x=(np.sin(f)+.28*np.sin(2.004*f)+.12*np.sin(3.009*f))
    x*=np.minimum(1,(4-t)/.08)
    mix(start,x*amp*np.exp(-t/decay)*(1-np.exp(-t*180)),pan)

# A quiet D major add9, a short answering phrase and the rush of air.
def pad(start,length,notes,level,bright=False):
    t=time(length)
    u=t/length
    env=np.minimum(t*.94,1)**1.7
    env*= (.71+.29*np.sin(pi*u)) if bright else (.23+.77*u*u)
    for m in notes:
        for detune,pan in [(-.002,-.73),(.002,.73)]:
            phase=2*pi*hz(m)*(1+detune)*t+.21*np.sin(2*pi*t*1.2)+rng.random()*pi
            x=np.sin(phase)
            for k in range(2,4 if bright else 7):
                x+=np.sin(k*phase)*(.26 if bright else u**(k*.4))/k
            mix(start,x*level*env,pan)

pad(0,INTRO_END,[38,45,54,61,64,69],.037,True)
for i,(at,m) in enumerate([(.5,69),(1.25,74),(2,78),(3.25,76),(3.75,81)]):
    bell(at,m,.062,(i-2)*.27)
for pan in [-.88,.88]:
    t=time(5)
    mix(0,noise(t,85,390)*.016*np.sin(pi*t/5)**.6,pan)
# Keep the opening chord and its reflections separate from the scanner.
intro=out[:round(INTRO_END*rate)].copy()
out.fill(0)

# Under half a second, with the second pitch change at the horizontal stretch.
t=time(READY-ZIP)
f=265*2**(4.12*t+.51*np.clip((t-4/FPS)*34,0,1))
ph=np.cumsum(f)*2*pi/rate
mix(ZIP,(.114*np.sin(ph)+.039*np.sin(2*ph)+.023*noise(t,640,5800))*np.sin(pi*t/(READY-ZIP))**.82)
def chirp(start,f,level,pan=0,d=.043):
    t=time(d)
    mix(start,level*np.sin(2*pi*f*t)*np.sin(pi*t/d)**1.4,pan)

for i,c in enumerate(HEADER):
    if c!=' ':
        chirp(PRINT+i*STEP,[880,988,880,1175,988][i%5],.074)
for i,start in enumerate(RETURNS):
    level=.085*(1-.72*(start-RETURNS[0])/(CLOSE-RETURNS[0]))
    pan=0 if i==0 else (-1)**i*.28
    chirp(start,988,level,pan,.055)
    if start<16.5:
        chirp(start+2/FPS,1319,.67*level,pan,.051)

# Wait for the first ID to finish printing before the low D enters.
# Lock the pulse to the returning IDs until the receiver folds shut.
for start,notes,amp in [(INTRO_END,[26,33,50],.060),(12.5,[41,53,64],.047),
                        (15.5,[34,46,53,62],.046),(REVEAL,[31,38,55,64],.042),
                        (22.5,[33,45,52,58,61,69],.041),(25,[45,52,62,70,74,81],.044)]:
    pad(start,CUT-start,notes,amp)
t=time(1.3)
pulse=np.exp(-t*6)*np.minimum(t*140,1)*np.sin(2*pi*(47*t+1.43*(1-np.exp(-60*t))))
last=0
for beat in RETURNS[1:]:
    if beat-last>=.25:
        mix(beat,(.125+.015*(beat-10))*pulse)
        last=beat
# Pull the sound back for a half-second as the display closes. The first
# parallel roadway gets the downbeat, then the rhythm carries the orbit.
dip=time(REVEAL-CLOSE)/(REVEAL-CLOSE)
out[round(CLOSE*rate):round(REVEAL*rate)]*=(1-.85*np.sin(pi*dip**.68)**2)[:,None]
for beat in np.arange(REVEAL,25.5,.25):
    accent=1 if (beat-REVEAL)%1==0 else .62
    mix(beat,.29*accent*pulse)
t=time(CUT-REVEAL)
for pan in [-.83,.83]:
    swell=np.sin(2*pi*59*(np.exp(t*.342)-1)/.342)
    mix(REVEAL,(.056*swell+.075*noise(t,210,3600)+.021*noise(t,3700,10300))*(t/(CUT-REVEAL))**4,pan)
# Give both tracks the same stereo reflections.
for i in range(14):
    delay=int(rate*rng.uniform(.032,.42))
    for track in (intro,out[:rate*CUT]):
        track[delay:]+=track[:-delay,::-1]*.063
# Make room for the zip and bleeps, then let the chord fall away as
# the first matching call sign and transponder type onto the screen.
u=np.clip((time(INTRO_END)-(ZIP-.5))/(READY-ZIP+.5),0,1)
intro*=(1-.44*u*u*(3-2*u))[:,None]
fade=intro[round(FIRST_MATCH*rate):]
fade*=np.cos(np.linspace(0,pi/2,len(fade)))[:,None]**2
out[:len(intro)]+=intro
# Keep the opening level. Let the extra voices supply the final rise
# while pulling the master down gently over the second half of the shot.
gain=np.interp(time(CUT),[0,11,18,25,CUT],[1,1,.88,.75,.72])
out[:CUT*rate]*=gain[:,None]
out=np.tanh(out)*.91
out[CUT*rate-160:CUT*rate]*=np.linspace(1,0,160)[:,None]
write(sys.argv[1],rate,(32767*out).astype('int16'))
