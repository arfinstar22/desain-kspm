'use strict';
// Vector outlines keep the same typography in PNG, print and an offline SVG file.
const fonts={},typeReady=Promise.all(['body','bold','serif','script'].map(async key=>{
  const response=await fetch('art/'+key+'.json');
  if(!response.ok)throw Error('Font desain gagal dimuat. Muat ulang halaman.');
  fonts[key]=await response.json();
}));
const layouts={
 cert:['Nila Klasik','Merah Editorial','Tenun Zamrud','Pijar','Lipat Jingga','Prada'],
 banner:['Gelombang Nila','Orbit Merah','Forum Zamrud','Lintas','Bursa Malam','Sumbu'],
 social:['Jurnal Nila','Ruang Merah','Lembar Zamrud','Spektrum','Sinyal','Kolom']
};
const styles=['blue','ruby','emerald','sunset','ember','honey'];
const inkSets={
 sunset:['#611514','#c32913','#ff7121','#ffbd27','#fff8ee'],
 ember:['#320e17','#a61b16','#ff5821','#ffc536','#fff7ef'],
 honey:['#461816','#af2610','#fa7516','#eeac28','#fffaf0'],
 blue:['#0c2344','#214f88','#94bcf3','#d8b579','#f6f8fc'],
 ruby:['#72132a','#b21e32','#fc7859','#df9d4a','#fff7ed'],
 emerald:['#073f39','#116c60','#70bda4','#cca55d','#eef6f0'],
 night:['#291c48','#674d96','#c6b1f7','#d8ac74','#f6f4fc']
};
const siteRoot='https://arfinstar22.github.io/desain-kspm/';
const verifyUrl=token=>siteRoot+'#check/'+token;
function artwork(d){
 const [w,h]=dims(d), W=1200,H=W*h/w;
 const design=styles[d.style]!==undefined?d.style:0;
 const [dark,mainColor,light,gold,paper]=inkSets[d.palette]||inkSets.blue;
 const black='#172233',white='#fff',grey='#46535e',brass='#906729';
 let out='',defs='',glyphs=new Set();
 const put=v=>{out+=v};
 const group=(tr='',opacity=1)=>put('<g transform="'+tr+'" opacity="'+opacity+'">');
 const end=()=>put('</g>');
 const box=(x,y,width,height,fill,r=0,more='')=>put('<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+fill+'" rx="'+r+'" '+more+'/>');
 const path=(line,fill,stroke='none',weight=1,alpha=1)=>put('<path d="'+line+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+weight+'" opacity="'+alpha+'"/>');
 const rule=(x,y,x2,y2,color,thick=1,alpha=1)=>path('M'+x+' '+y+'L'+x2+' '+y2,'none',color,thick,alpha);
 const dot=(x,y,r,fill,more='')=>put('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+more+'/>');
 const diamond=(x,y,r,c)=>path('M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z',c);
 function gradient(key,colors,x2=1,y2=1){
  defs+='<linearGradient id="'+key+'" x2="'+x2+'" y2="'+y2+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  return 'url(#'+key+')';
 }
 const foil=gradient('foil',['#a67b3e','#e2c385','#bb8f4a','#edd59c','#af8244'],1,.4);
 const ink=gradient('ink',[dark,mainColor],1,.4);
 function img(src,x,y,width,height,fit='meet',align='xMidYMid'){
  if(/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(src))put('<image xlink:href="'+src+'" x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" preserveAspectRatio="'+align+' '+fit+'"/>');
 }
 const letters=t=>Array.from(String(t||'').trim().replace(/\s+/g,' '));
 function widthOf(t,font,track=0){
  return letters(t).reduce((v,c)=>v+(fonts[font][c]?.[0]??600)+track,-track)/1000;
 }
 function type(t,x,y,size,color,font='body',max=1050,anchor='middle',track=0){
  const lettersInLine=letters(t);
  if(!lettersInLine.length)return;
  const width=widthOf(t,font,track);
  size=Math.min(size,max/width);
  if(lettersInLine.some(c=>!fonts[font][c])){
   put('<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-family="sans-serif" font-size="'+size+'" fill="'+color+'" textLength="'+size*width+'" lengthAdjust="spacingAndGlyphs">'+esc(lettersInLine.join(''))+'</text>');return;
  }
  const x0=x-(anchor==='middle' ? .5:anchor==='end'?1:0)*width*size;
  put('<g fill="'+color+'" transform="translate('+x0+' '+y+') scale('+size/1000+')" aria-label="'+esc(t)+'">');
  let offset=0;
  for(const c of lettersInLine){
   const [advance,curve]=fonts[font][c],key=font+c.codePointAt(0);
   if(curve){
    if(!glyphs.has(key)){defs+='<path id="'+key+'" d="'+curve+'"/>';glyphs.add(key)}
    put('<use xlink:href="#'+key+'" x="'+offset+'"/>');
   }
   offset+=advance+track;
  }
  end();
 }
 function logos(x,y,n,align='middle',pad=false){
  const items=selectedLogos(d);
  if(!items.length)return 0;
  const slots=items.map(a=>brands.includes(a.key)?1.17:2.35);
  const units=slots.reduce((a,b)=>a+b,0)+.25*(slots.length-1);
  const cap=align==='middle'?790:align==='end'?345:x===257?740:H<820?385:605;
  const h=Math.min(n,cap/units),width=units*h,x0=x-(align==='middle'?width/2:align==='end'?width:0);
  if(pad)box(x0-n*.32,y-n*.2,width+n*.64,n*1.4,white,n*.19);
  let pos=x0;
  items.forEach((a,i)=>{
   img(a.src,pos,y+(n-h)/2,h*slots[i],h);
   pos+=(slots[i]+.25)*h;
  });
  return width;
 }
 function offset(x,y){
  group('translate('+(x+(+d.dx||0))+' '+(y+(+d.dy||0))+') scale('+((+d.scale||100)/100)+') translate('+(-x)+' '+(-y)+')');
 }
 function wave(x,y,width,height,color,count=23,alpha=.4){
  group('translate('+x+' '+y+') scale('+width/1000+' '+height/600+')',alpha);
  for(let j=0;j<count;j++){
   const m=j/(count-1);
   path('M-70 '+(764+25*m)+' C205 '+(25-200*m)+' 540 '+(865-500*m)+' 1100 '+(-90+460*m),'none',color,1.7);
  }
  end();
 }
 function orbit(x,y,r){
  group('translate('+x+' '+y+') scale('+r/300+')');
  for(let i=0;i<4;i++){
   group('rotate('+(i*60-60)+')');
   const rr=260-i*20;
   path('M0 '+(-rr)+'A'+rr+' '+rr+' 0 0 1 '+(.866*rr)+' '+(-.5*rr),'none',[gold,light,mainColor,dark][i],68);
   end();
  }
  for(let i=0;i<14;i++)dot(0,0,122+i*3.5,'none','stroke="'+mainColor+'" opacity=".32" stroke-width="1"');
  end();
 }
 function pleats(x,y,r,c,steps=27){
  group('translate('+x+' '+y+')');
  for(let i=0;i<steps;i++){
    group('rotate('+(i*90/steps)+')',.15+.82*i/steps);
    box(0,-r,r*.037,r,c);end();
  }
  end();
 }
 const date=dateText(d.date),info=[date,d.place].filter(Boolean).join('   •   ');
 const handle='@kspm_gi_unidayan   /   @kspm_unidayan';
 const label='KSPM GI UNIDAYAN';
 const bg=d.bg;
 const bgImage=()=>img(bg,0,0,W,H,'slice');
 const seal=(x,y,n)=>{
  box(x-n/2-3,y-n/2-3,n+6,n+6,white,5,'stroke="#d7d9d7" stroke-width="1"');
  if(d.verify)put(qrArt(d.verify,x-n/2,y-n/2,n));
  else{
   if(d.brand.includes('kspm'))img(logo.kspm,x-n*.33,y-n*.34,n*.66,n*.66);
   type('DRAF',x,y+n*.44,n*.105,grey,'bold',n,'middle',160);
  }
  if(d.verify)type('VERIFIKASI',x,y+n/2+19,11,grey,'bold',n,'middle',115);
 };
 function signature(x,y,width,job,name){
  type(job,x,y,17,black,'bold',width);
  type(name,x,y+77,17,black,'bold',width);
  rule(x-width/2,y+87,x+width/2,y+87,'#939da6',1);
 }
 const num=d.number||serial(d);
 function cert(){
  const title='Sertifikat';
  const lead='Diberikan kepada';
  const line='atas partisipasinya sebagai '+d.job+' dalam kegiatan';
  if(design===0){
   if(!bg){
    box(0,0,W,H,dark);box(21,21,1158,H-42,'#fffefa');
    box(35,35,1130,H-70,'none',0,'stroke="#bc9357" stroke-width="1.4"');
    for(let i=0;i<4;i++){
     group('translate('+(i%2?1200:0)+' '+(i>1?H:0)+') scale('+(i%2?-1:1)+' '+(i>1?-1:1)+')');
     path('M0 146L0 0H146Z',dark);path('M20 143 L143 20 M35 154L154 35','none',gold,2);
     diamond(51,51,10,gold);end();
    }
    group('',.043);if(d.brand.includes('kspm'))img(logo.kspm,362,173,476,476);end();
   }
   logos(600,64,61);
   type(title.toUpperCase(),600,222,86,dark,'serif',910,'middle',65);
   type('PENGHARGAAN',600,260,16,brass,'bold',430,'middle',216);
   rule(332,253,475,253,gold);rule(725,253,868,253,gold);
   type('Nomor  '+num,600,295,17,grey,'body',750);
   type(lead,600,350,22,grey);
   offset(600,410);type(d.name,600,422,69,dark,'script',941);end();
   rule(270,443,930,443,gold,1.1);
   type(line,600,480,21,black,'body',940);
   type(d.title,600,522,34,dark,'bold',920);
   type(d.theme,600,558,21,grey,'body',935);
   type(info,600,593,19,grey,'body',910);
   signature(310,672,242,d.left,d.sign1);signature(890,672,242,d.right,d.sign2);seal(600,701,113);
  }else if(design===1){
   if(!bg){
    box(0,0,W,H,'#fff');box(0,0,174,H,ink);
    group('translate(90 668) rotate(-90)');type('GALERI INVESTASI UNIDAYAN',0,5,19,white,'bold',468,'start',185);end();
    group('translate(0 15)');wave(-100,0,275,170,white,18,.27);end();
    group('translate(1200 0) scale(-1 1)');orbit(6,6,245);end();
    box(174,0,7,H,gold);
   }
   logos(257,64,63,'start');
   type(title,252,242,102,dark,'bold',735,'start',-50);
   type('PENGHARGAAN',258,282,18,mainColor,'bold',260,'start',165);
   type('No. '+num,1108,282,18,grey,'body',543,'end');
   rule(258,310,1109,310,'#d7d8d8',1.7);
   type(lead,258,365,23,grey,'body',835,'start');
   offset(258,421);type(d.name,255,443,76,mainColor,'serif',850,'start');end();
   type(line,258,499,23,black,'body',850,'start');
   type(d.title,258,548,39,dark,'bold',850,'start',-25);
   type(d.theme,258,588,22,grey,'body',850,'start');
   type(info,258,625,19,grey,'body',850,'start');
   signature(370,686,228,d.left,d.sign1);signature(696,686,228,d.right,d.sign2);seal(1033,724,116);
  }else{
   if(!bg){
    box(0,0,W,H,'#fefdf9');
    box(0,0,W,14,dark);box(0,H-14,W,14,dark);
    for(let i=0;i<2;i++){
     group('translate('+(i?1200:0)+' '+(i?0:H)+') rotate('+(i?180:0)+')');
     pleats(0,0,201,mainColor,28);pleats(0,0,117,gold,20);end();
    }
    rule(62,49,62,595,gold);rule(1138,H-49,1138,254,gold);
   }
   type(label,110,94,17,dark,'bold',355,'start',165);
   type('Nomor  '+num,110,127,16,grey,'body',346,'start');
   logos(824,65,62,'end');
   rule(110,164,1088,164,gold);
   type(title+' Penghargaan',600,267,78,dark,'serif',964,'middle',-22);
   type(lead.toUpperCase(),600,323,15,mainColor,'bold',480,'middle',195);
   offset(600,383);type(d.name,600,409,64,black,'bold',930,'middle',-38);end();
   rule(486,442,575,442,gold);diamond(600,442,6,gold);rule(625,442,714,442,gold);
   type(line,600,485,21,grey,'body',970);
   type(d.title,600,535,40,mainColor,'serif',920);
   type(d.theme,600,570,21,black,'body',920);
   type(info,600,605,19,grey,'body',920);
   signature(340,680,233,d.left,d.sign1);signature(853,680,233,d.right,d.sign2);seal(600,714,113);
  }
 }
 // Balance short and long titles using the actual glyph advances.
 function splitTitle(text,count,font){
  const words=String(text||'').trim().split(/\s+/);
  const rows=[];count=Math.min(words.length,count);
  for(let i=count;i>1;i--){
   const avg=widthOf(words.join(' '),font)/i;
   let cut=1;
   while(cut<=words.length-i && Math.abs(widthOf(words.slice(0,cut+1).join(' '),font)-avg)<Math.abs(widthOf(words.slice(0,cut).join(' '),font)-avg))cut++;
   rows.push(words.splice(0,cut).join(' '));
  }
  return [...rows,words.join(' ')];
 }
 function headline(x,y,width,size,count,spacing,first,last,color,accent,align='start'){
  const rows=splitTitle(d.title,count,first);
  const style=i=>i===rows.length-1&&i>0?last:first;
  const tracking=i=>style(i)==='bold'?-42:-12;
  const scale=Math.min(size,...rows.map((s,i)=>width/Math.max(.1,widthOf(s,style(i),tracking(i)))));
  offset(x,y);
  rows.forEach((t,i)=>type(t,x,y+.34*scale+(i-(rows.length-1)/2)*scale*spacing,scale,i===rows.length-1&&i>0?accent:color,style(i),width,align,tracking(i)));
  end();
 }
 function photo(x,y,width,height,r){
  if(!d.photo)return;
  defs+='<clipPath id="portrait"><rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="'+r+'"/></clipPath>';
  put('<g clip-path="url(#portrait)">');img(d.photo,x,y,width,height,'slice','xMidYMin');end();
 }
 // Warm series. Geometry stays vector-based for large-format printing.
 function folds(x,y,rotation,scale){
  group('translate('+x+' '+y+') rotate('+rotation+') scale('+scale+')');
  path('M0 0H435L183 75 0 328Z',gold);
  path('M0 0H365L137 94 0 282Z',light);
  path('M0 0H297L0 225Z',ink);
  path('M0 0H202L0 163Z',dark);
  for(let j=0;j<10;j++)rule(0,365-j*8,240+j*10,64-j*4,mainColor,1,.35);
  end();
 }
 function warmCert(){
  const split=design===4,classic=design===5;
  const x=split?85:600,align=split?'start':'middle',limit=split?760:902;
  if(!bg){
   box(0,0,W,H,classic?paper:white);
   if(split){
    path('M878 0H1200V850H1050L870 435 1020 214Z',gold);
    path('M927 0H1200V850H1092L894 435 1072 212Z',light);
    path('M1000 0H1200V850H1140L930 436 1102 212Z',ink);
    wave(895,45,323,620,white,33,.34);
    rule(85,301,836,301,gold,2);
   }else if(classic){
    box(23,23,W-46,H-46,white,0,'stroke="'+dark+'" stroke-width="4"');
    for(let i=0;i<2;i++){
     group('translate('+(i?1200:0)+' '+(i?H:0)+') rotate('+(180*i)+')');
     path('M0 0H342Q53 24 0 347Z',ink);
     path('M0 0H245Q40 26 0 247Z',mainColor);
     for(let k=0;k<18;k++)path('M0 '+(147+9*k)+' Q'+(k*6)+' 59 '+(255+6*k)+' 0','none',gold,1.5,.85);
     end();
    }
    box(44,44,W-88,H-88,'none',0,'stroke="'+foil+'" stroke-width="2"');
   }else{
    folds(0,0,0,.81);folds(W,H,180,.81);
    rule(50,H-52,318,H-52,mainColor,4);rule(882,52,1150,52,mainColor,4);
   }
  }
  logos(x,classic?75:58,58,align);
  type(classic?'SERTIFIKAT':'Sertifikat',x,226,classic?81:93,dark,classic?'serif':'bold',limit,align,classic?54:-46);
  type('PENGHARGAAN',x,268,18,mainColor,'bold',400,align,235);
  if(!split){rule(355,261,455,261,gold,2);rule(745,261,845,261,gold,2)}
  type('No. '+num,split?836:x,split?268:303,17,grey,'body',split?490:720,split?'end':align);
  type('Diberikan kepada',x,352,22,grey,'body',limit,align);
  offset(x,420);type(d.name,x,433,classic?72:67,mainColor,classic?'script':'serif',limit,align,-12);end();
  type('atas partisipasinya sebagai '+d.job+' dalam kegiatan',x,489,22,black,'body',limit,align);
  type(d.title,x,539,38,dark,'bold',limit,align,-25);
  type(d.theme,x,578,22,grey,'body',limit,align);
  type(info,x,614,18,grey,'body',limit,align);
  signature(split?207:332,665,232,d.left,d.sign1);
  signature(split?525:868,665,232,d.right,d.sign2);
  seal(split?780:600,702,111);
 }
 function market(x,y,size){
  group('translate('+x+' '+y+') scale('+size/400+')');
  for(let j=0;j<6;j++)rule(0,70+j*58,400,70+j*58,white,1,.22);
  [89,144,114,215,189,288].forEach((v,i)=>{
   const left=12+i*65;
   box(left,370-v,43,v,[light,gold,white][i%3],4);
   rule(left+21,355-v,left+21,393,[light,gold,white][i%3],3);
  });
  path('M8 214L98 148 160 188 223 96 290 114 388 8M330 8H388V65','none',white,6);
  end();
 }
 function warmCampaign(){
  const wide=H<820,night=design===4,center=design===5&&!d.photo;
  const s=Math.min(H,650),accent=night?gold:mainColor,fg=night?white:dark;
  const x=center?600:78,align=center?'middle':'start';
  const limit=wide?(center?810:648):1030;
  const top=wide?.08*H:Math.min(.06*H,110),n=wide?.095*s:76;
  const artSize=wide?Math.min(H*.67,365):Math.min(H*.29,515);
  const ax=wide?966:866,ay=wide?H*.475:H*.714;
  if(!bg){
   box(0,0,W,H,night?ink:paper);
   if(night){
    wave(wide?646:0,H*.52,wide?550:1210,H*.37,light,31,.25);
    if(!d.photo)market(ax-artSize/2,ay-artSize/2,artSize);
   }else if(design===3){
    if(wide){
     path('M740 0H1200V'+H+'H925Z',gold);
     path('M805 0H1200V'+H+'H997Z',light);
     path('M856 0H1200V'+H+'H1094Z',ink);
     if(!d.photo){
      group('translate(1028 '+H*.52+') rotate(-22)');
      for(let i=0;i<31;i++)path('M-120 -500C-380 30 '+(310-9*i)+' -220 46 500','none',white,1.8,.6);
      end();
     }
    }else{
     path('M0 '+H*.829+' L1200 '+H*.55+'V'+H+'H0Z',gold);
     path('M0 '+H*.91+' L1200 '+H*.59+'V'+H+'H0Z',light);
     path('M180 '+H+' L1200 '+H*.638+'V'+H+'Z',ink);
     if(!d.photo)wave(387,H*.61,819,H*.31,white,38,.63);
    }
   }else{
    const k=wide?Math.min(.62,H/780):.62;
    folds(0,H*(wide?1:.87),-90,k);folds(W,0,90,k);
    if(!wide&&!d.photo){
     for(let i=0;i<26;i++)dot(600,H*.97,H*(.135+i*.0046),'none','stroke="'+(i%3===0?gold:mainColor)+'" stroke-width="2" opacity=".55"');
    }
   }
   if(!wide)box(0,H*.87,W,H*.13,dark);
  }
  if(center){
   logos(x,top,n);
   type(label,x,H*.234,wide?s*.033:25,mainColor,'bold',650,'middle',163);
  }else{
   const occupied=logos(x+(night?22:0),top,n,'start',night);
   const right=wide?706:design===5?930:1120;
   type(label,right,top+n*.68,wide?s*.033:25,fg,'bold',Math.min(450,right-x-occupied-66),'end',134);
   rule(x,top+1.64*n,x+limit,fg,1.5,.34);
  }
  if(d.photo){
   const pw=wide?Math.min(363,H*.69):Math.min(520,H*.33);
   photo(ax-pw/2,wide?H*.082:H*.563,pw,H*(wide?(d.qr?.62:.79):.288),wide?16:30);
  }
  const y=wide?(center?.41:.43):(center?.374:.345);
  const font=design===5?'serif':'bold';
  headline(x,H*y,limit,wide?s*.153:Math.min(153,H*.107),2,1.02,font,font,fg,accent,align);
  type(d.theme,x,H*(wide?.667:.525),wide?.048*s:Math.min(46,H*.036),fg,'body',limit,align);
  const mw=center?740:wide?620:492;
  type(d.speaker,x,H*(wide?.751:.612),wide?.041*s:37,fg,'bold',mw,align);
  type(info,x,H*(wide?.841:.68),wide?.04*s:33,fg,'bold',mw,align);
  const qrSize=wide?s*.18:Math.min(175,H*.105);
  type(handle,x,H*.944,wide?.029*s:29,wide?fg:white,'body',wide?mw:750,align);
  if(d.qr)put(qrArt(d.qr,1130-qrSize,H*.968-qrSize,qrSize));
 }
 function campaign(){
  const compact=H<820,S=Math.min(650,H),wide=H<500;
  const n=S*.099,qrSize=S*.19;
  const portrait=!!d.photo;
  if(!bg){
   if(design===0){
    box(0,0,W,H,gradient('deep',[dark,dark,mainColor],1,.63));
    wave(compact?630:-30,H*(compact ? .04:.54),compact?725:1330,H*(compact ? .99:.35),light,36,.48);
    wave(compact?730:-150,H*(compact ? .19:.56),compact?635:1470,H*(compact ? .74:.35),gold,14,.51);
   }else if(design===1){
    box(0,0,W,H,paper);
    if(compact)orbit(1070,H*.5,Math.min(340,H*.56));
    else orbit(1020,H*.79,Math.min(H*.222,361));
   }else{
    box(0,0,W,H,paper);
    const arm=Math.min(296,H*.46);
    if(compact){
     if(!portrait)pleats(0,H,arm,mainColor);group('translate(1200 0) rotate(180)');pleats(0,0,arm,gold);end();
     rule(34,29,34,H-arm-20,mainColor);rule(1166,H-29,1166,arm+20,mainColor);
    }else{
     if(!portrait)pleats(0,H*.86,Math.min(478,.248*H),mainColor,33);group('translate(1200 0) rotate(180)');pleats(0,0,245,gold,25);end();
     rule(0,.86*H,W,.86*H,mainColor,2);
    }
   }
  }
  const inverse=design===0, fg=inverse?white:dark;
  const secondary=inverse?'#e2edff':black;
  const accent=inverse?'#f1d19a':mainColor;
  if(compact){
   const center=design===2 && !portrait;
   const x=center?600:75,anchor=center?'middle':'start';
   const limit=center?820:portrait?635:690;
   const rowCount=center||wide&&widthOf(d.title,'bold')<9?1:2;
   const side=portrait?Math.min(430,H*.71):0;
   if(portrait)photo(1117-side,H*.115,side,(d.qr ? .61:.71)*H,side*.035);
   if(center){
    logos(600,H*.061,n);
    type(label,600,H*.242,.034*S,mainColor,'bold',500,'middle',178);
   }else{
    const occupied=logos(x+(inverse?16:0),H*.085,n,'start',inverse);
    const labelX=x+occupied+55;
    type(label,labelX,H*.15,.034*S,fg,'bold',700-labelX,'start',135);
   }
   if(!center&&design===1){
    box(x,H*.225,58,5,mainColor);
    box(x+61,H*.225,18,5,gold);
   }
   headline(x,H*(center ? .402:.427),limit,center ? .188*S:.161*S,rowCount,1.03,center?'serif':'bold',inverse?'script':'bold',fg,accent,anchor);
   type(d.theme,x,H*(center ? .548:.677),.052*S,secondary,'body',limit,anchor,-10);
   type(d.speaker,x,H*(center ? .635:.754),.041*S,fg,'bold',limit,anchor);
   const narrow=center?640:limit;
   if(info){
    if(center){rule(539,.684*H,661,.684*H,gold,2)}
    type(info,x,H*(center ? .786:.865),.043*S,fg,'bold',narrow,anchor);
   }
   type(handle,x,H*.945,.028*S,secondary,'body',narrow,anchor);
   if(d.qr)put(qrArt(d.qr,1134-qrSize,H-qrSize-.06*S,qrSize));
  }else{
   const center=design===2, x=center?600:82,anchor=center?'middle':'start';
   const top=Math.min(.065*H,106),ln=H<1300?76:90;
   if(center){
    logos(600,top,ln);type(label,600,H*.23,27,dark,'bold',822,'middle',185);
   }else{
    const occupied=logos(x+(inverse?24:0),top,ln,'start',inverse);
    type(label,1114,top+ln*.66,27,fg,'bold',Math.min(520,940-occupied),'end',126);
    rule(x,top+ln*1.55,1116,top+ln*1.55,fg,1.6,.4);
   }
   const tall=H>=1340;
   const count=tall&&!portrait&&!center?3:2;
   const area=center?995:1004;
   const pos=H*(center ? .37:tall ? .351:.343);
   const size=Math.min(H*(count===3 ? .097:.112),center?156:162);
   headline(x,pos,area,size,count,1.04,center?'serif':'bold',inverse?'script':center?'serif':'bold',fg,accent,anchor);
   const sub=H*(center ? .535:count===3 ? .575:.514);
   type(d.theme,x,sub,Math.min(45,H*.038),secondary,'body',center?969:996,anchor,-8);
   if(portrait){
    const widePhoto=H>=1120;
    const pw=widePhoto?Math.min(513,H*.34):280;
    photo(1115-pw,sub+H*.043,pw,H*.856-sub-H*.043,24);
   }
   const restWidth=portrait?507:design===1?525:design===2?589:750;
   if(inverse&&(d.speaker||info)){
    defs+='<linearGradient id="shade"><stop stop-color="'+dark+'"/><stop offset=".67" stop-color="'+dark+'" stop-opacity=".93"/><stop offset="1" stop-color="'+dark+'" stop-opacity="0"/></linearGradient>';
    box(0,H*.612,portrait?603:1034,H*.251,'url(#shade)');
   }
   const infoX=center&&!portrait?1118:82;
   const infoAlign=center&&!portrait?'end':'start';
   if(d.speaker)type(d.speaker,infoX,H*.681,40,fg,'bold',restWidth,infoAlign);
   const meta=!!d.date||d.place;
   if(meta){
    rule(infoX,H*.728,infoX+(infoAlign==='end'?-79:79),H*.728,accent,6);
    type(date||d.place,infoX,H*.78,40,fg,'bold',restWidth,infoAlign);
    if(date)type(d.place,infoX,H*.822,34,secondary,'body',restWidth,infoAlign);
   }
   if(!center)box(0,H*.863,W,H*.137,inverse?dark:mainColor);
   const footer=center?dark:white;
   const s=Math.min(180,H*.116);
   type('@kspm_gi_unidayan',82,H*.943,32,footer,'bold',455,'start');
   type('@kspm_unidayan',d.qr?1080-s:1117,H*.943,32,footer,'body',417,'end');
   if(d.qr)put(qrArt(d.qr,1122-s,H*.931-s*.5,s));
  }
 }
 box(0,0,W,H,white);
 if(bg)bgImage();
 if(design>=3){if(d.kind==='cert')warmCert();else warmCampaign()}
 else if(d.kind==='cert')cert();else campaign();
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'mm" height="'+h+'mm" viewBox="0 0 1200 '+H+'"><defs>'+defs+'</defs>'+out+'</svg>';
}
