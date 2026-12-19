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
try{theme(localStorage.getItem('studioTheme')==='dark')}catch{theme(false)}
on('switchTheme',()=>{const v=!document.body.classList.contains('dark');theme(v);localStorage.setItem('studioTheme',v?'dark':'light')});
$('menu').innerHTML=icon('menu');on('menu',()=>document.body.classList.add('open'));
on('shade',()=>document.body.classList.remove('open'));
$('sidebar').onclick=()=>document.body.classList.remove('open');
function head(t,buttons=''){return '<div class="line"><h2>'+esc(t)+'</h2><div class="row">'+buttons+'</div></div>'}
function empty(k,t,p,action=''){return '<section class="panel empty"><div class="symbol">'+icon(k)+'</div><div style="flex:1"><h3>'+t+'</h3><p>'+p+'</p></div>'+action+'</section>'}
const link=(url,t)=>'<a class="link" href="#'+url+'">'+t+icon('arrow')+'</a>';
const sampleLink='<a class="link" target="_blank" rel="noopener" href="#check/demo">Contoh hasil pindai '+icon('arrow')+'</a>';
const codePattern=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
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
 if(code==='demo')el.innerHTML=certificateDetails({number:'KSPM GI UND/20261119/0001',recipient:'Nadira Putri Utami',participation:'Peserta',event:'Sekolah Pasar Modal',held_on:'2026-11-19'},true);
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
  main.innerHTML=shell+'<h2>Akun saya</h2><p>'+esc(session.email)+' · '+esc(({owner:'Pemilik',admin:'Admin',member:'Anggota'})[session.role])+'</p><p>'+(canEdit()?'Simpan perubahan desain sebelum memuat ulang halaman.':'Akun anggota memiliki akses baca ke portal organisasi.')+'</p><p>'+(session.remember?'Akun ini diingat di perangkat ini. Pilih Keluar untuk menghapus sesi.':'Sesi hanya berlaku selama halaman ini terbuka.')+'</p><div class="row">'+link('home',canEdit()?'Buka studio':'Lihat portal')+button('logout','Keluar')+'</div><details open><summary>Buat atau ubah kata sandi</summary><p>Gunakan kata sandi khusus studio agar bisa masuk lagi tanpa tautan email.</p><form id="change">'+field('newPass','Kata sandi baru','','password','minlength="12" maxlength="72" required autocomplete="new-password"')+field('repeatPass','Ulangi kata sandi','','password','minlength="12" maxlength="72" required autocomplete="new-password"')+'<p>Minimal 12 karakter.</p><button class="primary">Simpan kata sandi</button></form></details></div>';
  on('logout',async()=>{
   const done=signout();resetScreen();document.body.classList.add('portal');
   main.textContent='Keluar dari akun…';
   try{await done}catch{tell('Sesi di perangkat ini telah dihapus.')}
   location.replace(location.pathname);
  });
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
 main.innerHTML=shell+'<h2>Masuk ke KSPM</h2><p>Gunakan email yang terdaftar. Studio desain khusus admin dan pemilik. Untuk pertama kali, isi email lalu pilih <b>Kirim tautan masuk</b>.</p><form id="login">'+
 field('email','Email pengurus','','email','required autocomplete="username"')+
 field('pass','Kata sandi studio','','password','autocomplete="current-password"')+
 '<label><input type="checkbox" id="remember" '+(preference()?'checked':'')+'> Tetap masuk di perangkat ini</label><small>Lepas centang jika memakai perangkat bersama.</small>'+
 '<div class="row"><button class="primary" id="loginBtn">Masuk</button>'+button('sendLink','Kirim tautan masuk')+'</div><p role="status" id="loginMsg"></p> </form>'+link('portal','Kembali ke portal')+'</div>';
 const msg=$('loginMsg'),mail=$('email'),pw=$('pass'),submit=$('loginBtn'),send=$('sendLink');
 async function attempt(magic){
  if(!mail.reportValidity())return;
  if(!magic&&!pw.value){msg.textContent='Masukkan kata sandi studio atau pilih Kirim tautan masuk.';return}
  const remember=$('remember').checked;rememberChoice(remember);
  submit.disabled=send.disabled=true;
  msg.textContent=magic?'Mengirim tautan…':'Memuat data tim…';
  try{
   if(magic){
    // The browser may only send the origin as Referer. Keep the GitHub Pages project path.
    const redirectTo='https://arfinstar22.github.io/desain-kspm/';
    await api('/auth/v1/otp?redirect_to='+encodeURIComponent(redirectTo),'POST',{email:mail.value.trim(),create_user:true},null);
    msg.textContent='Buka email terbaru dari Supabase dan klik tautan masuk. Setelah kembali ke studio, buat kata sandi. Jangan bagikan tautan itu.';
   }else{await signin(mail.value.trim(),pw.value,remember);go('home')}
  }catch(err){msg.textContent=err.message}
  finally{submit.disabled=send.disabled=false}
 }
 on('sendLink',()=>attempt(true));
 $('login').onsubmit=e=>{e.preventDefault();attempt(false)};
}

let adminScripts,cardMember;
function loadAdmin(){
 if(!adminScripts)adminScripts=(async()=>{
  for(const src of ['vendor/qr.js','card.js','files.js','design.js','layout.js','admin.js']){
   await new Promise((resolve,reject)=>{
    const tag=document.createElement('script');
    tag.src=src+'?v=26g';tag.onload=resolve;tag.onerror=()=>reject(Error('Studio gagal dimuat. Muat ulang halaman.'));
    document.head.append(tag);
   });
  }
 })();
 return adminScripts;
}
function allowFrame(frame){
 return canEdit()&&location.hash==='#idcard'&&$('cardEditor')?.contentWindow===frame;
}
function takeMember(frame){
 if(!allowFrame(frame))return;
 const member=cardMember;cardMember=null;return member;
}
function resetScreen(){
 document.body.classList.remove('open','card-mode');
 if(dlg.open)dlg.close();
 document.body.append($('toast'));
 dlg.replaceChildren();main.replaceChildren();
 for(const id of ['mast','base','nav','user','create'])$(id).replaceChildren();
 $('create').hidden=true;$('create').onclick=null;
 window.scrollTo(0,0);
}
async function route(){
 const current=++view;
 resetScreen();
 const [raw,arg,ref]=location.hash.slice(1).split('/');
 const k=raw||'home';
 if(k!=='idcard')cardMember=null;
 const portal=['portal','directory','structure','form'].includes(k)||!canEdit();
 document.body.classList.toggle('portal',portal);
 if(portal){
  const page=['','home','portal'].includes(raw)?'portal':k;
  portalNav(page);
  if(page==='form')showIntake(arg);
  else if(page==='settings')settings();
  else if(page==='check')verify(arg);
  else if(['portal','structure','directory'].includes(page))showPortal(page);
  else{
   main.innerHTML='<section class="panel access"><h2>Ruang khusus admin</h2><p>Editor dan data internal hanya tersedia untuk admin dan pemilik KSPM GI UNIDAYAN.</p><div class="row">'+(session?'':'<a class="btn primary" href="#settings">Masuk</a>')+link('portal','Kembali ke portal')+'</div></section>';
  }
  return;
 }
 document.title='KSPM Creative Studio · GI UNIDAYAN';
 $('pageTitle').textContent=labels[k]||'Editor desain';
 $('nav').innerHTML=Object.keys(labels).map(key=>(key==='events'?'<small>ORGANISASI</small>':key==='check'?'<small>LAINNYA</small>':'')+'<a class="'+(key===k?'active':'')+'" href="#'+key+'">'+icon(key)+labels[key]+'</a>').join('')+'<a href="#portal">'+icon('arrow')+'Lihat portal 2026</a>';
 $('user').innerHTML='<div class="symbol">'+icon('device')+'</div><div><b>Akun saya</b><small>'+(session.role==='owner'?'Pemilik':'Admin')+'</small></div>';
 main.innerHTML='<p role="status">Membuka studio…</p>';
 try{
  if(!await checkAdmin()||current!==view)return;
  await loadAdmin();
  if(current!==view||!canEdit())return;
  if(k==='idcard'){
   document.body.classList.add('card-mode');
   main.innerHTML='<iframe title="Editor ID Card" id="cardEditor" src="id-card.html?v=26f"></iframe>';
   return;
  }
  $('create').innerHTML=icon('plus')+'Buat desain';$('create').hidden=false;
  on('create',async()=>{if(await checkAdmin()&&current===view){modal('Buat desain',tiles());previews(dlg)}});
  if(k==='edit'&&['cert','social','banner'].includes(arg))editor(arg,ref);
  else if(k==='members'){await syncMembers();if(current===view&&canEdit())library(k)}
  else if(Object.hasOwn(fields,k))library(k);
  else if(k==='projects')main.innerHTML=head('Proyek saya')+projects(records(k));
  else if(k==='templates')templates(arg);
  else if(k==='check')verify(arg);
  else if(k==='settings')settings();
  else home();
 }catch(err){if(view===current)main.textContent=err.message}
}
document.addEventListener('visibilitychange',resumeSession);
window.addEventListener('online',resumeSession);
window.addEventListener('pageshow',e=>{if(e.persisted)resumeSession()});
if(readAuth())main.textContent='Memeriksa sesi akun…';
startWorkspace().catch(fail).finally(()=>{window.onhashchange=route;route()});
