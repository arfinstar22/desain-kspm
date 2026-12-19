'use strict';
// Only a project URL and publishable key belong here. Never use a service role key.
const CLOUD={url:'https://pxbbmndhvefxadlvpfnp.supabase.co',key:'sb_publishable_xbi1u0lrpq8tGUEFv3IOFA_o4_T3njB'};
let session=null;
const cache=new Map();
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[x]));
const reader=file=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)});
const dateText=d=>d?new Date(d+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'';
async function api(path,method='GET',body,token=session?.token){
  if(!CLOUD.url||!CLOUD.key)throw Error('Koneksi organisasi belum diaktifkan.');
  const headers={apikey:CLOUD.key};
  if(token)headers.Authorization='Bearer '+token;
  if(['POST','PATCH','PUT'].includes(method))headers['Content-Type']=body instanceof Blob?body.type:'application/json';
  const r=await fetch(CLOUD.url+path,{method,headers,cache:'no-store',signal:AbortSignal.timeout(25000),body:body instanceof Blob?body:JSON.stringify(body)});
  if(!r.ok&&r.status===429)throw Error('Batas permintaan tercapai. Tunggu sebelum mencoba lagi.');
  if(!r.ok&&path.startsWith('/auth/v1/otp'))throw Error('Tautan gagal dikirim. Gunakan email yang terdaftar atau hubungi admin.');
  if(!r.ok&&path.startsWith('/auth/v1/token'))throw Error('Email atau kata sandi belum cocok. Gunakan tautan masuk untuk aktivasi pertama.');
  if(!r.ok)throw Error(r.status===401?'Periksa email dan kata sandi atau masuk kembali.':'Akses ditolak atau operasi gagal ('+r.status+').');
  if(r.headers.get('Content-Type')?.startsWith('image/'))return reader(await r.blob());
  const raw=await r.text();return raw?JSON.parse(raw):null;
}
const rest='/rest/v1/',bucket='/storage/v1/object/studio-private/';
async function signin(email,password){
  const user=await api('/auth/v1/token?grant_type=password','POST',{email,password});
  return openTeam(user);
}
async function openTeam(user){
  const [profile]=await api(rest+'studio_roles?select=role&user_id=eq.'+user.user.id,'GET',undefined,user.access_token);
  if(!profile)throw Error('Akun belum terdaftar sebagai pengurus.');
  const rows=isAdmin(profile)?await api(rest+'studio_items?select=*','GET',undefined,user.access_token):[];
  const auth={id:user.user.id,until:1000*(user.expires_at||JSON.parse(atob(user.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).exp),role:profile.role,token:user.access_token,email:user.user.email};
  try{
    const next=[];
    for(const row of rows){
      const item={...row.payload,id:row.id,type:row.kind};
      if(item.paths)for(const field of ['photo','extra','bg','src']){
        if(item.paths[field])item[field]=await api(bucket+item.paths[field],'GET',undefined,auth.token);
      }
      next.push(item);
    }
    if(!(auth.until>Date.now()))throw Error('Sesi kedaluwarsa.');
    session=auth;clearTimeout(expiry);
    expiry=setTimeout(lock,auth.until-Date.now());
    cache.clear();for(const x of next)cache.set(x.id,x);
  }catch(e){session=null;throw e}
}
let expiry;
const isAdmin=account=>['admin','owner'].includes(account?.role);
const canEdit=()=>isAdmin(session)&&session.until>Date.now();
function clearSession(){
 clearTimeout(expiry);session=null;cache.clear();
}
function lock(){
 clearSession();
 history.replaceState(null,'',location.pathname+'#settings');
 location.reload();
}
async function checkAdmin(){
 const current=session;
 if(!canEdit())return false;
 try{
  const [profile]=await api(rest+'studio_roles?select=role&user_id=eq.'+current.id);
  if(current!==session)return false;
  if(isAdmin(profile)&&canEdit())return true;
 }catch{}
 if(current===session)lock();
 return false;
}

async function cleanFiles(paths={},keep={}){
  for(const path of Object.values(paths)){
    if(!/^[0-9a-f-]{36}\.webp$/.test(path)||Object.values(keep).includes(path))continue;
    try{await api(bucket+path,'DELETE')}catch{tell('Periksa berkas lama di penyimpanan Supabase.')}
  }
}
async function put(item){
  if(!canEdit())throw Error('Hanya admin yang boleh mengubah data tim.');
  item={...item,id:item.id||crypto.randomUUID(),updated:Date.now()};
  {
    const previous=cache.get(item.id);
    const payload={...item,paths:{}};
    const uploaded={};
    try{
    for(const field of ['photo','extra','bg','src']){
      if(!item[field])continue;
      // Intake portraits are bounded JPEGs stored atomically with their row.
      if(field==='photo'&&item.type==='members'&&item[field].startsWith('data:image/jpeg;base64,'))continue;
      if(previous?.paths?.[field]&&item[field]===previous[field]){
        payload.paths[field]=previous.paths[field];delete payload[field];continue;
      }
      const key=crypto.randomUUID()+'.webp';
      const binary=Uint8Array.from(atob(item[field].split(',')[1]),x=>x.charCodeAt(0));
      await api(bucket+key,'POST',new Blob([binary],{type:'image/webp'}));
      uploaded[field]=payload.paths[field]=key;delete payload[field];
    }
    }catch(err){await cleanFiles(uploaded);throw err}
    await api(rest+'rpc/studio_save','POST',{item_id:item.id,item_kind:item.type,item_payload:payload});
    item.paths=payload.paths;
    await cleanFiles(previous?.paths,item.paths);
  }
  cache.set(item.id,item);
  return item;
}
async function drop(id){
  if(!canEdit())throw Error('Tidak ada izin.');
  await api(rest+'studio_items?id=eq.'+id,'DELETE');await cleanFiles(cache.get(id)?.paths);
  cache.delete(id);
}
const records=type=>[...cache.values()].filter(x=>x.type===type).sort((a,b)=>b.updated-a.updated);
// Supabase redirects the email link back to the static site. Consume the fragment once.
async function startWorkspace(){
  const hash=new URLSearchParams(location.hash.slice(1));
  if(!hash.has('access_token')&&!hash.has('error')&&!hash.has('error_code')){
    return;
  }
  history.replaceState(null,'',location.pathname+'#settings');
  try{
    const token=hash.get('access_token');
    if(!token)throw Error('Tautan tidak berlaku atau kedaluwarsa. Minta tautan baru.');
    const user=await api('/auth/v1/user','GET',undefined,token);
    if(!user.email_confirmed_at)throw Error('Email belum terverifikasi.');
    await openTeam({access_token:token,user});
    tell('Berhasil masuk. Anda dapat membuat kata sandi untuk login berikutnya.');
  }catch(err){clearSession();throw err}
}

async function syncMembers(){
 const current=session;
 if(!canEdit())return;
 const rows=await api(rest+'studio_items?kind=eq.members&select=id,payload');
 const next=await Promise.all(rows.map(async row=>{
  const member={...row.payload,id:row.id,type:'members'};
  const path=member.paths?.photo,old=cache.get(member.id);
  if(path)member.photo=old?.paths?.photo===path?old.photo:await api(bucket+path,'GET',undefined,current.token);
  return member;
 }));
 if(current!==session||!canEdit())return;
 for(const p of records('members'))cache.delete(p.id);
 for(const p of next)cache.set(p.id,p);
}
