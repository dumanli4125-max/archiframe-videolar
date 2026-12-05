// node katmanlar.js <kurgu.json> <çıktı-klasörü>  → banner.png, acilis.png, kapanis.png, cap_<i>.png (1080x1920, saydam)
// Altyazıda *yıldız arası* sarı vurgulanır, "|" satır kırar.
const { chromium } = require('playwright'); const fs = require('fs');
const k = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const out = process.argv[3] || '.';
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const fmt = s => esc(s).replace(/\*([^*]+)\*/g,'<span class="y">$1</span>').replace(/\|/g,'<br>');
const css = `html,body{margin:0;background:transparent;width:1080px;height:1920px;overflow:hidden;font-family:'Inter',sans-serif}
.c{position:absolute;left:40px;right:40px;text-align:center}
.band{display:inline-block;background:#e0201b;color:#fff;font-weight:900;font-size:44px;letter-spacing:1.5px;padding:13px 34px 15px;border-radius:14px;box-shadow:0 7px 0 rgba(0,0,0,.4)}
.band b{color:#ffd21f}
.title{font-weight:900;font-size:120px;line-height:1.04;color:#fff;letter-spacing:-1px;-webkit-text-stroke:16px #000;paint-order:stroke fill;text-shadow:0 9px 0 rgba(0,0,0,.6)}
.sub{font-weight:900;font-size:60px;color:#fff;-webkit-text-stroke:11px #000;paint-order:stroke fill;margin-top:14px}
.cap{font-weight:900;font-size:72px;line-height:1.1;color:#fff;-webkit-text-stroke:13px #000;paint-order:stroke fill;text-shadow:0 7px 0 rgba(0,0,0,.6)}
.who{display:inline-block;font-weight:900;font-size:34px;letter-spacing:1px;color:#111;padding:5px 18px 6px;border-radius:10px;margin-bottom:10px}
.y{color:#ffd21f}
.handle{font-weight:800;font-size:34px;color:#fff;-webkit-text-stroke:7px rgba(0,0,0,.85);paint-order:stroke fill}`;
const WHO = { S: ['ŞEF', '#ff9a3c'], K: ['KONTROL', '#d8f04a'] };
const L = { banner: `<div class="c" style="top:64px"><div class="band">${fmt(k.bant)}</div></div><div class="c handle" style="top:1560px">${esc(k.handle)}</div>`,
  acilis: `<div class="c title" style="top:${k.acilis.top}px">${fmt(k.acilis.baslik)}<div class="sub">${fmt(k.acilis.alt||'')}</div></div>`,
  kapanis: `<div class="c title" style="top:${k.kapanis.top}px;font-size:96px">${fmt(k.kapanis.baslik)}<div class="sub">${fmt(k.kapanis.alt||'')}</div></div>` };
let i = 0; for (const s of k.sahneler) for (const a of s.altyazi) { a._id = 'cap_' + (i++);
  const w = WHO[a.kim]; L[a._id] = `<div class="c" style="top:${a.top||k.capTop}px">${w?`<div><span class="who" style="background:${w[1]}">${w[0]}</span></div>`:''}<div class="cap">${fmt(a.metin)}</div></div>`; }
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, h] of Object.entries(L)) { await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style>${h}`);
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${out}/${n}.png`, omitBackground: true }); }
  await b.close(); })();
