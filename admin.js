'use strict';
function tiles(){
 if(!canEdit())return '';
 return '<div class="tiles">'+Object.entries(titles).map(([k,t],i)=>'<a class="tile" href="'+(k==='id'?'#idcard':'#edit/'+k)+'"><div class="thumb '+k+'" style="--wash:'+['#ffe6df','#fff1d6','#dbf3eb','#e1eaff'][i]+'">'+(k==='id'?'<img src="assets/kartu.webp" alt="" style="background:#d31b1c">':'<canvas data-preview="'+k+'"></canvas>')+'</div><div class="caption"><div><h3>'+t+'</h3><small>'+['Kartu pengurus','A4 • satuan & massal','Ukuran fleksibel','Feed & story'][i]+'</small></div>'+icon('arrow')+'</div></a>').join('')+'</div>';
}
async function previews(root){
 await assetsReady;
 for(const c of root.querySelectorAll('[data-preview]')){
  let d=defaults(c.dataset.preview);


  if(d.kind==='cert')Object.assign(d,{name:'Nama Penerima',verify:verifyUrl('demo')});
  await draw(c,d,600);
 }
}
function projects(rows){
 if(!rows.length)return empty('projects','Belum ada proyek','Simpan draf dari editor agar bisa dilanjutkan di sini.',link('templates','Pilih template'));
 return '<div class="list">'+rows.map(x=>'<article class="item"><small>'+titles[x.kind]+' · '+new Date(x.updated).toLocaleDateString('id-ID')+'</small><h3>'+esc(x.title)+'</h3><div class="row">'+link('edit/'+x.kind+'/'+x.id,'Buka')+removeBtn(x.id)+'</div></article>').join('')+'</div>';
}
function home(){
 if(!canEdit())return;
 main.innerHTML='<section class="hero"><div><small>KSPM GI UNIDAYAN</small><h1>Ruang kreatif <em>KSPM</em></h1><p>Mulai dari template atau lanjutkan proyekmu.</p></div><img src="assets/hero.webp" alt=""></section>'+
 head('Mulai desain',link('templates','Lihat semua'))+tiles()+head('Proyek terbaru',link('projects','Semua proyek'))+projects(records('projects').slice(0,3));previews(main)
}
function removeBtn(id){return canEdit()?'<button data-remove="'+id+'" aria-label="Hapus" title="Hapus">'+icon('trash')+'</button>':''}
main.addEventListener('click',e=>{
 const btn=e.target.closest('[data-remove]');if(!btn||!canEdit())return;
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
function publishBox(item={}){
 return '<label><input id="publish" type="checkbox" '+(item.published&&item.period==='2026'?'checked':'')+'> Tampilkan di portal publik 2026</label><small>Semua pengunjung dapat melihat nama, jabatan, divisi, dan program studi. Pastikan pengurus menyetujuinya. NPM selalu privat.</small>';
}
// Re-encode a bounded profile image so the private ID photo and metadata never leave the studio.
async function profileImage(src){
 const image=await imgOf(src),c=document.createElement('canvas');
 c.width=360;c.height=480;
 const context=c.getContext('2d'),scale=Math.max(c.width/image.width,c.height/image.height);
 context.fillStyle='#fff';context.fillRect(0,0,c.width,c.height);
 context.drawImage(image,(360-image.width*scale)/2,0,image.width*scale,image.height*scale);
 for(const quality of [.86,.72,.55]){
  const jpg=c.toDataURL('image/jpeg',quality);
  if(jpg.length<=150000)return jpg;
 }
 throw Error('Foto profil terlalu besar. Pilih foto yang lebih sederhana.');
}
function portraitBox(item){
 return '<label><input type="checkbox" id="showPortrait" '+(item.sharePortrait?'checked':'')+'> Tampilkan foto profil dengan izin anggota</label><small id="consentNote">'+
 (item.portraitConsent?'Anggota memberi izin foto di formulir. Pastikan identitasnya benar.':'Minta izin anggota terlebih dahulu. Biarkan kosong untuk menampilkan inisial.')+'</small>';
}
function editRecord(type,item={}){
 if(!canEdit())return;
 const cat=type==='assets',key=cat?'src':'photo';
 modal(labels[type],'<form id="record">'+fields[type].map(([k,v,t],i)=>field(k,v,item[k],t,type==='members'&&k==='npm'?npmAttrs+' maxlength="25"':type==='members'&&k==='study'?'required maxlength="100"':!i?'required maxlength="160"':'maxlength="200"')).join('')+
 (type==='events'?'':upload('image',cat?'Logo atau gambar':'Foto anggota'))+
 (type==='members'&&item.submittedAt?'<small>Kiriman formulir · '+esc(new Date(item.submittedAt).toLocaleString('id-ID',{timeZone:'Asia/Makassar'}))+' WITA</small>':'')+
 (type==='members'?publishBox(item)+portraitBox(item):'')+
 (cat?'<small>Aset tim hanya bisa dilihat admin dan pemilik. Jangan unggah tanda tangan atau stempel.</small>':'')+
 '<div class="row"><button class="primary">Simpan</button></div></form>');
 if(type==='members'){
  const update=()=>{$('showPortrait').disabled=!$('publish').checked};
  $('publish').onchange=update;update();
  $('image').onchange=()=>{
   $('showPortrait').checked=false;
   $('consentNote').textContent='Pastikan izin anggota mencakup foto baru ini.';
  };
 }
 $('record').onsubmit=async e=>{
  e.preventDefault();
  let data={...item,type};for(const [k] of fields[type])data[k]=$(k).value.trim();
  if(!data[fields[type][0][0]])return tell('Lengkapi nama.');
  if(type==='members'&&academicError(data))return tell(academicError(data));
  if(type==='members')Object.assign(data,{period:'2026',review:false,published:$('publish').checked,shareStudy:$('publish').checked});
  if($('image')?.files[0])data[key]=await imageData($('image').files[0]);
  if(type==='members'){
   if($('image').files[0])data.portraitConsent=false;
   data.sharePortrait=data.published&&$('showPortrait').checked;
   if(data.sharePortrait&&!data.photo)return tell('Pilih foto anggota terlebih dahulu.');
   if(data.sharePortrait)data.portrait=await profileImage(data.photo);
   else delete data.portrait;
  }
  if(cat&&!data.src)return tell('Pilih gambar terlebih dahulu.');
  await put(data);dlg.close();route();
 };
}
function library(type){
 if(!canEdit())return;
 const peoplePage=type==='members',events=type==='events',all=records(type);
 const tools=peoplePage?button('import','Impor Excel')+button('batch','ID Card massal'):'';
 const base=type==='assets'?brands.map((k,i)=>'<div class="item"><img src="assets/'+k+'.webp" alt=""><h3>'+brandNames[i]+'</h3><a href="assets/'+k+'.webp" download class="link">Unduh logo</a></div>').join(''):'';
 main.innerHTML=head(peoplePage?'Pengurus 2026':labels[type],(canEdit()?tools+button('add',icon('plus')+'Tambah','primary'):'') )+
 (peoplePage?intakePanel(all)+'<p>Isi jabatan “Ketua Umum” untuk menampilkan pimpinan di beranda. Gunakan nama divisi yang sama untuk satu tim. '+link('structure','Lihat struktur')+'</p>':'')+
 (events?'<p>Masukkan data satu kali untuk membuat beberapa desain dengan informasi yang sama.</p>':'')+
 (base||all.length?'<div class="list">'+base+all.map(item=>'<article class="item">'+(peoplePage?'<small>'+(item.review?'● Kiriman baru · Privat':item.published&&item.period==='2026'?(item.sharePortrait?'● Profil dan foto publik':'● Profil publik · Foto privat'):'Privat')+'</small>':'')+(item.src||item.photo?'<img src="'+esc(item.src||item.photo)+'" alt="">':'')+'<h3>'+esc(item.name||item.title)+'</h3><small>'+esc([item.job,item.division,item.study,dateText(item.date),item.place].filter(Boolean).join(' · '))+'</small><div class="row">'+
 (events?button('use'+item.id,'Buat desain'):(peoplePage?button('use'+item.id,'ID Card'):'<a class="btn" download="'+esc(safeName(item.title))+'.webp" href="'+esc(item.src)+'">Unduh</a>'))+
 (canEdit()?button('edit'+item.id,item.review?'Periksa':'Edit')+removeBtn(item.id):'')+'</div></article>').join('')+'</div>':empty(type,'Belum ada data',canEdit()?'Tambahkan data untuk dipakai kembali di studio.':'Data tersedia sesuai izin akun.'));
 on('formManage',manageIntake);on('reloadMembers',route);
 on('add',()=>editRecord(type));on('import',()=>batch('import'));on('batch',()=>batch('id'));
 for(const item of all){
   on('edit'+item.id,()=>editRecord(type,item));
   on('use'+item.id,()=>{
    if(events){
      modal(item.title,'<div class="row">'+['cert','banner','social'].map(k=>'<a class="btn" href="#edit/'+k+'/'+item.id+'">'+titles[k]+'</a>').join('')+'</div>');
    }else{
     cardMember=item;go('idcard');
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
  if(kind==='cert')Object.assign(d,{name:'Nadira Putri Utami',date:'2026-11-19',verify:verifyUrl('demo')});
  if(kind==='banner')d.date='2026-11-19';
  await draw(c,d,main.querySelector('.editor')?370:850);
 }
}
function templates(selected){
 if(!canEdit())return;
 const kinds=Object.keys(layouts);
 const filter=kinds.includes(selected)?selected:'all';
 const filters=[['all','Semua'],...kinds.map(k=>[k,titles[k]])];
 main.innerHTML='<div class="line"><h2>Pilih template</h2><a class="link" href="#idcard">ID Card '+icon('arrow')+'</a></div>'+
 '<div class="filters">'+filters.map(([k,t])=>'<a class="btn '+(k===filter?'active':'')+'" href="#templates/'+k+'">'+t+'</a>').join('')+'</div>'+
 kinds.filter(k=>filter==='all'||filter===k).map(k=>head(titles[k])+optionsFor(k)).join('')+
 head('Template tersimpan')+(records('templates').some(d=>filter==='all'||d.kind===filter)?projects(records('templates').filter(d=>filter==='all'||d.kind===filter)):empty('templates','Belum ada template tersimpan','Pilih desain di atas, sesuaikan isinya, lalu pilih Simpan template.'));
 showOptions();
}
function editor(kind,ref){
 if(!canEdit())return;
 let source=cache.get(ref),d=defaults(kind);
 if(source?.type==='events')for(const [k] of fields.events)d[k]=source[k]||'';
 else if(source?.kind===kind)d={...source,brand:[...source.brand]};
 if(/^style-[0-5]$/.test(ref)){d.style=Number(ref.slice(-1));d.palette=styles[d.style]}
 if(!Number.isInteger(d.style)||!styles[d.style])d.style=0;
 delete d.verify;delete d.number;
 const cert=kind==='cert',banner=kind==='banner';
 if(cert&&(!d.prefix||d.prefix==='KSPM-'))d.prefix=certificatePrefix;
 const f=(k,l,t,attrs)=>field(k,l,d[k],t,attrs);
 const form='<div class="panel" id="edit"><h3>Pilih template</h3>'+optionsFor(kind,d.style)+'<h3>Isi desain</h3>'+
 (records('events').length?chooseRecord('eventPick','Kegiatan','events'):'')+
 (cert?f('name','Nama penerima')+f('job','Peran'):'')+f('title',cert||banner?'Nama acara':'Judul')+f('theme','Tema atau subjudul')+
 '<div class="pair">'+f('date','Tanggal','date')+f('place','Lokasi')+'</div>'+
 (cert?'<details><summary>Nomor & penandatangan</summary><div class="pair">'+f('prefix','Awalan nomor')+f('start','Nomor awal','number','min="1"')+'</div><small id="serialPreview" aria-live="polite"></small>'+f('left','Jabatan kiri')+f('sign1','Nama kiri')+f('right','Jabatan kanan')+f('sign2','Nama kanan')+'</details>':
 f('speaker','Pemateri atau keterangan')+f('qr','Tautan QR pendaftaran','url')+pick('format','Ukuran',banner?[['2:1','2 × 1 m'],['3:1','3 × 1 m'],['8:3','4 × 1,5 m'],['custom','Ukuran sendiri']]:[['4:5','Feed 4:5'],['9:16','Story 9:16'],['1:1','Persegi'],['16:9','Layar 16:9']],d.format)+
 (banner?'<div class="pair" id="custom">'+field('width','Lebar (cm)',d.width||200,'number','min="10" max="500"')+field('height','Tinggi (cm)',d.height||100,'number','min="10" max="500"')+'</div>':'')+upload('photoFile','Foto pemateri')+button('clearPhoto','Hapus foto','link'))+
 pick('palette','Tema warna',[['sunset','Jingga KSPM'],['ember','Merah bara'],['honey','Emas madu'],['ruby','Merah KSPM'],['blue','Biru nila'],['emerald','Hijau zamrud'],['night','Ungu']],d.palette)+
 '<details class="logoPicker" id="designLogos"></details><details><summary>Latar</summary>'+
 upload('bgFile','Gambar latar sendiri')+button('resetBg','Kembali ke latar bawaan','link')+'</details>'+
 '<details><summary>Atur posisi '+(cert?'nama':'judul')+'</summary>'+f('dx','Horizontal','range','min="-350" max="350"')+f('dy','Vertikal','range','min="-400" max="400"')+f('scale','Ukuran teks','range','min="50" max="140"')+button('resetPos','Atur ulang','link')+'</details>'+
 '<div class="row">'+button('saveDraft','Simpan draf')+button('saveTemplate','Simpan template')+'</div></div>';
 main.innerHTML=head(titles[kind],cert?button('many','Sertifikat massal','primary'):'')+'<div class="editor"><section class="stage"><small id="info"></small><canvas id="drawing"></canvas><div class="row">'+button('raster',icon('download')+'PNG','primary')+button('vector','SVG')+button('paper','PDF')+'</div><p id="problem" class="warn"></p>'+(cert?'<div class="issuebox">'+(session&&canEdit()?button('issue','Terbitkan dengan QR','primary')+'<small>Ekspor biasa menghasilkan draf tanpa QR.</small>':'<small>QR resmi tersedia untuk pemilik dan admin. Ekspor biasa menghasilkan draf.</small>'+(!session?link('settings','Masuk tim'):'') )+sampleLink+'</div>':'')+'</section>'+form+'</div>';
 const formEl=$('edit'),cv=$('drawing');
 mountLogos($('designLogos'),d,refresh);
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
  if(cert)$('serialPreview').textContent=serial(d)+(d.date?' · Sesuai tanggal kegiatan':' · Contoh memakai tanggal hari ini (WITA). Isi tanggal kegiatan sebelum terbit.');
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
  if(k==='eventPick'&&el.value){
    let event=cache.get(el.value);
    for(const [key] of fields.events)if($(key))$(key).value=d[key]=event[key]||'';
  }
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
  if(!await checkAdmin())return;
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
 if(!canEdit())return;
 const cert=mode==='cert',importing=mode==='import';
 const ready=records('members').reverse();
 modal(importing?'Impor pengurus':cert?'Sertifikat massal':'ID Card massal',
 (!importing&&!cert&&ready.some(x=>x.review)?'<p><b>Ada kiriman baru.</b> Periksa nama dan jabatan sebelum mencetak seluruh kartu.</p>':'')+
 '<p>Gunakan kolom Nama, '+(cert?'Peran':'Jabatan, Divisi, NPM, Prodi, Foto')+'. '+(cert?'Baris tanpa peran mengikuti editor.':'Cocokkan foto dengan nama berkas atau nama anggota.')+'</p>'+
 button('sample','Unduh contoh CSV','link')+
 field('sheet','Daftar Excel / CSV','', 'file','accept=".xlsx,.csv"')+
 (cert?'':field('photos','Pilih beberapa foto','', 'file','accept="image/png,image/jpeg,image/webp" multiple'))+
 (importing?'<p>Nama, NPM, dan program studi wajib diisi untuk setiap pengurus.</p>'+publishBox():'')+
 (cert?(session&&canEdit()?'<label><input id="official" type="checkbox"> Terbitkan dengan QR unik per peserta</label>':'<small>Ekspor draf tanpa QR. Masuk sebagai admin untuk menerbitkan sertifikat.</small>'):'')+
 (mode==='id'?'<details class="logoPicker" id="batchLogos"></details>':'')+
 '<p id="summary"></p><div id="review"></div><div class="row" id="out"></div>');
 const marks={brand:brands.slice()};
 if(mode==='id')mountLogos($('batchLogos'),marks,()=>{});
 let rows=importing?[]:ready.map(x=>({...x})),photos=new Map(),busy=false;
 on('sample',()=>download(new Blob(['\ufeff'+(cert?'Nama,Peran\nNama Satu,Peserta\nNama Dua,Panitia':'Nama,Jabatan,Divisi,NPM,Prodi,Foto\nNama Satu,Ketua,Kominfo,00000001,Teknik Informatika,satu.png\nNama Dua,Anggota,Kominfo,00000002,Manajemen,dua.png')],{type:'text/csv'}),'contoh.csv'));
 const norm=s=>s.toLowerCase().replace(/\.(png|jpe?g|webp)$/i,'').replace(/[\s_-]/g,'');
 const match=p=>photos.get(norm(p.photoName||p.name));
 function review(){
   let seen=new Set(),invalid=0,dup=0,missing=0;
   for(const p of rows){
     if(!p.name)invalid++;
     if(seen.has(norm(p.name)))dup++;seen.add(norm(p.name));
     if(!p.photo&&!match(p))missing++;
   }
   const errors=importing?rows.map(academicError):[];
   const count=errors.filter(Boolean).length;
   $('summary').textContent=rows.length?rows.length+' baris · '+invalid+' tanpa nama · '+dup+' nama berulang'+(cert?'':' · '+missing+' tanpa foto')+(count?' · '+count+' baris bermasalah pada NPM atau prodi. Lihat Periksa daftar.':''):'Pilih berkas untuk memulai.';
   $('review').innerHTML=rows.length?'<details><summary>Periksa daftar</summary><ol>'+rows.map((x,i)=>'<li>'+esc(x.name||'Nama kosong')+' · '+esc(x.job||d?.job||'—')+' '+(cert?esc(serial(d,i)):x.photo||match(x)?'✓':'')+(errors[i]?' · '+errors[i]:'')+'</li>').join('')+'</ol></details>':'';
   if(invalid||count||!rows.length||rows.length>300){
    $('out').innerHTML=rows.length>300?'Bagi daftar menjadi maksimal 300 baris.':'';return;
   }
   $('out').innerHTML=importing?button('collect','Simpan pengurus','primary'):button('collect',cert?'ZIP per PDF':'ZIP per PNG','primary')+button('combined',cert?'PDF gabungan':'Cetak A4 (9 kartu)');
   on('collect',()=>run(false));on('combined',()=>run(true));
 }
 $('sheet').onchange=async e=>{rows=[];review();if(e.target.files[0]){rows=await people(e.target.files[0]);review()}};
 if($('photos'))$('photos').onchange=e=>{photos=new Map([...e.target.files].map(f=>[norm(f.name),f]));review()};
 async function run(combined){
   if(busy||!await checkAdmin()||busy)return;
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
    const cardMarks=mode==="id"?await prepareCardLogos(marks):null;
    if(official)ui.textContent='Mendaftarkan sertifikat…';
    const codes=official?await register(designs):[];
    for(let i=0;i<rows.length;i++){
      if(!dlg.open||!out.isConnected)return;
      ui.textContent='Memproses '+(i+1)+' dari '+rows.length+'…';
      const p={...rows[i]},idx=String(i+1).padStart(3,'0');
      if(!cert&&match(p))p.photo=await imageData(match(p));
      if(importing){
        delete p.photoName;await put({...p,type:'members',period:'2026',published:$('publish').checked,shareStudy:$('publish').checked});progress++;continue;
      }
      if(cert){
        const c=document.createElement('canvas');
        await draw(c,{...designs[i],verify:codes[i]},2480);
        const jpg=await jpeg(c);
        if(combined)pages.push(jpg);else entries.push([idx+'-'+safeName(p.name)+'.pdf',pdf([jpg],297,210)]);
        c.width=0;
      }else{
        const card=await idCanvas(p,cardMarks);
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
 await ensureFresh(session);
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

function intakePanel(all){
 const pending=all.filter(x=>x.review).length;
 return '<section class="panel intake-panel"><div><h3>Formulir ID Card</h3><p>'+all.length+' pengurus · '+pending+' kiriman baru</p></div><div class="row">'+button('reloadMembers','Muat ulang')+button('formManage','Bagikan formulir','primary')+'</div></section>';
}
async function manageIntake(){
 if(!canEdit())return;
 modal('Formulir ID Card','<div id="formShare" role="status"></div>');
 const box=$('formShare');
 async function control(action){
  if(!canEdit()||!dlg.open||!box.isConnected)return;
  if(action==='replace'&&!confirm('Buat tautan baru? Tautan lama langsung tidak berlaku. Data yang sudah masuk tetap tersimpan.'))return;
  box.textContent='Memuat pengaturan…';
  try{
   const data=await api(rest+'rpc/studio_form_control','POST',{action});
   if(!box.isConnected||!dlg.open||!canEdit())return;
   const url=siteRoot+'?v=26c#form/'+data.invite;
   const full=data.received>=data.capacity,available=data.active&&!full;
   box.innerHTML='<b>'+(full?'Kuota penuh':available?'Aktif':'Ditutup')+'</b> · '+data.received+' dari '+data.capacity+' kiriman pada tautan ini'+
    (available?'<p>Bagikan hanya ke grup pengurus. Siapa pun yang punya tautan bisa mengirim data tanpa login.</p>'+
    '<svg class="inviteQR" viewBox="0 0 200 200" role="img" aria-label="QR formulir ID Card">'+qrArt(url,0,0,200)+'</svg>'+
    field('shareUrl','Tautan formulir',url,'text','readonly')+'<div class="row">'+button('copyInvite','Salin tautan','primary')+'<a class="btn" href="'+url+'" target="_blank" rel="noopener">Buka formulir</a></div>':
    '<p>'+(full?'Buat tautan baru untuk menerima kiriman berikutnya.':'Buka kembali formulir untuk menggunakan tautan yang sama.')+'</p>')+
    '<div class="row controls">'+(full?'':button('toggleForm',data.active?'Tutup formulir':'Buka kembali'))+button('newInvite','Ganti tautan')+'</div>';
   on('copyInvite',async()=>{
    try{await navigator.clipboard.writeText(url);tell('Tautan disalin.')}
    catch{$('shareUrl').select();tell('Tautan dipilih. Gunakan menu Salin di perangkatmu.')}
   });
   on('toggleForm',()=>control(data.active?'close':'open'));
   on('newInvite',()=>control('replace'));
  }catch{box.textContent='Pengaturan gagal dimuat. Periksa koneksi dan buka kembali menu ini.'}
 }
 await control('status');
}
