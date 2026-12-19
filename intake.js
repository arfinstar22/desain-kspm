'use strict';

const npmAttrs='required pattern="[A-Za-z0-9.\\-]{4,25}" title="Gunakan 4–25 huruf, angka, titik atau tanda hubung"';
function academicError(p){
 if(!/^[A-Za-z0-9.-]{4,25}$/.test(p.npm||''))return 'Isi NPM dengan 4–25 huruf, angka, titik atau tanda hubung.';
 if(!p.study?.trim()||p.study.length>100||/[<>\x00-\x1f\x7f]/.test(p.study))return 'Isi nama program studi yang valid, maksimal 100 karakter.';
 return '';
}
function intakeNotice(title,message){
 main.innerHTML='<section class="panel access"><div class="eyebrow">ID Card · KSPM 2026</div><h2>'+title+'</h2><p>'+message+'</p>'+link('portal','Ke beranda')+'</section>';
}
async function showIntake(code){
 document.title='Formulir ID Card · KSPM GI UNIDAYAN';
 const screen=view;
 main.innerHTML='<p role="status">Memeriksa tautan formulir…</p>';
 const submit=entry=>api(rest+'rpc/studio_intake','POST',{code,entry},null);
 try{
  const state=codePattern.test(code)?await submit(null):'closed';
  if(screen!==view)return;
  if(state!=='open')return intakeNotice(state==='full'?'Kuota formulir penuh':'Formulir tidak aktif','Hubungi Kominfo KSPM GI UNIDAYAN untuk meminta tautan aktif.');
 }catch{
  if(screen!==view)return;
  main.innerHTML='<section class="panel access"><h2>Formulir belum bisa dimuat</h2><p>Periksa koneksi internet, lalu coba lagi.</p>'+button('retry','Coba lagi')+'</section>';
  on('retry',route);return;
 }
 const input=(key,label,placeholder,limit,attrs='required')=>field(key,label,'','text','maxlength="'+limit+'" placeholder="'+placeholder+'" '+attrs);
 main.innerHTML='<div class="intake"><div class="eyebrow">Kepengurusan 2026</div><h1>Formulir ID Card</h1>'+
 '<p>Isi data sesuai susunan pengurus KSPM GI UNIDAYAN. Izin publikasi foto bersifat opsional. Hanya nama, jabatan, dan foto yang dicetak di kartu.</p>'+
 '<form id="intakeForm" method="post"><section class="bio"><h2>Data pengurus</h2>'+
 input('fullName','Nama lengkap','Nama yang akan dicetak',100,'required autocomplete="name"')+
 input('office','Jabatan','Contoh — Anggota Kominfo',80)+
 input('team','Divisi','Contoh — Kominfo atau Pengurus inti',80)+
 '<div class="pair">'+input('studentNo','NPM','Nomor mahasiswa',25,npmAttrs)+
 input('major','Program studi','Nama lengkap prodi',100)+'</div></section>'+
 '<section class="portrait"><h2>Pasfoto</h2><p>Gunakan foto setengah badan dengan wajah terlihat jelas. JPG, PNG, atau WebP hingga 15 MB.</p>'+
 '<div class="crop"><canvas id="portrait" width="900" height="1200" aria-label="Pratinjau foto 3 × 4" hidden></canvas>'+
 '<label for="portraitFile" id="photoPrompt">'+icon('assets')+'Pilih foto</label></div>'+
 '<input id="portraitFile" aria-label="Pilih pasfoto" type="file" accept="image/png,image/jpeg,image/webp">'+
 '<div id="position" hidden><label>Geser foto untuk mengatur posisi<input aria-label="Perbesar foto" id="magnify" type="range" min="1" max="3" step=".01" value="1"></label><div class="row">'+button('changePortrait','Ganti foto')+button('centerPortrait','Atur ulang')+'</div></div>'+
 '<div role="status" id="photoMsg"></div></section>'+
 '<section class="permission"><label><input type="checkbox" required id="permission"><span>Saya menyetujui penyimpanan data dan foto oleh pengurus KSPM GI UNIDAYAN untuk pendataan pengurus dan pembuatan ID Card.</span></label>'+
 '<label style="margin-top:14px"><input type="checkbox" id="portraitConsent"><span>Opsional · Saya mengizinkan foto profil saya ditampilkan kepada semua pengunjung portal KSPM 2026.</span></label><p>NPM selalu privat. Foto untuk ID Card tidak ditampilkan tanpa izin. Dengan persetujuanmu, admin dapat menampilkan nama, jabatan, divisi, dan program studi di portal publik. Hubungi Kominfo untuk koreksi.</p>'+
 '<div class="row"><button type="submit" class="primary" id="sendEntry">Kirim data '+icon('arrow')+'</button><span role="status" id="intakeStatus"></span></div></section></form></div>';
 const form=$('intakeForm'),canvas=$('portrait'),file=$('portraitFile'),zoom=$('magnify'),note=$('photoMsg'),msg=$('intakeStatus'),send=$('sendEntry');
 const ctx=canvas.getContext('2d'),requestId=crypto.randomUUID();
 let img,x=0,y=0,drag,ticket=0,sending=false;
 function drawPortrait(){
  if(!img)return;
  const scale=Math.max(canvas.width/img.width,canvas.height/img.height)*Number(zoom.value);
  const w=img.width*scale,h=img.height*scale,dx=(w-canvas.width)/2,dy=(h-canvas.height)/2;
  x=Math.min(dx,Math.max(-dx,x));y=Math.min(dy,Math.max(-dy,y));
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,x-dx,y-dy,w,h);
 }
 function center(){x=y=0;zoom.value=1;drawPortrait()}
 zoom.oninput=drawPortrait;
 canvas.onpointerdown=e=>{if(sending)return;canvas.setPointerCapture(e.pointerId);drag={x,y,a:e.clientX,b:e.clientY}};
 canvas.onpointermove=e=>{if(!drag||sending)return;const k=canvas.width/canvas.clientWidth;x=drag.x+(e.clientX-drag.a)*k;y=drag.y+(e.clientY-drag.b)*k;drawPortrait()};
 canvas.onlostpointercapture=()=>drag=null;
 on('centerPortrait',center);on('changePortrait',()=>file.click());
 file.onchange=async()=>{
  const f=file.files[0],id=++ticket;file.value='';
  if(!f)return;
  if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>15000000){note.textContent='Pilih JPG, PNG, atau WebP maksimal 15 MB.';return}
  const url=URL.createObjectURL(f);
  note.textContent='Memuat foto…';send.disabled=true;
  try{
   const next=new Image();next.src=url;await next.decode();
   if(!form.isConnected||id!==ticket)return;
   img=next;center();
   canvas.hidden=false;$('photoPrompt').hidden=true;$('position').hidden=false;
   note.textContent=img.width<450||img.height<600?'Resolusi rendah. Pilih foto yang lebih besar agar hasil cetak tajam.':'';
  }catch{note.textContent='Foto tidak terbaca. Pilih foto lain.'}
  finally{URL.revokeObjectURL(url);if(id===ticket)send.disabled=false}
 };
 form.onsubmit=async e=>{
  e.preventDefault();
  if(sending||send.disabled)return;
  if(!img){note.textContent='Pilih pasfoto terlebih dahulu.';file.focus();return}
  const val=k=>$(k).value.trim().replace(/\s+/g,' ');
  const entry={name:val('fullName'),job:val('office'),division:val('team'),npm:val('studentNo'),study:val('major'),requestId,portraitConsent:$('portraitConsent').checked,consent:$('permission').checked};
  if(!entry.name||!entry.job||!entry.division){msg.textContent='Lengkapi nama, jabatan, dan divisi.';return}
  const error=academicError(entry);if(error){msg.textContent=error;return}
  for(const quality of [.94,.88,.81,.72,.60,.46,.35,.25]){
   entry.photo=canvas.toDataURL('image/jpeg',quality);
   if(entry.photo.length<=410000)break;
  }
  if(entry.photo.length>410000){msg.textContent='Foto terlalu besar. Gunakan latar yang lebih sederhana.';return}
  sending=true;form.inert=true;send.disabled=true;msg.textContent='Menyimpan data dan foto…';
  try{
   const result=await submit(entry);
   if(!form.isConnected)return;
   if(result==='saved'){
    intakeNotice('Data dan foto sudah tersimpan','Terima kasih, '+esc(entry.name)+'. Kominfo akan memeriksa kirimanmu sebelum mencetak ID Card. Kamu tidak perlu mengisi ulang.');
    window.scrollTo(0,0);return;
   }
   msg.textContent=({duplicate:'Data serupa sudah terdaftar. Hubungi Kominfo untuk koreksi.',closed:'Formulir sudah ditutup. Hubungi Kominfo.',full:'Kuota penuh. Hubungi Kominfo.'})[result]||'Periksa kembali data dan pasfoto, lalu coba lagi.';
  }catch{msg.textContent='Kiriman belum terkonfirmasi. Periksa koneksi lalu tekan Kirim data lagi.'}
  finally{sending=false;form.inert=false;send.disabled=false}
 };
}
