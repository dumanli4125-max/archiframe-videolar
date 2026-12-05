const { chromium } = require('playwright');
const css = `html,body{margin:0;background:transparent;width:1080px;height:1920px;overflow:hidden;font-family:'Inter',sans-serif}
.c{position:absolute;left:0;right:0;text-align:center}
.band{display:inline-block;background:#e0201b;color:#fff;font-weight:900;font-size:44px;letter-spacing:1.5px;
 padding:13px 34px 15px;border-radius:14px;box-shadow:0 7px 0 rgba(0,0,0,.4)}
.band b{color:#ffd21f}
.title{font-weight:900;font-size:98px;line-height:1.05;color:#fff;letter-spacing:-1px;
 -webkit-text-stroke:15px #000;paint-order:stroke fill;text-shadow:0 9px 0 rgba(0,0,0,.6)}
.cap{font-weight:900;font-size:78px;line-height:1.08;color:#fff;-webkit-text-stroke:13px #000;paint-order:stroke fill;text-shadow:0 7px 0 rgba(0,0,0,.6)}
.y{color:#ffd21f}
.handle{font-weight:800;font-size:34px;color:#fff;-webkit-text-stroke:7px rgba(0,0,0,.85);paint-order:stroke fill}`;
const L = {
 banner:`<div class="c" style="top:64px"><div class="band">ŞANTİYE HALLERİ <b>•</b> BÖLÜM 1</div></div><div class="c handle" style="top:1508px">@syntetic.tr</div>`,
 title:`<div class="c title" style="top:1150px">ÖNCE SIKLAŞTIR,<br><span class="y">SONRA DÖK!</span></div>`,
 cap1:`<div class="c cap" style="top:1330px">Hocam, <span class="y">beton yolda.</span></div>`,
 cap2:`<div class="c cap" style="top:1330px">Demire bir bakın.</div>`,
 cap3:`<div class="c cap" style="top:1330px">Etriyeler <span class="y">seyrek</span> şefim.</div>`,
 cap4:`<div class="c cap" style="top:1330px">Projede <span class="y">on beş santim.</span></div>`,
 cap5:`<div class="c cap" style="top:1290px">Usta sıklaştırır hocam,<br><span class="y">biz dökelim.</span></div>`,
 cap6:`<div class="c cap" style="top:1290px">Önce sıklaştır,<br><span class="y">sonra dök.</span></div>`,
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [k,h] of Object.entries(L)){await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style>${h}`);
 await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:k+'.png',omitBackground:true});}
await b.close();})();
