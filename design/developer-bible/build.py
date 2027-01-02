"""Build the concept book and its accompanying editable reading copy."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from math import cos,sin,pi
import os, sys
os.chdir(Path(__file__).parent)
for k,f in [('D','ZenDots-Regular'),('L','ChakraPetch-Bold'),('R','Barlow-Regular'),('B','Barlow-SemiBold')]:
    fm.registerFont(TTFont(k,'fonts/'+f+'.ttf'))
W,H=960,600
output = sys.argv[1] if len(sys.argv) > 1 else 'Astro-Rush.pdf'
c=canvas.Canvas(output,pagesize=(W,H),pageCompression=1,invariant=1)
expansion = '7fb060a0602f6d4ab8ef38040a1e465479fbc8c8'
c.setTitle('Astro Rush  /  The Architecture of Eternity')
c.setSubject('Developer bible • edition 02 • spoilers')
c.setAuthor('Astro Rush  /  Design studies')
bg='#0D081C'; paper='#F0EBE3'; white='#FBF8FF'; gray='#B9AFCC'; ink='#201930'; ink2='#524A60'; cy='#57E5FF'; pk='#FF60C4'; au='#FFC063'
n=0
md=['# Astro Rush — The Architecture of Eternity','Developer bible · Edition 02 · December 2026 · Contains spoilers']
def col(v): return HexColor(v)
def box(x,y,w,h,co):
    c.setFillColor(col(co));c.rect(x,H-y-h,w,h,stroke=0,fill=1)
def rule(x,y,X,Y,co,w=1):
    c.setLineWidth(w);c.setStrokeColor(col(co));c.line(x,H-y,X,H-Y)
def txt(x,y,s,z=16,co=None,f='R',align='left',maxw=None):
    w=fm.stringWidth(s,f,z)
    if align=='right':x-=w
    if align=='center':x-=w/2
    if x+w>957 or x<0 or (maxw and w>maxw): print('width',n,s,round(w),maxw)
    c.setFont(f,z);c.setFillColor(col(co or fg));c.drawString(x,H-y,s)
def label(x,y,s,co=None,z=12,align='left'):
    txt(x,y,s.upper(),z,co or ac,'L',align)
def para(x,y,w,s,z=16,lead=0,co=None,f='R',end=552):
    md.append(s)
    line=''
    for word in s.split()+[None]:
        if word==None or fm.stringWidth((line+' '+word).strip(),f,z)>w:
            txt(x,y,line,z,co,f);line='';y+=lead or z*1.3
        if word:line=(line+' '+word).strip()
    if y-(lead or z*1.3)>end: print('depth',n,y-(lead or z*1.3),end,s[:25])
    return y
def img(file,x,y,w,h):
    p=next(Path('art').glob(file+'.*'))
    md.append(f'![{file}]({p})')
    a,b=ImageReader(str(p)).getSize()
    r=max(w/a,h/b)
    c.saveState();path=c.beginPath();path.rect(x,H-y-h,w,h);c.clipPath(path,stroke=0)
    c.drawImage(str(p),x+(w-a*r)/2,H-y-(h+b*r)/2,a*r,b*r,mask='auto')
    c.restoreState()
def page(name,section='',accent=cy,light=False,plain=False):
    global n,fg,mut,ac,bg0,linecol
    if n: c.showPage()
    n+=1; md.append(f'## {n:02}  /  {name}')
    c.bookmarkPage(str(n));c.addOutlineEntry(f'{n:02}    {name}',str(n))
    fg,mut,bg0,linecol=(ink,ink2,paper,'#C1BBC3') if light else (white,gray,bg,'#413353')
    ac=accent
    box(0,0,W,H,bg0)
    if plain:return
    label(42,32,'AR    /    '+section,ac,11)
    label(918,32,'The architecture of eternity     +     02',mut,11,'right')
    rule(42,45,918,45,linecol)
    rule(42,560,918,560,linecol)
    label(42,582,'Astro Rush     /     Flight plan',mut,10)
    label(918,582,f'{n:02}    /    40',ac,11,'right')
    c.linkRect('', '3',(20,0,275,40),relative=0,thickness=0)
def heading(s,z=35):
    txt(42,100,s,z,fg,'D')
def block(x,y,w,title,s,z=16,lead=0,end=548):
    label(x,y,title,ac,13);md.append('### '+title)
    return para(x,y+24,w,s,z,lead,end=end)
def link(x,y,w,k):
    c.linkRect('',str(k),(x,H-y-8,x+w,H-y+21),relative=0,thickness=0)
def hexagon(x,y,r,fill,stroke,sw=1):
    p=c.beginPath()
    for i in range(6):
        a=pi*i/3 + (pi/6 if n==32 else 0)
        (p.lineTo if i else p.moveTo)(x+cos(a)*r,H-y-sin(a)*r)
    p.close();c.setLineWidth(sw);c.setFillColor(col(fill));c.setStrokeColor(col(stroke));c.drawPath(p,fill=1,stroke=1)
def rows(x,y,w,data,dy=75,z=16):
    for title,s in data:
        rule(x,y-19,x+w,y-19,linecol)
        block(x,y,w,title,s,z,end=min(y+dy-25,548))
        y+=dy
def strip(x,y,s,t,co):
    label(x,y,s,co);txt(x,y+24,t,16,fg,'B');md.extend(['### '+s,t])
page('The Architecture of Eternity',plain=True)
img('cover',0,0,960,540)
label(40,577,'Developer bible    /    Design, story & art',white,13)
label(919,577,'Edition    +    02        /        December 2026',cy,12,'right')
label(41,52,"Campaign design    /    Contains story spoilers",cy,12)
txt(36,131,"ASTRO RUSH",64,white,"D")
txt(41,172,"The Architecture of Eternity",25,pk,"D")
page('One pilot. Thousands of signals.','Direction    /    Story treatment',pk)
img('original',557,64,360,480)
txt(42,111,'One pilot.',40,fg,'D')
txt(42,159,'Thousands',40,fg,'D')
txt(42,207,'of signals.',40,pk,'D')
para(42,256,464,'The fifth spire shatters. For an instant all five light up again. The fortress folds in on itself. Somewhere in the silence you hear the blast go off again.',18.5,23)
para(42,365,466,'You fly on alone. Then the navicomputer finds a friendly ship. You know its name. You know its transponder code. You’ve been flying it all day.',17.5,22)
label(42,460,'Friendly transponder detected...',cy,13)
for i in range(3):
    label(42,485+22*i,'Aleph Zero',fg,15)
    label(236,485+22*i,'XRT-595',fg,15)
md.append('FRIENDLY TRANSPONDER DETECTED...'+3*'<br>\nALEPH ZERO    XRT-595')
page('Flight plan','Contents    /    Select a destination')
heading('Flight plan')
para(42,145,400,'The Continuum runs the invasion across competing histories. It keeps the outcomes that guarantee its survival and erases the futures where Earth wins.',18,23)
para(42,253,400,'The pilot escapes one experiment. Each new installation reveals another part of the machine. The aim is to save the discarded histories before the machine can settle on a single outcome.',17,22)
block(42,386,391,'Edition 02    /    How to read this book','The v0.44.0 expansion build includes the Bastion, its collapse and the solo film. Level 2 still rolls another Bastion. The opening text, Echo system and later installations are proposals. Pages 13–15 contain story spoilers.',15.5,19.2,end=522)
label(42,541,'Select the lower left footer to return here.',mut,11)
for i,(k,s) in enumerate([(4,'Flight rules & art direction'),(6,'The Bastion'),(8,'Aleph Zero'),(9,'The Overmind falls'),(10,'First contact & playback'),(13,'Story & the Echo system'),(16,'The Foundry'),(18,'The Ossuary'),(20,'The Inversion'),(22,'The Cathedral'),(24,'The Archive'),(26,'The Axis'),(28,'Final transmission'),(29,'Enemy design & Breach'),(34,'Equipment & sound'),(36,'Replay & progression'),(38,'Prototypes & sources')]):
    y=80+28.3*i;rule(488,y+8,918,y+8,linecol)
    label(491,y,f'{k:02}',pk if k in (6,16,18,20,22,24,26) else cy,13)
    txt(544,y,s,16.2,fg,'B');link(488,y,425,k)
    md.append(f'- {k:02}  /  {s}')
page('What the pilot already knows','Baseline    /    Playable in v0.44.0')
heading('What the pilot already knows',32)
img('flight-move',42,133,413,357)
label(42,516,'Codex    /    Movement preview',mut)
label(42,537,'9 columns     ×     63 rows     /     4 altitudes',cy)
rows(489,151,429,[
('Roll and route','Roll a d6. Each forward or forward-diagonal step costs one thrust, as does each altitude change of one level. A Somersault uses two thrust to stay in place.'),
('Fire before or after moving','One shot per turn. The first object in line at your altitude takes the roll. You need 3+ at one or two hexes, 4+ at three or four. Enemy actions follow.'),
('All Range Mode','Inside an arena, move or fire along any of six hex lines. You can hold for one fuel. Elsewhere you must move.'),
('Fuel is the clock','Start with 30 fuel and four shields. A move costs one fuel, plus one for each level climbed. Diving costs no extra fuel. Empty either gauge and the mission ends.')],105,15.2)
page('Art direction','Art bible    /    Shape, light and distance',pk)
heading('Make the Skiff the ruler',33)
img('unit-skiff',42,129,361,271)
label(42,425,'Skiff   /   Aleph Zero    •    XRT-595',cy)
para(42,452,360,'Preserve the white delta, red spine, twin fins and blue canopy. Repeat that silhouette in the Archive until the player recognizes it before the scanner does.',15.5,20)
block(440,148,477,'From the tactical camera','Give each piece one unmistakable outline. A Mason unfolds plates. A Herald turns inside rings. A compromised machine opens a hole wide enough to see the deck through it.',16,end=250)
block(440,273,477,'From the horizon','Keep the hex ribbon legible against a dark void. Stage one impossible action beyond its edge. A factory stamps out a battlefield. A bell swings over a city. Use the tiny Skiff to show how large the factory is.',16,end=397)
label(440,412,'Interface inks    /    keep visible in every world')
for i,(name,h) in enumerate([('Ray','#FF4FD8'),('Scan','#3AD8FF'),('Warning','#FFD23A'),('Threat','#FF4D5A'),('Void','#170B2E')]):
    x=440+i*97;box(x,430,89,43,h);label(x,493,name,fg,11);label(x,512,h,mut,10)
md.append('Ray #FF4FD8 · Scan #3AD8FF · Warning #FFD23A · Threat #FF4D5A · Void #170B2E')
label(440,541,'Zen Dots    /    Chakra Petch    /    Barlow',mut,11)

def world(i,name,art,accent,pal,quote,hook,ruletext,enemies,mini,boss,ending):
    page(name,'',accent,plain=True)
    img(art,0,0,960,540)
    box(0,540,9,60,ac)
    label(31,577,f'{i:02}   /',ac,15)
    txt(86,579,name,23,fg,'D')
    txt(911,575,quote,16,mut,'B','right',480)
    md.append(quote)
    page(name+'   /   Encounters',f'{i:02}   /   '+name+('    +    Playable    /    v0.44.0' if i==1 else '    +    Campaign proposal'),accent)
    heading(hook,30)
    md.append('### '+hook)
    for j,color in enumerate(pal):
        box(812+36*j,79,29,22,color)
    md.append('Palette  /  '+'   '.join(pal))
    for x,items in [(42,[('Flight plan',ruletext),('On the board',enemies)]),(494,[('Miniboss    /    '+mini[0],mini[1]),('Boss    /    '+boss[0],boss[1])])]:
        for y,(t,s) in zip([149,313],items):
            rule(x,y-18,x+424,y-18,linecol)
            block(x,y,424,t,s,16,20.2,end=y+130)
    rule(42,456,918,456,ac)
    label(42,484,'Story beat',ac,13)
    para(178,486,727,ending,18,22.8,fg,'B',end=543)
world(1,'The Bastion','om-front',pk,['#7C39AF','#36D4F7','#FF49AC'],
      'Engine capture   /   The Overmind’s five spires.',
      'Choose what you can afford to hit',
      'Fly the nine-column fortress from E1. Skim the deck to shoot supplies and Pylons. Climb to clear defenses and lose the firing line you had below. Leave a Pylon alive and you may face another shield at the keep.',
      'Darts pursue the Skiff. Ray turrets punish low flight. Ion towers reach the ceiling but cannot touch the deck. Make the first choice of altitude explain the next enemy before the navicomputer does.',
      ('The Gatekeeper','A crystal on a gold rail seals the inner wall. In All Range Mode the Skiff can finally turn back. Dodge the warned beams, hit the crystal three times and bank its perk for later.'),
      ('The Overmind','Five spires share moving shields. Pick an open face and line up the ray from ALT 0–2. Each hit takes a spire out of play. The instant the fifth falls, lock the victory and begin the collapse.'),
      'The blast comes back four times. Continue from the first solo victory to find other Skiffs still fighting. Every one answers to Aleph Zero.')

# Level 1. All stills in this section come from the recorded ending or the encoded film.
lav='#BCA9FF'
page('Aleph Zero','Flight record    /    Identity & art direction',lav)
heading('Aleph Zero',39)
label(918,98,'Skiff     /     Transponder    XRT-595',cy,15,'right')
md.append('Skiff  /  Call sign ALEPH ZERO  /  Transponder XRT-595')
img('starboard',42,125,544,306)
rows(614,145,304,[
('Call sign    /    ALEPH ZERO','Aleph zero is the size of the set of natural numbers, the smallest infinity. It sounds like the name of a single craft. It fits a whole sky of them.'),
('Before launch    /    Planned','Introduce the Skiff by name in the opening text. Let the player learn XRT-595 as their own transponder code. Give them time to feel that this is their ship.')],166,15.4)
rule(42,452,918,452,linecol)
block(42,475,419,'Flight    /    0–5.5 seconds','Fade up on the starboard side. The Skiff bobs gently as 3.8 rows of hexes pass each second. Keep the wake alive. The pilot is flying home.',15,18)
block(493,475,425,'Light    /    In the film','Use the game’s hull and glass deck. Keep the sky dark, the deck indigo and lavender, the borders blue. Leave the sun out. Save hot pink for the ray.',15,18)

page('The Overmind falls','Last spire    /    In engine    +    v0.44.0',cy)
heading('The Overmind falls',34)
label(918,96,'05 s     /     Normal speed',cy,13,'right')
for i,(art,cap) in enumerate([('arc','Arcs'),('relight','Five lights'),('inward','Collapse'),('wave','Blackout'),('hush','Aftermath'),('crest','Victory')]):
    x=42+i%2*233;y=127+i//2*143
    img(art,x,y,226,126)
    box(x,y,91,18,bg);label(x+6,y+12,cap,white,9.5)
for i,(time,copy) in enumerate([
('0–1.40    /    Fracture','Shatter the crystal that took the hit. Pull back from the Skiff as blue arcs bridge the ruined spires.'),
('1.40–1.82    /    Synchronization','All five light together, including the four you silenced. Cut the boss music. The fight is over.'),
('1.82–2.42    /    Implosion','The armor tears loose and tumbles inward. For an instant the entire keep fits inside a point of light.'),
('2.42–3.62    /    Shockwave','A bright rim races toward the Skiff. The grid goes dark behind it. Enemies vanish. The blast falls silent.'),
('3.62–5.00    /    Four returns','Debris drifts down. Repeat the blast at 3.62, 4.04, 4.29 and 4.46 seconds. Alternate sides and soften each return. Fade to black, then play the victory fanfare.')]):
    y=145+i*84
    rule(526,y-18,918,y-18,linecol)
    block(526,y,392,time,copy,15,18,end=y+62 if i<4 else 544)

page('First contact','Solo Level 1    /    Film    +    v0.44.0',lav)
heading('First contact')
img('contact',42,122,488,274.5)
# Magnify the real terminal in the second frame, keeping the contact rows legible.
c.saveState();p=c.beginPath();p.rect(42,H-544,488,135);c.clipPath(p,stroke=0)
img('stream',42,544-409+15,488,409)
c.restoreState()
for i,(t,s) in enumerate([
('0–5.50    /    Victory lingers','Let a quiet major chord carry a five-note phrase. Give the pilot time to enjoy the empty road.'),
('5.50–6.50    /    Navicomputer','A point stretches up and down, then sideways with a rising zip. Small lavender identifiers sit in the top corners of the black panel. A white block cursor glows.'),
('6.50–8.50    /    Routine traffic','Type FRIENDLY TRANSPONDER DETECTED... in soft bleeps. Keep the opening music underneath.'),
('8.50–10.50    /    One match','ALEPH ZERO    XRT-595 sits alone for two seconds. Fade the chord over the first 0.75 seconds. Let the pilot recognize the code before the low D enters at 9.25.'),
('10.50–18.00    /    Identical returns','Repeat that same pair in one column. Start at one per second and double to two, four, then eight. The list outruns the pulse.')]):
    y=[139,218,312,387,482][i]
    rule(555,y-17,918,y-17,linecol)
    block(555,y,363,t,s,14.6,17.4,end=[198,292,367,462,545][i])

page('The second pass','First contact    /    Camera & staging',cy,plain=True)
img('highways',0,0,960,540)
box(0,348,960,252,bg)
rule(0,348,960,348,cy,1.5)
txt(42,397,'The second pass',28,fg,'D')
label(918,393,'One continuous orbit    /    450 degrees',cy,12,'right')
for i,(time,title,copy) in enumerate([
('08.5–18.0','Empty','Pull back and circle the Skiff. On the first look from behind, the highway runs alone into the dark. Bring each bank of lanes in while it is out of view.'),
('18.0–25.5','Occupied','Fold the panel away. Dip the music. Hit the downbeat as the camera passes the nose. On the second pass, one pilot hits, another misses and a battery fires back.'),
('25.5–27.0','Hold','Settle astern. Let the pilot take in the scale of the highways. The battles continue at their own pace. Drop the pulse and let a restrained crescendo carry us into the cut.')]):
    x=42+299*i
    rule(x,422,x+278,422,linecol)
    block(x,447,277,time+'    /    '+title,copy,15.2,19,end=580)
md.append('The camera travels 450 degrees. The surrounding highways appear while out of frame.')

page('The cut to black','Level 1    /    Playback & access',lav)
heading('The cut to black',33)
img('title',42,124,405,227.8)
block(42,384,409,'27–28    /    Silence','Cut picture and sound together. Hold black for a full second. Keep the swell restrained so the sudden quiet carries the shock.',15.2,18.8,end=453)
block(42,478,409,'28–34    /    TO BE CONTINUED...','Fade white type in over 1.25 seconds. Hold for three. Fade out over 1.25. Leave half a second of silent black before the debrief.',15.2,18.8)
for i,(t,s) in enumerate([
('01    /    Last hit','Lock the win and the bonus before the camera moves. The shockwave clears enemy models only. Preserve kills, points, salvage, supplies and the Skiff.'),
('02    /    Victory','Wait for Continue at the crest. Only solo Level 1 loads the film. Multiplayer and later levels go straight to debrief. The film uses the game’s models in a prerecorded flight. Neighboring battles never touch the run.'),
('03    /    Two independent skips','Click, tap, Space, Enter or Escape. Skip the fall to Victory or skip the film to debrief. A playback error or ten seconds without progress also releases the debrief.'),
('04    /    Player settings','Fast halves the fall. Reduce motion keeps the short explosion and bypasses the film. Effects volume governs the blasts. Music volume governs the entire film, including the terminal.')]):
    y=[144,243,361,460][i]
    rule(488,y-20,918,y-20,linecol)
    block(488,y,430,t,s,15.2,18.8,end=[219,337,436,546][i])

page('Who else won?','Story    /    Writers only    +    Spoilers','#493794',True)
heading('Who else won?',36)
para(42,146,863,'The first time you hear the Overmind die, it sounds like an echo. The second time, listen for the other pilots winning their battles.',21,26,ink,'B',end=187)
for i,(t,a,b) in enumerate([
('What the pilot knows','At launch','Earth is under attack. You have one Skiff and a fortress to silence. Defeating the Overmind saves the day as far as you can see. Let the victory feel earned.'),
('What the player sees','After the crest','Friendly signals carry your exact identifiers. Other Skiffs fly the same kind of highway. Their battles are at different stages. The navicomputer offers no explanation.'),
('What the writers know','Working premise','Those pilots are versions of you. Some win. Some need help. The four distant blasts are other Overminds falling. The Continuum compares histories and discards futures where Earth wins to ensure its own survival.'),
('What stays open','Beyond the reveal','Which flight came first? Does a decision create another history, or has the machine already run every choice? Leave the origin of the pilots and the limits of the Continuum’s control unresolved.')]):
    y=[226,302,378,471][i]
    rule(42,y-20,918,y-20,linecol)
    label(42,y,t,ac,13);txt(42,y+23,a,15.6,ink,'B')
    md.append('### '+t+'  /  '+a);para(294,y,624,b,15.8,19.3,end=y+60)

page('The Echo system','Campaign proposal    /    Persistent flight records',cy)
heading('The Echo system',35)
para(42,142,865,'If something knows every move you will make, how do you prove you are free? Start with a turn the pilot remembers regretting.',19,24,fg,'B')
for i,(tag,t,s) in enumerate([
('Level 2','Recognition','A Skiff retraces a few moves from your last flight. You recognize the climb that cost you a shield. This time you can see the danger in advance. Spend your shot to clear the other pilot’s path, or keep it for yourself.'),
('Level 2','Divergence','Let the saved pilot make a move you never made. Give the player time to see the consequence. Someone else now has a future because you recognized your own mistake.'),
('Level 3','Anticipation','The other pilot starts moving first. Sometimes it opens the lane you usually take. Sometimes it occupies it. Mark its commitment before the player chooses so they can follow, wait in an arena or change course.'),
('Later bosses','Prediction','A boss studies repeated choices across flights. If the pilot always takes the high route, show the boss preparing to guard it. The pilot can exploit the prediction. Never change the defense after the player commits.')]):
    y=223+i*78
    rule(42,y-21,918,y-21,linecol);label(42,y,tag,cy);txt(42,y+25,t,16,fg,'D')
    md.append('### '+tag+'  /  '+t);para(268,y,647,s,15.5,18.7,end=y+40)
rule(42,506,918,506,cy)
para(42,530,870,'With the proposed fork, Levels 2 and 3 mean the first and second stops after the Bastion, in either order.',15.2,18,gray,'B')

page('A choice the record cannot make','Echo system    /    Prototype only',au)
heading('A choice the record cannot make',28)
para(42,140,870,'Try this in a short, repeatable arena. Give the pilot one shot and two clear targets. Keep the die, geometry and incoming threat identical across both attempts.',17.8,22)
for i,(t,s) in enumerate([
('The record','On a previous pass you climbed into a marked firing lane and lost a shield. Play back the lead-in. Mark the other Skiff’s next hex and altitude.'),
('Spend the shot','Hit the source of the threat. With the lane safe, the other pilot can turn down a side passage you never took. Your own target gets another turn.'),
('Keep the shot','Use the shot on your own obstacle. The other Skiff follows the recorded route and takes the familiar hit. A miss on the rescue attempt must also leave a legal exit.')]):
    x=42+i*299
    rule(x,194,x+278,194,linecol)
    block(x,218,278,t,s,15.2,18.5,end=350)
rule(42,362,918,362,au)
block(42,390,417,'Archive    /    The Other','The Other carries your score and perks. Its order is “Destroy the duplicate.” After the rescue, those words should sound like an order either pilot could have received. Fight or break the link. Keep that choice open even if the earlier rescue failed.',15.4,19)
block(492,390,426,'Axis    /    The last shot','A recording hex repeats one shot. A pilot can change course. Preserve that distinction all the way to the Axis. Let the released flights join the attack, then wait for the player to choose the final shot.',15.4,19)
label(42,542,'Playtest    /    Which move belonged to you? Which one belonged to the other pilot?',au,11.8)
md.append('Playtest — Which move belonged to you? Which one belonged to the other pilot?')

world(2,'The Foundry','foundry','#FF9A51',['#57414A','#FA6624','#FFD35D'],
      'Concept painting   /   The size of a single casting.',
      'Put the press to work',
      'A floor press rises through low lanes. An overhead die closes on high ones. Show the swept heights and the turn of impact. First let the pilot watch an empty cycle, then offer a shortcut through a live one.',
      'A Mason projects a wireframe before it adds a wall. A Welder shows its repair target with a bright tether. A drifting Slag block bursts across adjacent hexes when hit. Route around it or wait until a machine draws close.',
      ('The Hammer','Twin pistons face each other across the arena. The armored carriage follows the Skiff’s last position. Lure it under a marked die, move away, then shoot through the crack. On a miss the crack stays open.'),
      ('The Architect','Six articulated limbs assemble a fortress during the fight. They lay walls, fit turrets, salvage and press. Each severed limb removes its job for good. Open a route to the fabrication chamber and shut down the line.'),
      'When the nearest mold opens, it contains five little crystal spires. The Overmind was a replaceable part.')
world(3,'The Ossuary','ossuary','#A4E7A1',['#A85640','#C2D4A3','#429788'],
      'Concept painting   /   A familiar insignia on an impossible wreck.',
      'Spend a shot to open a road',
      'A debris field divides into a short enclosed trench and an exposed high route. Scan a hull before opening it. A reservoir releases fuel, a dead plate clears a lane, and a live reactor can set off the next wreck.',
      'A Carrion machine gathers loose salvage. Wait for it to collect more or intercept it now. A Leech drains fuel until a Somersault shakes it off outside arenas. A Husk wakes when you cross its marked perimeter.',
      ('The Collector','Orbiting wrecks keep its armor intact. Clear the supply, wait for a gap or detonate a reactor beside it. The scanner marks the next fragment it intends to claim.'),
      ('The Dreadnought','The board passes through the ship. Disable hangars to stop reinforcements, or cut power to shutters to preserve firing lanes. Systems passed on the approach keep working during the fight against the bridge.'),
      'The ship is human. Its construction date is centuries away. The last entry in the captain’s log records a victory over the Continuum.')
world(4,'The Inversion','inversion','#B7A1FF',['#EEDAD0','#69EBFF','#754BC4'],
      'Concept painting   /   The same coordinate in two histories.',
      'Check the other side',
      'The Present and the Ruin share coordinates. At a fracture, choose which board receives the endpoint of your move. Preview both at the chosen altitude. A blocked arrival never commits the switch or spends extra thrust.',
      'A Bipartite keeps its shield here and its emitter there. A Surveyor shares your position across boards. A Null alternates between a solid silhouette and an untouchable outline on a visible cycle.',
      ('The Witness Engine','A thin beam pins an object to both boards. Cut the beam to free a route, or keep it intact to preserve useful cover. The first lock crosses an otherwise empty lane.'),
      ('Parallax','Remove a brace in the Present. In the Ruin its wreckage falls away from a buried mechanism. Hit the exposed joint there and the armor slips here. Keep changes visible in both previews until the player acts.'),
      'On the far board another pilot takes cover behind the wall you just removed. Both histories contain living people.')
world(5,'The Cathedral','cathedral','#FFB775',['#88253B','#D19356','#FFE3BD'],
      'Concept painting   /   An instrument large enough to fly through.',
      'Find the quiet hex',
      'Bass pulses cross ALT 0–1. Treble crosses ALT 2–3. Harmonics follow marked hex lines. A dissonant resonator cancels pulses nearby. Draw every future impact and quiet pocket with turn numbers and patterns.',
      'A Cantor shifts a cycle one turn ahead with advance warning. A Chime rings once when destroyed. A walking Bellwether shelters nearby machines. Leave one alive if its quiet pocket is your only way through.',
      ('The Penitent','A machine drags a broken bell. Strike the bell from a hex line that sends its wave through a restraint. Each broken restraint drops to the floor and stays there.'),
      ('The Carillon','Six bells feed a central organ. Strike a matching pair to cancel their waves and expose a pipe. The first note holds until its partner sounds. Removing the final pipe leaves the organ silent and vulnerable.'),
      'The machine broadcasts a synchronization signal. One receiver lies beneath Earth’s surface. It was there before human civilization.')
world(6,'The Archive','archive','#FFD083',['#345779','#EC9F37','#B0DDF0'],
      'Concept painting   /   One empty cell, still recording.',
      'Leave a shot behind',
      'A recording hex stores the path of a shot. The pilot sees the origin, line, altitude and countdown of its echo. A replay tests the first obstruction when it fires. Park a shot in a lane you plan to open next turn.',
      'A Recorder copies your shot from a new origin. A Redactor warns before removing a tile for a turn. A Restorer rebuilds a unit from its record. A restored unit pays no additional score or salvage.',
      ('The Other','A second Skiff flies familiar routes drawn from your run. Its scan shows your score and perks. It hesitates. Its objective reads “Destroy the duplicate.” Interrupt the link to spare it, or fight it.'),
      ('The Adjudicator','Preview the objects it plans to restore. Break a recording device, or anchor a single change so it survives the replay. Only marked machinery rewinds. Fuel, shield losses, points and claimed pickups persist.'),
      'Millions of flights have ended here. In this cell, your record is still open. The sound of your first shot plays from the empty cell.')
world(7,'The Axis','axis','#7CE6FF',['#59376F','#EB669D','#F7F4ED'],
      'Concept painting   /   The installations share a spindle.',
      'Keep two truths alive',
      'Approach through short combinations of familiar problems. A press assembles a bell. A recording crosses a fracture. Show at most two interacting systems in a lane. Keep the last stretch free of new controls.',
      'Three versions of the final chamber orbit the spindle. One still has power. One has an open firing lane. One contains the exposed core. Display only one solid deck at a time, with the other two available for inspection.',
      ('The First Overmind','Restore the Bastion’s original skyline and music. Five familiar spires rise from the mechanism. Begin with ordinary crossfire, then let one spire echo it. The last crystal parts the deck.'),
      ('The Continuum','Anchor the powered relay. Move to the clear lane and record a shot. Switch to the chamber with the bare core before the echo resolves. The preview shows the entire path. A miss leaves the relay anchored for another attempt.'),
      'The relay releases every interrupted flight. Thousands of Skiffs replay their final attacks together. Give the last shot to the player.')
page('Final transmission','Ending    /    Proposed sequence',cy,plain=True)
label(46,47,'07     /     The Axis                                     Proposed campaign ending',gray,12)
for i,s in enumerate(['Aleph Zero, this is Earth Control.','We lost you for a second there.','Welcome home.']):
    txt(47,203+75*i,s,32,cy if i==2 else fg,'D')
    md.append(s)
rule(48,454,908,454,linecol)
para(48,492,702,'Hold the black frame through the first two lines. On the third, let a thin line of light trace Earth’s horizon. Bring back the title melody on a single voice before the credits fill out the arrangement.',17,22,mut)
for i in range(3):box(799,480+15*i,107,8,[au,pk,'#8D5AFA'][i])

page('The Continuum at work','Enemy design    /    Proposed roster','#483D93',True)
heading('The Continuum at work')
para(42,142,865,'The Continuum treats the pilot as a fault in its machinery. Give every unit a job it would keep doing if the Skiff never arrived. Show the pilot what happens if that work continues.',19,24,end=182)
for y,t,s,b in [
(229,'Surveyors','Aperture and vanes','The Surveyor turns its lens toward you. Break line of sight before the other board receives your coordinates.'),
(301,'Fabricators','Plates and articulated arms','The Welder stitches a bright seam across a hull. Follow the tether back to the smallest machine in the room.'),
(373,'Custodians','Heavy stacked masses','The Colossus patrols a stamping lane. Hit its drive and the factory can do the rest.'),
(445,'Architects','Open frames and beams','The Witness Engine pins a wall between histories. A taut line links the lock to its source.'),
(517,'Arbiters','Concentric moving rings','An Arbiter parts its shield at middle range. Stay close to draw its counter or fire into the gap from cover.')]:
    rule(42,y-29,918,y-29,linecol)
    txt(42,y,t,17,ink,'D');txt(255,y,s,15,ac,'B')
    md.append('### '+t+' / '+s)
    para(476,y-5,439,b,15,18,end=y+25)
page('Colossus study','',au,plain=True)
box(0,0,960,600,paper)
img('machine',75,0,810,540)
box(0,540,960,60,bg)
label(37,576,'02    /    Foundry     +     Unit concept',au,13)
txt(361,579,'Colossus',22,fg,'D')
label(920,576,'Intact      /      Breach available',white,13,'right')
page('Breach','Combat study    /    Prototype rules',au)
heading('Breach')
para(42,142,851,'A damaged Colossus opens a route through its center. Fly through for a repair, finish it with a shot from safety, or leave it behind. Each option spends a different resource.',19,24)
label(42,220,'01    /    Choose a component')
for i,(part,effect) in enumerate([('Sensor','Lower accuracy'),('Cannon','Stop its primary attack'),('Core','Open a breach on a final hit'),('Drive','Pin it for the press cycle')]):
    y=259+i*57
    rule(42,y-19,446,y-19,linecol);label(42,y+4,'ALT  '+str(3-i),cy,13)
    txt(109,y+5,part,17,fg,'B')
    txt(200,y+5,effect,15.5,mut)
    md.append(f'ALT {3-i} — {part}. {effect}.')
para(42,491,396,'Preview the targeted component before rolling. Keep the ray at the Skiff’s altitude. The first occupied hex still blocks the line.',15.5,19,mut)
block(489,220,429,'02    /    Open the route','A press impact or a final core hit peels back the casing. Silence the unit and mark ALT 1 with a white hex and a countdown through the end of the next player turn.',15.8,20,end=321)
block(489,344,429,'03    /    Choose the finish','Enter the open hex at ALT 1 during a legal move. Destroy the shell, restore one shield up to the cap and continue if thrust remains. No ram penalty or extra attack roll. A ranged finish earns the bounty alone.',15.8,20,end=461)
block(489,486,429,'04    /    Close the window','If ignored, the unit shuts and resumes work with lost parts still missing. Pay the repair only once per original machine.',15.5,19,end=550)
page('A press cycle in two turns','Encounter lab    /    Proposed All Range arena',cy)
heading('A press cycle in two turns',32)
para(42,139,869,'Read column E from left to right. The press strikes E15 at the end of turn one and retracts before the next move. The Colossus plans to leave before impact. The Welder at E18 is idle for this exercise.',16.5,21)
def lane(y,first):
    for i in range(6):
        x=105+i*76

        active=i==(0 if first else 3)
        co=cy if active else au if i==2 else pk if i==5 else '#665A7A'
        hexagon(x,y,42.8,'#24193A',co,2)
        label(x,y+4,'E'+str(13+i),fg if co!='#665A7A' else gray,12,'center')
        if active or i in (2,5):
            t='Skiff' if active else ('Press' if first else 'Breach') if i==2 else 'Welder'
            label(x,y-59,t,co,11,'center')
            rule(x,y-52,x,y-43,co)
    start,finish=(105,181) if first else (181,333)
    rule(start,y+51,finish,y+51,cy,2)
    for d in [-5,5]:rule(finish-7,y+51+d,finish,y+51,cy,2)
    label(62,y+74,'E13   to   E14      /      alt 0   to   2' if first else 'E14   via   E15   to   E16      /      alt 2   to   1',cy,12)
lane(263,True);lane(455,False)
block(575,206,341,'Turn 1    /    Thrust 4    •    Fuel 12 to 9','From E13 at ALT 0, hit the drive at range two on 3+. Climb two levels and advance one hex to E14. Leave one thrust unused. The press catches the pinned Colossus and opens its core.',15.8,20,end=354)
block(575,399,341,'Turn 2    /    Thrust 3    •    Fuel 9 to 8','Dive to ALT 1, cross E15 and finish on E16. Recover one shield from the breach. The shot is still available. The Welder at E18 fills ALT 1, two hexes ahead. Fire on 3+.',15.8,20,end=540)
md.append('Diagram key — E13, E14, E15, E16, E17 and E18 lie in a single column. Each numbered hex is one step from the next.')
page('When the dice disagree','Encounter lab    /    Failure paths','#473994',True)
heading('When the dice disagree',33)
para(42,144,853,'The first draft assumed the next roll would let the pilot dive and fly through the shell. That works on three thrust. A lesson in good positioning also needs a good answer on one.',19,24)
for y,a,b,d in [(232,'Drive miss','The carriage escapes.','The warning stays at E15. End on E14 outside the press, then try the next cycle or leave by the open flank.'),
(311,'Next roll is 1','The opening is out of reach.','Dive in place to ALT 1. Fire at the exposed core from E14. A hit ends the threat, but the pilot gives up the repair.'),
(390,'Next roll is 2','The pilot reaches E15.','Dive and enter the open center. The shell disintegrates on entry. Finish safely on the cleared tile. The Welder is now three hexes away.'),
(469,'Shields full','A breach may be a detour.','Keep a safe altitude and pass around the shell, or use the opening for position. Do not award a second repair as salvage.')]:
    rule(42,y-23,918,y-23,linecol);label(42,y,a,ac,14);txt(226,y,b,16,ink,'B');md.append('### '+a+' / '+b);para(490,y,426,d,15.3,18.5,end=y+50)
label(42,540,'Test    /    Can a pilot explain the choice before pressing Move?',ac)
page('Perks and equipment','Equipment    /    Codex portraits & 3D models',cy)
heading('Five perks, five silhouettes',31)
box(0,132,960,166,'#000000')
for i,(k,t,s) in enumerate([('overcharge','Overcharge','Range 6 for three shots.'),('lock','Targeting lock','+1 on three attack rolls. A 1 still misses.'),('deflector','Deflector','Absorbs the next enemy hit.'),('coldburn','Cold burn','+1 thrust for three rolls.'),('ghost','Ghost signal','Turrets and ion towers need +1 for three volleys.')]):
    x=120+i*180
    img(k+'-front',x-80,135,160,160)
    txt(x,325,t,16.7,fg,'B','center')
    md.append('### '+t);para(x-69,351,147,s,14.6,17.8,mut,end=412)
rule(42,425,918,425,linecol)
block(42,453,315,'3D study    /    Deflector','Raise the shield slightly. Bring the shot in from the lower left, toward the center, then out to the upper right. Repeat the relief on the back and color the rim for Y-axis rotation.',14.6,17.7)
for i,face in enumerate(['edge','rear']):
    img('deflector-'+face,367+102*i,441,99,99)
block(585,453,333,'In play    /    Banked perk','The Codex uses front portraits. The 3D models remain separate. Collect the Gatekeeper’s drop and press Use or P. Confirm a change of perk. A matching perk tops up automatically.',14.6,17.7)
page('Scoring the machine','Sound & access    /    Proposed direction',pk)
heading('Scoring the machine')
para(42,141,859,'The pilot can take ten seconds or ten minutes to choose a hex. The score keeps its tempo. Change the arrangement on the next musical boundary and resolve the game action immediately.',18,23)
label(42,218,'Example arrangement    /    Layers present in each scene',cy)
for i,h in enumerate(['Approach','Seal','Herald','Breach','Clear']):
    label(383+i*118,251,h,mut,11,'center')
for j,(s,bits,cc) in enumerate([('Atmosphere','11111',cy),('Arpeggio','11110','#9B94FF'),('Arena drums','01110',pk),('Herald choir','00100',au),('Lead & impact','00010','#FFD7F3')]):
    y=276+j*30
    txt(42,y+8,s,16,fg,'B')
    for i,b in enumerate(bits):box(326+i*118,y-5,113,15,cc if b=='1' else '#292039')
    md.append(s+' — '+', '.join(t for t,b in zip(['Approach','Seal','Herald','Breach','Clear'],bits) if b=='1'))
block(42,453,408,'When the room falls silent','The Herald’s rings mark allies, improve their aim, then repair them. Add a voice to the choir at each stage. Cut every voice when it falls. Silence bells as their pipes break.',15.3,19)
block(485,453,433,'Playable with sound off','Pair pulses with numbered turns, directional hatching and altitude marks. Under Reduce motion, replace camera dives and flashes with a steady aperture and a short result caption.',15.3,19)
page('Six optional Crucibles','Replay    /    Challenge chambers',au)
heading('Six optional Crucibles',33)
para(42,145,855,'A red seam in a black hex marks a voluntary detour. Preview the objective and reward on entry. Lend the pilot a fixed loadout, then restore the exact campaign state on exit, even after defeat.',17.5,22)
for i,(a,b) in enumerate([('The Furnace','Crack two armored machines with staggered presses. Leave the last piston intact.'),('The Reliquary','Defeat a Collector among reactor wrecks without destroying the marked human capsule.'),('Schism','Sever the link between a pair of machines while their cover alternates between boards.'),('Silence','Cancel three pairs of notes before the organ completes its visible turn sequence.'),('Recursion','Draw the line of an earlier shot across the Recorder that created it.'),('Extinction','Face a mixed arena of familiar machines. Cut the Herald’s link before the Arbiter closes in.')]):
    block(42+(i%2)*451,219+(i//2)*82,419,f'0{i+1}    /    '+a,b,15.5,18,end=219+(i//2)*82+64)
rule(42,463,918,463,au)
label(42,494,'The Exception')
para(205,493,713,'Six fragments unlock one rewind per mission. Restore the start of the preceding player turn, keep the original die and replay identical choices identically. Undo any rewards from that turn. Mark assisted scores separately.',16,20)
page('The long game','Progression    /    Proposed structure',cy)
heading('The long game')
para(42,144,845,'Offer one fork after the Bastion. Both branches must teach their own rules independently. Once the pilot has cleared both, the path to the Inversion opens.',18,22)
points=[(101,313),(265,245),(265,381),(432,313),(570,313),(711,313),(852,313)]
for a,b in [(0,1),(0,2),(1,3),(2,3),(3,4),(4,5),(5,6)]:rule(*points[a],*points[b],linecol,3)
for i,((x,y),s) in enumerate(zip(points,['Bastion','Foundry','Ossuary','Inversion','Cathedral','Archive','Axis'])):
    hexagon(x,y,26,bg,au if i in [1,2] else cy,2)
    label(x,y+5,f'0{i+1}',fg,15,'center')
    label(x,y+46,s,gray,12,'center');link(x-45,y,90,6 if i==0 else 14+i*2)
md.append('Bastion → Foundry and Ossuary in either order → Inversion → Cathedral → Archive → Axis.')
rule(42,444,918,444,linecol)
block(42,469,416,'Protect the original run','Keep the escalating Bastion as Arcade. In pass-and-play, both pilots receive the same layout and scheduled hazards. Let a player revisit a cleared installation with later scanner tools.',14.7,18.2)
block(492,469,425,'Master Bastion','Return a former miniboss as a smaller threat. Put a Mason at the outer wall and echo one spire’s crossfire. Compare that authored remix with simply adding another turret.',14.7,18.2)
page('Prototype order','Development    /    Proposed tests','#493794',True)
heading('What to build first')
para(42,143,862,'Start with one short Foundry room. Test the Echo separately in the arena on page 15. Check first that a pilot can recognize the route and change the outcome. Test prediction separately.',18,22)
for i,(k,t,s) in enumerate([('01    /    Foundry','A press, a Colossus and a Welder','Run the example on page 32 with all six thrust results and both drive outcomes. Check fuel, legal exits, the repair cap and a single bounty. Ask the player to predict where the press will land.'),
('02    /    Inversion','Two boards and one fracture','Inspect a blocked transfer, a pinned wall and an irreversible brace change. Ask the player to identify the safe destination before switching. A cancelled preview must leave the state untouched.'),
('03    /    Cathedral','Three resonators and one quiet pocket','Test muted, with reduced motion and on a phone. Can a first-time pilot find the safe altitude, distinguish a cancelled wave and recover after a miss without waiting for a musical cue?')]):
    y=227+i*97;rule(42,y-22,918,y-22,linecol);label(42,y,k,ac,14)
    txt(42,y+25,t,15,fg,'B');md.append('### '+k+' / '+t);para(374,y,543,s,15.8,19,end=y+61)
rule(42,491,918,491,ac)
para(42,516,869,'Before accepting a seed, check exits against moving obstacles and budget fuel for mandatory arenas. Simulate poor rolls and missed shots. No route should require a particular salvage drop.',16.2,20,ink,'B')
page('References and provenance','Colophon    /    Edition 02',pk)
heading('Reference shelf')
block(42,148,409,'Game baseline',f'Edition 01 used the v0.41.5 Codex. This revision follows the expansion branch through v0.44.0, commit {expansion[:7]}. See design/overmind-fall and design/continuum for the two sequences.',15.5,20)
for i,(s,url) in enumerate([('Inspect the v0.44.0 build','https://github.com/gitosaurusrex/astro-rush/tree/'+expansion),('Read the pilot’s Codex','https://gitosaurusrex.github.io/astro-rush/manual/'),('Inspect the first edition snapshot','https://github.com/gitosaurusrex/astro-rush/tree/a063810ce85c9b128dd48428322b69caf5761697'),('View the badge studies','https://github.com/gitosaurusrex/astro-rush/tree/a063810ce85c9b128dd48428322b69caf5761697/design/perk-badges')]):
    y=256+i*24;txt(42,y,s,15.5,cy,'B');c.linkURL(url,(42,600-y-4,294,600-y+16),relative=0,thickness=0);md.append(f'[{s}]({url})')
block(42,368,411,'Image credits','Pages 8–12 use frames from the in-engine fall and the finished film. The original game cover, flight and model studies and badge renders come from the project. The cover, six future installations and Colossus are AI-generated first edition concepts. For the film’s palette, follow page 8.',15.6,20)
block(492,148,425,'Design lineage','Metroid informed the return to familiar places with new tools. Quake suggested spaces that can crush you. Destiny’s Vex and Vault of Glass informed the idea of machines selecting among histories.',15.8,20)
block(492,288,425,'Encounter lineage','DOOM (2016) and DOOM Eternal informed close-range recovery, interacting enemy roles, breakable parts and optional challenge rooms. The Dark Ages prompted an open question about Deflector. Could a reflected hit earn its extra visual complexity?',15.8,20)
block(492,455,425,'Type & revision','Zen Dots, Chakra Petch and Barlow follow the game’s typography. Edition 02, December 2026. The workshop includes continuity checks and an Echo playtest.',15,18.5)
page('End of record','',plain=True)
img('board-overview',0,0,960,540)
label(42,576,'Aleph Zero    /    XRT-595',cy,13)
label(919,576,'Status    /    Still open',pk,13,'right')
md.append('Record / ALEPH ZERO    XRT-595. Status / Still open.')
assert n==40
c.save()
Path('Manuscript.md').write_text('\n\n'.join(md)+'\n',encoding='utf-8')
