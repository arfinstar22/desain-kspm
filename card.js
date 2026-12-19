'use strict';
const FRAME={x:292,y:430,w:552,h:736};
function identity(c,o){
 const {job,name,photo,panX=0,panY=0,zoom=1,bg='red',clear=false}=o;
 const {x,y,w,h}=FRAME;
 c.save();
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const gradient=(x1,y1,x2,y2,...stops)=>{let g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach((clr,i)=>g.addColorStop(i/(stops.length-1),clr));return g};
 c.setTransform(c.canvas.width/1000,0,0,c.canvas.height/1700,0,0);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(!clear){
   const color=bg==='grey'?gradient(x,y,x+w,y+h,'#f4f4f4','#d0d2d5'):bg==='blue'?gradient(x,y,x+w,y+h,'#21488b','#245dab'):bg==='white'?'#fff':gradient(x,y,x+w,y+h,'#af0210','#cf1319','#bf0411');
   box(x,y,w,h,color);
   if(photo){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    const scale=Math.max(w/photo.width,h/photo.height)*zoom,ww=scale*photo.width,hh=scale*photo.height;
    c.drawImage(photo,x+(w-ww)/2+panX,y+(h-hh)/2+panY,ww,hh);c.restore();
   }
 }
 function type(t,xc,yc,size,maxW,track,sw){
   if(!t)return;
   c.save();c.textAlign='center';c.textBaseline='alphabetic';
   c.font='700 '+size+'px Montserrat,Arial,sans-serif';
   c.letterSpacing=track+'px';
   const sample=c.measureText(t),cap=c.measureText('H');
   const k=Math.min(1,maxW/(sample.width+sw+2));
   c.translate(xc,yc);c.scale(k,Math.max(k,.68));
   const bx=(sample.actualBoundingBoxLeft-sample.actualBoundingBoxRight)/2;
   const by=(cap.actualBoundingBoxAscent-cap.actualBoundingBoxDescent)/2;
   c.fillStyle='#fff';c.fillText(t,bx,by);
   if(sw>0){c.strokeStyle='#fff';c.lineWidth=sw;c.lineJoin='round';c.strokeText(t,bx,by)}
   c.restore();
 }
 function split(t,n){
  t=(t||'').trim().replace(/\s+/g,' ').toUpperCase();
  if(t.length<n || !t.includes(' '))return [t];
  const words=t.split(' ');let idx=1,best=Infinity;
  c.save();c.font='700 48px Montserrat,Arial,sans-serif';
  for(let i=1;i<words.length;i++){
   let diff=Math.abs(c.measureText(words.slice(0,i).join(' ')).width-c.measureText(words.slice(i).join(' ')).width);
   if(diff<best){best=diff;idx=i}
  }
  c.restore();return [words.slice(0,idx).join(' '),words.slice(idx).join(' ')]
 }
 const names=split(name,22),jobs=split(job,23);
 if(names.length===1)type(names[0],500,1261,77,685,-1,2.2);
 else {type(names[0],500,1229,54,690,.1,1.2);type(names[1],500,1294,54,690,.1,1.2)}
 c.translate(224,816);c.rotate(-Math.PI/2);
 if(jobs.length===1)type(jobs[0],0,0,52,526,jobs[0].length>13?2:6,1.2);
 else{type(jobs[0],0,-24,36,520,1.7,.6);type(jobs[1],0,24,36,520,1.7,.6)}
 c.restore()
}

function drawCardLogos(ctx,images){
 if(!images)return; // Original four marks are already in the print frame.
 ctx.save();
 ctx.setTransform(ctx.canvas.width/1000,0,0,ctx.canvas.height/1700,0,0);
 ctx.fillStyle='#fff';
 ctx.fillRect(230,102,540,114);
 if(images.length){
  const ratios=images.map(i=>i.width/i.height);
  const units=ratios.reduce((a,b)=>a+b,0)+.26*(images.length-1);
  const h=Math.min(104,580/units);
  let x=500-h*units/2;
  images.forEach((im,i)=>{
   ctx.drawImage(im,x,159-h/2,h*ratios[i],h);
   x+=h*(ratios[i]+.26);
  });
 }
 ctx.restore();
}
