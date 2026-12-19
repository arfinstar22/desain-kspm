'use strict';
const portalPages={portal:'Beranda',structure:'Struktur',directory:'Anggota',check:'Verifikasi'};
function portalNav(page){
 document.title=(portalPages[page]||'Akun')+' · KSPM GI UNIDAYAN';
 $('mast').innerHTML='<div class="wrap top">'+
 '<a class="wordmark" href="#portal"><img src="assets/unidayan.webp" alt=""><img src="assets/kspm.png" alt=""><span>KSPM <b>GI UNIDAYAN</b></span></a>'+
 '<nav aria-label="Portal">'+Object.entries(portalPages).map(([id,title])=>'<a href="#'+id+'" '+(page===id?'aria-current="page"':'')+'>'+title+'</a>').join('')+'</nav>'+
 (canEdit()?'<a class="btn enter" href="#home">Studio admin'+icon('arrow')+'</a>':'<a class="btn enter" href="#settings">'+(session?'Akun saya':'Masuk')+icon('arrow')+'</a>')+'</div>';
 $('base').innerHTML='<div class="wrap bottom"><b>KSPM GI UNIDAYAN · 2026</b><div><a href="https://www.instagram.com/kspm_gi_unidayan/" rel="noopener" target="_blank">Instagram</a><a href="https://www.tiktok.com/@kspm_unidayan" rel="noopener" target="_blank">TikTok</a></div></div>';
}
function wave(){
 // Layered linework echoes the shoreline at Baubau.
 const strokes=Array.from({length:54},(_,i)=>{
  const y=i*5;
  return '<path stroke="url(#tide)" d="M-60 '+(350+y*.66)+' C245 '+(340-y*.68)+' 362 '+(80+y*1.45)+' 595 '+(156+y*.7)+' S853 '+(22+y)+' 1030 '+(18+y*.6)+'"/>';
 });
 return '<svg class="tide" aria-hidden="true" viewBox="0 0 960 400" preserveAspectRatio="none"><defs><linearGradient id="tide"><stop stop-color="#3c77ff" stop-opacity="0"/><stop offset=".55" stop-color="#69caff"/><stop offset="1" stop-color="white"/></linearGradient></defs>'+strokes.join('')+'</svg>';
}
function intro(){
 return '<section class="ocean">'+wave()+'<div class="lead"><div class="eyebrow">Galeri Investasi · Baubau</div>'+
 '<h1>Kelompok Studi<br>Pasar Modal</h1><p>Universitas Dayanu Ikhsanuddin</p>'+
 '<a class="btn" href="#structure">Lihat struktur '+icon('arrow')+'</a></div></section>';
}
const normal=s=>(s||'').toLocaleLowerCase('id').trim().replace(/\s+/g,' ');
function rank(p){
 const job=normal(p.job);
 if(/^(ketua umum|ketum)( |$)/.test(job)||job==='ketua'&&(!p.division||isCore(p.division)))return 0;
 if(/^(wakil ketua umum|waketum)( |$)/.test(job)||job==='wakil ketua'&&(!p.division||isCore(p.division)))return 1;
 if(!p.division||isCore(p.division)){
  if(/sekretaris/.test(job))return 2;
  if(/bendahara/.test(job))return 3;
 }
 if(/^(ketua|koordinator|kepala|kadiv|kabid)/.test(job))return 4;
 return 5;
}
const isCore=s=>/^(inti|bph|pengurus inti|pengurus harian|badan pengurus harian|badan pelaksana harian)$/.test(normal(s));
function person(p){
 const words=p.name.trim().split(/\s+/);
 const initials=words[0][0]+(words.length>1?words.at(-1)[0]:'');
 return '<article class="person"><span aria-hidden="true">'+esc(initials.toUpperCase())+'</span><div><h3>'+esc(p.name)+'</h3><p>'+esc(p.job||'Anggota')+(p.division?' · '+esc(p.division):'')+'</p></div></article>';
}
const peopleGrid=rows=>'<div class="people">'+rows.map(person).join('')+'</div>';
function pending(){
 return '<div class="pending">'+icon('members')+'<div><h3>Daftar pengurus belum diterbitkan</h3><p>Nama Ketua Umum dan jajaran pengurus akan tampil di sini setelah diumumkan.</p></div>'+(canEdit()?link('members','Kelola pengurus'):'')+'</div>';
}
function landing(rows){
 const core=rows.filter(p=>rank(p)<4).sort((a,b)=>rank(a)-rank(b));
 return '<section class="org">'+head('Kepengurusan 2026',link('directory','Semua anggota'))+
 (rows.length?peopleGrid(core.length?core:rows.slice(0,3)):pending())+'</section>'+
 '<section class="services"><a href="#structure">'+icon('structure')+'<div><h3>Struktur organisasi</h3><p>Pengurus inti dan susunan divisi</p></div>'+icon('arrow')+'</a>'+
 '<a href="#check">'+icon('check')+'<div><h3>Verifikasi sertifikat</h3><p>Periksa kode dan status penerbitan</p></div>'+icon('arrow')+'</a></section>';
}
function structure(rows){
 if(!rows.length)return pending();
 const groups=new Map(),chiefs=[];
 for(const p of [...rows].sort((a,b)=>rank(a)-rank(b))){
  if(rank(p)===0){chiefs.push(p);continue}
  const label=rank(p)<4||isCore(p.division)?'Pengurus inti':p.division||'Pengurus lainnya';
  const key=normal(label);
  if(!groups.has(key))groups.set(key,{label,list:[]});
  groups.get(key).list.push(p);
 }
 return (chiefs.length?'<div class="chief">'+chiefs.map(person).join('')+'</div>':'')+
 [...groups.values()].map(g=>'<section class="division"><h2>'+esc(g.label)+'</h2>'+peopleGrid(g.list)+'</section>').join('');
}
function directory(el,rows){
 if(!rows.length){el.innerHTML=pending();return}
 const divisions=new Map(rows.filter(p=>p.division).map(p=>[normal(p.division),p.division]));
 el.innerHTML='<div class="search"><input type="search" id="searchPerson" aria-label="Cari nama, jabatan, atau divisi" placeholder="Cari nama, jabatan, atau divisi"><select id="groupFilter" aria-label="Filter divisi">'+options([['','Semua divisi'],...[...divisions].sort()],'')+'</select></div><p id="count" aria-live="polite"></p><div id="results"></div>';
 function filter(){
  const q=normal($('searchPerson').value),group=$('groupFilter').value;
  const list=rows.filter(p=>(!group||normal(p.division)===group)&&normal([p.name,p.job,p.division].join(' ')).includes(q));
  $('count').textContent=list.length+' dari '+rows.length+' anggota';
  $('results').innerHTML=list.length?peopleGrid(list):'<p>Tidak ada yang cocok. Coba nama lain atau pilih semua divisi.</p>';
 }
 $('searchPerson').oninput=$('groupFilter').onchange=filter;filter();
}
async function showPortal(page){
 paths.structure='M9 3h6v5H9ZM12 8v4M5 16v-4h14v4M2 16h6v5H2ZM16 16h6v5h-6Z';
 const homePage=page==='portal',tree=page==='structure';
 main.innerHTML=(homePage?intro():'<section class="title"><div class="eyebrow">Kepengurusan 2026</div><h1>'+(tree?'Struktur organisasi':'Daftar anggota')+'</h1>'+link(tree?'directory':'structure',tree?'Semua anggota':'Lihat struktur')+'</section>')+'<div id="published"><p role="status">Memuat kepengurusan…</p></div>';
 const el=$('published');
 try{
  const rows=await api(rest+'rpc/studio_directory','POST',{},null);
  if(!el.isConnected)return;
  if(homePage)el.innerHTML=landing(rows);
  else if(tree)el.innerHTML=structure(rows);
  else directory(el,rows);
 }catch{
  if(!el.isConnected)return;
  el.innerHTML='<div class="pending"><p>Data pengurus belum bisa dimuat. Periksa koneksi Anda.</p>'+button('retry','Coba lagi')+'</div>';on('retry',route);
 }
}
