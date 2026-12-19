'use strict';
const portalPages={portal:'Beranda',structure:'Struktur',directory:'Anggota',check:'Verifikasi'};
function portalNav(page){
 document.title=(portalPages[page]||'Akun')+' · KSPM GI UNIDAYAN';
 $('mast').innerHTML='<div class="wrap top">'+
 '<a class="wordmark" href="#portal"><img src="assets/unidayan.webp" alt=""><img src="assets/kspm.png" alt=""><span>KSPM <b>GI UNIDAYAN</b></span></a>'+
 '<nav aria-label="Portal">'+Object.entries(portalPages).map(([id,title])=>'<a href="#'+id+'" '+(page===id?'aria-current="page"':'')+'>'+title+'</a>').join('')+'</nav>'+
 '<div class="topActions"><button id="portalTheme" class="icon" aria-label="Ubah tema">'+$('switchTheme').innerHTML+'</button>'+
 (canEdit()?'<a class="btn enter" href="#home">Studio admin'+icon('arrow')+'</a>':'<a class="btn enter" href="#settings">'+(session?'Akun saya':'Masuk')+icon('arrow')+'</a>')+'</div></div>';
 on('portalTheme',()=>{$('switchTheme').click();$('portalTheme').innerHTML=$('switchTheme').innerHTML});
 $('base').innerHTML='<div class="wrap bottom"><b>KSPM GI UNIDAYAN · 2026</b><div><a href="https://www.instagram.com/kspm_gi_unidayan/" rel="noopener" target="_blank">Instagram</a><a href="https://www.tiktok.com/@kspm_unidayan" rel="noopener" target="_blank">TikTok</a></div></div>';
}
function brandArc(){
 // Use the stepped arc and six segments from the KSPM mark.
 const bands=[
  [90,119,298,'#fdf706'],[119,147,286,'#fde904'],[147,191,264,'#fcb205'],
  [191,226,246,'#f96404'],[226,266,224,'#fd2d05'],[266,343,207,'#fc0403']
 ];
 const xy=(a,r)=>[r*Math.cos(a*Math.PI/180),-r*Math.sin(a*Math.PI/180)].map(n=>n.toFixed(2)).join(' ');
 function segment(from,to,r,fill,inner){
  return '<path fill="'+fill+'" d="M'+xy(from,r)+' A'+r+' '+r+' 0 0 0 '+xy(to,r)+' L'+xy(to,inner)+' A'+inner+' '+inner+' 0 0 1 '+xy(from,inner)+'Z"/>';
 }
 return '<svg aria-hidden="true" class="brandArc" viewBox="-310 -210 510 420">'+
  bands.map(([a,b,r,c])=>segment(a,b+.1,r,c,164)).join('')+
  segment(90,218,165,'#262523',152)+segment(217.8,343,165,'#262523',152)+'</svg>';
}
function intro(){
 return '<section class="welcome">'+brandArc()+'<div class="lead"><div class="eyebrow">Galeri Investasi · Baubau</div>'+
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
function person(p,chart=false){
 const r=rank(p);
 const symbol=['crown','shield','note','wallet'][r];
 const words=p.name.trim().split(/\s+/);
 const initials=words[0][0]+(words.length>1?words.at(-1)[0]:'');
 return '<article class="person rank'+r+'"><span aria-hidden="true">'+(chart&&symbol?glyph(symbol):esc(initials.toUpperCase()))+'</span><div><h3>'+esc(p.name)+'</h3><p>'+esc(p.job||'Anggota')+(p.division&&!chart?' · '+esc(p.division):'')+'</p>'+(p.study?'<small class="study">'+esc(p.study)+'</small>':'')+'</div></article>';
}
const peopleGrid=rows=>'<div class="people">'+rows.map(p=>person(p)).join('')+'</div>';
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
const orgArt={
 crown:'M3 18 2 6l6 5 4-8 4 8 6-5-1 12ZM5 21h14',
 camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0M18 10h.1',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 date:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5',
 chart:'M3 3v18h18M6 15l5-6 4 3 6-8m-5 0h5v5',
 team:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 21a7 7 0 0 1 14 0M4 6a3 3 0 0 0 0 6m16-6a3 3 0 0 1 0 6M1 19q0-4 4-4m18 4q0-4-4-4',
 chat:'M3 4h18v13H9l-6 4ZM7 9h10M7 13h6',
 wallet:'M20 8V5H3v15h18V8H3m18 4h-6v4h6',
 note:'M5 4h14v17H5ZM9 2v4m6-4v4M9 11h6m-6 5h4',
 shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6'
};
const glyph=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+orgArt[k]+'"/></svg>';
function divisionIcon(key){
 for(const [pattern,k] of [[/kominfo|media|dokumentasi|informasi/,'camera'],[/edukasi|pendidikan|literasi/,'book'],[/kegiatan|acara|event/,'date'],[/investasi|riset|analisis|trading/,'chart'],[/humas|relasi|hubungan/,'chat'],[/dana|keuangan|usaha/,'wallet']]){
  if(pattern.test(key))return k;
 }
 return 'team';
}
function structure(rows){
 if(!rows.length)return pending();
 const groups=new Map(),tiers=[[],[],[]];
 for(const p of [...rows].sort((a,b)=>rank(a)-rank(b))){
  const r=rank(p);
  if(r<4||isCore(p.division)){tiers[Math.min(2,r)].push(p);continue}
  const label=p.division||'Pengurus lainnya';
  const key=normal(label).replace(/^divisi /,'');
  if(!groups.has(key))groups.set(key,{label,key,list:[]});
  groups.get(key).list.push(p);
 }
 const branch=nodes=>'<div class="branch'+(nodes.length>4?' stacked':'')+'">'+nodes.map(node=>'<div class="twig">'+node+'</div>').join('')+'</div>';
 const levels=tiers.filter(t=>t.length).map(t=>branch(t.map(p=>person(p,true))));
 if(groups.size)levels.push(branch([...groups.values()].map(({label,key,list})=>
  '<section class="teamBox"><div class="teamTitle">'+glyph(divisionIcon(key))+'<h2>'+esc(label)+'</h2><small>'+list.length+' orang</small></div>'+
  list.map(p=>person(p,true)).join('')+'</section>'
 )));
 return '<div class="tree" aria-label="Bagan pengurus">'+levels.join('')+'</div>';
}
function directory(el,rows){
 if(!rows.length){el.innerHTML=pending();return}
 const choices=(field,all)=>options([['',all],...[...new Map(rows.filter(p=>p[field]).map(p=>[normal(p[field]),p[field]]))].sort()],'');
 el.innerHTML='<div class="search"><input type="search" id="searchPerson" aria-label="Cari nama, jabatan, divisi, atau prodi" placeholder="Cari nama, jabatan, divisi, atau prodi"><select id="groupFilter" aria-label="Filter divisi">'+choices('division','Semua divisi')+'</select><select id="studyFilter" aria-label="Filter program studi">'+choices('study','Semua program studi')+'</select></div><p id="count" aria-live="polite"></p><div id="results"></div>';
 function filter(){
  const q=normal($('searchPerson').value),group=$('groupFilter').value,study=$('studyFilter').value;
  const list=rows.filter(p=>(!group||normal(p.division)===group)&&(!study||normal(p.study)===study)&&normal([p.name,p.job,p.division,p.study].join(' ')).includes(q));
  $('count').textContent=list.length+' dari '+rows.length+' anggota · '+new Set(list.map(p=>normal(p.study)).filter(Boolean)).size+' program studi';
  $('results').innerHTML=list.length?peopleGrid(list):'<p>Tidak ada yang cocok. Coba kata lain atau ubah filter.</p>';
 }
 $('searchPerson').oninput=$('groupFilter').onchange=$('studyFilter').onchange=filter;filter();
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
