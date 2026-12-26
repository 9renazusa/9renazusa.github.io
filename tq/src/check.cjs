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
const prompts=vm.runInNewContext(read('revisit.js')+'\nREVISIT');
assert.equal(Object.keys(prompts).length,12);
for(const [letter] of Q){
  assert.equal(prompts[letter].length,12);
  assert(prompts[letter].every(x=>typeof x==='string'&&x.trim().length));
}
assert.equal(new Set(Object.values(prompts).flat()).size,144);
const prior=store.parse({tq:2,birth:a,people:[],records:{[store.profile(a)]:{[day]:1,[p]:1}}});
assert.equal(store.previous(prior,a,n+11),null);
assert.equal(store.previous(prior,a,no(2027,1,5)).done,true);
assert.equal(store.previous(prior,a,n+13),null);
assert.equal(store.previous(prior,b,n+12),null);
assert.equal(store.history(prior,a,n).length,2);
assert.equal(store.history(prior,a,n)[1].isPeriod,true);
store.note(prior,a,n,'十二日後へ');
assert.equal(store.history(prior,a,n).length,2);
assert.equal(store.previous(store.parse(JSON.parse(JSON.stringify(prior))),a,n+12).note,'十二日後へ');
assert.throws(()=>store.note(prior,a,n+1,'先読み'));
assert.throws(()=>store.note(prior,a,n,'字'.repeat(121)));
const memo=store.parse({tq:2,birth:a,people:[],records:{}});
store.note(memo,a,n,'端末のメモ');
assert.equal(store.previous(memo,a,n+12).done,false);
assert.equal(store.previous(store.merge(memo,prior,true),a,n+12).note,'端末のメモ');
store.note(memo,a,n,'');
assert.equal(store.previous(memo,a,n+12),null);
assert.equal(store.previous(store.merge(memo,prior,false),a,n+12),null);
assert.throws(()=>store.parse({...prior,notes:{[store.profile(a)]:{[p]:'型別のキー'}}}));
console.log('OK 日運144本、振り返り144本、型48種、共有カード12枚、周期、移行、メモ、復元、保存失敗');
// 12の方向と24場面は、日柱から決めた型に一致すること。
const {pair,voices,intros,scenes}=vm.runInNewContext(read('partner.js')+'\n({pair:tqPair,voices:TQ_VOICE,intros:TQ_INTRO,scenes:TQ_SCENES})');
assert.equal(Object.keys(scenes).length,6);
assert.equal(new Set(Object.values(voices)).size,12);
assert.equal(new Set(Object.values(intros)).size,12);
const titles=new Set(),ways=new Set();
for(let q=0;q<12;q++){
  const entry=pair(Q,q),reverse=pair(Q,entry.other);
  assert.equal(entry.lead,Q[q][0]);
  assert.equal(entry.other,(q+6)%12);
  assert.equal(reverse.other,q);
  assert.equal(entry.guest,reverse.lead);
  assert(entry.voice?.length&&intros[entry.lead]?.length);
  assert.equal(entry.scenes.length,4);
  for(const item of entry.scenes){
    assert(jikkuri[entry.lead][item.type]&&jikkuri[entry.guest][item.type]);
    const back=reverse.scenes.find(x=>x.type===item.type);
    assert(item.title.length&&item.first.length&&item.second.length);
    assert.equal(back.title,item.title);
    assert.equal(back.first,item.second);
    assert.equal(back.second,item.first);
    titles.add(item.title);ways.add(item.first);
  }
}
assert.equal(titles.size,24);
assert.equal(ways.size,48);
for(let bn=0;bn<60;bn++){
  const q=shi(bn),entry=pair(Q,q);
  assert(entry.scenes.some(x=>x.type===unn(bn)));
  for(const startAt of [-25,0,no(2026,12,25),no(2028,2,23)]){
    const schedule=Array.from({length:12},(_,i)=>startAt+i);
    const hits=schedule.filter(n=>shi(n)===entry.other);
    assert.equal(hits.length,1);
    assert.equal(shi(hits[0]-6),q);
  }
}
console.log('OK 相棒6組・台詞12本、相談24場面、答え48本、60干支と7日目の対応');

{
  const {fields,readings}=vm.runInNewContext(read('profiles.js')+'\n({fields:TQ_FIELDS,readings:TQ_READINGS})');
  assert.equal(new Set(fields).size,10);
  assert.equal(Object.keys(readings).length,12);
  for(const [letter] of Q){
    const lines=readings[letter];
    assert.equal(lines.length,11);
    assert(lines.every(line=>typeof line==='string'&&line.trim().length>8));
  }
  assert.equal(new Set(Object.values(readings).flat()).size,132);
  const ids=Array.from(html.matchAll(/ id="([^"]+)"/g),m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  const targets=Array.from(html.matchAll(/ aria-controls="([^"]+)"/g),m=>m[1]);
  assert.deepEqual(targets,['today','profile','pair','records','people']);
  assert(targets.every(id=>ids.includes(id)));
  console.log('OK 基本鑑定12人×10項目、問い12本、5画面');
}

{
  const variants=vm.runInNewContext(read('profiles.js')+'\nTQ_VARIANTS');
  assert.deepEqual(Object.keys(variants).sort(),Array.from(Q,r=>r[0]).sort());
  const seen=new Set(),titles=new Set(),texts=new Set();
  for(const [j] of Q){
    assert.deepEqual(Object.keys(variants[j]).sort(),Object.keys(jikkuri[j]).sort());
    for(const [title,scene] of Object.values(variants[j])){
      assert(title.length>=8&&scene.length>=50,j+title);
      titles.add(title);texts.add(scene);
    }
  }
  for(let d=0;d<60;d++){
    const j=Q[shi(d)][0],u=unn(d);
    assert(variants[j][u]);seen.add(j+u);
  }
  assert.equal(seen.size,48);assert.equal(titles.size,48);assert.equal(texts.size,48);
  console.log('OK 型別鑑定48通り、60干支、課題の対応');
}

{
  const {bonds,lessons,bond,variants}=vm.runInNewContext(read('compat.js')+'\n'+read('profiles.js')+'\n({bonds:TQ_BONDS,lessons:TQ_LESSONS,bond:tqBond,variants:TQ_VARIANTS})');
  assert.equal(Object.keys(bonds).length,78);
  assert.equal(new Set(Object.values(bonds).flat()).size,234);
  const distinct=new Set();
  for(let i=0;i<60;i++)for(let j=0;j<60;j++){
    const a=shi(i),b=shi(j),x=Q[a][0],y=Q[b][0];
    const result=bond(Q,a,b);
    assert.deepEqual(result,bond(Q,b,a));
    assert([result.strength,result.gap,result.action].every(v=>v&&v.length>=7));
    assert(lessons[x]&&lessons[y]&&variants[x][unn(i)]&&variants[y][unn(j)]);
    distinct.add([x,unn(i),y,unn(j)].join('/'));
  }
  assert.equal(distinct.size,48*48);
  console.log('OK 相性78組、60干支の順列3600件、型の組み合わせ2304件');
}

{
 const {manual,shadow,guides,score}=vm.runInNewContext(read('guide.js')+'\n({manual:TQ_MANUAL,shadow:TQ_SHADOW,guides:TQ_GUIDES,score:tqScore})');
 assert.equal(manual.length,10);assert.equal(shadow.length,6);
 assert.equal(Object.keys(guides).length,12);
 for(const [j] of Q){
  const g=guides[j];
  for(const [key,count] of Object.entries({manual:10,shadow:6,checks:10,themes:2,tips:2})){
    assert.equal(new Set(g[key]).size,count,j+key);
    assert(g[key].length===count&&g[key].every(v=>v.trim()&&!/[<>]/.test(v)));
  }
 }
 for(let mask=0;mask<1024;mask++){
   const answers=Array.from({length:10},(_,i)=>!!(mask&(1<<i)));
   const {total,points,lead}=score(answers);
   const count=n=>n.toString(2).replace(/0/g,'').length;
   assert.equal(total,count(mask));
   assert.equal(points[0],count(mask&341));assert.equal(points[1],count(mask&682));
   assert.equal(lead,points[0]===points[1]?null:points[0]>points[1]?0:1);
 }
 console.log('OK 取扱説明書120項目、裏の顔72場面、あるある120問、集計1024通り');
}

// 文章の修正（fixes.js）。住所が実在し、元の文と一致するかを点検する。
{
 const files=['fixes','textmap','nichiun','jikkuri','guide','compat','profiles','partner','revisit'].map(f=>read(f+'.js')).join('\n');
 const names=html.match(/const Q=\[[\s\S]*?\]\];/)[0]+html.match(/const T=\{.*?\};/)[0];
 const {slots,fixes}=vm.runInNewContext(files+'\n'+names+'\n({slots:tqSlots({Q,T}).map(s=>[s.id,s.get()]),fixes:tqValid(TQ_FIXES)})');
 const texts=new Map(slots);
 if(texts.size!==slots.length)throw Error('文章の住所が重複');
 const stale=fixes.filter(f=>f.id.startsWith('ui/')?!html.includes(f.from):texts.get(f.id)!==f.from);
 for(const f of stale)console.log('注意 使われていない修正:',f.id);
 console.log(`OK 文章の修正 ${fixes.length}件（未使用${stale.length}件）、文章${slots.length}か所`);
}

// 旧統合版の264日設定。日本時間の立春・節入りの前日と当日を含む。
{
 const key='tq-v11', self=[1982,6,22], friend=[1900,1,1];
 const birthAfter=iso=>{const d=new Date(Date.parse(iso+'T00:00:00Z')+264*86400000);return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()]};
 for(const [baseDate,year,month] of [['2024-02-03','卯','丑'],['2024-02-04','辰','寅'],['2024-03-04','辰','寅'],['2024-03-05','辰','卯'],['2024-02-29','辰','寅'],['2025-01-01','辰','子']]){
   const birth=birthAfter(baseDate), wheels=store.sanrin(birth);
   assert.deepEqual({...wheels},{baseDate,year,month,day:Q[shi(no(...birth))][1]});
 }
 assert.deepEqual({...store.sanrin(self)},{baseDate:'1981-10-01',year:'酉',month:'酉',day:'子'});
 assert.equal(store.sanrin(friend).baseDate,'1899-04-12');
 for(let i=no(1900,1,1);i<no(2027,1,1);i++){
   const date=new Date(Date.UTC(2000,0,1+i));
   const w=store.sanrin([date.getUTCFullYear(),date.getUTCMonth()+1,date.getUTCDate()]);
   assert.equal(w.day,Q[shi(i)][1]);
   assert.equal(no(...w.baseDate.split('-').map(Number)),i-264);
 }
 const original=JSON.stringify(state);
 memory.set(key,original);
 const s=make(),data=s.load();
 assert(s.needsMigration());
 blocked=true;assert(s.write(data));blocked=false;assert.equal(memory.get(key),original);
 assert.equal(s.write(data),'');
 const saved=()=>JSON.parse(memory.get(key)).sanrin;
 assert.equal(saved().offsetDays,264);assert.equal(saved().version,1);
 assert.equal(JSON.stringify(data),original);
 const again=make(),loaded=again.load();
 assert(!again.needsMigration());assert(!('sanrin' in loaded));
 const pid=loaded.people[0].id;
 loaded.birth=self;loaded.people[0].b=friend;
 assert.equal(again.write(loaded),'');
 assert.deepEqual(saved().self,{...s.sanrin(self)});
 assert.deepEqual(saved().people[pid],{...s.sanrin(friend)});
 loaded.people=[];assert.equal(again.write(loaded),'');assert.deepEqual(saved().people,{});
 memory.set(key,JSON.stringify({...loaded,sanrin:{version:0}}));
 const stale=make(),fresh=stale.load();assert(stale.needsMigration());
 assert.equal(stale.write(fresh),'');assert.equal(saved().self.year,'酉');
 console.log('OK 三輪264日、立春・節入り、全46386日の日支、移行・更新・削除・再計算');
}
