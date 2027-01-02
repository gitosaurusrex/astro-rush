// Checks free look as a photo mode (v0.22.0): the top bar, the side panel and the board overlays step aside, the view
// controls show + − ? Reset view under a FREE LOOK label (Center and the View toggle hidden), the help card opens the
// first time free look opens in a session and not again, ? brings it back, and Reset view (R) restores everything.
// Then the info box's NAVICOMPUTER | ACTION LOG pill (v0.26.0): it swaps only the info box; the Skiff and Command zones stay.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open({viewport:{width:1400,height:900}});
 const fail=[],ok=(c,m)=>{if(!c)fail.push(m)};
 await start(page,'solo');await page.waitForTimeout(500);
 const ui=()=>page.evaluate(()=>{const vis=s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&+cs.opacity>0};
  return{top:vis('header.top'),panel:vis('#panel'),zC:vis('#zC'),zV:vis('#zV'),zH:vis('#zH'),zF:vis('#zF'),zIn:vis('#zIn'),lbl:vis('#flLbl'),modal:!document.getElementById('ovl').hidden,
   zF_text:document.getElementById('zF').textContent,fl:__astroRush.freeLook().on,stage:document.getElementById('stage').getBoundingClientRect().width}});
 const before=await ui();
 ok(before.top&&before.panel&&!before.lbl&&!before.zH&&before.zV,'normal play: top bar, panel, View toggle; no label or ?');
 await page.click('#zV');await page.waitForTimeout(500);await page.click('#zF');await page.waitForTimeout(800);
 const in1=await ui();
 ok(in1.fl,'free look on');ok(in1.modal,'help card the first time');
 ok(!in1.top&&!in1.panel,'top bar and panel hidden');ok(in1.stage>=1399,'board fills the window ('+in1.stage+')');
 ok(!in1.zC&&!in1.zV&&in1.zH&&in1.zF&&in1.zIn&&in1.lbl,'controls: + − ? Reset view and the label, no Center or View');
 ok(in1.zF_text==='Reset view','Reset view button');
 await page.keyboard.press('Escape');await page.waitForTimeout(300);
 ok(!(await ui()).modal&&(await ui()).fl,'Escape closes the card and stays in free look');
 await page.click('#zH');await page.waitForTimeout(300);ok((await ui()).modal,'? reopens the card');
 await page.click('#ovl [data-close]');await page.waitForTimeout(300);
 await page.keyboard.press('r');await page.waitForTimeout(1200);
 const out=await ui();ok(!out.fl&&out.top&&out.panel&&!out.lbl&&!out.zH,'R flies back and restores the HUD');
 await page.click('#zF');await page.waitForTimeout(600);ok(!(await ui()).modal,'no card the second time');
 await page.keyboard.press('r');await page.waitForTimeout(1200);
 const pv=()=>page.evaluate(()=>{const v=s=>{const e=document.querySelector(s);return!!e&&e.getBoundingClientRect().height>0};
  return{hud:v('#panel .status')&&v('#panel .controls'),guide:v('#guide'),log:v('#logCard'),tick:v('#tick'),sel:document.querySelector('#pTog [aria-selected=true]').textContent,items:document.querySelectorAll('#log li').length}});
 // the sidebar's info box switches between the navicomputer and the log; the Skiff and Command zones never hide
 const p0=await pv();ok(p0.hud&&p0.guide&&!p0.log&&p0.tick&&p0.sel==='Navicomputer','starts on NAVICOMPUTER, log hidden, ticker shown');
 await page.click('#tabLog');await page.waitForTimeout(500);const p1=await pv();ok(p1.hud&&p1.log&&!p1.guide&&!p1.tick&&p1.sel==='Action log'&&p1.items>0,'ACTION LOG swaps the info box only; controls stay');
 await page.click('#tabHud');await page.waitForTimeout(500);const p2=await pv();ok(p2.hud&&p2.guide&&!p2.log,'NAVICOMPUTER switches back');
 console.log(JSON.stringify({pass:!fail.length,fail,in:in1},null,1));console.log('errors',errors);await browser.close();if(fail.length||errors.length)process.exitCode=1})();
