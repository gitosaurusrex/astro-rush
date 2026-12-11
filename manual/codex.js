/* The codex's only script: the chapter list opens as a panel on narrow screens. Everything else is plain HTML. */
(()=>{const b=document.querySelector('.navbtn'),toc=document.getElementById('toc');if(!b||!toc)return;
 const set=on=>{document.body.classList.toggle('navopen',on);b.setAttribute('aria-expanded',on);b.textContent=on?'Close':'Chapters'};
 b.addEventListener('click',()=>set(!document.body.classList.contains('navopen')));
 toc.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('navopen')){set(false);b.focus()}});
})();
