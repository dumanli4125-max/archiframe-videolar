// Playwright gerektirmeyen render (Windows yerel): yüklü Chrome'u headless açar, DevTools protokolüyle kare alır.
// Kullanım: node render-cdp.js <scene.html> <out.mp4> [fps]   |  node render-cdp.js <scene.html> --stills t1,t2,... <dir>
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
const CHROME = [process.env.CHROME_PATH, process.env.LOCALAPPDATA && process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find(p => p && fs.existsSync(p));
const getJSON = (u) => new Promise((res, rej) => http.get(u, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } }); }).on('error', rej));
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Inter yazı tipi: sistemde kurulu değilse (bu Windows makinesinde değil) yerel bir klasörden sayfaya FontFace olarak eklenir.
// Arama sırası: SYN_FONT_DIR, uretim/kit/fonts, Unity Editor'ün Fonts klasörü. Bulunamazsa uyarı verir (yazılar serif çıkar).
const FONT_W = { Thin: 100, ExtraLight: 200, Light: 300, Regular: 400, Medium: 500, SemiBold: 600, Bold: 700, ExtraBold: 800, Black: 900 };
function interFonts() {
  const dirs = [process.env.SYN_FONT_DIR, path.join(__dirname, 'kit', 'fonts')];
  for (const pf of [process.env.ProgramFiles, process.env['ProgramFiles(x86)']]) { if (!pf || !fs.existsSync(pf)) continue;
    for (const d of fs.readdirSync(pf)) if (/^Unity/i.test(d)) dirs.push(path.join(pf, d, 'Editor', 'Data', 'Resources', 'Fonts')); }
  for (const d of dirs) { if (!d || !fs.existsSync(d)) continue; const out = [];
    for (const f of fs.readdirSync(d)) { const m = /^Inter-([A-Za-z]+)\.(otf|ttf|woff2?)$/.exec(f); if (m && FONT_W[m[1]]) out.push({ w: FONT_W[m[1]], url: 'file:///' + path.join(d, f).replace(/\\/g, '/').split('/').map(encodeURIComponent).join('/').replace('%3A', ':') }); }
    if (out.length) return out; }
  return [];
}
(async () => {
  const [scene, out, arg3, arg4] = process.argv.slice(2);
  const port = 9300 + Math.floor(Math.random() * 500);
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'syn-chrome-'));
  const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1080,1920',
    '--allow-file-access-from-files', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 60; i++) { try { targets = await getJSON(`http://127.0.0.1:${port}/json`); if (targets.find(t => t.type === 'page')) break; } catch (e) {} await sleep(250); }
  const page = targets.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pend = new Map();
  ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 500)); return r.result.result.value; };
  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  const [sFile, sQuery] = scene.split('?');
  const url = 'file:///' + path.resolve(sFile).replace(/\\/g, '/').split('/').map(encodeURIComponent).join('/').replace('%3A', ':') + (sQuery ? '?' + sQuery : '');
  const fonts = interFonts();
  if (fonts.length) await send('Page.addScriptToEvaluateOnNewDocument', { source:
    `(()=>{const F=${JSON.stringify(fonts)};const add=()=>{F.forEach(f=>document.fonts.add(new FontFace('Inter','url("'+f.url+'")',{weight:String(f.w)})));};` +
    `if(document.fonts)add();})();` });
  else console.error('UYARI: Inter yazı tipi bulunamadı (SYN_FONT_DIR ile klasör verin); yazılar yedek yazı tipiyle çizilir.');
  await send('Page.enable');
  await send('Page.navigate', { url });
  for (let i = 0; i < 200; i++) { try { if (await ev('window.ready === true')) break; } catch (e) {} await sleep(100); }
  if (!(await ev('window.ready === true'))) { console.error('sahne hazır olmadı'); process.exit(2); }
  await ev(`Promise.all([...document.fonts].map(f=>f.load().catch(e=>null))).then(()=>document.fonts.ready).then(()=>(window.render(0,0),true))`);
  const interOk = await ev(`[...document.fonts].some(f=>f.family.replace(/["']/g,'')==='Inter'&&f.status==='loaded')`);
  if (fonts.length && !interOk) console.error("UYARI: Inter yüklenemedi.", await ev(`JSON.stringify([...document.fonts].map(f=>[f.family,f.weight,f.status]))`));
  if (process.env.SYN_DEBUG) console.error(await ev(`JSON.stringify([...document.fonts].map(f=>[f.family,f.weight,f.status]))`));
  const shot = async (t, f) => { const d = await ev(`(window.render(${t},${f}), document.getElementById('c').toDataURL('image/png'))`); return Buffer.from(d.split(',')[1], 'base64'); };
  if (out === '--stills') {
    fs.mkdirSync(arg4, { recursive: true });
    for (const t of arg3.split(',').map(Number)) fs.writeFileSync(path.join(arg4, `s_${t}.png`), await shot(t, 0));
  } else {
    const fps = Number(arg3 || 30), dur = await ev('window.DURATION'), n = Math.round(dur * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) { const buf = await shot(i / fps, i); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  ws.close(); ch.kill();
  setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {} process.exit(0); }, 500);
})().catch(e => { console.error(e); process.exit(1); });
