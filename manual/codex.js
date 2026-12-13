/* The codex's only script: the chapter list opens as a panel on narrow screens. Everything else is plain HTML.
   While it is open the page under it is locked (overflow hidden on html, which also covers the viewport; on body it would unstick the top bar), so a swipe scrolls the list, not the page.
   --topH places the panel right under the top bar, whose height changes with the screen width. */
(()=>{const b=document.querySelector('.navbtn'),toc=document.getElementById('toc'),bar=document.querySelector('.top'),root=document.documentElement;if(!b||!toc)return;
 const fit=()=>{if(bar)root.style.setProperty('--topH',Math.round(bar.getBoundingClientRect().bottom)+'px')};
 const set=on=>{if(on)fit();document.body.classList.toggle('navopen',on);root.classList.toggle('navopen',on);
  if(on){const cur=toc.querySelector('[aria-current]');toc.scrollTop=cur?Math.max(0,cur.offsetTop-toc.clientHeight/3):0}
  b.setAttribute('aria-expanded',on);b.textContent=on?'Close':'Chapters'};
 b.addEventListener('click',()=>set(!document.body.classList.contains('navopen')));
 toc.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 addEventListener('resize',()=>{if(document.body.classList.contains('navopen'))fit()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('navopen')){set(false);b.focus()}});
})();
