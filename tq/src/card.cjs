// node tq/src/card.cjs （sharp と DotGothic16 が必要）
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const root = path.join(__dirname, '..');
const base = 'https://9renazusa.github.io/tq/s/';
const version = '?v=1.1';
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const entries = [...source.matchAll(/\['(.)','.','([\w-]+)','([^']*)','([^']*)','(#[\da-f]{6})'\]/g)];
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"','&quot;');

async function render([_, letter, slug, nick, grown, color]) {
  const file = path.join(root, 's', slug);
  const image = base + slug + '.png' + version;
  const title = esc(`「${letter}」${nick}｜TQ`);
  const description = esc(`育つと、${grown}。あなたの一字は？`);
  const alt = esc(`「${letter}」${nick}。育つと、${grown}。`);
  const size = Math.min(44, Math.floor(610 / [...grown].length));
  if (size < 32 || [...nick].length > 11) throw Error(`長すぎる見出し: ${slug}`);
  const layout = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="DotGothic16, sans-serif" fill="white">
    <rect width="1200" height="630" fill="${color}"/>
    <text x="536" y="85" font-size="32">TQ　生まれた日の一字</text>
    <text x="529" y="299" font-size="208">${letter}</text>
    <text x="536" y="390" font-size="52">${esc(nick)}</text>
    <path d="M538 426h590" stroke="white" stroke-opacity=".5" stroke-width="2"/>
    <path d="M538 458h134v48H538z"/>
    <text x="557" y="493" fill="${color}" font-size="32">育つと</text>
    <text x="536" y="568" font-size="${size}">${esc(grown)}</text>
  </svg>`;
  const character = await sharp(path.join(root, '256', slug + '.png'))
    .resize(512,512,{kernel:'nearest'}).png().toBuffer();
  await sharp(Buffer.from(layout)).composite([{input:character, left:18, top:59}])
    .png({compressionLevel:9}).toFile(file + '.png');
  fs.writeFileSync(file + '.html', `<!DOCTYPE html>
<html lang="ja" prefix="og: https://ogp.me/ns#"><head><meta charset="utf-8">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${alt}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${base}${slug}.html${version}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${alt}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1">
</head><body style="margin:0;background:${color};color:#fff;font:18px sans-serif;text-align:center">
<p><a href="../" style="color:#fff">自分の一字を出す</a></p>
<img src="${slug}.png${version}" alt="${alt}" style="max-width:100%">
<script>location.replace('../')</script>
</body></html>
`);
}
async function main(){
  if(entries.length!==12) throw Error('十二気の表を確認してください');
  fs.mkdirSync(path.join(root,'s'),{recursive:true});
  for(const entry of entries) await render(entry);
}
main().catch(e=>{console.error(e);process.exitCode=1});
