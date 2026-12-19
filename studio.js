'use strict';
const $=id=>document.getElementById(id),main=$('main'),dlg=$('dialog');
const paths={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',events:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18',members:'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 21v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2m1-17q7 4 0 8m2 3q5 1 5 6',projects:'M2 5h8l2 3h10v13H2ZM2 11h20',
 assets:'M3 3h18v18H3ZM3 17l6-6 4 4 3-3 5 5M15 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
 templates:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
 check:'M12 2 3 6v6q0 5 9 10 9-5 9-10V6ZM8 12l3 3 5-6',
 settings:'M3 6h5m4 0h9M3 18h10m4 0h4M8 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0m5 12a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
 plus:'M5 12h14M12 5v14',menu:'M3 6h18M3 12h18M3 18h18',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 sun:'M7 12a5 5 0 1 1 10 0 5 5 0 1 1-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 arrow:'M4 12h16m-6-6 6 6-6 6',close:'M6 6l12 12M18 6 6 18',back:'M20 12H4m6 6-6-6 6-6',device:'M4 4h16v13H4ZM2 20h20',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const labels={home:'Beranda',projects:'Proyek saya',events:'Kegiatan',members:'Pengurus',templates:'Template',assets:'Pusat aset',check:'Verifikasi',settings:'Pengaturan'};
const button=(id,label,cl='')=>'<button type="button" id="'+id+'" class="'+cl+'">'+label+'</button>';
const field=(key,label,value='',type='text',attrs='')=>'<label>'+label+'<input id="'+key+'" name="'+key+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>';
const options=(pairs,v)=>pairs.map(([k,l])=>'<option value="'+esc(k)+'" '+(k===v?'selected':'')+'>'+esc(l)+'</option>').join('');
const pick=(k,l,p,v)=>'<label>'+l+'<select id="'+k+'" name="'+k+'">'+options(p,v)+'</select></label>';
const upload=(id,l,attrs='')=>field(id,l,'','file','accept="image/jpeg,image/png,image/webp" '+attrs);
const safeName=s=>String(s).trim().replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,80)||'KSPM';
const on=(id,fn)=>{if($(id))$(id).onclick=fn};
let timer,view=0;
function tell(t){
 let box=$('toast');(dlg.open?dlg:document.body).append(box);
 box.textContent=t;box.hidden=false;clearTimeout(timer);timer=setTimeout(()=>box.hidden=true,4200)
}
const fail=e=>tell(e?.message||'Operasi belum berhasil.');
window.addEventListener('unhandledrejection',e=>fail(e.reason));
function modal(title,html){
 document.body.append($('toast'));$('toast').hidden=true;
 dlg.innerHTML='<div class="line"><h2>'+esc(title)+'</h2><button class="icon" aria-label="Tutup" id="end">'+icon('close')+'</button></div>'+html;
 if(!dlg.open)dlg.showModal();on('end',()=>dlg.close());
}
dlg.onclose=()=>{document.body.append($('toast'));$('toast').hidden=true};
function go(k){if(dlg.open)dlg.close();if(location.hash==='#'+k)route();else location.hash=k}
function theme(dark){
 document.body.classList.toggle('dark',dark);$('switchTheme').innerHTML=icon(dark?'sun':'moon');
}
theme(localStorage.getItem('studioTheme')==='dark');
on('switchTheme',()=>{const v=!document.body.classList.contains('dark');theme(v);localStorage.setItem('studioTheme',v?'dark':'light')});
$('menu').innerHTML=icon('menu');on('menu',()=>document.body.classList.add('open'));
on('shade',()=>document.body.classList.remove('open'));
$('sidebar').onclick=()=>document.body.classList.remove('open');
$('create').innerHTML=icon('plus')+'Buat desain';
on('create',()=>{modal('Buat desain',tiles());previews(dlg)});
function tiles(){
 return '<div class="tiles">'+Object.entries(titles).map(([k,t],i)=>'<a class="tile" href="'+(k==='id'?'id-card.html':'#edit/'+k)+'"><div class="thumb '+k+'" style="--wash:'+['#ffe6df','#fff1d6','#dbf3eb','#e1eaff'][i]+'">'+(k==='id'?'<img src="assets/kartu.webp" alt="" style="background:#d31b1c">':'<canvas data-preview="'+k+'"></canvas>')+'</div><div class="caption"><div><h3>'+t+'</h3><small>'+['Kartu pengurus','A4 • satuan & massal','Ukuran fleksibel','Feed & story'][i]+'</small></div>'+icon('arrow')+'</div></a>').join('')+'</div>';
}
async function previews(root){
 await assetsReady;
 for(const c of root.querySelectorAll('[data-preview]')){
  let d=defaults(c.dataset.preview);
  if(d.kind==='banner')Object.assign(d,{style:2,palette:'emerald'});
  if(d.kind==='social')Object.assign(d,{style:1,palette:'ruby'});
  if(d.kind==='cert')Object.assign(d,{name:'Nama Penerima',verify:verifyUrl('demo')});
  await draw(c,d,600);
 }
}
function head(t,buttons=''){return '<div class="line"><h2>'+esc(t)+'</h2><div class="row">'+buttons+'</div></div>'}
function empty(k,t,p,action=''){return '<section class="panel empty"><div class="symbol">'+icon(k)+'</div><div style="flex:1"><h3>'+t+'</h3><p>'+p+'</p></div>'+action+'</section>'}
const link=(url,t)=>'<a class="link" href="#'+url+'">'+t+icon('arrow')+'</a>';
function projects(rows){
 if(!rows.length)return empty('projects','Belum ada proyek','Simpan draf dari editor agar bisa dilanjutkan di sini.',link('templates','Pilih template'));
 return '<div class="list">'+rows.map(x=>'<article class="item"><small>'+titles[x.kind]+' · '+new Date(x.updated).toLocaleDateString('id-ID')+'</small><h3>'+esc(x.title)+'</h3><div class="row">'+link('edit/'+x.kind+'/'+x.id,'Buka')+removeBtn(x.id)+'</div></article>').join('')+'</div>';
}
function home(){
 main.innerHTML='<section class="hero"><div><small>KSPM GI UNIDAYAN</small><h1>Ruang kreatif <em>KSPM</em></h1><p>Mulai dari template atau lanjutkan proyekmu.</p></div><img src="assets/hero.webp" alt=""></section>'+
 head('Mulai desain',link('templates','Lihat semua'))+tiles()+head('Proyek terbaru',link('projects','Semua proyek'))+projects(records('projects').slice(0,3));previews(main)
}
function removeBtn(id){return canEdit()?'<button data-remove="'+id+'" aria-label="Hapus" title="Hapus">'+icon('trash')+'</button>':''}
main.addEventListener('click',e=>{
 const btn=e.target.closest('[data-remove]');if(!btn)return;
 const id=btn.dataset.remove;
 modal('Hapus data?','<p>'+esc(cache.get(id)?.title||cache.get(id)?.name)+' akan dihapus dari ruang ini.</p>'+button('yes','Hapus','primary'));
 on('yes',async()=>{await drop(id);dlg.close();route()})
});
async function imageData(file,limit=1400){
 if(!file||!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>15000000)throw Error('Gunakan JPG, PNG, atau WebP hingga 15 MB.');
 let src=URL.createObjectURL(file);
 try{
 const img=await imgOf(src),scale=Math.min(1,limit/Math.max(img.width,img.height));
 const c=document.createElement('canvas');c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 return c.toDataURL('image/webp',.94)
 }finally{URL.revokeObjectURL(src)}
}
const fields={
 events:[['title','Nama kegiatan'],['theme','Tema'],['date','Tanggal','date'],['place','Lokasi'],['speaker','Pemateri'],['qr','Tautan pendaftaran','url']],
 members:[['name','Nama lengkap'],['job','Jabatan'],['division','Divisi'],['npm','NPM'],['study','Program studi']],
 assets:[['title','Nama aset']]
};
function editRecord(type,item={}){
 const cat=type==='assets',key=cat?'src':'photo';
 modal(labels[type],'<form id="record">'+fields[type].map(([k,v,t],i)=>field(k,v,item[k],t,!i?'required maxlength="160"':'maxlength="200"')).join('')+
 (type==='events'?'':upload('image',cat?'Logo atau gambar':'Foto anggota'))+
 (cat?'<small>Aset tim bisa dilihat seluruh pengurus. Jangan unggah tanda tangan atau stempel.</small>':'')+
 '<div class="row"><button class="primary">Simpan</button></div></form>');
 $('record').onsubmit=async e=>{
  e.preventDefault();
  let data={...item,type};for(const [k] of fields[type])data[k]=$(k).value.trim();
  if(!data[fields[type][0][0]])return tell('Lengkapi nama.');
  if($('image')?.files[0])data[key]=await imageData($('image').files[0]);
  if(cat&&!data.src)return tell('Pilih gambar terlebih dahulu.');
  await put(data);dlg.close();route();
 };
}
function library(type){
 const peoplePage=type==='members',events=type==='events',all=records(type);
 const tools=peoplePage?button('import','Impor Excel')+button('batch','ID Card massal'):'';
 const base=type==='assets'?'<div class="list">'+brands.map((k,i)=>'<div class="item"><img src="assets/'+k+'.webp" alt=""><h3>'+brandNames[i]+'</h3><a href="assets/'+k+'.webp" download class="link">Unduh logo</a></div>').join('')+'</div>'+head('Aset tambahan'):'';
 main.innerHTML=head(labels[type],(canEdit()?tools+button('add',icon('plus')+'Tambah','primary'):'') )+
 (events?'<p>Masukkan data satu kali untuk membuat beberapa desain dengan informasi yang sama.</p>':'')+base+
 (all.length?'<div class="list">'+all.map(item=>'<article class="item">'+(item.src||item.photo?'<img src="'+esc(item.src||item.photo)+'" alt="">':'')+'<h3>'+esc(item.name||item.title)+'</h3><small>'+esc([item.job,item.division,dateText(item.date),item.place].filter(Boolean).join(' · '))+'</small><div class="row">'+
 (events?button('use'+item.id,'Buat desain'):(peoplePage?button('use'+item.id,'ID Card'):'<a class="btn" download="'+esc(safeName(item.title))+'.webp" href="'+esc(item.src)+'">Unduh</a>'))+
 (canEdit()?button('edit'+item.id,'Edit')+removeBtn(item.id):'')+'</div></article>').join('')+'</div>':empty(type,'Belum ada data',canEdit()?'Tambahkan data untuk dipakai kembali di studio.':'Data tersedia sesuai izin akun.'));
 on('add',()=>editRecord(type));on('import',()=>batch('import'));on('batch',()=>batch('id'));
 for(const item of all){
   on('edit'+item.id,()=>editRecord(type,item));
   on('use'+item.id,()=>{
    if(events){
      modal(item.title,'<div class="row">'+['cert','banner','social'].map(k=>'<a class="btn" href="#edit/'+k+'/'+item.id+'">'+titles[k]+'</a>').join('')+'</div>');
    }else{
     sessionStorage.setItem('id-prefill',JSON.stringify({name:item.name,job:item.job,photo:item.photo}));location.href='id-card.html';
    }
   })
 }
}
function chooseRecord(k,l,type){
 return pick(k,l,[['','Pilih '+l.toLowerCase()],...records(type).map(x=>[x.id,x.name||x.title])],'')
}
function optionsFor(kind,selected=null){
 const small=selected!==null;
 return '<div class="choices '+(small?'compact':'')+' '+kind+'">'+layouts[kind].map((t,i)=>{
  const tag=small?'button':'a',attrs=small?'type="button" data-style="'+i+'" aria-pressed="'+(i===selected)+'"':'href="#edit/'+kind+'/style-'+i+'"';
  return '<'+tag+' '+attrs+' class="choice"><div class="sample"><canvas data-style-preview="'+i+'" data-kind="'+kind+'"></canvas></div><span>'+t+(small?'':icon('arrow'))+'</span></'+tag+'>';
 }).join('')+'</div>';
}
async function showOptions(){
 for(const c of main.querySelectorAll('[data-style-preview]')){
  if(!c.isConnected)return;
  const kind=c.dataset.kind,i=+c.dataset.stylePreview;
  const d={...defaults(kind),style:i,palette:styles[i]};
  if(kind==='cert')Object.assign(d,{name:'Nadira Putri Utami',date:'2026-11-19',number:'CONTOH-001',verify:verifyUrl('demo')});
  if(kind==='banner')d.date='2026-11-19';
  await draw(c,d,main.querySelector('.editor')?370:850);
 }
}
function templates(selected){
 const kinds=Object.keys(layouts);
 const filter=kinds.includes(selected)?selected:'all';
 const filters=[['all','Semua'],...kinds.map(k=>[k,titles[k]])];
 main.innerHTML='<div class="line"><h2>Pilih template</h2><a class="link" href="id-card.html">ID Card '+icon('arrow')+'</a></div>'+
 '<div class="filters">'+filters.map(([k,t])=>'<a class="btn '+(k===filter?'active':'')+'" href="#templates/'+k+'">'+t+'</a>').join('')+'</div>'+
 kinds.filter(k=>filter==='all'||filter===k).map(k=>head(titles[k])+optionsFor(k)).join('')+
 head('Template tersimpan')+(records('templates').some(d=>filter==='all'||d.kind===filter)?projects(records('templates').filter(d=>filter==='all'||d.kind===filter)):empty('templates','Belum ada template tersimpan','Pilih desain di atas, sesuaikan isinya, lalu pilih Simpan template.'));
 showOptions();
}
function editor(kind,ref){
 let source=cache.get(ref),d=defaults(kind);
 if(source?.type==='events')for(const [k] of fields.events)d[k]=source[k]||'';
 else if(source?.kind===kind)d={...source,brand:[...source.brand]};
 if(/^style-[012]$/.test(ref)){d.style=Number(ref.slice(-1));d.palette=styles[d.style]}
 if(![0,1,2].includes(d.style))d.style=0;
 delete d.verify;delete d.number;
 const cert=kind==='cert',banner=kind==='banner';
 const f=(k,l,t,attrs)=>field(k,l,d[k],t,attrs);
 const form='<div class="panel" id="edit"><h3>Pilih template</h3>'+optionsFor(kind,d.style)+'<h3>Isi desain</h3>'+
 (records('events').length?chooseRecord('eventPick','Kegiatan','events'):'')+
 (cert?f('name','Nama penerima')+f('job','Peran'):'')+f('title',cert||banner?'Nama acara':'Judul')+f('theme','Tema atau subjudul')+
 '<div class="pair">'+f('date','Tanggal','date')+f('place','Lokasi')+'</div>'+
 (cert?'<details><summary>Nomor & penandatangan</summary><div class="pair">'+f('prefix','Awalan nomor')+f('start','Nomor awal','number','min="1"')+'</div>'+f('left','Jabatan kiri')+f('sign1','Nama kiri')+f('right','Jabatan kanan')+f('sign2','Nama kanan')+'</details>':
 f('speaker','Pemateri atau keterangan')+f('qr','Tautan QR pendaftaran','url')+pick('format','Ukuran',banner?[['2:1','2 × 1 m'],['3:1','3 × 1 m'],['8:3','4 × 1,5 m'],['custom','Ukuran sendiri']]:[['4:5','Feed 4:5'],['9:16','Story 9:16'],['1:1','Persegi'],['16:9','Layar 16:9']],d.format)+
 (banner?'<div class="pair" id="custom">'+field('width','Lebar (cm)',d.width||200,'number','min="10" max="500"')+field('height','Tinggi (cm)',d.height||100,'number','min="10" max="500"')+'</div>':'')+upload('photoFile','Foto pemateri')+button('clearPhoto','Hapus foto','link'))+
 pick('palette','Tema warna',[['ruby','Merah KSPM'],['blue','Biru nila'],['emerald','Hijau zamrud'],['night','Ungu']],d.palette)+
 '<details><summary>Logo & latar</summary>'+brands.map((k,i)=>'<label><input type="checkbox" value="'+k+'" '+(d.brand.includes(k)?'checked':'')+'> '+brandNames[i]+'</label>').join('')+
 chooseRecord('extraLogo','Logo tambahan','assets')+upload('bgFile','Gambar latar sendiri')+button('resetBg','Kembali ke latar bawaan','link')+'</details>'+
 '<details><summary>Atur posisi '+(cert?'nama':'judul')+'</summary>'+f('dx','Horizontal','range','min="-350" max="350"')+f('dy','Vertikal','range','min="-400" max="400"')+f('scale','Ukuran teks','range','min="50" max="140"')+button('resetPos','Atur ulang','link')+'</details>'+
 '<div class="row">'+button('saveDraft','Simpan draf')+button('saveTemplate','Simpan template')+'</div></div>';
 main.innerHTML=head(titles[kind],cert?button('many','Sertifikat massal','primary'):'')+'<div class="editor"><section class="stage"><small id="info"></small><canvas id="drawing"></canvas><div class="row">'+button('raster',icon('download')+'PNG','primary')+button('vector','SVG')+button('paper','PDF')+'</div><p id="problem" class="warn"></p>'+(cert?'<div class="issuebox">'+(session&&canEdit()?button('issue','Terbitkan dengan QR','primary')+'<small>Ekspor biasa menghasilkan draf tanpa QR.</small>':'<small>QR resmi tersedia untuk pemilik dan admin. Ekspor biasa menghasilkan draf.</small>'+(!session?link('settings','Masuk tim'):'') )+sampleLink+'</div>':'')+'</section>'+form+'</div>';
 const formEl=$('edit'),cv=$('drawing');
 showOptions();
 const layoutButtons=formEl.querySelectorAll('[data-style]');
 for(const btn of layoutButtons)btn.onclick=()=>{
   d.style=Number(btn.dataset.style);d.palette=styles[d.style];$('palette').value=d.palette;
   for(const b of layoutButtons)b.setAttribute('aria-pressed',String(btn===b));
   for(const k of ['dx','dy','scale'])$(k).value=d[k]=k==='scale'?100:0;
   refresh()
 };
 let version=0;
 async function refresh(){
  const v=++version;
  if(banner)$('custom').hidden=d.format!=='custom';
  if($('clearPhoto'))$('clearPhoto').hidden=!d.photo;
  $('info').textContent=cert?'A4 lanskap · QR contoh':banner?dims(d).map(x=>x/10).join(' × ')+' cm':d.format;
  try{
    await assetsReady;let tmp=document.createElement('canvas');await draw(tmp,cert?{...d,verify:verifyUrl('demo')}:d,1400);
    if(v!==version||!cv.isConnected)return;
    cv.width=tmp.width;cv.height=tmp.height;cv.getContext('2d').drawImage(tmp,0,0);$('problem').textContent='';
  }catch(e){if(cv.isConnected)$('problem').textContent=e.message}
 }
 formEl.oninput=e=>{
  let el=e.target,k=el.name;
  if(el.type==='checkbox')d.brand=[...formEl.querySelectorAll(':checked')].filter(i=>i.type==='checkbox').map(i=>i.value);
  else if(k==='eventPick'&&el.value){
    let event=cache.get(el.value);
    for(const [key] of fields.events)if($(key))$(key).value=d[key]=event[key]||'';
  }else if(k==='extraLogo')d.extra=cache.get(el.value)?.src||'';
  else if(el.type!=='file'&&k&&k!=='eventPick')d[k]=el.value;
  refresh()
 };
 for(let k of ['photo','bg'])if($(k+'File'))$(k+'File').onchange=async e=>{if(e.target.files[0]){d[k]=await imageData(e.target.files[0],2500);refresh()}};
 on('resetBg',()=>{d.bg='';$('bgFile').value='';refresh()});
 on('clearPhoto',()=>{d.photo='';$('photoFile').value='';refresh()});
 on('resetPos',()=>{for(const k of ['dx','dy','scale'])$(k).value=d[k]=k==='scale'?100:0;refresh()});
 let drag;
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,+d.dx,+d.dy]};
 cv.onpointermove=e=>{if(!drag)return;for(const [i,k] of ['dx','dy'].entries()){$(k).value=drag[i+2]+((i?e.clientY:e.clientX)-drag[i])*1200/cv.clientWidth;d[k]=$(k).value}refresh()};
 cv.onlostpointercapture=()=>drag=null;
 async function save(type){
   if(!canEdit())return tell('Draf tim hanya bisa diubah admin.');
   let data={...d,type,title:d.title.trim()||titles[kind]};
   if(type!==d.type)delete data.id;
   if(type==='templates'){data.name='Nama Penerima';data.job='Peserta';data.photo='';data.sign1=data.sign2=''}
   const saved=await put(data);if(type==='projects')Object.assign(d,saved);
   tell(type==='templates'?'Template tersimpan':'Draf tersimpan')
 }
 on('saveDraft',()=>save('projects'));on('saveTemplate',()=>save('templates'));
 on('many',()=>batch('cert',d));on('issue',()=>issue(d));
 for(const [id,ext] of [['raster','png'],['paper','pdf'],['vector','svg']])on(id,async()=>{
  await Promise.all([assetsReady,typeReady]);const x={...d};let blob;
  if(ext==='svg')blob=new Blob([artwork(x)],{type:'image/svg+xml'});
  else{
    let out=document.createElement('canvas');
    await draw(out,x,banner?4800:cert?3508:({'4:5':1350,'9:16':1920,'1:1':1080,'16:9':1920})[d.format]);
    blob=ext==='pdf'?pdf([await jpeg(out)],...dims(x)):await png(out);
  }
  download(blob,safeName(cert?x.name:x.title)+'.'+ext);
 });
 refresh()
}

function batch(mode,d){
 const cert=mode==='cert',importing=mode==='import';
 const ready=records('members').reverse();
 modal(importing?'Impor pengurus':cert?'Sertifikat massal':'ID Card massal',
 '<p>Gunakan kolom Nama, '+(cert?'Peran':'Jabatan, Divisi, NPM, Prodi, Foto')+'. '+(cert?'Baris tanpa peran mengikuti editor.':'Cocokkan foto dengan nama berkas atau nama anggota.')+'</p>'+
 button('sample','Unduh contoh CSV','link')+
 field('sheet','Daftar Excel / CSV','', 'file','accept=".xlsx,.csv"')+
 (cert?'':field('photos','Pilih beberapa foto','', 'file','accept="image/png,image/jpeg,image/webp" multiple'))+
 (cert?(session&&canEdit()?'<label><input id="official" type="checkbox"> Terbitkan dengan QR unik per peserta</label>':'<small>Ekspor draf tanpa QR. Masuk sebagai admin untuk menerbitkan sertifikat.</small>'):'')+
 '<p id="summary"></p><div id="review"></div><div class="row" id="out"></div>');
 let rows=importing?[]:ready.map(x=>({...x})),photos=new Map(),busy=false;
 on('sample',()=>download(new Blob(['\ufeff'+(cert?'Nama,Peran\nNama Satu,Peserta\nNama Dua,Panitia':'Nama,Jabatan,Divisi,NPM,Prodi,Foto\nNama Satu,Ketua,Kominfo,,,satu.png\nNama Dua,Anggota,Kominfo,,,dua.png')],{type:'text/csv'}),'contoh.csv'));
 const norm=s=>s.toLowerCase().replace(/\.(png|jpe?g|webp)$/i,'').replace(/[\s_-]/g,'');
 const match=p=>photos.get(norm(p.photoName||p.name));
 function review(){
   let seen=new Set(),invalid=0,dup=0,missing=0;
   for(const p of rows){
     if(!p.name)invalid++;
     if(seen.has(norm(p.name)))dup++;seen.add(norm(p.name));
     if(!p.photo&&!match(p))missing++;
   }
   $('summary').textContent=rows.length?rows.length+' baris · '+invalid+' tanpa nama · '+dup+' nama berulang'+(cert?'':' · '+missing+' tanpa foto'):'Pilih berkas untuk memulai.';
   $('review').innerHTML=rows.length?'<details><summary>Periksa daftar</summary><ol>'+rows.map((x,i)=>'<li>'+esc(x.name||'Nama kosong')+' · '+esc(x.job||d?.job||'—')+' '+(cert?esc(serial(d,i)):x.photo||match(x)?'✓':'')+'</li>').join('')+'</ol></details>':'';
   if(invalid||!rows.length||rows.length>300){
    $('out').innerHTML=rows.length>300?'Bagi daftar menjadi maksimal 300 baris.':'';return;
   }
   $('out').innerHTML=importing?button('collect','Simpan pengurus','primary'):button('collect',cert?'ZIP per PDF':'ZIP per PNG','primary')+button('combined',cert?'PDF gabungan':'Cetak A4 (9 kartu)');
   on('collect',()=>run(false));on('combined',()=>run(true));
 }
 $('sheet').onchange=async e=>{rows=[];review();if(e.target.files[0]){rows=await people(e.target.files[0]);review()}};
 if($('photos'))$('photos').onchange=e=>{photos=new Map([...e.target.files].map(f=>[norm(f.name),f]));review()};
 async function run(combined){
   if(busy)return;
   const official=cert&&$('official')?.checked;
   const designs=cert?rows.map((p,i)=>({...d,job:p.job||d.job,name:p.name,number:serial(d,i)})):[];
   if(official){
    try{designs.forEach(certificateRow)}catch(e){return fail(e)}
    if(!confirm('Terbitkan '+rows.length+' sertifikat untuk '+d.title+'? Nama, peran, nomor, kegiatan, dan tanggal akan terlihat oleh pemegang QR. Pastikan daftar dan persetujuan penerima sudah diperiksa.'))return;
   }
   busy=true;
   const ui=$('summary'),out=$('out'),nodes=dlg.querySelectorAll('button,input');
   nodes.forEach(x=>x.disabled=true);
   let progress=0;
   try{
    let pages=[],entries=[],paper;
    if(official)ui.textContent='Mendaftarkan sertifikat…';
    const codes=official?await register(designs):[];
    for(let i=0;i<rows.length;i++){
      if(!dlg.open||!out.isConnected)return;
      ui.textContent='Memproses '+(i+1)+' dari '+rows.length+'…';
      const p={...rows[i]},idx=String(i+1).padStart(3,'0');
      if(!cert&&match(p))p.photo=await imageData(match(p));
      if(importing){
        delete p.photoName;await put({...p,type:'members'});progress++;continue;
      }
      if(cert){
        const c=document.createElement('canvas');
        await draw(c,{...designs[i],verify:codes[i]},2480);
        const jpg=await jpeg(c);
        if(combined)pages.push(jpg);else entries.push([idx+'-'+safeName(p.name)+'.pdf',pdf([jpg],297,210)]);
        c.width=0;
      }else{
        const card=await idCanvas(p);
        if(!combined)entries.push([idx+'-'+safeName(p.name)+'.png',await png(card)]);
        else{
          if(i%9===0){
            paper=document.createElement('canvas');paper.width=2520;paper.height=3564;
            paper.getContext('2d').fillStyle='white';paper.getContext('2d').fillRect(0,0,2520,3564);
          }
          paper.getContext('2d').drawImage(card,300+(i%3)*660,192+Math.floor((i%9)/3)*1080,600,1020);
          if(i%9===8||i===rows.length-1)pages.push(await jpeg(paper));
        }
        card.width=0;
      }
    }
    if(importing){dlg.close();route();tell(progress+' pengurus disimpan.');return}
    const blob=combined?pdf(pages,...(cert?[297,210]:[210,297])):await zip(entries);
    ui.textContent='Selesai. '+rows.length+' desain siap diunduh.';
    const save=()=>download(blob,(cert?'Sertifikat':'ID-Card')+'-KSPM.'+(combined?'pdf':'zip'));
    out.innerHTML=button('again','Unduh hasil','primary')+button('another','Pilih format lain');
    on('another',review);on('again',save);save()
   }catch(e){ui.textContent=(progress?progress+' data tersimpan. ':'')+e.message}
   finally{nodes.forEach(x=>x.disabled=false);busy=false}
 }
 review()
}

const sampleLink='<a class="link" target="_blank" rel="noopener" href="#check/demo">Contoh hasil pindai '+icon('arrow')+'</a>';
const codePattern=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function certificateRow(x){
 const recipient=x.name.trim(),participation=x.job.trim(),event=x.title.trim();
 const number=x.number||serial(x);
 if(!Number.isSafeInteger(+x.start)||+x.start<1||!Number.isSafeInteger(+x.start+300))throw Error('Gunakan nomor awal bulat mulai dari 1.');
 if(!x.date||!event||!recipient||recipient.toLowerCase()==='nama penerima'||!participation)throw Error('Lengkapi nama penerima, peran, nama acara, dan tanggal kegiatan.');
 return {recipient,participation,number,held_on:x.date,event};
}
// One database transaction per list. Re-downloads must match every registered field.
async function register(list){
 if(!session||!canEdit())throw Error('Masuk sebagai admin atau pemilik.');
 const payload=list.map(certificateRow);
 const check=document.createElement('canvas');
 await draw(check,{...list[0],verify:verifyUrl(crypto.randomUUID())},1200);
 if(!dlg.open)throw Error('Penerbitan dibatalkan.');
 const res=await fetch(CLOUD.url+rest+'studio_issued',{method:'POST',headers:{apikey:CLOUD.key,Authorization:'Bearer '+session.token,'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(payload)});
 let registered=[];
 if(res.ok)registered=await res.json();
 else if(res.status===409){
  for(let i=0;i<payload.length;i+=10){
   const numbers=payload.slice(i,i+10).map(p=>JSON.stringify(p.number)).join(',');
   registered.push(...await api(rest+'studio_issued?number=in.('+encodeURIComponent(numbers)+')'));
  }
 }else throw Error('Penerbitan gagal. Periksa koneksi dan izin akun, lalu masuk kembali.');
 const byNumber=new Map(registered.map(row=>[row.number,row]));
 return payload.map(p=>{
  const r=byNumber.get(p.number);
  if(!r||!codePattern.test(r.token)||r.revoked||Object.keys(p).some(k=>p[k]!==r[k]))throw Error('Nomor sudah digunakan atau dicabut. Periksa riwayat dan ubah nomor awal. Tidak ada sertifikat baru yang diterbitkan.');
  return verifyUrl(r.token);
 });
}
function issue(d){
 if(!session||!canEdit())return;
 let p;
 try{p=certificateRow(d)}catch(err){return fail(err)}
 modal('Terbitkan dengan QR?', '<p><b>'+esc(p.recipient)+'</b> · '+esc(p.participation)+'</p><p>'+esc(p.event)+' · '+dateText(p.held_on)+'</p><p>Nomor '+esc(p.number)+'</p><p>Pemegang QR dapat melihat data di atas. Pastikan data benar dan penerima setuju.</p>'+button('confirmIssue','Terbitkan & unduh PDF','primary'));
 on('confirmIssue',async()=>{
   const btn=$('confirmIssue');btn.disabled=true;
   try{
    const [verify]=await register([d]);
    const c=document.createElement('canvas');
    await draw(c,{...d,verify},3508);
    const final=pdf([await jpeg(c)],297,210);
    if(!btn.isConnected||!dlg.open)return;
    modal('Sertifikat terdaftar','<p>'+esc(p.number)+'</p><div class="row">'+button('getIssued','Unduh PDF','primary')+button('getPng','Unduh PNG')+'<a class="link" target="_blank" rel="noopener" href="'+verify+'">Cek detail '+icon('arrow')+'</a></div>');
    on('getIssued',()=>download(final,safeName(d.name)+'.pdf'));
    on('getPng',async()=>download(await png(c),safeName(d.name)+'.png'));
    $('getIssued').click();
   }catch(e){fail(e)}finally{btn.disabled=false}
 })
}
function certificateDetails(row,demo=false){
 if(!row)return '<section class="notFound"><h3>Kode tidak ditemukan</h3><p>Periksa tautan atau hubungi penerbit sebelum menggunakan sertifikat ini.</p></section>';
 const info=[['Nomor sertifikat',row.number],['Peran',row.participation],['Kegiatan',row.event],['Tanggal kegiatan',dateText(row.held_on)],['Penerbit','KSPM Galeri Investasi UNIDAYAN']];
 const state=demo?'Contoh • Tidak berlaku':row.revoked?'Sertifikat dicabut':'Sertifikat terdaftar';
 return '<article class="record"><header class="issuer"><img src="assets/kspm.png" alt=""><div><b>KSPM GI UNIDAYAN</b><small>Universitas Dayanu Ikhsanuddin</small></div></header>'+
 '<div class="summary"><span class="stamp '+(demo?'example':row.revoked?'revoked':'')+'">'+(demo?'':icon(row.revoked?'close':'check'))+state+'</span><small>Nama penerima</small><h2>'+esc(row.recipient)+'</h2></div><dl>'+
 info.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+
 '</dl><p>'+(demo?'Simulasi halaman yang terbuka saat QR dipindai. Data ini fiktif.':row.revoked?'Penerbit sudah mencabut sertifikat ini.':'Cocokkan nama, nomor, dan kegiatan di sini dengan dokumen yang Anda terima.')+'</p></article>';
}
async function verify(code){
 main.innerHTML='<div class="validation"><div id="result" aria-live="polite"></div><section class="panel"><h2>Verifikasi sertifikat</h2><p>Gunakan kode unik atau tautan lengkap dari QR.</p>'+field('token','Kode verifikasi',code==='demo'?'':code||'')+'<div class="row">'+button('verify','Periksa','primary')+(!code?sampleLink:'')+'</div></section></div>';
 const el=$('result'),input=$('token'),btn=$('verify');
 on('verify',async()=>{
   const value=input.value.trim().split('/').pop();
   if(!codePattern.test(value)){el.textContent='Periksa kode QR yang dimasukkan.';return}
   if(location.hash!=='#check/'+value){go('check/'+value);return}
   el.textContent='Memeriksa data penerbit…';btn.disabled=true;
   try{
    const [row]=await api(rest+'rpc/studio_check','POST',{code:value},null);
    el.innerHTML=certificateDetails(row);
   }catch{el.textContent='Verifikasi belum berhasil. Periksa koneksi Anda lalu coba kembali.'}
   finally{btn.disabled=false}
 });
 input.onkeydown=e=>{if(e.key==='Enter')btn.click()};
 if(code==='demo')el.innerHTML=certificateDetails({number:'CONTOH-001',recipient:'Nadira Putri Utami',participation:'Peserta',event:'Sekolah Pasar Modal',held_on:'2026-11-19'},true);
 else if(code)btn.click();
 if(session&&canEdit()){
   const screen=view;
   const rows=await api(rest+'studio_issued?order=created_at.desc');
   if(view!==screen)return;
   main.insertAdjacentHTML('beforeend',head('Riwayat penerbitan')+'<div class="list">'+rows.map(x=>'<div class="item"><h3>'+esc(x.recipient)+'</h3><small>'+esc(x.number)+'</small>'+link('check/'+x.token,'Periksa')+(x.revoked?'Dicabut':button('rev'+x.token,'Cabut'))+'</div>').join('')+'</div>');
   for(const x of rows)on('rev'+x.token,async()=>{if(confirm('Cabut sertifikat '+x.number+'?')){await api(rest+'studio_issued?token=eq.'+x.token,'PATCH',{revoked:true});route()}})
 }
}
function settings(){
 const shell='<div class="panel" id="account">';
 if(session){
  main.innerHTML=shell+'<h2>Ruang tim</h2><p>'+esc(session.email)+' · '+esc(({owner:'Pemilik',admin:'Admin',member:'Anggota'})[session.role])+'</p><p>Data tim tersimpan di Supabase. Masuk lagi setelah memuat ulang halaman. Simpan pekerjaan sebelum berpindah halaman.</p><div class="row">'+link('home','Buka studio')+button('logout','Keluar')+'</div><details open><summary>Buat atau ubah kata sandi</summary><p>Gunakan kata sandi khusus studio agar bisa masuk lagi tanpa tautan email.</p><form id="change">'+field('newPass','Kata sandi baru','','password','minlength="12" maxlength="72" required autocomplete="new-password"')+field('repeatPass','Ulangi kata sandi','','password','minlength="12" maxlength="72" required autocomplete="new-password"')+'<p>Minimal 12 karakter.</p><button class="primary">Simpan kata sandi</button></form></details></div>';
  on('logout',async()=>{try{await api('/auth/v1/logout?scope=local','POST')}finally{await loadLocal();go('home')}});
  $('change').onsubmit=async e=>{
   e.preventDefault();
   const form=e.currentTarget,pw=$('newPass').value;
   if(pw!==$('repeatPass').value)return tell('Kedua kata sandi harus sama.');
   const submit=form.querySelector('button');submit.disabled=true;
   try{await api('/auth/v1/user','PUT',{password:pw});form.reset();tell('Kata sandi studio tersimpan.')}
   catch{tell('Gagal mengubah kata sandi. Masuk kembali lewat tautan baru dan coba lagi.')}
   finally{submit.disabled=false}
  };
  return;
 }
 main.innerHTML=shell+'<h2>Masuk ruang tim</h2><p>Gunakan email pengurus yang sudah terdaftar. Untuk pertama kali, isi email lalu pilih <b>Kirim tautan masuk</b>.</p><form id="login">'+
 field('email','Email pengurus','','email','required autocomplete="username"')+
 field('pass','Kata sandi studio','','password','autocomplete="current-password"')+
 '<div class="row"><button class="primary" id="loginBtn">Masuk</button>'+button('sendLink','Kirim tautan masuk')+'</div><p role="status" id="loginMsg"></p></form></div>'+
 '<section class="panel"><h3>Ruang lokal</h3><p>Data lokal tetap di browser ini dan terpisah dari ruang tim. Menghapus data situs akan menghapus draf dan pengurus lokal.</p>'+link('home','Lanjut di perangkat ini')+'</section>';
 const msg=$('loginMsg'),mail=$('email'),pw=$('pass'),submit=$('loginBtn'),send=$('sendLink');
 async function attempt(magic){
  if(!mail.reportValidity())return;
  if(!magic&&!pw.value){msg.textContent='Masukkan kata sandi studio atau pilih Kirim tautan masuk.';return}
  submit.disabled=send.disabled=true;
  msg.textContent=magic?'Mengirim tautan…':'Memuat data tim…';
  try{
   if(magic){
    // The browser may only send the origin as Referer. Keep the GitHub Pages project path.
    const redirectTo='https://arfinstar22.github.io/desain-kspm/';
    await api('/auth/v1/otp?redirect_to='+encodeURIComponent(redirectTo),'POST',{email:mail.value.trim(),create_user:true},null);
    msg.textContent='Buka email terbaru dari Supabase dan klik tautan masuk. Setelah kembali ke studio, buat kata sandi. Jangan bagikan tautan itu.';
   }else{await signin(mail.value.trim(),pw.value);go('home')}
  }catch(err){msg.textContent=err.message}
  finally{submit.disabled=send.disabled=false}
 }
 on('sendLink',()=>attempt(true));
 $('login').onsubmit=e=>{e.preventDefault();attempt(false)};
}
function route(){
 view++;if(dlg.open)dlg.close();document.body.classList.remove('open');
 const [raw,a,b]=location.hash.slice(1).split('/'),k=Object.hasOwn(labels,raw)||raw==='edit'?raw:'home';
 $('pageTitle').textContent=labels[k]||'Editor desain';
 $('nav').innerHTML=Object.keys(labels).map(key=>(key==='events'?'<small>ORGANISASI</small>':key==='check'?'<small>LAINNYA</small>':'')+'<a class="'+(key===k?'active':'')+'" href="#'+key+'">'+icon(key)+labels[key]+'</a>').join('');
 $('user').innerHTML='<div class="symbol">'+icon('device')+'</div><div><b>'+(session?'Ruang tim':'Masuk tim')+'</b><small>'+(session?esc(session.role):'Mode lokal')+'</small></div>';
 if(k==='home')home();
 else if(k==='edit'&&['cert','social','banner'].includes(a))editor(a,b);
 else if(Object.hasOwn(fields,k))library(k);
 else if(k==='projects')main.innerHTML=head('Proyek saya')+projects(records(k));
 else if(k==='templates')templates(a);
 else if(k==='check')verify(a);
 else settings();
 window.scrollTo(0,0)
}
window.onhashchange=route;
startWorkspace().catch(fail).finally(route);
