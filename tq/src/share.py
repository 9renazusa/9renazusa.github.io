# 使い方: python3 tq/src/share.py（index.html の十二気の表から、共有用ページ s/*.html と画像 s/*.png を作る。画像には playwright が要る）
import re,base64,html
from pathlib import Path
from playwright.sync_api import sync_playwright
T=Path(__file__).resolve().parent.parent;BASE='https://9renazusa.github.io/tq/'
Q=re.findall(r"\['(.)','.','([\w-]+)','([^']*)','([^']*)','(#\w+)'\]",(T/'index.html').read_text());assert len(Q)==12
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome');g=b.new_page(viewport={'width':1200,'height':630})
    import os
    css=os.environ.get('FONTCSS','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DotGothic16&display=block">')
    for j,f,n,u,c in Q:
        im=base64.b64encode((T/'256'/f'{f}.png').read_bytes()).decode()
        g.set_content(f'''<meta charset=utf-8>{css}<style>body{{margin:0;width:1200px;height:630px;background:{c};color:#fff;font-family:DotGothic16;display:grid;grid-template-columns:600px 1fr;align-items:center}}
img{{width:512px;height:512px;image-rendering:pixelated;margin-left:64px}}.j{{font-size:250px;line-height:1}}.n{{font-size:52px;margin-top:22px;white-space:nowrap;width:max-content}}.t{{font-size:34px;margin-top:34px}}</style>
<img src="data:image/png;base64,{im}"><div><div class=j>{j}</div><div class=n>{n}</div><div class=t>TQ　生まれた日の一字</div></div>''')
        g.evaluate('document.fonts.ready');g.wait_for_timeout(300);g.screenshot(path=T/'s'/f'{f}.png')
        assert g.evaluate("document.querySelector('.n').getBoundingClientRect().right")<1170,n
        t=f'「{j}」{n}｜TQ';d='生まれた日の一字と、今日やることが一つ出る占い。';i=BASE+f's/{f}.png'
        (T/'s'/f'{f}.html').write_text(f'''<!DOCTYPE html>
<html lang="ja" prefix="og: https://ogp.me/ns#"><head><meta charset="utf-8">
<title>{t}</title>
<meta name="description" content="{d}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{t}">
<meta name="twitter:description" content="{d}">
<meta name="twitter:image" content="{i}">
<meta name="twitter:image:alt" content="{j}のキャラクター。{n}">
<meta property="og:type" content="website">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{BASE}s/{f}.html">
<meta property="og:image" content="{i}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1">
</head><body style="margin:0;background:{c};color:#fff;font:18px sans-serif;text-align:center">
<p><a href="../" style="color:#fff">自分の一字を出す</a></p>
<img src="{f}.png" alt="{j}のキャラクター。{n}" style="max-width:100%">
<script>location.replace('../')</script>
</body></html>
''')
