// アプリに出る文章の「住所録」。アプリ（fixes.js の上書き）と推敲ページ（edit/）の両方が使う。
const TQ_KI='滋結演豊奮止合老緩堕煉実';
function tqUiNodes(doc){
  const out=[],walk=n=>{
    if(n.nodeType===3){const s=n.nodeValue.trim();if(s.length>1&&/[ぁ-んァ-ヶ一-龠]/.test(s))out.push(n)}
    else if(n.nodeType===1&&!/^(SCRIPT|STYLE|OPTION)$/.test(n.tagName))n.childNodes.forEach(walk);
  };
  if(doc.body)walk(doc.body);
  return out;
}
// [{id,group,ki,label,get,set}] を返す。id は住所で、文章が変わっても同じ。
function tqSlots({Q,T,doc}){
  const slots=[],add=(id,group,ki,label,o,k)=>{if(o&&typeof o[k]==='string')slots.push({id,group,ki,label,get:()=>o[k],set:v=>{o[k]=v}})};
  const K=[...TQ_KI],each=(o,f)=>Object.entries(o).forEach(f);
  Q.forEach(q=>{add('name/'+q[0],'名前',q[0],'あだ名',q,3);add('grow/'+q[0],'名前',q[0],'育った姿',q,4)});
  each(T,([u])=>add('type/'+u,'名前','','型の名前（'+u+'）',T,u));
  if(typeof NICHIUN!=='undefined')each(NICHIUN,([j,rows])=>rows.forEach((r,i)=>['見出し','読み','今日の淘げどころ'].forEach((l,x)=>add(`nichiun/${j}/${K[i]}/${x}`,'日運',j,`${K[i]}の日・${l}`,r,x))));
  if(typeof JIKKURI!=='undefined')each(JIKKURI,([j,o])=>each(o,([u,r])=>['癖','12日の課題'].forEach((l,x)=>add(`jikkuri/${j}/${u}/${x}`,'型の課題',j,`${T[u]}・${l}`,r,x))));
  if(typeof TQ_READINGS!=='undefined'){
    TQ_FIELDS.forEach((f,i)=>add('field/'+i,'基本鑑定','','項目名',TQ_FIELDS,i));
    each(TQ_READINGS,([j,a])=>a.forEach((_,i)=>add(`reading/${j}/${i}`,'基本鑑定',j,TQ_FIELDS[i]??'問い',a,i)));
    each(TQ_VARIANTS,([j,o])=>each(o,([u,r])=>['見出し','本文'].forEach((l,x)=>add(`variant/${j}/${u}/${x}`,'型別の鑑定',j,`${T[u]}・${l}`,r,x))));
  }
  if(typeof TQ_GUIDES!=='undefined'){
    TQ_MANUAL.forEach((f,i)=>add('manualTitle/'+i,'取扱説明書','','項目名',TQ_MANUAL,i));
    TQ_SHADOW.forEach((f,i)=>add('shadowTitle/'+i,'裏の顔','','項目名',TQ_SHADOW,i));
    each(TQ_GUIDES,([j,g])=>{
      g.manual.forEach((_,i)=>add(`manual/${j}/${i}`,'取扱説明書',j,TQ_MANUAL[i],g.manual,i));
      g.shadow.forEach((_,i)=>add(`shadow/${j}/${i}`,'裏の顔',j,TQ_SHADOW[i],g.shadow,i));
      g.checks.forEach((_,i)=>add(`check/${j}/${i}`,'あるある診断',j,`問${i+1}`,g.checks,i));
      g.themes.forEach((_,i)=>add(`theme/${j}/${i}`,'あるある診断',j,'傾向の名前',g.themes,i));
      g.tips.forEach((_,i)=>add(`tip/${j}/${i}`,'あるある診断',j,'結果の一言',g.tips,i));
    });
  }
  if(typeof TQ_BONDS!=='undefined'){
    each(TQ_BONDS,([p,r])=>['二人の強み','すれ違い','二人で試すこと'].forEach((l,x)=>add(`bond/${p}/${x}`,'相性',p,`${p[0]}×${p[1]}・${l}`,r,x)));
    each(TQ_LESSONS,([j])=>add('lesson/'+j,'相性',j,'相手から学べること',TQ_LESSONS,j));
  }
  if(typeof TQ_SCENES!=='undefined'){
    each(TQ_INTRO,([j])=>add('intro/'+j,'相棒',j,'自己紹介の台詞',TQ_INTRO,j));
    each(TQ_VOICE,([j])=>add('voice/'+j,'相棒',j,'相棒の日にかけられる言葉',TQ_VOICE,j));
    each(TQ_SCENES,([p,o])=>each(o,([u,r])=>['相談',p[0]+'の答え',p[1]+'の答え'].forEach((l,x)=>add(`scene/${p}/${u}/${x}`,'相棒',p,`${p[0]}と${p[1]}・${T[u]}・${l}`,r,x))));
  }
  if(typeof REVISIT!=='undefined')each(REVISIT,([j,a])=>a.forEach((_,i)=>add(`revisit/${j}/${K[i]}`,'12日後の一言',j,K[i]+'の日',a,i)));
  if(doc){
    const seen=new Map();
    tqUiNodes(doc).forEach(n=>{const s=n.nodeValue.trim();seen.has(s)?seen.get(s).push(n):seen.set(s,[n])});
    seen.forEach((ns,s)=>slots.push({id:'ui/'+s,group:'画面の言葉',ki:'',label:'画面の言葉',get:()=>ns[0].nodeValue.trim(),set:v=>ns.forEach(n=>{n.nodeValue=n.nodeValue.replace(n.nodeValue.trim(),()=>v)})}));
  }
  return slots;
}
// 使える修正だけを返す（形が違うもの、記号 < > を含むものは無視）
const tqValid=l=>(Array.isArray(l)?l:[]).filter(f=>f&&typeof f.id==='string'&&typeof f.from==='string'&&typeof f.to==='string'&&f.to.trim()&&!/[<>]/.test(f.to));
function tqDrafts(){try{return tqValid(JSON.parse(localStorage.getItem('tq-fixes')))}catch{return []}}
function tqApplyFixes(ctx){
  try{
    const map=new Map(tqSlots(ctx).map(s=>[s.id,s])),put=l=>l.reduce((n,f)=>{const s=map.get(f.id);if(s&&s.get()===f.from){s.set(f.to);return n+1}return n},0);
    put(tqValid(typeof TQ_FIXES==='undefined'?[]:TQ_FIXES));
    // 下書きは、推敲ページで書いたブラウザの中だけで見える
    const n=put(tqDrafts());
    if(n){const a=document.createElement('a');a.href='edit/';a.textContent=`下書き${n}件を表示中`;a.style.cssText='position:fixed;right:10px;bottom:10px;z-index:9;background:#ffd84a;color:#1b181d;padding:8px 14px;border-radius:4px;font-size:14px;font-weight:700;text-decoration:none';document.body.append(a)}
  }catch(e){console.warn('文章の修正を読み込めませんでした',e)}
}
