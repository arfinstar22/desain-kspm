'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[x]));
const reader=file=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)});
const imgOf=async src=>{const i=new Image();i.src=src;await i.decode();return i};
const brands=['unidayan','kspm','idx','phintraco'];
const brandNames=['UNIDAYAN','KSPM','IDX','Phintraco'];
const logo={};
const assetsReady=Promise.all(brands.map(async k=>logo[k]=await reader(await (await fetch('assets/'+k+'.webp')).blob())));
const frameReady=imgOf('assets/kartu.webp');
const palettes={ruby:['#b81125','#ff6123','#ffbc24'],blue:['#102c73','#1364dc','#1ad4d4'],emerald:['#053f38','#038270','#eab954'],night:['#171b30','#7743c6','#ff8767']};
const titles={id:'ID Card',cert:'Sertifikat',banner:'Spanduk',social:'Media Sosial'};
function defaults(kind){
  return {kind,title:'Sekolah Pasar Modal',theme:'Mengenal Investasi Lebih Dekat',place:'Baruga UNIDAYAN',date:'',speaker:'',name:'Nama Penerima',job:'Peserta',left:'Ketua Umum',right:'Ketua Panitia',sign1:'',sign2:'',prefix:'KSPM-',start:1,brand:brands.slice(),palette:kind==='social'?'blue':'ruby',format:kind==='social'?'4:5':'2:1',dx:0,dy:0,scale:100,qr:'',photo:'',label:'KSPM GI UNIDAYAN'};
}
function dims(d){
 if(d.kind==='cert')return [297,210];
 if(d.kind==='id')return [50,85];
 if(d.format==='custom')return [Math.max(10,Math.min(500,Number(d.width)||200))*10,Math.max(10,Math.min(500,Number(d.height)||100))*10];
 return ({'2:1':[2000,1000],'3:1':[3000,1000],'8:3':[4000,1500],'4:5':[108,135],'9:16':[108,192],'1:1':[108,108],'16:9':[192,108]})[d.format];
}
const dateText=d=>d?new Date(d+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'';
const serial=(d,i=0)=>d.prefix+String((Number(d.start)||1)+i).padStart(3,'0');
const measure=document.createElement('canvas').getContext('2d');
function qrArt(url,x,y,size){
  if(!url)return '';
  if(!/^https?:\/\//i.test(url)||url.length>550)throw Error('Gunakan tautan http atau https, maksimal 550 karakter.');
  const q=new QRCode(-1,0);q.addData(new URL(url).href);q.make();
  let path='';
  q.modules.forEach((row,i)=>row.forEach((bit,j)=>{if(bit)path+='M'+j+' '+i+'h1v1h-1Z'}));
  return '<g transform="translate('+x+' '+y+') scale('+size/(q.modules.length+8)+')"><rect width="'+(q.modules.length+8)+'" height="'+(q.modules.length+8)+'" fill="white"/><path transform="translate(4 4)" fill="#14151d" d="'+path+'"/></g>';
}
function artwork(d){
  const [w,h]=dims(d),W=1200,H=W*h/w,S=Math.min(H,W);
  const [a,b,g]=palettes[d.palette]||palettes.ruby;
  let s='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+(w*.1)+'cm" height="'+(h*.1)+'cm" viewBox="0 0 1200 '+H+'"><defs><linearGradient id="band" x2="1" y2=".3"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect width="1200" height="'+H+'" fill="#fff"/>';
  const path=(p,fill,more='')=>s+='<path d="'+p+'" fill="'+fill+'" '+more+'/>';
  const box=(x,y,w,h,color,r=0)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>';
  function picture(src,x,y,w,h,cover=false){
    if(/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(src))s+='<image xlink:href="'+src+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid '+(cover?'slice':'meet')+'"/>';
  }
  function text(t,x,y,size,color,max=1030,anchor='middle',weight=700,serif=false){
    if(!t)return;
    let font=serif?'Georgia,serif':'Arial,sans-serif';
    measure.font=weight+' '+size+'px '+font;
    size*=Math.min(1,max/(measure.measureText(t).width*1.04));
    s+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-family="'+font+'" font-weight="'+weight+'" font-size="'+size+'" fill="'+color+'">'+esc(t)+'</text>';
  }
  function logos(y,n){
    let all=d.brand.map(k=>logo[k]).filter(Boolean);if(d.extra)all.push(d.extra);
    n=Math.min(n,635/(all.length*1.45));
    all.forEach((src,i)=>picture(src,600+(i-(all.length-1)/2)*n*1.46-n*.63,y,n*1.26,n));
  }
  const begin=()=>{s+='<g transform="translate('+(600+(+d.dx||0))+' '+(H/2+(+d.dy||0))+') scale('+((+d.scale||100)/100)+') translate(-600 '+(-H/2)+')">'};
  const end=()=>{s+='</g>'};
  const info=[d.place,dateText(d.date)].filter(Boolean).join('   •   ');
  if(d.bg)picture(d.bg,0,0,W,H,true);
  if(d.kind==='cert'){
    if(!d.bg){
      box(20,20,1160,H-40,'none');s+='<rect x="34" y="34" width="1132" height="'+(H-68)+'" stroke="'+g+'" stroke-width="2" fill="none"/>';
      for(const t of ['','translate(1200 '+H+') rotate(180)']){
        s+='<g transform="'+t+'">';
        path('M0 400 Q82 95 435 0H0Z',a);
        path('M0 375 Q94 71 465 0H318Q62 60 0 255Z','url(#band)');
        path('M0 408 Q112 92 490 0 Q113 74 0 382Z',g);
        end();
      }
    }
    logos(57,73);text('SERTIFIKAT',600,222,83,a,810,'middle',700,true);
    text('No. '+(d.number||serial(d)),600,257,21,'#545361',745,'middle',400);
    text('Diberikan kepada',600,320,24,'#474753',900,'middle',400);
    begin();text(d.name,600,399,68,a,910,'middle',700,true);end();
    box(307,420,586,2,g);
    text('Sebagai '+d.job,600,466,30,'#1b2332');
    text(d.title,600,516,31,a);
    text(d.theme,600,553,24,'#373747',970,'middle',400);
    text(info,600,591,22,'#373747',960,'middle',400);
    for(const [x,r,n] of [[325,d.left,d.sign1],[875,d.right,d.sign2]]){
      text(r,x,655,21,'#292935',330);text(n,x,751,22,a,320);box(x-134,762,268,1.6,g);
    }
    if(d.verify)s+=qrArt(d.verify,536,639,128);
    else {s+='<circle cx="600" cy="702" r="53" fill="none" stroke="'+g+'" stroke-width="3"/>';picture(logo.kspm,557,659,86,86)}
  }else if(d.kind==='banner'){
    if(!d.bg){
      for(const t of ['','translate(1200 '+H+') rotate(180)']){
        s+='<g transform="'+t+'">';
        path('M0 0 H477L72 '+(.15*H)+' 0 '+(.53*H)+'Z','url(#band)');
        path('M0 0H385L46 '+(.112*H)+' 0 '+(.4*H)+'Z',a);
        path('M0 '+(.63*H)+' L86 '+(.17*H)+' 414 15 96 '+(.19*H)+'Z',g);
        end();
      }
      for(let i=0;i<9;i++)for(const side of [0,1]){
        const y=H*(.71-.033*i+.03*Math.sin(i));
        box(side?1170-i*14:20+14*i,y,8,36,g,2);
      }
    }
    logos(H*.064,S*.14);
    text(d.label,600,.291*H,S*.039,a);
    begin();text(d.title.toUpperCase(),600,H*.465,.15*S,a,995);
    text(d.theme,600,H*.56,.064*S,'#292a33',910,'middle',500);end();
    text(d.speaker,600,H*.663,S*.054,a,890);
    if(info){box(275,.727*H,650,.102*H,a,6);text(info,600,.795*H,.049*S,'white',610)}
    text('@kspm_gi_unidayan     •     @kspm_unidayan',600,.923*H,.034*S,'#343338',550);
    s+=qrArt(d.qr,119,.706*H,Math.min(122,H*.22));
  }else{
    if(!d.bg){
      box(0,0,W,H,'url(#band)');
      for(let i=0;i<12;i++){
        let y=H*(.95-.038*i+.055*Math.sin(i));
        box(45+i*105,y,63,H,'#ffffff20',8);
        box(75+i*105,y-55,4,55,'#ffffff35');
      }
      path('M-20 '+H*.9+' L315 '+H*.72+' 506 '+H*.78+' 1200 '+H*.4,'none','stroke="'+g+'" stroke-width="12" opacity=".68"');
    }
    box(285,0,630,S*.145,'#fff',20);logos(S*.024,S*.099);
    const width=d.photo?640:1000;
    if(d.photo)picture(d.photo,774,H*.26,385,H*.48,true);
    text(d.label.toUpperCase(),88,H*.297,.044*S,g,width,'start');
    begin();
    let words=d.title.toUpperCase().split(/\s+/),cut=words.length===1?1:Math.ceil(words.length/2);
    text(words.slice(0,cut).join(' '),84,.431*H,S*.126,'white',width,'start');
    text(words.slice(cut).join(' '),84,.55*H,S*.126,'white',width,'start');
    text(d.theme,88,H*.64,.051*S,'white',width,'start',500);end();
    if(d.speaker)text(d.speaker,88,H*.71,.044*S,'white',width,'start');
    if(info){box(86,.777*H,802,.074*H,'white',12);text(info,115,H*.827,.039*S,a,740,'start')}
    text('@kspm_gi_unidayan    •    @kspm_unidayan',88,H*.951,.033*S,'white',801,'start');
    s+=qrArt(d.qr,935,H*.96-180,180);
  }
  return s+'</svg>';
}
async function draw(canvas,d,quality=0){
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
