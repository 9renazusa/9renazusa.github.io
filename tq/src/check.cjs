// node tq/src/check.cjs で、公開するファイルを直接検証する。外部ライブラリ不要。
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const html=read('index.html');
const script=html.split('<script>{')[1].split('}</script>')[0];
new vm.Script('{'+script+'}');
const memory=new Map();
let blocked=false;
const localStorage={
  getItem:k=>memory.get(k)??null,
  setItem:(k,v)=>{if(blocked)throw Error('full');memory.set(k,v)},
  removeItem:k=>memory.delete(k)
};
const {Q,shi,kan,no,unn,make,nichiun,jikkuri}=vm.runInNewContext([
  read('records.js'),read('nichiun.js'),read('jikkuri.js'),
  script.slice(0,script.indexOf('const store=')),
  '({Q,shi,kan,no,unn,make:()=>tqRecords({Q,no,shi,unn,today:()=>no(2026,12,24)}),nichiun:NICHIUN,jikkuri:JIKKURI})'
].join('\n'),{localStorage});

assert.equal(Q.length,12);
for(const [i,[j,,f,,grow]] of Q.entries()){
  assert.equal(nichiun[j].length,12);
  assert.equal(Object.keys(jikkuri[j]).length,4);
  for(const row of nichiun[j])assert(row.length===3&&row.every(Boolean));
  const page=read('s/'+f+'.html');
  assert(page.includes(grow)&&page.includes(f+'.png?v=1.1'));
  const png=fs.readFileSync(path.join(__dirname,'../s/'+f+'.png'));
  assert.equal(png.readUInt32BE(16),1200);
  assert.equal(png.readUInt32BE(20),630);
  assert.equal(shi(i-6),i);
}
const types=new Set();
for(let n=-60;n<60;n++){
  const j=Q[shi(n)][0],u=unn(n);
  assert(jikkuri[j][u].every(Boolean));
  assert.equal(unn(n),unn(n+60));
  assert.equal(kan(n),kan(n+60));
  types.add(j+u);
}
assert.equal(types.size,48);
const a=[2000,1,19],b=[2000,1,7],n=no(2026,12,24);
const q=shi(no(...a)),start=n-(shi(n)-q+12)%12;
assert.equal(start,no(2026,12,16));
assert.equal(shi(start+12),q);
assert.equal(shi(no(...b)),q);
assert.equal(unn(no(...a)),'胎');
assert.equal(unn(no(...b)),'沐浴');
const store=make(),day=store.daily(n,q),p=store.period(start,q,unn(no(...a)));
const old={tq:1,birth:a,people:[{name:'例',b}],done:{[day]:1,['12-'+store.daily(start,q)]:1,'9853-堕':1}};
for(const k of ['birth','people','done'])memory.set('tq-'+k,JSON.stringify(old[k]));
const state=store.load();
assert.equal(state.records[store.profile(a)][p],1);
assert.equal(state.records[store.profile(a)][day],1);
assert.equal(state.pending['9853-堕'],1);
assert(!state.records[store.profile(b)]);
blocked=true;
assert(store.write(state));
assert(memory.has('tq-done'));
blocked=false;
assert.equal(store.write(state),'');
assert(make().load().records[store.profile(a)][p]);
const backup=store.parse(old);
const other=store.parse({tq:1,birth:b,people:[],done:{[day]:1}});
const pals=store.merge(other,backup,false);
assert.equal(pals.birth,b);
assert.equal(pals.people.length,1);
assert(!pals.records[store.profile(a)]);
const all=store.merge(store.merge(pals,backup,true),backup,true);
assert.equal(all.people.length,1);
assert.equal(all.birth,a);
assert.equal(Object.keys(all.records).length,2);
assert(!all.records[store.profile(b)][p]);
assert.throws(()=>store.parse({...old,birth:[1900,2,29]}));
assert.throws(()=>store.parse({...old,done:{constructor:1}}));
assert.throws(()=>store.parse({...all,records:{[store.profile(b)]:{[p]:1}}}));
memory.set('tq-v11','other');
assert(store.write(state));
assert.equal(memory.get('tq-v11'),'other');
console.log('OK 日運144本、型48種、共有カード12枚、周期、移行、復元、保存失敗');
