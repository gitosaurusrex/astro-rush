"""Original stereo score. 17 seconds of music, then digital silence."""
import numpy as np
from scipy import signal
from scipy.io.wavfile import write
import sys
rate=48000
rng=np.random.default_rng(71)
out=np.zeros((rate*23,2))
pi=np.pi
def time(duration):
    return np.arange(round(rate*duration))/rate

def mix(start,x,pan=0):
    i=round(start*rate)
    n=min(len(x),17*rate-i)
    out[i:i+n]+=x[:n,None]*np.sqrt([1-pan,1+pan])

def noise(t,lo,hi):
    y=signal.sosfilt(signal.butter(3,[lo,hi],fs=rate,btype='bandpass',output='sos'),rng.normal(size=len(t)))
    return y/y.std()

def hz(midi): return 440*2**((midi-69)/12)

def bell(start,midi,amp,pan,decay=1.4):
    t=time(4)
    f=hz(midi)*2*pi*t
    x=(np.sin(f)+.28*np.sin(2.004*f)+.12*np.sin(3.009*f))
    mix(start,x*amp*np.exp(-t/decay)*(1-np.exp(-t*180)),pan)

# A low pressure wave and three notes hanging above the spent keep.
t=time(6)
mix(0,(.28*noise(t,32,135)+.066*noise(t,150,2200))*np.exp(-t*.88)*np.minimum(t*14,1))
for i,m in enumerate([62,69,76]):
    bell(.34+i*.79,m,.097-i*.014,(i-1)*.39)
for p in [-1,1]:
    mix(0,noise(t,100,320)*.054*np.sin(pi*t/6)**2,p*.74)
# An unanswered ping. The same call comes back from different positions.
for i,start in enumerate([5.5,8.6,9.8,11,12.4,13.15,13.7,14.12,14.49,14.83,15.12,15.38]):
    pan=[0,-.7,.7,0,-.32,.34][i%6]
    for off,amp in [(0,1),(.29,.28),(.57,.105)]:
        bell(start+off,86,.092*amp,pan,.17)
        bell(start+off+.088,93,.05*amp,pan,.26)

# Open fifths turn into a close dissonance. The higher partials arrive last.
for start,notes,amp in [(0,[38,45,57],.062),(6,[26,33,50,57],.083),
                        (9.4,[34,46,53,62],.065),(12.4,[31,38,55,64],.066),
                        (14.4,[33,45,52,58,61,69,74],.079)]:
    length=5.6 if start==0 else 17-start
    t=time(length)
    u=t/length
    env=(np.sin(pi*u)**1.4 if not start else np.minimum(t*.85,1)**2*(.33+.67*u*u))
    for m in notes:
        for detune,pan in [(-.002,-.73),(.002,.73)]:
            phase=2*pi*hz(m)*(1+detune)*t+.21*np.sin(2*pi*t*1.2)+rng.random()*pi
            x=np.sin(phase)
            for k in range(2,7):x+=np.sin(k*phase)*u**(k*.4)/k
            mix(start,x*amp*env,pan)

t=time(1.15)
beat=7.
while beat<17:
    env=np.exp(-t*6)*np.minimum(t*140,1)
    mix(beat,(.18+.026*(beat-7))*env*np.sin(2*pi*(47*t+1.43*(1-np.exp(-60*t)))))
    beat+=.77 if beat<11 else .385 if beat<14.4 else .1925
t=time(8)
for p in [-1,1]:
    swell=np.sin(2*pi*59*(np.exp(t*.342)-1)/.342)
    mix(9,(.046*swell+.12*noise(t,210,3600)+.044*noise(t,3700,10300))*(t/8)**4,p*.83)
# Short room reflections. End exactly on the picture cut.
for i in range(17):
    delay=int(rate*rng.uniform(.032,.45))
    out[delay:rate*17]+=out[:rate*17-delay,::-1]*.074
out=np.tanh(out*1.1)*.90
out[17*rate-160:17*rate]*=np.linspace(1,0,160)[:,None]
write(sys.argv[1],rate,(32767*out).astype('int16'))
