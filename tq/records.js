// TQ v1.1。端末内と引っ越し用のデータは同じ形式にする。
function tqRecords({Q,no,shi,unn,today}){
  const key='tq-v11', profile=b=>b.join('-');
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
    check(Number.isSafeInteger(n)&&String(n)===m[2]&&q>=0&&(!m[1]||shi(n)===q));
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
    check((o?.tq===1||o?.tq===2)&&Array.isArray(o.people)&&(o.birth===null||valid(o.birth)));
    const ids=new Set(),data={tq:2,birth:o.birth,people:o.people.map(p=>person(p,ids)),records:{},pending:{}};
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
    return data;
  }
  const empty=()=>({tq:2,birth:null,people:[],records:{},pending:{}});
  function merge(current,incoming,full){
    const data=parse(current),names=new Set(data.people.map(p=>profile(p.b)+'/'+p.name));
    for(const p of incoming.people){
      const token=profile(p.b)+'/'+p.name;
      if(!names.has(token)){data.people.push({...p,id:id()});names.add(token)}
    }
    if(full){
      data.birth=incoming.birth??data.birth;
      for(const [p,map] of Object.entries(incoming.records))Object.assign(data.records[p]??={},map);
      Object.assign(data.pending,incoming.pending);
    }
    return data;
  }
  let snapshot,unreadable=false,legacy=false;
  function load(){
    const raw=k=>localStorage.getItem(k);
    try{
      snapshot=raw(key);
      if(snapshot!==null)return parse(JSON.parse(snapshot));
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
      const value=JSON.stringify(data);
      localStorage.setItem(key,value);
      snapshot=value;
    }catch{
      return 'このブラウザに保存できません。変更はこの画面だけに残ります。閉じる前にバックアップを書き出してください。';
    }
    if(legacy){
      try{for(const k of ['tq-birth','tq-people','tq-done'])localStorage.removeItem(k)}catch{}
      legacy=false;
    }
    return '';
  }
  return {load,write,parse,merge,profile,daily,period,id,attach,
    needsMigration:()=>legacy||unreadable};
}
