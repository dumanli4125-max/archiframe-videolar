// node uret.js <kurgu.json> <proje-klasörü> <toplam-süre>  → <proje>/index.html (HyperFrames kompozisyonu)
// Taban video (<proje>/taban.mp4, kırpılıp birleştirilmiş sahneler) üstüne hareketli bant, açılış başlığı,
// kelime kelime gelen altyazılar ve kapanış kartı. Altyazıda *yıldız arası* sarı vurgulanır, "|" satır kırar.
const fs = require('fs'); const path = require('path');
const k = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const out = process.argv[3]; const T = +process.argv[4];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const r3 = x => Math.round(x * 1000) / 1000;
// "Kolon dibinde *on santim*|olacak" → satırlar → kelime span'ları (vurgulu kelimeler .y)
function kelimeler(metin) {
  let vurgu = false;
  return metin.split('|').map(satir => '<div class="ln">' + satir.split(/(\*)/).map(p => {
    if (p === '*') { vurgu = !vurgu; return ''; }
    return p.split(/\s+/).filter(Boolean).map(w => `<span class="w${vurgu ? ' y' : ''}">${esc(w)}</span>`).join(' ');
  }).join(' ') + '</div>').join('');
}
const WHO = { S: ['ŞEF', '#ff9a3c'], K: ['KONTROL', '#d8f04a'] };
const caps = []; let t = 0;
for (const s of k.sahneler) { for (const a of s.altyazi) caps.push({ ...a, a: t + a.t0 - s.bas, b: t + a.t1 - s.bas }); t += s.son - s.bas; }
const bant = esc(k.bant).replace(/\*([^*]+)\*/g, '<b>$1</b>');
const ac = k.acilis, kp = k.kapanis; const kpA = T - (kp ? kp.sure : 0);
let h = '';
h += `<video id="taban" class="clip" src="taban.mp4" data-start="0" data-duration="${r3(T)}" data-track-index="0" data-has-audio="true"></video>\n`;
h += `<div id="bant" class="clip c" style="top:64px" data-start="0" data-duration="${r3(T)}" data-track-index="1"><div class="band">${bant}</div></div>\n`;
h += `<div id="handle" class="clip c handle" style="top:1560px" data-start="0" data-duration="${r3(T)}" data-track-index="1">${esc(k.handle)}</div>\n`;
if (ac) h += `<div id="acilis" class="clip c" style="top:${ac.top}px" data-start="${ac.t0}" data-duration="${r3(ac.t1 - ac.t0)}" data-track-index="2"><div class="title">${kelimeler(ac.baslik)}</div><div class="sub">${esc(ac.alt || '')}</div></div>\n`;
caps.forEach((c, i) => { const w = WHO[c.kim];
  h += `<div id="cap${i}" class="clip c" style="top:${c.top || k.capTop}px" data-start="${r3(c.a)}" data-duration="${r3(c.b - c.a)}" data-track-index="3">${w ? `<div><span class="who" style="background:${w[1]}">${w[0]}</span></div>` : ''}<div class="cap">${kelimeler(c.metin)}</div></div>\n`; });
if (kp) h += `<div id="kapanis" class="clip c" style="top:${kp.top}px" data-start="${r3(kpA)}" data-duration="${r3(kp.sure)}" data-track-index="2"><div class="title kt">${kelimeler(kp.baslik)}</div><div class="sub">${esc(kp.alt || '')}</div></div>\n`;

const css = `*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#000;font-family:'Inter',sans-serif}
#root{position:relative;width:1080px;height:1920px;overflow:hidden}
#taban{position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover}
.c{position:absolute;left:40px;right:40px;text-align:center}
.band{display:inline-block;background:#e0201b;color:#fff;font-weight:900;font-size:44px;letter-spacing:1.5px;padding:13px 34px 15px;border-radius:14px;box-shadow:0 7px 0 rgba(0,0,0,.4)}
.band b{color:#ffd21f}
.title{font-weight:900;font-size:120px;line-height:1.04;color:#fff;letter-spacing:-1px;-webkit-text-stroke:16px #000;paint-order:stroke fill;text-shadow:0 9px 0 rgba(0,0,0,.6)}
.title.kt{font-size:96px}
.sub{font-weight:900;font-size:60px;color:#fff;-webkit-text-stroke:11px #000;paint-order:stroke fill;margin-top:14px}
.cap{font-weight:900;font-size:72px;line-height:1.1;color:#fff;-webkit-text-stroke:13px #000;paint-order:stroke fill;text-shadow:0 7px 0 rgba(0,0,0,.6)}
.who{display:inline-block;font-weight:900;font-size:34px;letter-spacing:1px;color:#111;padding:5px 18px 6px;border-radius:10px;margin-bottom:10px}
.w{display:inline-block;margin:0 3px;will-change:transform}
.y{color:#ffd21f}
.handle{font-weight:800;font-size:34px;color:#fff;-webkit-text-stroke:7px rgba(0,0,0,.85);paint-order:stroke fill}`;

const js = `
const tl = gsap.timeline({ paused: true });
const q = (s) => Array.from(document.querySelectorAll(s));
// seri bandı: yukarıdan düşer
tl.fromTo('#bant .band', { y: -170, rotation: -4 }, { y: 0, rotation: 0, duration: 0.55, ease: 'back.out(1.6)' }, 0.05);
tl.fromTo('#handle', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.5);
// açılış başlığı: kelimeler sırayla patlar, alt yazı alttan gelir, sonunda küçülerek çıkar
const AC = ${JSON.stringify(ac ? { t0: ac.t0, t1: ac.t1 } : null)};
if (AC) {
  q('#acilis .w').forEach((w, i) => tl.fromTo(w, { opacity: 0, scale: 0.35, rotation: -7 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.42, ease: 'back.out(2.2)' }, AC.t0 + 0.12 + i * 0.16));
  tl.fromTo('#acilis .sub', { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }, AC.t0 + 0.65);
  tl.to('#acilis', { opacity: 0, scale: 0.86, duration: 0.25, ease: 'power2.in' }, AC.t1 - 0.25);
}
// altyazılar: konuşan etiketi zıplar, kelimeler konuşma hızında sırayla gelir, vurgu kelimesi bir kez büyür
const CAPS = ${JSON.stringify(caps.map(c => [r3(c.a), r3(c.b)]))};
CAPS.forEach(([a, b], i) => {
  const who = document.querySelector('#cap' + i + ' .who');
  if (who) tl.fromTo(who, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(2.5)' }, a);
  const ws = q('#cap' + i + ' .w'); const adim = Math.min(0.11, ((b - a) * 0.55) / Math.max(ws.length, 1));
  ws.forEach((w, j) => {
    const t0 = a + 0.03 + j * adim;
    tl.fromTo(w, { opacity: 0, y: 26, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.18, ease: 'back.out(2)' }, t0);
    if (w.classList.contains('y')) tl.to(w, { scale: 1.13, duration: 0.14, ease: 'power2.out' }, t0 + 0.2).to(w, { scale: 1, duration: 0.2, ease: 'power2.inOut' }, t0 + 0.34);
  });
});
// kapanış kartı: satırlar sırayla, "Yoruma yaz" hafifçe zıplar
const KP = ${JSON.stringify(kp ? { a: r3(kpA), sure: kp.sure } : null)};
if (KP) {
  q('#kapanis .ln').forEach((l, i) => tl.fromTo(l, { opacity: 0, y: 60, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.8)' }, KP.a + 0.08 + i * 0.22));
  tl.fromTo('#kapanis .sub', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.4)' }, KP.a + 0.95);
  tl.to('#kapanis .sub', { y: -14, duration: 0.28, ease: 'power1.inOut' }, KP.a + 1.5).to('#kapanis .sub', { y: 0, duration: 0.28, ease: 'power1.inOut' }, KP.a + 1.78);
}
window.__timelines = window.__timelines || {};
window.__timelines['main'] = tl;
tl.seek(0);`;

const html = `<!doctype html>
<html lang="tr" data-resolution="portrait">
<head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="gsap.min.js"></script>
<style>${css}</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${r3(T)}" data-width="1080" data-height="1920" data-fps="24">
${h}</div>
<script>${js}
</script>
</body></html>
`;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify({ id: 'santiye-halleri', name: 'Şantiye Halleri' }));
fs.writeFileSync(path.join(out, 'hyperframes.json'), JSON.stringify({ paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' } }));
console.log(path.join(out, 'index.html'), caps.length, 'altyazı');
