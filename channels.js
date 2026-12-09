'use strict';
(() => {
 const el=id=>document.getElementById(id);
 el('news-form').addEventListener('submit',event=>{
  event.preventDefault();
  const feed=el('news-feed'), message=el('news-message');
  feed.replaceChildren();
  const handle=el('news-handle').value.trim().replace(/^@/,'');
  if(!/^[A-Za-z0-9_]{1,15}$/.test(handle)){
   message.textContent='Enter a public X handle using letters, numbers, or underscores only.';
   return;
  }
  // Keep third-party scripts out of this document and away from browser-local notes.
  const link=document.createElement('a');
  link.href='https://x.com/'+handle;
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.textContent='Open @'+handle+' on X ↗';
  feed.append(link);
  message.textContent='Profile link ready.';
 });
})();
