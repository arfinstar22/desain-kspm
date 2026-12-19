'use strict';
function download(blob,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download=name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
function png(c){return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('Gagal membuat PNG.'))))}
const utf=new TextEncoder(), decode=a=>new TextDecoder().decode(a);
function numbers(...args){
  let out=[];
  for(let n of args)out.push(n&255,n>>>8&255);
  return new Uint8Array(out);
}
const dword=n=>numbers(n,n>>>16);
const crcTable=Array.from({length:256},(_,i)=>{
  for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0);
  return i;
});
// ZIP store. PNG and PDF payloads are already compressed.
async function zip(entries){
  let data=[],dir=[],pos=0;
  for(const [name,file] of entries){
    let bytes=new Uint8Array(await file.arrayBuffer()),crc=-1;
    for(let b of bytes)crc=(crc>>>8)^crcTable[(crc^b)&255];
    const n=utf.encode(name),h=[numbers(20,2048,0,0,33),dword(~crc),dword(bytes.length),dword(bytes.length),numbers(n.length,0)];
    data.push(dword(0x04034b50),...h,n,file);
    dir.push(dword(0x02014b50),numbers(20),...h,numbers(0,0,0,0,0),dword(pos),n);
    pos+=30+n.length+file.size;
  }
  let index=new Blob(dir);
  return new Blob([...data,index,dword(0x06054b50),numbers(0,0,entries.length,entries.length),dword(index.size),dword(pos),numbers(0)],{type:'application/zip'});
}
async function xlsx(file){
  let buf=await file.arrayBuffer(),view=new DataView(buf),u16=p=>view.getUint16(p,true),u32=p=>view.getUint32(p,true);
  let end=buf.byteLength-22;
  while(end>0 && u32(end)!==0x06054b50)end--;
  if(!end)throw Error('Berkas Excel tidak valid.');
  let files=new Map();
  for(let i=0,p=u32(end+16);i<u16(end+10);i++){
    if(u32(p)!==0x02014b50)throw Error('Struktur Excel tidak dikenal.');
    files.set(decode(buf.slice(p+46,p+46+u16(p+28))),p);
    p+=46+u16(p+28)+u16(p+30)+u16(p+32);
  }
  async function xml(key){
    let p=files.get(key);
    if(p===undefined)throw Error('Lembar Excel tidak ditemukan.');
    let start=u32(p+42); start+=30+u16(start+26)+u16(start+28);
    let blob=new Blob([buf.slice(start,start+u32(p+20))]);
    if(u32(p+24)>12000000)throw Error('Lembar terlalu besar.');
    let stream=blob.stream();
    if(u16(p+10)===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
    let reader=stream.getReader(),total=0,parts=[];
    while(true){const {done,value}=await reader.read();if(done)break;
      if((total+=value.length)>12000000){await reader.cancel();throw Error('Lembar terlalu besar.')}
      parts.push(value);
    }
    return new DOMParser().parseFromString(await new Blob(parts).text(),'application/xml');
  }
  let strings=files.has('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).querySelectorAll('si')].map(s=>s.textContent):[];
  const sheet=await xml([...files.keys()].filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort()[0]);
  return [...sheet.querySelectorAll('row')].map(r=>{
    let row=[];
    r.querySelectorAll('c').forEach(c=>{
      let idx=0;
      for(let ch of (c.getAttribute('r')||'').replace(/\d/g,''))idx=26*idx+ch.charCodeAt(0)-64;
      let raw=c.querySelector('v')?.textContent||'',kind=c.getAttribute('t');
      row[idx-1]=kind==='s'?strings[Number(raw)]:kind==='inlineStr'?c.textContent:raw;
    });
    return row;
  });
}
function csv(s){
  const header=s.split(/\r?\n/)[0];
  const sep=header.includes('\t')?'\t':header.includes(';')?';':',';
  let rows=[],r=[],v='',quoted=false;
  for(let i=0;i<=s.length;i++){
    let ch=s[i]??'\n';
    if(ch==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++}else quoted=!quoted}
    else if(!quoted && (ch===sep||ch==='\n')){r.push(v.trim());v='';if(ch==='\n'){rows.push(r);r=[]}}
    else v+=ch;
  }
  return rows;
}
async function people(file){
  if(!file||file.size>8000000)throw Error('Pilih CSV atau XLSX hingga 8 MB.');
  const rows=/\.xlsx$/i.test(file.name)?await xlsx(file):csv(await file.text());
  const heads=(rows.shift()||[]).map(v=>String(v).trim().toLowerCase());
  const col=(...keys)=>heads.findIndex(k=>keys.includes(k));
  let n=col('nama','nama lengkap','name'),j=col('jabatan','peran','role'),f=col('foto','file'),m=col('npm'),d=col('divisi'),s=col('prodi','program studi','jurusan');
  if(n<0)throw Error('Baris pertama harus berisi judul kolom Nama.');
  return rows.filter(r=>r.some(v=>v?.trim())).map(r=>({name:r[n]?.trim()||'',job:r[j]?.trim()||'',photoName:r[f]?.trim()||'',npm:r[m]?.trim()||'',division:r[d]||'',study:r[s]?.trim()||''}));
}
// A single high-resolution JPEG per page, with physical PDF dimensions in mm.
async function jpeg(c){
  return new Promise((ok,no)=>c.toBlob(b=>b?ok({blob:b,w:c.width,h:c.height}):no(Error('Gagal membuat PDF.')),'image/jpeg',.96))
}
function pdf(images,width,height){
  let parts=[],offset=[0],length=0;
  function push(chunk){parts.push(chunk);length+=typeof chunk==='string'?chunk.length:chunk.size}
  function obj(n,body){offset[n]=length;push(n+' 0 obj\n');body.forEach(push);push('\nendobj\n')}
  push('%PDF-1.4\n');
  obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);
  obj(2,['<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);
  const size=(width*72/25.4).toFixed(3)+' '+(height*72/25.4).toFixed(3);
  images.forEach(({blob,w,h},i)=>{
    const id=3+i*3,cmd='q '+size.split(' ')[0]+' 0 0 '+size.split(' ')[1]+' 0 0 cm /Pic Do Q';
    obj(id,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+size+'] /Resources << /XObject << /Pic '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>']);
    obj(id+1,['<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+blob.size+' >>\nstream\n',blob,'\nendstream']);
    obj(id+2,['<< /Length '+cmd.length+' >>\nstream\n'+cmd+'\nendstream']);
  });
  const cross=length;
  push('xref\n0 '+offset.length+'\n0000000000 65535 f \n');
  for(let n of offset.slice(1))push(String(n).padStart(10,'0')+' 00000 n \n');
  push('trailer\n<< /Size '+offset.length+' /Root 1 0 R >>\nstartxref\n'+cross+'\n%%EOF');
  return new Blob(parts,{type:'application/pdf'});
}
