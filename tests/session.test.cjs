// Run with node --test tests/session.test.cjs. No live credentials or network.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const code=readFileSync(__dirname+'/../cloud.js','utf8');
function fixture(){
 const db=new Map(),localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
 const user={id:'mock',email:'example@example.invalid',email_confirmed_at:'verified'};
 const server={role:'owner',refreshes:0,logouts:0,items:0,now:Date.now(),rejected:0};
 let queue=Promise.resolve();
 const locks={request(_,fn){const work=queue.then(fn);queue=work.catch(()=>{});return work}};
 const pair=()=>({user,access_token:'access'+server.refreshes,refresh_token:'renew'+server.refreshes,expires_at:Math.floor(server.now/1000)+3600});
 async function fetch(url,{headers,body}){
  const reply=(value,status=200)=>new Response(JSON.stringify(value),{status});
  if(server.offline)throw Error('offline');
  if(url.includes('grant_type=password'))return reply(pair());
  if(url.includes('grant_type=refresh_token')){
   if(server.rejected)return reply({},server.rejected);
   assert.equal(JSON.parse(body).refresh_token,pair().refresh_token);
   server.refreshes++;return reply(pair());
  }
  if(headers.Authorization!=='Bearer '+pair().access_token)return reply({},401);
  if(url.includes('/auth/v1/user'))return reply(user);
  if(url.includes('/auth/v1/logout?scope=local')){server.logouts++;return reply({})}
  if(url.includes('/studio_roles?'))return reply(server.role?[{role:server.role}]:[]);
  if(url.includes('/studio_items?')){server.items++;return reply([{id:'one',kind:'members',payload:{name:'Example'}}])}
  throw Error('Unexpected endpoint');
 }
 function tab(hash=''){
  const events={},location={hash,pathname:'/desain-kspm/',reload(){this.reloaded=true}};
  const context={fetch,localStorage,location,URLSearchParams,crypto,Blob,AbortSignal,atob,
   Date:{now:()=>server.now},history:{replaceState(){location.hash=''}},navigator:{locks},
   window:{addEventListener:(event,fn)=>events[event]=fn},document:{hidden:false},
   setTimeout:fn=>events.timer=fn,clearTimeout:()=>{},tell:()=>{}};
  const app=vm.runInNewContext(code+';({startWorkspace,signin,signout,checkAdmin,readAuth,authKey,canEdit,rememberChoice,records})',context);
  return {...app,events,location,login:(remember=true)=>app.signin(user.email,'mock-input',remember)};
 }
 return {tab,server,db};
}
test('reload checks current role and never trusts a cached role',async()=>{
 const {tab,server,db}=fixture(),a=tab();
 await a.login();
 const stored=JSON.parse(db.get(a.authKey));
 assert.deepEqual(Object.keys(stored).sort(),['refresh','sid','token','until']);
 const b=tab();await b.startWorkspace();assert.equal(b.canEdit(),true);
 assert.equal(b.records('members').length,1);
 server.role='member';
 db.set(a.authKey,JSON.stringify({...stored,role:'owner'}));
 const c=tab();await c.startWorkspace();assert.equal(c.canEdit(),false);
 assert.equal(server.items,2);
 server.role=null;
 await assert.rejects(tab().startWorkspace());assert.equal(a.readAuth(),null);
});
test('two tabs renew once and logout clears the other tab',async()=>{
 const {tab,server}=fixture(),a=tab(),b=tab();
 await a.login();await b.startWorkspace();server.now+=3601000;
 await Promise.all([a.checkAdmin(),a.checkAdmin(),b.checkAdmin()]);
 assert.equal(server.refreshes,1);assert.equal(a.readAuth().refresh,'renew1');
 await a.signout();b.events.storage({key:a.authKey});
 assert.equal(b.canEdit(),false);assert.equal(b.records('members').length,0);
 assert.equal(server.logouts,1);assert.equal(a.readAuth(),null);
 const c=tab();await c.startWorkspace();assert.equal(c.canEdit(),false);
});
test('expired saved token rotates on reopen, network failure keeps it, invalid refresh clears it',async()=>{
 const {tab,server}=fixture(),a=tab();await a.login();server.now+=4000000;
 server.offline=true;await assert.rejects(tab().startWorkspace());assert.ok(a.readAuth());
 server.offline=false;const b=tab();await b.startWorkspace();
 assert.equal(b.canEdit(),true);assert.equal(server.refreshes,1);
 server.rejected=400;server.now+=4000000;
 await assert.rejects(tab().startWorkspace());assert.equal(b.readAuth(),null);
});
test('opt-out leaves no session on disk',async()=>{
 const {tab}=fixture(),a=tab();await a.login(false);
 assert.equal(a.canEdit(),true);assert.equal(a.readAuth(),null);
 const b=tab();await b.startWorkspace();assert.equal(b.canEdit(),false);
});
test('email login clears the URL and survives refresh',async()=>{
 const {tab,server}=fixture(),a=tab('#access_token=access0&refresh_token=renew0&expires_at='+Math.floor(server.now/1000+3600));
 await a.startWorkspace();assert.equal(a.location.hash,'');assert.ok(a.readAuth());
 const b=tab();await b.startWorkspace();assert.equal(b.canEdit(),true);
});
test('a late refresh cannot restore credentials after logout',async()=>{
 const {tab,server}=fixture(),a=tab();await a.login();server.now+=3601000;
 const job=a.checkAdmin();await a.signout();await assert.rejects(job);
 assert.equal(a.readAuth(),null);assert.equal(a.canEdit(),false);
});
test('timer renews before expiry, revoked admin is locked out',async()=>{
 const {tab,server}=fixture(),a=tab();await a.login();
 server.now+=3550000;
 a.events.timer();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(server.refreshes,1);
 assert.equal(a.readAuth().token,'access1');
 server.role='member';assert.equal(await a.checkAdmin(),false);
 assert.equal(a.canEdit(),false);assert.equal(a.readAuth(),null);
});
