# 使い方: python3 tq/src/build.py（nichiun.txt を点検して ../nichiun.js を作り直す）
from pathlib import Path
H=Path(__file__).resolve().parent
import json,re,collections
K="滋結演豊奮止合老緩堕煉実";D={};c=None
for l in open(H/'nichiun.txt',encoding='utf8'):
    l=l.strip()
    if not l or l[0]=='#':continue
    if l[0]=='@':c=l[1];D[c]=[];continue
    p=l.split('|');assert len(p)==3,l;D[c].append(p)
assert ''.join(D)==K and all(len(v)==12 for v in D.values())
hs=collections.Counter();ac=collections.Counter()
for i,k in enumerate(K):
    for j,(h,r,a) in enumerate(D[k]):
        if len(h)>12:print('見出し長',k,K[j],h)
        if r.count('。')!=2:print('文数',k,K[j],r)
        if len(a)>24:print('行動長',k,K[j],len(a),a)
        if i==j and h!='自分が濃くなる日':print('自気',k)
        if re.search('吉|凶|運が悪|不幸|災',h+r+a):print('吉凶語',k,h)
        hs[h]+=1;ac[a]+=1
print('見出し重複',[x for x in hs.items() if x[1]>1]);print('行動重複',[x for x in ac.items() if x[1]>1]);print(sum(map(len,D.values())),'本')
open(H.parent/'nichiun.js','w',encoding='utf8').write('// 日運144本。NICHIUN[自分の日輪][今日の気] = [見出し, 読み, 今日の淘げどころ]。並びはどちらも 滋結演豊奮止合老緩堕煉実\nconst NICHIUN = '+json.dumps(D,ensure_ascii=False,indent=1)+';\n')
