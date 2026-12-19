'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[x]));
const reader=file=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)});
const imgOf=async src=>{const i=new Image();i.src=src;await i.decode();return i};
const brands=['unidayan','kspm','idx','phintraco'];
const brandNames=['UNIDAYAN','KSPM','IDX','Phintraco'];
const logo={};
const assetsReady=Promise.all(brands.map(async k=>{
 const im=await imgOf('assets/'+k+'.webp');
 const c=document.createElement('canvas'),ratio=Math.min(1,410/Math.max(im.width,im.height));
 c.width=Math.round(im.width*ratio);c.height=Math.round(im.height*ratio);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 logo[k]=c.toDataURL('image/png');
}));
const frameReady=imgOf('assets/kartu.webp');
const titles={id:'ID Card',cert:'Sertifikat',banner:'Spanduk',social:'Media Sosial'};
function defaults(kind){
  return {kind,title:kind==='social'?'Mengapa Harga Saham Bergerak?':'Sekolah Pasar Modal',theme:kind==='social'?'Mengenal permintaan dan penawaran':'Mengenal Investasi Lebih Dekat',place:kind==='social'?'':'Baruga UNIDAYAN',date:'',speaker:'',name:'Nama Penerima',job:'Peserta',left:'Ketua Umum',right:'Ketua Panitia',sign1:'',sign2:'',prefix:'KSPM-',start:1,brand:kind==='social'?brands.slice(0,2):brands.slice(),style:0,palette:'blue',format:kind==='social'?'4:5':'2:1',dx:0,dy:0,scale:100,qr:'',photo:'',label:'KSPM GI UNIDAYAN'};
}
function dims(d){
 if(d.kind==='cert')return [297,210];
 if(d.kind==='id')return [50,85];
 if(d.format==='custom')return [Math.max(10,Math.min(500,Number(d.width)||200))*10,Math.max(10,Math.min(500,Number(d.height)||100))*10];
 return ({'2:1':[2000,1000],'3:1':[3000,1000],'8:3':[4000,1500],'4:5':[108,135],'9:16':[108,192],'1:1':[108,108],'16:9':[192,108]})[d.format];
}
const dateText=d=>d?new Date(d+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'';
const serial=(d,i=0)=>d.prefix+String((Number(d.start)||1)+i).padStart(3,'0');

function qrArt(url,x,y,size){
  if(!url)return '';
  if(!/^https?:\/\//i.test(url)||url.length>550)throw Error('Gunakan tautan http atau https, maksimal 550 karakter.');
  const q=new QRCode(-1,0);q.addData(new URL(url).href);q.make();
  let path='';
  q.modules.forEach((row,i)=>row.forEach((bit,j)=>{if(bit)path+='M'+j+' '+i+'h1v1h-1Z'}));
  return '<g transform="translate('+x+' '+y+') scale('+size/(q.modules.length+8)+')"><rect width="'+(q.modules.length+8)+'" height="'+(q.modules.length+8)+'" fill="white"/><path shape-rendering="crispEdges" transform="translate(4 4)" fill="#14151d" d="'+path+'"/></g>';
}
async function draw(canvas,d,quality=0){
  await Promise.all([assetsReady,typeReady]);
  const [w,h]=dims(d);
  const length=quality||1200;
  const src=artwork(d);
  const url=URL.createObjectURL(new Blob([src],{type:'image/svg+xml'}));
  try{
    const im=await imgOf(url);
    canvas.width=Math.round(length*w/Math.max(w,h));
    canvas.height=Math.round(length*h/Math.max(w,h));
    canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);
  }finally{URL.revokeObjectURL(url)}
}
async function idCanvas(p){
 await document.fonts.load('700 48px Montserrat');
 const c=document.createElement('canvas');c.width=2000;c.height=3400;
 const ctx=c.getContext('2d');ctx.drawImage(await frameReady,0,0);
 identity(ctx,{name:p.name,job:p.job,photo:p.photo?await imgOf(p.photo):null});
 return c;
}
