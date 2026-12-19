const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const read=name=>readFileSync(__dirname+'/../'+name+'.js','utf8');
const design=read('design'),admin=read('admin');
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const {serial,certificateRow}=vm.runInNewContext(
 part(design,'const certificatePrefix','function qrArt')+
 part(admin,'function certificateRow','async function register')+
 '({serial,certificateRow})',
 {Date:class extends Date{constructor(){super('2026-12-18T16:01:00Z')}}});
const data={name:'Uji',job:'Peserta',title:'Kegiatan',prefix:'KSPM-',date:'2026-01-08',start:'1'};
test('legacy prefix, date and single issuance',()=>{
 assert.equal(certificateRow(data).number,'KSPM GI UND/20260108/0001');
});
test('bulk preview and registration agree across digit boundaries',()=>{
 const first={...data,prefix:'KSPM GI UND',start:'9999'};
 const number=serial(first,1);
 assert.equal(number,'KSPM GI UND/20260108/10000');
 assert.equal(certificateRow({...first,number}).number,number);
});
test('undated preview uses WITA but issuance requires the event date',()=>{
 const draft={...data,date:''};
 assert.equal(serial(draft),'KSPM GI UND/20261219/0001');
 assert.throws(()=>certificateRow(draft),/tanggal kegiatan/);
});
