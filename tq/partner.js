// 12人の自己紹介と、対向する二人の相談場面。各行は相談、左の一字の答え、右の一字の答え。
const TQ_INTRO = {
  滋: "あとで誰かが困るから、とってある。",
  結: "一度した約束は、こっちが覚えてるよ。",
  演: "誰も手を挙げないなら、僕が行く。",
  豊: "いいよ。ここ、もう一人座れるよ。",
  奮: "それ、誰かが言わなきゃ変わらないよ。",
  止: "あの人の、あそこがすごいんだよね。",
  合: "それ、あの人も呼んだらもっと楽しい。",
  老: "念のため、ひとつだけ聞いてもいい？",
  緩: "それなら、ついでにやっておくよ。",
  堕: "これ、もっと短い道があるよ。",
  煉: "ここまで来たんだ。最後まで付き合うよ。",
  実: "わかった。今日中に仕上げてくる。",
};
const TQ_SCENES = {
  滋合: {
    胎: ["初めての企画を誰に話す？", "一番助けたい一人に、試作品を渡す。", "前に相談に乗ってくれた一人に、進み具合を返す。"],
    沐浴: ["共催イベントの告知", "参加者の手間を一つ減らせるように、案内に道順を足す。", "一緒に写った人に、写真を載せてよいか聞く。"],
    帝旺: ["新しい連載の誘い", "最初に力を貸してくれた人へ、今の成果を見せる。", "新しい連載に使う時間を、どの仕事を終えて作るか決める。"],
    死: ["引き継ぎの最終日", "自分だけの時短の工夫を、後任が読める手順に残す。", "仕上げの依頼を並べ、今日返す一つを伝える。"],
  },
  結老: {
    養: ["初めての集まり", "知人に一人だけ紹介を頼み、自分から挨拶する。", "参加前に確かめたい条件を一つに絞り、主催者に聞く。"],
    冠帯: ["会議で全員が沈黙", "従来どおりで困る人がいないか、一人に尋ねる。", "皆の気持ちを推測するのをやめ、当事者の希望を聞く。"],
    衰: ["新しい道具に替える？", "いつもの道具を残し、一件だけ新しい方で試す。", "判断に必要な一機能を触り、試した日に採否を決める。"],
    墓: ["何度相談しても決まらない", "いつもの相談相手以外に、一度だけ意見を聞く。", "誰の判断で決める話なのかを先に確かめる。"],
  },
  演緩: {
    長生: ["急ぎの手伝いを頼まれた", "引き受ける前に、何人で何時間かだけ見積もる。", "どう手伝うか考える前に、相手の欲しい結果を聞く。"],
    建禄: ["後輩の仕事が止まった", "自分にも分からないところを一つ伝え、一緒に調べる。", "どこまで自分でやりたいかを本人に聞く。"],
    病: ["会議で危うい提案が出た", "反論の前に、自分が見落としている条件を尋ねる。", "危ない点を並べる前に、相手が一番困っている点を復唱する。"],
    絶: ["予定が急に変わった", "最初に影響を受ける一人へ、自分から連絡する。", "その場で決めた変更を一行にして、関係者に残す。"],
  },
  豊堕: {
    長生: ["楽しそうな新企画に誘われた", "昨日の約束を一つ片づけてから返事する。", "最初の一回で何が分かれば続けるかを決める。"],
    建禄: ["企画書が相手に届かない", "午前中に、約束していた一枚だけ送る。", "仕上げを省く前に、仮の一枚で方向を確かめる。"],
    病: ["返事がない理由が気になる", "まず、送付先と期日だけ確かめる。", "相手が言った事実と、こちらの推測を分けて書く。"],
    絶: ["別の案に乗り換えたい", "前の仕事がどこまで終わったかを先方に伝える。", "前の案で実際に試したことを一行残す。"],
  },
  奮煉: {
    養: ["突然、役割を変えてほしいと言われた", "言い返す前に、何に困るかを一文にする。", "今まで黙って引き受けていた作業も必要かを聞く。"],
    冠帯: ["人前で自分の案が退けられた", "面子の話を脇に置き、今日決める論点を一つに絞る。", "納得しきれない条件を、解散前に質問する。"],
    衰: ["長年の当番を見直す", "前例と比べる前に、何が変わったかを聞く。", "次から分担したい作業を一つ挙げる。"],
    墓: ["同僚への不満がたまった", "別の人に話す前に、当人と日時や経緯を確かめる。", "今後どうしてほしいかを一文で当人に伝える。"],
  },
  止実: {
    胎: ["似た企画が先に出た", "先行作の工夫を一つ認め、自分が届けたいものを書き直す。", "今の案を見直す条件を一つ決めておく。"],
    沐浴: ["他の人の成果を見て焦る", "相手の数字から離れ、自分の工夫を測れる数字を一つ選ぶ。", "計画を変える前に、関係者の事情を一つ聞く。"],
    帝旺: ["活動を広げたい", "今うまくいっていることと、助けてくれた人を一人挙げる。", "同じ目的をもっと小さく実現する案も用意する。"],
    死: ["チームの手順を改善したい", "人に勧める前に、自分の作業に一度取り入れる。", "全員に展開する前に、一人だけに使ってもらう。"],
  },
};

// 7日目に相棒が話す。キーは聞く側の一字。既存の日運の行動に合わせる。
const TQ_VOICE = {
  滋:'そのとっておき、今日は誰と楽しむ？',
  結:'三度目に確かめたいのは、もう二度見たところじゃない？',
  演:'みんなの手がふさがってるよ。大将、何から手伝おうか？',
  豊:'その「いいよ」のぶん、誰との約束が後回しになる？',
  奮:'その怒り、明日の自分にも読める一行にしておこう。',
  止:'いいなって思ったんでしょ？　そのまま言ってみようよ。',
  合:'その楽しみ、明日までとっておいてもいいんじゃない？',
  老:'何を確かめたら出せるか、先に決めておこう。',
  緩:'ちょっと待って。どこを手伝ってほしいか、もう聞いた？',
  堕:'今日は私に選ばせてよ。何が出てくるかは、お楽しみ。',
  煉:'直したいところはわかった。残したいところはどこ？',
  実:'本題の前に、あなたの声で「おはよう」が聞きたいな。',
};

function tqPair(Q,q){
  const lead=Q[q][0],other=(q+6)%12,guest=Q[other][0];
  const pair=q<6?lead+guest:guest+lead;
  const scenes=Object.entries(TQ_SCENES[pair]).map(([type,[title,left,right]])=>({
    type,title,first:q<6?left:right,second:q<6?right:left
  }));
  return {lead,other,guest,scenes,voice:TQ_VOICE[lead]};
}

function tqPartners({$,Q,T,shi,md,jump}){
  const dialog=$('consult');
  let current,index=0,initialType=null,matchLabel,visit;
  function portrait(id,i){
    $(id).src='icon/'+Q[i][2]+'.png';
    $(id).style.backgroundColor=Q[i][5];
  }
  function showScene(){
    const {lead,guest,scenes}=current;
    const item=scenes[index];
    $('scenePosition').textContent=`${index+1} / ${scenes.length}`;
    $('sceneTitle').textContent=item.title;
    $('sceneType').textContent=T[item.type]+'の相談例'+
      (item.type===initialType?'　·　'+matchLabel:'');
    $('firstWay').textContent=item.first;
    $('secondWay').textContent=item.second;
    $('firstName').textContent=lead+'なら';
    $('secondName').textContent=guest+'なら';
  }
  function consult(){
    const {lead,guest,scenes,other}=current;
    index=Math.max(0,scenes.findIndex(s=>s.type===initialType));
    $('consultTitle').textContent=lead+'と'+guest+'に相談する';
    $('teamInfo').textContent=`「${lead}」と「${guest}」は十二支で向かい合う相棒同士。迷ったときは、もう一人のやり方も借りてみよう。`;
    portrait('firstFace',(other+6)%12);
    portrait('secondFace',other);
    showScene();
    dialog.showModal();
    dialog.scrollTop=0;
  }
  $('consultClose').onclick=()=>dialog.close();
  $('askPair').onclick=$('askToday').onclick=consult;
  $('visitPartner').onclick=()=>jump(visit);
  for(const [id,step] of [['sceneBack',-1],['sceneNext',1]]){
    $(id).onclick=()=>{index=(index+step+current.scenes.length)%current.scenes.length;showScene()};
  }
  function draw({q,u,n,base,st,friend}){
    current=tqPair(Q,q);
    initialType=u;
    matchLabel=friend?'友人の型':'あなたの型';
    const {lead,guest,other,voice}=current;
    const [,branch,slug,nick,,color]=Q[other];
    const seventh=shi(n)===other;
    // 予定表内の相棒の日に移動。今日から開く場合は必ず当日以降。
    visit=st+(other-shi(st)+12)%12;
    $('partnerDay').hidden=!seventh;
    $('partnerBar').hidden=seventh;
    $('normalKi').hidden=seventh;
    $('partnerDay').style.setProperty('--guest',color);
    if(seventh){
      const when=n>base?'先読み　':n<base?'振り返り　':'';
      $('partnerWhen').textContent=when+'7日目・'+branch+'の日';
      $('partnerTitle').textContent=`相棒「${guest}」から${lead}へ`;
      $('partnerFigure').src=`256/${slug}.png`;
      $('partnerFigure').alt=guest+'・'+nick;
      $('partnerLine').textContent=voice;
      $('askToday').textContent=lead+'と'+guest+'に相談する';
    }else{
      portrait('partnerIcon',other);
      $('partnerLabel').textContent=`7日目の相棒「${guest}」`;
      $('partnerLink').textContent=`${md(visit)}　${visit>base?'先読み':visit<base?'振り返る':'今日'} ›`;
      $('askPair').textContent='二人に相談する';
    }
    return other;
  }
  function preview(q){
    const {lead,guest}=tqPair(Q,q);
    $('previewQuote').textContent='「'+TQ_INTRO[lead].replace(/。$/,'')+'」';
    $('previewPartner').textContent=`7日目の相棒は「${guest}」`;
  }
  return {draw,preview};
}
