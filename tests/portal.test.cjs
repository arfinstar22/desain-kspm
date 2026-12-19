const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const src=readFileSync(__dirname+'/../portal.js','utf8');
const portal=vm.runInNewContext(src+';({structure,face,person})',{
 esc:s=>String(s).replaceAll('<','&lt;'),icon:()=>''
});
test('published cards expose only public fields and use initials by default',()=>{
 const member={index:3,name:'Nama Pengurus',study:'Akuntansi',npm:'privateNumber',photo:'privateFile',job:'Ketua Umum'};
 const html=portal.person(member);
 assert.match(html,/data-person="3"/);
 assert.match(html,/Akuntansi/);
 assert.doesNotMatch(html,/privateNumber|privateFile/);
 assert.equal(portal.face(member),'NP');
 assert.match(portal.face({...member,portrait:'approvedThumbnail'}),/src="approvedThumbnail"/);
});
test('one branch per division, chief first, every member clickable',()=>{
 const rows=[{job:'Anggota',division:'KOMINFO'},{job:'Ketua Umum'},{job:'Ketua Kominfo',division:'Kominfo'}].map((p,index)=>({...p,index,name:'Pengurus '+index}));
 const tree=portal.structure(rows);
 assert.equal(tree.match(/class="teamBox"/g).length,1);
 assert.deepEqual([...tree.matchAll(/data-person="(\d+)"/g)].map(m=>m[1]),['1','2','0']);
});
