/* The codex's only script: the chapter list opens as a panel on narrow screens. Everything else is plain HTML.
   While it is open the page under it is locked (overflow hidden on html, which also covers the viewport; on body it would unstick the top bar),
   so a swipe scrolls the list, not the page. --topH places the panel right under the top bar, whose height changes with the screen width.
   In the panel a chapter is a button that opens its sections in place, one chapter at a time; the first link inside goes to the chapter. */
(()=>{const b=document.querySelector('.navbtn'),toc=document.getElementById('toc'),bar=document.querySelector('.top'),root=document.documentElement;if(!b||!toc)return;
 const fit=()=>{if(bar)root.style.setProperty('--topH',Math.round(bar.getBoundingClientRect().bottom)+'px')};
 const set=on=>{if(on)fit();document.body.classList.toggle('navopen',on);root.classList.toggle('navopen',on);
  if(on){const cur=toc.querySelector('li.cur');toc.scrollTop=cur?Math.max(0,cur.offsetTop-toc.clientHeight/4):0}
  b.setAttribute('aria-expanded',on);b.textContent=on?'Close':'Chapters'};
 /* open one chapter's sections (closing the rest), then scroll so as much of it as fits is in view */
 const expand=li=>{const on=!li.classList.contains('open');
  for(const o of toc.querySelectorAll('li.open')){o.classList.remove('open');o.querySelector(':scope>.exp').setAttribute('aria-expanded','false')}
  li.classList.toggle('open',on);li.querySelector(':scope>.exp').setAttribute('aria-expanded',on);
  if(on){const r=li.getBoundingClientRect(),t=toc.getBoundingClientRect();if(r.bottom>t.bottom)toc.scrollTop+=Math.min(r.bottom-t.bottom+8,r.top-t.top-8)}};
 b.addEventListener('click',()=>set(!document.body.classList.contains('navopen')));
 toc.addEventListener('click',e=>{const x=e.target.closest('.exp');if(x){expand(x.parentElement);return}if(e.target.closest('a'))set(false)});
 addEventListener('resize',()=>{if(document.body.classList.contains('navopen'))fit()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('navopen')){set(false);b.focus()}});
})();
