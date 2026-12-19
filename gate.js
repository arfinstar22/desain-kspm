'use strict';
// The editor runs inside the authenticated studio. No credentials in URLs or storage.
(async()=>{
 if(parent===window){location.replace('./#idcard');return}
 if(!parent.allowFrame(window))return;
 for(const src of ['card.js','app.js']){
  await new Promise((ok,fail)=>{
   const tag=document.createElement('script');
   tag.src=src+'?v=26a';tag.onload=ok;tag.onerror=fail;document.head.append(tag);
  });
 }
 for(const a of document.querySelectorAll('a[target="_parent"]')){
  a.onclick=e=>{e.preventDefault();parent.go('home')};
 }
 if(parent.allowFrame(window)){document.body.hidden=false;document.body.inert=false}
})().catch(()=>{document.body.textContent='Editor tidak dapat dibuka. Kembali ke studio.';document.body.hidden=false});
