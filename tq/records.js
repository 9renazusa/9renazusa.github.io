// TQ v1.7.1。保存先は v1.1 と共通。メモ付きのバックアップは形式 3。
function tqRecords({Q,no,shi,unn,today}){
  const key='tq-v11', profile=b=>b.join('-');
  // 旧統合版と同じ太陽黄経の近似式。日本時間の節入り日全体を新しい支とする。
  const offsetDays=264, mod=(n,d)=>((n%d)+d)%d;
  function longitude(jd){
    const t=(jd-2451545)/36525,rad=Math.PI/180;
    const mean=mod(280.46646+36000.76983*t+0.0003032*t*t,360);
    const m=mod(357.52911+35999.05029*t-0.0001537*t*t,360)*rad;
    const c=(1.914602-0.004817*t-0.000014*t*t)*Math.sin(m)
      +(0.019993-0.000101*t)*Math.sin(2*m)+0.000289*Math.sin(3*m);
    return mod(mean+c-0.00569-0.00478*Math.sin((125.04-1934.136*t)*rad),360);
  }
  function sanrin(b){
    const n=no(...b)-offsetDays;
    const date=new Date(Date.UTC(2000,0,1+n));
    const y=date.getUTCFullYear(),m=date.getUTCMonth()+1;
    const jd=2451545+n-0.5+(23.999-9)/24;
    const angle=mod(longitude(jd)-315,360);
    // 立春（315度）を起点に寅月から30度ごと。1月は前年、2月は立春前のみ前年。
    const year=y-Number(m===1||(m===2&&angle>180));
    return {baseDate:date.toISOString().slice(0,10),year:Q[mod(year-4,12)][1],
      month:Q[(2+Math.floor(angle/30))%12][1],day:Q[shi(n)][1]};
  }
  // 本人と保存済みの友人だけを対象にする。毎回生年月日から導出し、外部の値は採用しない。
  function wheels(data){
    return {version:1,offsetDays,self:data.birth?sanrin(data.birth):null,
      people:Object.fromEntries(data.people.map(p=>[p.id,sanrin(p.b)]))};
  }
  const daily=(n,q)=>n+'-'+Q[q][0];
  // 型別の課題を差し替えたときは、その課題の版を上げる。
  const period=(start,q,u)=>'12-'+daily(start,q)+'-'+u+'-v1';
  const object=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
  const check=ok=>{if(!ok)throw Error('TQのデータ形式が違います')};
  const valid=b=>{
    if(!Array.isArray(b)||b.length!==3||!b.every(Number.isInteger))return false;
    const [y,m,d]=b;
    return y>=1900&&y<=9999&&m>=1&&m<=12&&d>=1&&d<=31&&
      new Date(Date.UTC(y,m-1,d)).getUTCMonth()===m-1&&no(...b)<=today();
  };
  const id=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  function person(p,ids){
    check(typeof p?.name==='string'&&p.name.trim()&&p.name.length<=20&&valid(p.b));
    const pid=typeof p.id==='string'&&/^p[a-z0-9]{1,40}$/.test(p.id)&&!ids.has(p.id)?p.id:id();
    ids.add(pid);
    return {id:pid,name:p.name.trim(),b:p.b};
  }
  function readKey(k,v){
    const m=/^(12-)?(-?\d+)-(.)(?:-([^\-]+)-v1)?$/u.exec(k);
    check(m&&v===1);
    const n=Number(m[2]),q=Q.findIndex(a=>a[0]===m[3]);
    check(Number.isSafeInteger(n)&&Math.abs(n)<99000000&&String(n)===m[2]&&q>=0&&(!m[1]||shi(n)===q));
    return {n,q,isPeriod:!!m[1],type:m[4]};
  }
  // v1 のキーにあったのは一字と日付だけ。違う一字の記録は本人が選ぶまで保留。
  function attach(data,b){
    const bn=no(...b),q=shi(bn),p=profile(b);
    for(const [k,v] of Object.entries(data.pending)){
      const r=readKey(k,v);
      if(r.q!==q)continue;
      (data.records[p]??={})[r.isPeriod?period(r.n,q,unn(bn)):k]=1;
      delete data.pending[k];
    }
  }
  function parse(o){
    check([1,2,3].includes(o?.tq)&&Array.isArray(o.people)&&(o.birth===null||valid(o.birth)));
    const ids=new Set(),data={...empty(),birth:o.birth,people:o.people.map(p=>person(p,ids))};
    const old=o.tq===1?o.done:(o.pending??{});
    check(object(old));
    for(const [k,v] of Object.entries(old)){
      check(!readKey(k,v).type);
      data.pending[k]=1;
    }
    if(o.tq===1){
      if(data.birth)attach(data,data.birth);
      return data;
    }
    check(object(o.records));
    for(const [p,map] of Object.entries(o.records)){
      const b=p.split('-').map(Number);
      check(valid(b)&&profile(b)===p&&object(map));
      const bn=no(...b),q=shi(bn);
      data.records[p]={};
      for(const [k,v] of Object.entries(map)){
        const r=readKey(k,v);
        check(r.q===q&&k===(r.isPeriod?period(r.n,q,unn(bn)):daily(r.n,q)));
        data.records[p][k]=1;
      }
    }
    if(o.tq===3){
      check(object(o.notes));
      for(const [p,map] of Object.entries(o.notes)){
        const b=p.split('-').map(Number);
        check(valid(b)&&profile(b)===p&&object(map));
        const q=shi(no(...b));
        data.notes[p]={};
        for(const [k,text] of Object.entries(map)){
          const r=readKey(k,1);
          check(k===daily(r.n,q)&&typeof text==='string'&&text.trim()&&text.length<=120);
          data.notes[p][k]=text;
        }
      }
    }
    return data;
  }
  const empty=()=>({tq:3,birth:null,people:[],records:{},pending:{},notes:{}});
  function note(data,b,n,text){
    const p=profile(b),k=daily(n,shi(no(...b)));
    check(n<=today()&&typeof text==='string'&&text.length<=120);
    if(text.trim())(data.notes[p]??={})[k]=text;
    else if(data.notes[p]){
      delete data.notes[p][k];
      if(!Object.keys(data.notes[p]).length)delete data.notes[p];
    }
  }
  function history(data,b,base){
    const p=profile(b),done=data.records[p]??{},notes=data.notes[p]??{};
    return [...new Set([...Object.keys(done),...Object.keys(notes)])].map(k=>{
      const {n,isPeriod}=readKey(k,1);
      return {n,isPeriod,done:!!done[k],note:notes[k]??''};
    }).filter(row=>row.n<=base).sort((a,b)=>b.n-a.n||Number(a.isPeriod)-Number(b.isPeriod));
  }
  function previous(data,b,n){
    const p=profile(b),k=daily(n-12,shi(no(...b)));
    const done=!!data.records[p]?.[k],note=data.notes[p]?.[k]??'';
    return done||note?{n:n-12,done,note}:null;
  }
  function merge(current,incoming,full){
    const data=parse(current),names=new Set(data.people.map(p=>profile(p.b)+'/'+p.name));
    for(const p of incoming.people){
      const token=profile(p.b)+'/'+p.name;
      if(!names.has(token)){data.people.push({...p,id:id()});names.add(token)}
    }
    if(full){
      data.birth=incoming.birth??data.birth;
      for(const [p,map] of Object.entries(incoming.records))Object.assign(data.records[p]??={},map);
      // 同じ日のメモが異なるときは端末側を残す。
      for(const [p,map] of Object.entries(incoming.notes))data.notes[p]={...map,...data.notes[p]};
      Object.assign(data.pending,incoming.pending);
    }
    return data;
  }
  let snapshot,unreadable=false,legacy=false,refresh=false;
  function load(){
    const raw=k=>localStorage.getItem(k);
    try{
      snapshot=raw(key);
      if(snapshot!==null){
        const saved=JSON.parse(snapshot),data=parse(saved);
        refresh=JSON.stringify(saved.sanrin)!==JSON.stringify(wheels(data));
        return data;
      }
      const b=raw('tq-birth'),p=raw('tq-people'),d=raw('tq-done');
      legacy=b!==null||p!==null||d!==null;
      if(!legacy)return empty();
      return parse({tq:1,birth:JSON.parse(b??'null'),people:JSON.parse(p??'[]'),done:JSON.parse(d??'{}')});
    }catch{
      unreadable=true;
      return empty();
    }
  }
  // 一括書き込み。別タブで更新済みの場合や読み込み失敗時は既存データを守る。
  function write(data){
    if(unreadable)return '保存済みの情報を読み込めません。元のデータは上書きしていません。変更はこの画面だけに残ります。';
    try{
      if(localStorage.getItem(key)!==snapshot)return '別の画面で保存内容が変わりました。この画面の変更は未保存です。必要なら書き出してから再読み込みしてください。';
      // 書き出し用の data には含めず、端末内の同じキーに一括保存する。
      const value=JSON.stringify({...data,sanrin:wheels(data)});
      localStorage.setItem(key,value);
      snapshot=value;refresh=false;
    }catch{
      return 'このブラウザに保存できません。変更はこの画面だけに残ります。閉じる前にバックアップを書き出してください。';
    }
    if(legacy){
      try{for(const k of ['tq-birth','tq-people','tq-done'])localStorage.removeItem(k)}catch{}
      legacy=false;
    }
    return '';
  }
  return {sanrin,load,write,parse,merge,profile,daily,period,id,attach,note,history,previous,
    needsMigration:()=>legacy||unreadable||refresh};
}
