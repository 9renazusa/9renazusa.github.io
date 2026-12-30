// 12人の自己紹介と、対向する二人の相談場面。各行は相談、左の一字の答え、右の一字の答え。
const TQ_INTRO = {
  滋: "あとで誰かが困るから、とってある。",
  結: "一度した約束は、こっちが覚えてるよ。",
  演: "誰も手を挙げないなら、ここは任せて。",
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
    胎: ["思いついたことを、誰に話す？", "一番助けたい一人に、試作品を渡す。", "前に相談に乗ってくれた一人に、今の進み具合を伝える。"],
    沐浴: ["友人を招く集まりの案内", "参加者の手間を一つ減らせるように、案内に道順を足す。", "集まりの写真を載せる前に、写った人に聞く。"],
    帝旺: ["新しい誘いが来た", "最初に力を貸してくれた人へ、今の成果を見せる。", "新しいことに使う時間を、今の何を終えて作るか決める。"],
    死: ["役目を人に渡す日", "自分だけの時短の工夫を、次の人が読める手順に残す。", "頼まれていることを並べて、今日仕上げる一つを伝える。"],
  },
  結老: {
    養: ["初めての集まり", "知人に一人だけ紹介を頼み、自分から挨拶する。", "参加する前に確かめたいことを一つに絞り、主催者に聞く。"],
    冠帯: ["話し合いで、みんなが黙ってしまった", "今までどおりで困る人はいないか、一人に聞いてみる。", "みんなの気持ちを想像するのをやめて、本人に希望を聞く。"],
    衰: ["新しい道具に替える？", "いつもの道具は残したまま、一回だけ新しいほうで試す。", "必要な機能を一つだけ試し、その日のうちに使うかどうか決める。"],
    墓: ["何度相談しても決まらない", "いつもの相談相手ではない人に、一度だけ意見を聞く。", "最後に誰が決める話なのかを、先に確かめる。"],
  },
  演緩: {
    長生: ["急ぎの手伝いを頼まれた", "引き受ける前に、何人で何時間かかるかを見積もる。", "どう手伝うか考える前に、どうなったら助かるのかを聞く。"],
    建禄: ["隣の人の手が止まった", "自分にも分からないところを一つ伝え、一緒に調べる。", "どこまで自分でやりたいかを本人に聞く。"],
    病: ["危なっかしい案が出た", "反対する前に、自分が見落としていることはないか聞く。", "危ないところを並べる前に、相手がいちばん困っていることを確かめる。"],
    絶: ["予定が急に変わった", "最初に影響を受ける一人へ、自分から連絡する。", "その場で決めた変更を一行にして、関わる人に送る。"],
  },
  豊堕: {
    長生: ["楽しそうな計画に誘われた", "昨日の約束を一つ片づけてから返事する。", "最初の一回で何がわかったら続けるかを決める。"],
    建禄: ["頼まれたものを、まだ渡せていない", "午前中に、約束していた一枚だけ送る。", "急いで仕上げる前に、仮の一枚で方向を確かめる。"],
    病: ["返事がない理由が気になる", "まず、送り先と期日が合っているかだけ確かめる。", "相手が実際に言ったことと、自分の想像を分けて書く。"],
    絶: ["別の案に乗り換えたい", "前の案がどこまで進んだかを、相手に伝える。", "前の案で実際に試したことを、一行残しておく。"],
  },
  奮煉: {
    養: ["突然、役割を変えてほしいと言われた", "言い返す前に、何に困るかを一文にする。", "今まで黙って引き受けていた作業も必要かを聞く。"],
    冠帯: ["みんなの前で、自分の案が通らなかった", "意地の張り合いは脇に置いて、今日決めることを一つに絞る。", "納得しきれないところを、解散する前に質問する。"],
    衰: ["長年の当番を見直す", "前例と比べる前に、何が変わったかを聞く。", "次から分担したい作業を一つ挙げる。"],
    墓: ["身近な人への不満がたまった", "別の人に話す前に、何があったのかを本人と確かめる。", "今後どうしてほしいかを、本人に一文で伝える。"],
  },
  止実: {
    胎: ["似たものを先に出された", "相手の工夫を一つ認めて、自分が届けたいものを書き直す。", "今の案を見直す条件を一つ決めておく。"],
    沐浴: ["他の人の成果を見て焦る", "相手の数字を見るのをやめて、自分の進み具合がわかる数字を一つ選ぶ。", "計画を変える前に、関わる人の事情を一つ聞く。"],
    帝旺: ["活動を広げたい", "今うまくいっていることと、助けてくれた人を一人挙げる。", "同じ目的を、もっと小さく実現できる案も用意する。"],
    死: ["みんなのやり方を変えたい", "人に勧める前に、自分の作業に一度取り入れる。", "全員に広げる前に、一人だけに使ってもらう。"],
  },
};

// 7日目に相棒が話す。キーは聞く側の一字。既存の日運の行動に合わせる。
const TQ_VOICE = {
  滋:'そのとっておき、今日は誰と楽しむ？',
  結:'三回目の確認？　もう二回見たから、きっと大丈夫。',
  演:'みんな手がふさがってるよ。大将、何から手伝おうか？',
  豊:'その「いいよ」のぶん、誰との約束が後回しになる？',
  奮:'その怒り、明日読み返せるように、一行だけ書いておこう。',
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
