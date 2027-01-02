/* Astro Rush sound workbench: the starter library.
   Hand-built jsfxr starting points for an isometric space shooter, grouped by job. Each one is a place to start, not a
   finished sound: pick one, then shape it with the sliders, Mutate and the Pitch, Length and Volume steps.
   They follow the usual sfxr recipes (sfxr's own Laser, Explosion, Pickup, Powerup, Hit and Blip generators) and a few
   rules of thumb from retro sound design: square and saw waves with a falling slide for shots, noise with punch and a
   long decay for explosions, rising slides, repeats and arpeggios for rewards, falling ones for losses, and small, short,
   consistent blips for the interface.
   Params are written short to keep the list readable; any left out take the default in SFX_LIB.defaults:
   w wave (0 square, 1 saw, 2 sine, 3 noise), a/s/p/d attack, sustain, punch, decay; f start frequency, l minimum
   frequency, r slide, dr delta slide; vs/vv vibrato depth/speed; am/as arpeggio (change) amount/speed; du/dd square
   duty/sweep; rp repeat speed; po/pr flanger offset/sweep; lf/lr/lq low-pass cutoff/sweep/resonance; hf/hr high-pass
   cutoff/sweep; v volume; fx post effects from sfx-fx.js (reverb, echo, drive, crush, tremolo, reverse). */
window.SFX_LIB={
defaults:{w:0,a:0,s:.3,p:0,d:.4,f:.3,l:0,r:0,dr:0,vs:0,vv:0,am:0,as:0,du:0,dd:0,rp:0,po:0,pr:0,lf:1,lr:0,lq:0,hf:0,hr:0,v:.25},
keys:{w:'wave_type',a:'p_env_attack',s:'p_env_sustain',p:'p_env_punch',d:'p_env_decay',f:'p_base_freq',l:'p_freq_limit',r:'p_freq_ramp',
 dr:'p_freq_dramp',vs:'p_vib_strength',vv:'p_vib_speed',am:'p_arp_mod',as:'p_arp_speed',du:'p_duty',dd:'p_duty_ramp',rp:'p_repeat_speed',
 po:'p_pha_offset',pr:'p_pha_ramp',lf:'p_lpf_freq',lr:'p_lpf_ramp',lq:'p_lpf_resonance',hf:'p_hpf_freq',hr:'p_hpf_ramp',v:'sound_vol'},
/* jsfxr's own generators: a new random take on each click (sfxr.me's buttons) */
generators:[
 ['pickupCoin','Pickup / coin','Bright two-note chime'],['laserShoot','Laser / shoot','Falling zap'],['explosion','Explosion','Noise burst'],
 ['powerUp','Power-up','Rising sweep or warble'],['hitHurt','Hit / hurt','Short falling crunch'],['jump','Jump','Short rising square'],
 ['blipSelect','Blip / select','Interface blip'],['synth','Synth','A held synth note'],['tone','Tone','A plain 440 Hz sine'],
 ['click','Click','A tiny click'],['random','Random','Anything at all']],
groups:[
 ['Weapons','Shots for the Skiff and the enemy. A player shot should feel crisp and bright; enemy shots darker or duller, so the ear can tell whose shot it was.',[
  ['pulseLaser','Pulse laser','The classic pew: square wave, fast fall',{s:.08,p:.25,d:.18,f:.6,l:.2,r:-.32,du:.25,dd:.1}],
  ['twinBlaster','Twin blaster','A quick double shot from the repeat',{s:.18,p:.3,d:.2,f:.55,l:.15,r:-.28,du:.4,rp:.62}],
  ['heavyCannon','Heavy cannon','Low saw thud with punch',{w:1,du:1,s:.12,p:.5,d:.35,f:.32,l:.08,r:-.22,lf:.7}],
  ['plasmaBolt','Plasma bolt','Wobbly sine bolt with a flanger',{w:2,s:.15,p:.2,d:.3,f:.45,r:-.2,vs:.3,vv:.6,po:.15,pr:-.05}],
  ['ionZap','Ion zap','Electric crack: filtered noise with vibrato',{w:3,s:.08,p:.3,d:.2,f:.7,r:-.3,vs:.4,vv:.7,hf:.25}],
  ['railShot','Rail shot','A sharp high zip',{w:2,s:.05,p:.6,d:.25,f:.9,l:.3,r:-.45,hf:.1}],
  ['chargedBeam','Charged beam','Swells up, then lets go',{w:1,du:1,a:.25,s:.25,d:.25,f:.25,r:.15,vs:.1,vv:.5,lf:.8}],
  ['enemyBolt','Enemy bolt','A darker, filtered shot for enemy guns',{s:.1,p:.2,d:.2,f:.4,r:-.35,du:.6,dd:-.4,lf:.6,hf:.15}],
  ['heavyLance','Heavy lance','A long, thick boss beam',{w:1,du:.8,s:.35,p:.3,d:.35,f:.2,r:-.05,vs:.15,vv:.4,po:.2,pr:.1,lf:.6,lr:-.1}],
  ['missileLaunch','Missile launch','Rising noise whoosh',{w:3,a:.08,s:.25,d:.35,f:.18,r:.18,lf:.35,lr:.15,hf:.05}],
  ['flakBurst','Flak burst','Rapid popping',{w:3,s:.2,p:.5,d:.15,f:.45,r:-.2,rp:.7}],
  ['canyonCannon','Canyon cannon','Heavy cannon with a slapback echo',{w:1,du:1,s:.12,p:.5,d:.35,f:.32,l:.08,r:-.22,lf:.7,fx:{echo:{time:110,fb:.25,damp:.35,mix:.35}}}]]],
 ['Impacts and explosions','Noise with punch and a falling slide. The lower the start frequency and the longer the decay, the bigger the blast.',[
  ['smallPop','Small pop','A small target bursts',{w:3,s:.06,p:.5,d:.22,f:.35,r:-.15}],
  ['mediumBoom','Medium boom','A gun or ship explodes',{w:3,s:.25,p:.6,d:.45,f:.14,r:-.05,vs:.15,vv:.3,po:-.2,pr:-.06}],
  ['bigBoom','Big boom','Deep and long, for a boss',{w:3,s:.4,p:.7,d:.65,f:.08,r:-.03,lf:.6,lr:-.05,v:.2}],
  ['debrisCrunch','Debris crunch','Rattling wreckage',{w:3,s:.15,p:.4,d:.3,f:.25,r:-.1,rp:.45}],
  ['distantThud','Distant thud','A muffled, far-off blast',{w:3,s:.15,p:.3,d:.5,f:.06,lf:.25,lq:.3,v:.19}],
  ['hullCrunch','Hull crunch','You take a hit: noise diving fast',{w:3,s:.08,p:.2,d:.25,f:.55,r:-.5}],
  ['hitZap','Hit zap','A square-wave hurt sound',{s:.05,p:.3,d:.15,f:.5,r:-.55,du:.5,hf:.2}],
  ['metalClang','Metal clang','Armour struck: drops an octave',{s:.04,p:.6,d:.35,f:.55,r:-.05,am:-.3,as:.75,du:.2,hf:.2}],
  ['cavernBoom','Cavern boom','A medium boom with a big reverb tail',{w:3,s:.25,p:.6,d:.45,f:.14,r:-.05,vs:.15,vv:.3,po:-.2,pr:-.06,v:.15,fx:{reverb:{room:.9,damp:.3,mix:.35}}}],
  ['crunchHit','Crunchy hit','A hit pushed through drive and bitcrush',{w:3,s:.08,p:.3,d:.22,f:.5,r:-.45,fx:{drive:{amount:.5},crush:{bits:6,rate:3}}}]]],
 ['Shields and force fields','Energy sounds: sine or saw with vibrato and flanger read as "field" rather than "metal".',[
  ['shieldPing','Shield ping','A bright energy ping',{w:2,s:.05,p:.6,d:.4,f:.65,r:-.06,vs:.25,vv:.7,po:.05}],
  ['energyAbsorb','Energy absorb','A shot soaked up by a shield',{w:2,s:.12,p:.4,d:.35,f:.5,r:-.15,am:-.25,as:.55,vs:.2,vv:.6}],
  ['forceFieldBuzz','Force field buzz','A humming barrier',{w:1,du:.5,a:.05,s:.35,d:.3,f:.22,vs:.5,vv:.75,lf:.5,hf:.1}],
  ['fieldSlide','Field slide','A shield sleeve moving along',{w:2,a:.06,s:.18,d:.3,f:.38,r:.1,vs:.2,vv:.5,po:.12,pr:.06}],
  ['fieldDown','Field down','A barrier powering off for good',{w:1,du:1,s:.2,p:.3,d:.45,f:.45,r:-.25,vs:.3,vv:.6,lf:.7,lr:-.2}]]],
 ['Pickups and power','Rewards rise: upward slides, repeats and arpeggios. Losses fall.',[
  ['coin','Coin','The classic two-note pickup',{w:1,du:1,s:.06,p:.45,d:.3,f:.55,am:.45,as:.6}],
  ['fuelGlug','Fuel glug','Bubbly rising repeat: filling up',{s:.25,d:.3,f:.25,r:.22,du:.4,rp:.55}],
  ['repairChime','Repair chime','A soft sine step up',{w:2,s:.12,p:.3,d:.4,f:.42,am:.5,as:.62}],
  ['powerUp','Power-up','Rising, stepped by the repeat',{s:.25,d:.35,f:.3,r:.25,du:.5,rp:.6}],
  ['levelUp','Level up','Arpeggio stairs',{w:1,du:1,s:.2,d:.3,f:.4,am:.6,as:.7,rp:.45}],
  ['perkSparkle','Perk sparkle','Bright with a shimmer',{s:.1,p:.4,d:.3,f:.65,am:.4,as:.75,du:.15,vs:.1,vv:.8}],
  ['salvageDrop','Salvage drop','Two notes: something appeared',{w:2,s:.08,p:.3,d:.35,f:.5,am:.35,as:.55,po:.1}],
  ['powerDown','Power down','Falling and darkening: a perk ends',{w:1,du:1,s:.3,d:.5,f:.4,r:-.18,lf:.8,lr:-.3}]]],
 ['Scanner and alerts','Informational sounds. Pings and beeps for the scanner; warnings get a repeat or a wail, but heard often, so not too harsh.',[
  ['radarPing','Radar ping','A ping with an echo',{w:2,s:.05,p:.6,d:.55,f:.62,hf:.15,po:.08}],
  ['sonarSweep','Sonar sweep','A soft rising sweep',{w:2,a:.15,s:.3,d:.3,f:.3,r:.12,vs:.1,vv:.5,po:.15,pr:.08,lf:.8}],
  ['lockOnBeeps','Lock-on beeps','Rapid beeps',{s:.3,d:.08,f:.6,du:.5,rp:.7,hf:.1}],
  ['targetAcquired','Target acquired','A two-note up-chirp',{s:.12,p:.3,d:.15,f:.55,am:.55,as:.7,du:.5,hf:.1}],
  ['threatAlarm','Threat alarm','Sharp repeated beeps',{s:.25,p:.25,d:.16,f:.68,du:.5,rp:.62,lf:.8}],
  ['klaxon','Klaxon','A slow wail',{w:1,du:.6,s:.5,d:.2,f:.4,vs:.35,vv:.25,lf:.6}],
  ['lowFuelWarble','Low fuel warble','A wavering tone',{s:.35,d:.15,f:.45,vs:.5,vv:.35,du:.5,lf:.6}],
  ['turnChime','Turn chime','A gentle two-tone "your move"',{w:2,s:.18,p:.2,d:.4,f:.32,am:.4,as:.5}],
  ['pulseAlarm','Pulse alarm','A held tone chopped by tremolo',{w:0,s:.55,d:.2,f:.5,du:.5,lf:.7,fx:{tremolo:{rate:8,depth:.9}}}]]],
 ['Interface','Small, short and consistent. Ups for yes, downs for back or no.',[
  ['uiTick','Tick','A tiny hover tick',{s:.05,d:.1,f:.7,du:.5,hf:.2}],
  ['uiBlip','Blip','A plain menu blip',{s:.08,d:.12,f:.46,du:.5,hf:.1}],
  ['uiConfirm','Confirm','Rising two-note chirp',{s:.07,p:.3,d:.18,f:.42,am:.35,as:.7,du:.3}],
  ['uiBack','Back','Falling two-note chirp',{s:.07,p:.2,d:.18,f:.45,am:-.2,as:.7,du:.3}],
  ['uiToggle','Toggle','A crisp switch click',{s:.05,p:.4,d:.1,f:.55,du:.6,hf:.25}],
  ['uiError','Error','A low buzz for "can\'t do that"',{w:1,du:.5,s:.12,p:.2,d:.12,f:.18,vs:.3,vv:.6,lf:.5}],
  ['launch','Launch','A rising start-the-game rush',{w:1,du:1,s:.35,d:.35,f:.3,r:.22,rp:.65}],
  ['diceRattle','Dice rattle','Clicky rattle (the die roll is silent today)',{w:3,s:.2,d:.15,f:.7,rp:.78,hf:.3}]]],
 ['Engines and machinery','Longer beds and transitions: engines, warps and moving scenery.',[
  ['engineThrust','Engine thrust','A filtered noise roar',{w:3,a:.1,s:.5,d:.4,f:.12,vs:.1,vv:.3,lf:.3,lq:.4,v:.22}],
  ['warpIn','Warp in','Sine sweeping up through a flanger',{w:2,a:.2,s:.2,d:.3,f:.15,r:.3,po:.2,pr:-.1}],
  ['warpOut','Warp out','Sine sweeping down',{w:2,s:.25,p:.2,d:.4,f:.6,r:-.3,po:-.1,pr:.1}],
  ['chargeUp','Charge up','An explosion played backwards, with reverb',{w:3,s:.3,p:.6,d:.5,f:.12,r:-.04,v:.15,fx:{reverse:{},reverb:{room:.6,damp:.5,mix:.25}}}],
  ['hydraulicHiss','Hydraulic hiss','High noise: doors and vents',{w:3,a:.05,s:.2,d:.4,f:.85,lf:.9,lr:-.1,hf:.4,v:.45}],
  ['deepRumble','Deep rumble','Low and long: walls moving',{w:3,a:.25,s:.7,d:.6,f:.05,vs:.2,vv:.15,lf:.2,lq:.3,v:.3}]]]
]};
