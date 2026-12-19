'use strict';
// Only a project URL and publishable key belong here. Never use a service role key.
const CLOUD={url:'https://pxbbmndhvefxadlvpfnp.supabase.co',key:'sb_publishable_xbi1u0lrpq8tGUEFv3IOFA_o4_T3njB'};
let session=null;
const cache=new Map();
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[x]));
const reader=file=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)});
const dateText=d=>d?new Date(d+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'';
async function api(path,method='GET',body,token){
 const current=session;
 if(token!==undefined||!current)return request(path,method,body,token);
 await ensureFresh(current);
 if(current!==session)throw Error('Sesi berubah.');
 const activeToken=current.token;
 try{return await request(path,method,body,activeToken)}
 catch(err){
  if(err.status!==401||current!==session)throw err;
  await ensureFresh(current,activeToken);
  if(current!==session)throw Error('Sesi berubah.');
  return request(path,method,body,current.token);
 }
}
async function request(path,method,body,token){
  if(!CLOUD.url||!CLOUD.key)throw Error('Koneksi organisasi belum diaktifkan.');
  const headers={apikey:CLOUD.key};
  if(token)headers.Authorization='Bearer '+token;
  if(['POST','PATCH','PUT'].includes(method))headers['Content-Type']=body instanceof Blob?body.type:'application/json';
  const r=await fetch(CLOUD.url+path,{method,headers,cache:'no-store',signal:AbortSignal.timeout(25000),body:body instanceof Blob?body:JSON.stringify(body)});
  if(!r.ok&&r.status===429)throw Error('Batas permintaan tercapai. Tunggu sebelum mencoba lagi.');
  if(!r.ok&&path.startsWith('/auth/v1/otp'))throw Error('Tautan gagal dikirim. Gunakan email yang terdaftar atau hubungi admin.');
  if(!r.ok&&path.startsWith('/auth/v1/token?grant_type=password'))throw Error('Email atau kata sandi belum cocok. Gunakan tautan masuk untuk aktivasi pertama.');
  if(!r.ok)throw Object.assign(Error(r.status===401?'Periksa email dan kata sandi atau masuk kembali.':'Akses ditolak atau operasi gagal ('+r.status+').'),{status:r.status});
  if(r.headers.get('Content-Type')?.startsWith('image/'))return reader(await r.blob());
  const raw=await r.text();return raw?JSON.parse(raw):null;
}
const rest='/rest/v1/',bucket='/storage/v1/object/studio-private/';
const authKey='kspm.pxbbmndhvefxadlvpfnp.session.v1';
const rememberKey=authKey+'.remember';
const isAdmin=account=>['admin','owner'].includes(account?.role);
const canEdit=()=>isAdmin(session)&&session.until>Date.now();
let expiry;

function preference(){
 try{return localStorage.getItem(rememberKey)!=='no'}catch{return false}
}
function rememberChoice(value){
 try{localStorage.setItem(rememberKey,value?'yes':'no')}catch{}
}
function readAuth(){
 try{
  const data=JSON.parse(localStorage.getItem(authKey));
  if(data&&typeof data.sid==='string'&&typeof data.token==='string'&&typeof data.refresh==='string'&&Number.isFinite(data.until)){
   return {sid:data.sid,token:data.token,refresh:data.refresh,until:data.until,remember:true};
  }
 }catch{}
 return null;
}
function forget(auth){
 if(auth?.remember&&readAuth()?.sid===auth.sid)localStorage.removeItem(authKey);
}
function persist(auth){
 if(!auth.remember)return;
 const {sid,token,refresh,until}=auth;
 try{localStorage.setItem(authKey,JSON.stringify({sid,token,refresh,until}))}
 catch{
  forget(auth);auth.remember=false;
  tell('Browser tidak dapat menyimpan sesi. Login hanya berlaku di halaman ini.');
 }
}
function credentials(data){
 const token=data.access_token,refresh=data.refresh_token;
 if(!token||!refresh)throw Error('Sesi tidak lengkap. Silakan masuk kembali.');
 const until=1000*(Number(data.expires_at)||Number(JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).exp));
 if(!Number.isFinite(until))throw Error('Sesi tidak valid.');
 return {token,refresh,until};
}
function clearSession(){
 const old=session;
 clearTimeout(expiry);session=null;cache.clear();
 forget(old);
}
function lock(){
 clearSession();
 history.replaceState(null,'',location.pathname+'#settings');
 location.reload();
}
async function signout(){
 const token=session?.token;
 clearSession();
 if(token)await api('/auth/v1/logout?scope=local','POST',undefined,token);
}
function schedule(auth,retry=false){
 if(auth!==session)return;
 clearTimeout(expiry);
 const delay=retry?15000:Math.max(1000,auth.until-Date.now()-60000);
 expiry=setTimeout(()=>{
  if(!document.hidden&&session===auth)ensureFresh(auth).catch(()=>schedule(auth,true));
 },delay);
}
function ended(auth){
 if(session===auth)lock();else forget(auth);
 throw Error('Sesi berakhir. Silakan masuk kembali.');
}
function requireCurrent(auth){
 if(auth.remember&&readAuth()?.sid!==auth.sid)ended(auth);
}
// Share a rotation across requests and serialize refreshes across browser tabs.
async function ensureFresh(auth,failedToken){
 requireCurrent(auth);
 if(auth.until>Date.now()+60000&&failedToken!==auth.token)return;
 if(auth.renewing)return auth.renewing;
 async function rotate(){
  if(auth.remember){
   const latest=readAuth();
   if(latest?.sid!==auth.sid)ended(auth);
   if(latest.token!==auth.token)Object.assign(auth,latest);
  }
  if(auth.until<=Date.now()+60000||auth.token===failedToken){
   let data;
   try{
    data=await api('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:auth.refresh},null);
   }catch(err){
    if([400,401,403].includes(err.status))ended(auth);
    throw err;
   }
   requireCurrent(auth);
   if(auth.id&&data.user?.id!==auth.id)ended(auth);
   Object.assign(auth,credentials(data));
   persist(auth);
  }
  schedule(auth);
 }
 auth.renewing=auth.remember&&navigator.locks?navigator.locks.request(authKey,rotate):rotate();
 try{await auth.renewing}finally{delete auth.renewing}
}

async function signin(email,password,remember=true){
 const data=await api('/auth/v1/token?grant_type=password','POST',{email,password},null);
 await openTeam({...credentials(data),sid:crypto.randomUUID(),remember},data.user);
}
async function openTeam(auth,user){
 const restoring=!user;
 if(restoring){
  await ensureFresh(auth);
  try{user=await api('/auth/v1/user','GET',undefined,auth.token)}
  catch(err){
   if(![401,403].includes(err.status))throw err;
   await ensureFresh(auth,auth.token);
   user=await api('/auth/v1/user','GET',undefined,auth.token);
  }
 }
 if(!user?.id||!user.email_confirmed_at){forget(auth);throw Error('Email belum terverifikasi.')}
 const [profile]=await api(rest+'studio_roles?select=role&user_id=eq.'+encodeURIComponent(user.id),'GET',undefined,auth.token);
 if(!profile){forget(auth);throw Error('Akun belum terdaftar sebagai pengurus.')}
 Object.assign(auth,{id:user.id,role:profile.role,email:user.email});
 const rows=isAdmin(profile)?await api(rest+'studio_items?select=*','GET',undefined,auth.token):[];
 const next=[];
 for(const row of rows){
  const item={...row.payload,id:row.id,type:row.kind};
  if(item.paths)for(const field of ['photo','extra','bg','src']){
   if(item.paths[field])item[field]=await api(bucket+item.paths[field],'GET',undefined,auth.token);
  }
  next.push(item);
 }
 if(auth.until<=Date.now())throw Error('Sesi kedaluwarsa.');
 if(restoring)requireCurrent(auth);
 else if(auth.remember)persist(auth);
 else forget(readAuth());
 session=auth;cache.clear();for(const x of next)cache.set(x.id,x);
 schedule(auth);
}
async function checkAdmin(){
 const current=session;
 if(!isAdmin(current))return false;
 const [profile]=await api(rest+'studio_roles?select=role&user_id=eq.'+encodeURIComponent(current.id));
 if(current!==session)return false;
 if(isAdmin(profile)&&canEdit())return true;
 lock();return false;
}

async function resumeSession(){
 const current=session;
 if(!current||document.hidden)return;
 try{
  await ensureFresh(current);
  if(current!==session)return;
  schedule(current);
  if(isAdmin(current))await checkAdmin();
 }catch{
  schedule(current,true);
  if(current===session)tell('Sesi belum bisa diperiksa. Periksa koneksi dan coba kembali.');
 }
}
window.addEventListener('storage',e=>{
 if(session?.remember&&(e.key===authKey||e.key===null)){
  const saved=readAuth();
  if(saved?.sid!==session.sid){lock();return}
  Object.assign(session,saved);schedule(session);
 }
});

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
// Consume email credentials before rendering a route. Restore only server-verified accounts.
async function startWorkspace(){
 const hash=new URLSearchParams(location.hash.slice(1));
 if(hash.has('access_token')||hash.has('error')||hash.has('error_code')){
  history.replaceState(null,'',location.pathname+'#settings');
  if(!hash.has('access_token'))throw Error('Tautan tidak berlaku atau kedaluwarsa. Minta tautan baru.');
  const auth={...credentials(Object.fromEntries(hash)),sid:crypto.randomUUID(),remember:preference()};
  const user=await api('/auth/v1/user','GET',undefined,auth.token);
  await openTeam(auth,user);
  tell('Berhasil masuk. Anda dapat membuat kata sandi untuk login berikutnya.');
  return;
 }
 const stored=readAuth();
 if(!stored)return;
 try{await openTeam(stored)}
 catch(err){
  if([401,403].includes(err.status))forget(stored);
  if(readAuth())throw Error('Sesi belum dapat dipulihkan. Periksa koneksi dan muat ulang halaman.');
  throw err;
 }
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
