// syntetic.tr kurgu paketi — ortak motor. Sahne dosyası bu dosyayı yükler, sonra scene(t) tanımlayıp K.run(DURATION, scene) çağırır.
// Koordinat: 1080x1920, zemin çizgisi FLOOR=1400. Zaman t saniye.
const C = {
  bgTop:'#0f1d33', bgBot:'#070e1a', wall:'#13233c', floor:'#0b1628',
  line:'#2a4166', amber:'#ffb547', coral:'#ff6b5b', cream:'#efe4cf',
  teal:'#5fd3c6', ink:'#081120'
};
// Dil: sahne URL'sinde ?lang=en varsa İngilizce sürüm. Metinlerde L('Türkçe','English') kullan.
const LANG = new URLSearchParams(location.search).get('lang') || 'tr';
const HANDLES = {tr:'@syntetic.tr', en:'@syntetic.en'};
let HANDLE = HANDLES[LANG] || HANDLES.tr;
const L = (tr, en) => (LANG === 'en' && en !== undefined) ? en : tr;
const W = 1080, H = 1920, FLOOR = 1400;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');

// ---------- yardımcılar ----------
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const sm=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
const lerp=(a,b,k)=>a+(b-a)*k;
const rad=d=>d*Math.PI/180;
const V=(a,l)=>[Math.sin(rad(a))*l, Math.cos(rad(a))*l]; // 0=aşağı, 90=ileri, 180=yukarı
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function glow(color,b){ctx.shadowColor=color;ctx.shadowBlur=b;}
function noGlow(){ctx.shadowBlur=0;ctx.shadowColor='transparent';}

// grain dokusu
const grain=document.createElement('canvas');grain.width=grain.height=512;
(function(){const g=grain.getContext('2d'),d=g.createImageData(512,512);let s=7;
 for(let i=0;i<d.data.length;i+=4){s=(s*16807)%2147483647;const v=s%255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}g.putImageData(d,0,0);})();

// ---------- KARAKTER: "fasulye" gövde + yuvarlak kafa + göz ----------
function figure(o){
  const s=o.s||1, f=o.facing||1, col=o.color||C.cream;
  const L={torso:118*s,r:40*s,ua:62*s,fa:58*s,th:72*s,sh:70*s,w:19*s,body:60*s};
  const P=(p,a,l)=>{const v=V(a,l);return [p[0]+v[0]*f,p[1]+v[1]];};
  const hip=[o.x,o.y];
  const br=Math.sin((window.__t||0)*2.4+(o.x||0)*0.01)*1.5;
  const sh=P(hip,180-(o.lean||0)-br,L.torso+br);
  const limbCol=o.limb||shade(col,-0.18);
  ctx.save();ctx.globalAlpha=o.alpha??1;ctx.lineCap='round';ctx.lineJoin='round';
  const limb=(root,a1,a2,l1,l2,c)=>{const j=P(root,a1,l1),e=P(j,a2,l2);
    ctx.strokeStyle=c;ctx.lineWidth=L.w;ctx.beginPath();ctx.moveTo(...root);ctx.lineTo(...j);ctx.lineTo(...e);ctx.stroke();return e;};
  if(o.glow!==false) glow(col,30*s);
  // arka uzuvlar
  limb(hip,o.th2??o.th??0,o.sh2??o.sh??0,L.th,L.sh,shade(limbCol,-0.25));
  const handB=limb(P(sh,0,10*s),o.ua2??o.ua??0,o.fa2??o.fa??0,L.ua,L.fa,shade(limbCol,-0.25));
  // gövde (kapsül)
  ctx.strokeStyle=col;ctx.lineWidth=L.body;ctx.beginPath();ctx.moveTo(...P(hip,180-(o.lean||0),8*s));ctx.lineTo(...P(sh,0,14*s));ctx.stroke();
  // reflektörlü yelek şeritleri (şantiye): figure({vest:true})
  if(o.vest){const a=P(hip,180-(o.lean||0),8*s),b=P(sh,0,14*s),dx=b[0]-a[0],dy=b[1]-a[1],ln=Math.hypot(dx,dy)||1,nx=-dy/ln,ny=dx/ln;
    noGlow();ctx.strokeStyle=typeof o.vest==='string'?o.vest:'#f6f1dc';ctx.lineWidth=9*s;ctx.lineCap='butt';
    for(const k of [0.36,0.66]){const px=a[0]+dx*k,py=a[1]+dy*k;ctx.beginPath();ctx.moveTo(px-nx*29*s,py-ny*29*s);ctx.lineTo(px+nx*29*s,py+ny*29*s);ctx.stroke();}
    ctx.lineCap='round';if(o.glow!==false)glow(col,30*s);}
  // ön uzuvlar
  limb(hip,o.th??0,o.sh??0,L.th,L.sh,limbCol);
  const hand=limb(P(sh,0,10*s),o.ua??0,o.fa??0,L.ua,L.fa,limbCol);
  // kafa
  const hc=P(P(sh,180-(o.lean||0),L.r+20*s),90,(o.nod||0)*s);
  hc[1]+= (o.nodY||0)*s;
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(hc[0],hc[1],L.r,0,7);ctx.fill();
  noGlow();
  // gözler
  ctx.fillStyle=C.ink;ctx.strokeStyle=C.ink;ctx.lineWidth=5*s;
  const ey=hc[1]-4*s+(o.look||0)*s;
  const bt=((window.__t||0)+(o.x||0)*0.003)%3.1; const blink=bt<0.12&&o.eyes!=='tired';
  for(const dx of [10,27]){const ex=hc[0]+dx*f*s;
    if(o.eyes==='tired'||blink){ctx.beginPath();ctx.moveTo(ex-6*s,ey);ctx.lineTo(ex+6*s,ey);ctx.stroke();}
    else if(o.eyes==='wide'){ctx.beginPath();ctx.arc(ex,ey,6.5*s,0,7);ctx.fill();}
    else{ctx.beginPath();ctx.arc(ex,ey,5*s,0,7);ctx.fill();}}
  if(o.hat)baret(hc[0],hc[1],{s,color:o.hat===true?C.amber:o.hat,facing:f});   // şantiye: figure({hat:C.amber})
  ctx.restore();
  return {hand,handB,head:hc,sh};
}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;
  const f=v=>Math.round(k<0?v*(1+k):v+(255-v)*k);return '#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('');}

// ---------- UI parçaları ----------
// İngilizce sürümde sık etiketler otomatik çevrilir; listede olmayanlar için tag(L('TR','EN'),...) kullan.
const TAG_EN={'SEN':'YOU','OFİS':'OFFICE','EV':'HOME','MESAİ':'OVERTIME','ÇOCUĞUN':'YOUR KID','ÇOCUK':'KID','ANNE':'MOM','ANNEN':'YOUR MOM','ANNEM':'MOM',
  'BABA':'DAD','KARDEŞ':'SIBLING','PATRON':'BOSS','MÜŞTERİ':'CUSTOMER','KASİYER':'CASHIER','MUTFAK':'KITCHEN','SATICI':'SELLER','BANKA':'BANK',
  'ŞANTİYE':'SITE','USTA':'FOREMAN','KALFA':'JOURNEYMAN','İŞÇİ':'WORKER','MÜHENDİS':'ENGINEER','ŞEF':'SITE BOSS','BARET':'HARD HAT','VİNÇ':'CRANE','BETON':'CONCRETE','İSKELE':'SCAFFOLD','TUĞLA':'BRICK','MOLA':'BREAK',
  'MAAŞ':'SALARY','KİRA':'RENT','FATURA':'BILLS','TAKSİT':'INSTALLMENT','MARKET':'GROCERIES','HERKES':'EVERYONE','KOMŞU':'NEIGHBOR','ARKADAŞ':'FRIEND'};
function tag(text,x,y,color,alpha=1,strike=0){
  if(LANG==='en'&&TAG_EN[text])text=TAG_EN[text];
  ctx.save();ctx.globalAlpha=alpha;ctx.font='700 26px Inter';ctx.letterSpacing='5px';
  const w=ctx.measureText(text).width+34;ctx.textAlign='center';ctx.textBaseline='middle';
  rr(x-w/2,y-22,w,44,22);ctx.fillStyle=hexA(color,0.13);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=hexA(color,0.8);ctx.stroke();
  ctx.fillStyle=color;ctx.fillText(text,x+2.5,y+1);
  if(strike>0){ctx.strokeStyle=C.coral;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-w/2-6,y);ctx.lineTo(x-w/2-6+(w+12)*strike,y);ctx.stroke();}
  ctx.restore();
}
function hexA(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16},${(n>>8)&255},${n&255},${a})`;}

function caption(lines,t0,t1,t,size=62,y=240){
  const a=sm(t0,t0+0.35,t)*(1-sm(t1-0.3,t1,t)); if(a<=0)return;
  ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.textBaseline='middle';ctx.letterSpacing='0px';
  const dy=(1-sm(t0,t0+0.4,t))*20;
  lines.forEach((ln,i)=>{ // ln: [[metin,renk],...]
    ctx.font=`800 ${size}px Inter`;
    const total=ln.reduce((s,p)=>s+ctx.measureText(p[0]).width,0);let x=W/2-total/2;
    ln.forEach(p=>{ctx.textAlign='left';ctx.fillStyle=p[1]||'#fff';glow('rgba(0,0,0,.6)',18);ctx.fillText(p[0],x,y+dy+i*size*1.22);x+=ctx.measureText(p[0]).width;});
  });ctx.restore();
}

function clockPanel(x,y,str,pulse=0,alpha=1){
  ctx.save();ctx.globalAlpha=alpha;rr(x-130,y-58,260,116,18);ctx.fillStyle='#0a1426';ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle=hexA(C.amber,0.35+pulse*0.6);ctx.stroke();
  ctx.font='700 70px "DejaVu Sans Mono"';ctx.textAlign='center';ctx.textBaseline='middle';
  glow(C.amber,20+pulse*30);ctx.fillStyle=C.amber;ctx.fillText(str,x,y+3);ctx.restore();
}
function fmt(min){min=Math.floor(min);const h=Math.floor(min/60)%24,m=min%60;return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');}

function lampCone(x,y,w,len,a=1){
  ctx.save();ctx.globalAlpha=a;const g=ctx.createLinearGradient(0,y,0,y+len);
  g.addColorStop(0,hexA(C.amber,0.28));g.addColorStop(1,hexA(C.amber,0));
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-30,y);ctx.lineTo(x+30,y);ctx.lineTo(x+w/2,y+len);ctx.lineTo(x-w/2,y+len);ctx.closePath();ctx.fill();
  const r=ctx.createRadialGradient(x,y+len,10,x,y+len,w*0.6);r.addColorStop(0,hexA(C.amber,0.18));r.addColorStop(1,hexA(C.amber,0));
  ctx.fillStyle=r;ctx.fillRect(x-w,y+len-w*0.3,w*2,w*0.6);ctx.restore();
}

function room(){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,C.bgTop);g.addColorStop(1,C.bgBot);
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // zemin + perspektif ızgara
  ctx.fillStyle=C.floor;ctx.fillRect(0,FLOOR,W,H-FLOOR);
  ctx.strokeStyle=hexA(C.line,0.55);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,FLOOR);ctx.lineTo(W,FLOOR);ctx.stroke();
  ctx.strokeStyle=hexA(C.line,0.22);ctx.lineWidth=1.5;
  for(let i=-8;i<=8;i++){ctx.beginPath();ctx.moveTo(W/2+i*70,FLOOR);ctx.lineTo(W/2+i*260,H);ctx.stroke();}
  for(let k=1;k<7;k++){const y=FLOOR+Math.pow(k/7,1.8)*(H-FLOOR);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
}

function notif(x,y,title,msg,a,scale=1){
  if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.scale(scale,scale);
  rr(-400,-62,800,124,26);ctx.fillStyle='rgba(16,30,54,0.96)';glow('rgba(0,0,0,.6)',30);ctx.fill();noGlow();
  ctx.lineWidth=2;ctx.strokeStyle=hexA(C.amber,0.5);ctx.stroke();
  rr(-370,-34,68,68,16);ctx.fillStyle=C.amber;ctx.fill();
  ctx.fillStyle=C.ink;ctx.font='800 34px Inter';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText((title||'P').trim().charAt(0),-336,2);
  ctx.textAlign='left';ctx.fillStyle=C.amber;ctx.font='800 28px Inter';ctx.letterSpacing='3px';ctx.fillText(title,-280,-20);
  ctx.letterSpacing='0px';ctx.fillStyle='#e9eef7';ctx.font='500 32px Inter';ctx.fillText(msg,-280,22);
  ctx.fillStyle='rgba(233,238,247,.45)';ctx.font='500 24px Inter';ctx.textAlign='right';ctx.fillText(L('şimdi','now'),370,-20);
  ctx.restore();
}

// ================== ZAMAN ==================
function keyed(t,kf){if(t<=kf[0][0])return kf[0][1];for(let i=1;i<kf.length;i++){if(t<=kf[i][0]){const a=kf[i-1],b=kf[i];return lerp(a[1],b[1],(t-a[0])/(b[0]-a[0]));}}return kf[kf.length-1][1];}
function fade(alpha,color='0,0,0'){if(alpha<=0)return;ctx.fillStyle=`rgba(${color},${alpha})`;ctx.fillRect(0,0,W,H);}

// ================== POZLAR (figure() için hazır açı setleri) ==================
// Açılar: 0=aşağı, 90=ileri (bakış yönü), 180=yukarı. th/sh: ön bacak uyluk/baldır, th2/sh2 arka bacak; ua/fa ön kol, ua2/fa2 arka kol.
const POSE={
  stand:{lean:3,th:0,sh:0,th2:0,sh2:0,ua:8,fa:14,ua2:8,fa2:14},
  sit:{lean:2,th:90,sh:0,th2:86,sh2:-4,ua:20,fa:60,ua2:18,fa2:56},          // kalça y = oturak yüksekliği
  sitPhone:{lean:-4,th:90,sh:0,th2:86,sh2:-4,ua:28,fa:140,ua2:22,fa2:146},   // telefon ele: el yüze yakın
  sitType:{lean:9,th:90,sh:0,th2:88,sh2:-2,ua:36,fa:95,ua2:34,fa2:93},       // masada klavye
  think:{lean:2,th:0,sh:0,th2:0,sh2:0,ua:20,fa:160,ua2:8,fa2:14},             // el çenede
  shrug:{lean:0,th:0,sh:0,th2:0,sh2:0,ua:60,fa:130,ua2:60,fa2:130},
  point:{lean:4,th:0,sh:0,th2:0,sh2:0,ua:95,fa:95,ua2:8,fa2:14},
  sad:{lean:12,th:0,sh:0,th2:0,sh2:0,ua:4,fa:6,ua2:4,fa2:6,eyes:'tired',nodY:8},
};
// Yürüme: p = faz (zamanla artar). Kullanım: figure({x,y:STAND_Y-walkBob(p),...walk(p)})
function walk(p,amp=24){const th=amp*Math.sin(p),th2=-amp*Math.sin(p);
  return {lean:4,th,sh:th-22*Math.max(0,-Math.cos(p)),th2,sh2:th2-22*Math.max(0,Math.cos(p)),ua:-22*Math.sin(p),fa:-22*Math.sin(p)+18,ua2:22*Math.sin(p),fa2:22*Math.sin(p)+18};}
function walkBob(p){return 5*Math.abs(Math.sin(p));}
// İki poz arası geçiş (sayısal alanlar)
function blend(a,b,k){const o={...a};for(const key in b){if(typeof b[key]==='number'&&typeof a[key]==='number')o[key]=lerp(a[key],b[key],k);else if(k>0.5)o[key]=b[key];}return o;}
const STAND_Y=FLOOR-142;            // s=1 ayakta kalça yüksekliği
const standY=s=>FLOOR-142*s;        // ölçekli karakter için

// ================== SAHNE OBJELERİ ==================
function desk(x=520,w=280,top=1268){ctx.fillStyle='#1d3254';ctx.fillRect(x,top,w,14);ctx.fillRect(x+20,top+14,12,FLOOR-top-14);ctx.fillRect(x+w-30,top+14,12,FLOOR-top-14);}
function monitor(x=600,y=1110,on=1){rr(x,y,170,118,10);ctx.fillStyle='#0b1426';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#2c4772';ctx.stroke();
  ctx.save();glow(C.teal,40*on);rr(x+10,y+10,150,98,6);ctx.fillStyle=hexA(C.teal,0.15+0.35*on);ctx.fill();ctx.restore();ctx.fillStyle='#2c4772';ctx.fillRect(x+77,y+118,16,40);}
function chair(x=370){ctx.fillStyle='#22385c';ctx.fillRect(x,1328,120,14);ctx.fillRect(x+55,1342,10,58);rr(x-18,1180,22,160,10);ctx.fill();}  // oturan kalça: (x+60, 1322)
function sofa(x=270,w=370){ctx.fillStyle='#24406b';rr(x+20,1180,w-40,60,26);ctx.fill();rr(x,1240,w,95,22);ctx.fill();
  ctx.fillStyle='#1b3156';rr(x-15,1220,50,140,20);ctx.fill();rr(x+w-15,1220,50,140,20);ctx.fill();
  ctx.fillStyle='#16294a';ctx.fillRect(x+15,1360,14,40);ctx.fillRect(x+w-30,1360,14,40);}       // oturan kalça y=1300
function bed(x=200,w=560){ctx.fillStyle='#1b3156';rr(x,1260,w,80,14);ctx.fill();ctx.fillStyle='#2b4a7a';rr(x+10,1230,w-20,50,20);ctx.fill();
  ctx.fillStyle='#e9e2cf';rr(x+20,1205,140,40,18);ctx.fill();ctx.fillStyle='#16294a';rr(x-20,1140,30,260,10);ctx.fill();ctx.fillRect(x+w-14,1330,14,70);}
function floorLamp(x=190,a=1){ctx.strokeStyle='#2c4772';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x,1400);ctx.lineTo(x,980);ctx.stroke();ctx.fillStyle='#2c4772';ctx.fillRect(x-40,1394,80,8);
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle=C.amber;glow(C.amber,40);ctx.beginPath();ctx.moveTo(x-40,980);ctx.lineTo(x+40,980);ctx.lineTo(x+24,930);ctx.lineTo(x-24,930);ctx.closePath();ctx.fill();ctx.restore();noGlow();
  lampCone(x,980,460,420,a);}
function ceilingLamp(x=470,a=1,len=1130){ctx.strokeStyle=C.line;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,230);ctx.stroke();
  ctx.fillStyle='#22385c';ctx.beginPath();ctx.moveTo(x-50,270);ctx.lineTo(x+50,270);ctx.lineTo(x+25,230);ctx.lineTo(x-25,230);ctx.closePath();ctx.fill();lampCone(x,270,560,len,a);}
function windowNight(x=600,y=560,w=380,h=440,{moon=true,city=false}={}){ctx.save();rr(x,y,w,h,10);ctx.fillStyle='#132a52';ctx.fill();ctx.clip();
  if(city){[[0,260,90],[100,200,70],[180,320,110],[300,160,80],[390,240,100],[500,130,90],[600,280,80],[690,200,110],[810,260,80]].forEach(([dx,dy,bw],i)=>{const bx=x+dx*(w/900),by=y+dy*(h/520),bww=bw*(w/900);
      ctx.fillStyle='#0d1a33';ctx.fillRect(bx,by,bww,h);for(let yy=by+20;yy<y+h;yy+=34)for(let xx=bx+12;xx<bx+bww-12;xx+=24){if(((xx*7+yy*13+i)%5)<2){ctx.fillStyle=hexA(C.amber,0.55);ctx.fillRect(xx,yy,10,14);}}});}
  if(moon){ctx.fillStyle='#e9e2cf';glow('#e9e2cf',40);ctx.beginPath();ctx.arc(x+w*0.68,y+110,46,0,7);ctx.fill();noGlow();ctx.fillStyle='#132a52';ctx.beginPath();ctx.arc(x+w*0.68+20,y+95,40,0,7);ctx.fill();}
  for(let i=0;i<14;i++){ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(x+10+((i*97)%(w-20)),y+10+((i*53)%(h*0.6)),3,3);}
  ctx.restore();ctx.strokeStyle=C.line;ctx.lineWidth=6;rr(x,y,w,h,10);ctx.stroke();ctx.beginPath();ctx.moveTo(x+w/2,y);ctx.lineTo(x+w/2,y+h);ctx.lineWidth=4;ctx.stroke();}
function door(x=975,light=1){ctx.save();rr(x,1030,120,370,6);ctx.fillStyle='#091222';ctx.fill();
  if(light>0){const g=ctx.createLinearGradient(x,0,x+105,0);g.addColorStop(0,hexA(C.amber,0.55*light));g.addColorStop(1,hexA(C.amber,0.25*light));ctx.fillStyle=g;ctx.fill();}
  ctx.restore();ctx.strokeStyle=C.line;ctx.lineWidth=6;ctx.strokeRect(x,1030,140,370);}
function plant(x=75){ctx.fillStyle='#1d3254';ctx.fillRect(x-35,1320,70,80);ctx.fillStyle='#2f6b62';for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(x+(i-2)*14,1290-i%2*20,14,44,(i-2)*0.35,0,7);ctx.fill();}}
function frame(x=120,y=640){ctx.strokeStyle=C.line;ctx.lineWidth=4;rr(x,y,200,150,6);ctx.stroke();ctx.beginPath();ctx.moveTo(x+20,y+130);ctx.lineTo(x+70,y+60);ctx.lineTo(x+110,y+100);ctx.lineTo(x+180,y+40);ctx.stroke();}
// Telefon: (x,y) merkez, lit=true ise kehribar parlar, buzz>0 titreşir
function phone(x,y,{lit=false,color=null,buzz=0,rot=-0.35,t=0}={}){const bx=buzz>0?Math.sin(t*90)*4*buzz:0;ctx.save();ctx.translate(x+bx,y);ctx.rotate(rot);rr(-20,-36,40,72,8);ctx.fillStyle='#0a1222';ctx.fill();
  const c=color||(lit?C.amber:C.teal);glow(c,40);rr(-15,-30,30,60,5);ctx.fillStyle=hexA(c,lit?0.8:0.55);ctx.fill();ctx.restore();
  const g=ctx.createRadialGradient(x,y,5,x,y,170);g.addColorStop(0,hexA(c,lit?0.28:0.12));g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-170,y-170,340,340);
  if(buzz>0){for(let i=0;i<3;i++){const r_=((t*120)+i*30)%90;ctx.strokeStyle=hexA(C.amber,(1-r_/90)*buzz);ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,30+r_,-1.2,-0.2);ctx.stroke();ctx.beginPath();ctx.arc(x,y,30+r_,Math.PI+0.2,Math.PI+1.2);ctx.stroke();}}}
// Konuşma balonu
function bubble(x,y,text,a,color){if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.font='700 34px Inter';ctx.letterSpacing='0px';
  const w=ctx.measureText(text).width+48;const dy=(1-a)*12;
  rr(x-w/2,y-36+dy,w,72,36);ctx.fillStyle=C.cream;glow('rgba(0,0,0,.5)',20);ctx.fill();noGlow();
  ctx.beginPath();ctx.moveTo(x-12,y+34+dy);ctx.lineTo(x+12,y+34+dy);ctx.lineTo(x,y+56+dy);ctx.closePath();ctx.fill();
  ctx.fillStyle=color||C.ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y+2+dy);ctx.restore();}
// Büyük kart (test videoları için: soru kartı, sayaç, seçenek kutuları)
function card(x,y,w,h,{fill='rgba(16,30,54,0.96)',stroke=C.amber,alpha=1,r=26}={}){ctx.save();ctx.globalAlpha=alpha;rr(x-w/2,y-h/2,w,h,r);ctx.fillStyle=fill;glow('rgba(0,0,0,.5)',30);ctx.fill();noGlow();ctx.lineWidth=3;ctx.strokeStyle=hexA(stroke,0.7);ctx.stroke();ctx.restore();}
function bigText(text,x,y,size=72,color='#fff',alpha=1,weight=800){if(alpha<=0)return;ctx.save();ctx.globalAlpha=alpha;ctx.font=`${weight} ${size}px Inter`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.letterSpacing='0px';ctx.fillStyle=color;glow('rgba(0,0,0,.6)',18);ctx.fillText(text,x,y);ctx.restore();}
// Geri sayım halkası (testler)
function countdown(x,y,r,remaining,total,alpha=1){ctx.save();ctx.globalAlpha=alpha;ctx.lineWidth=12;ctx.strokeStyle=hexA(C.line,0.8);ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();
  ctx.strokeStyle=remaining/total<0.3?C.coral:C.amber;glow(ctx.strokeStyle,20);ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(remaining/total));ctx.stroke();noGlow();
  ctx.font='800 64px Inter';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(Math.ceil(remaining)),x,y+2);ctx.restore();}
// Kapanış kartı (son 2-3 sn)
function endCard(t,t0){const a=sm(t0,t0+0.6,t);if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.font='700 40px Inter';ctx.letterSpacing='6px';ctx.fillStyle=C.amber;ctx.fillText(HANDLE.toUpperCase(),W/2,1380);
  ctx.font='500 32px Inter';ctx.letterSpacing='1px';ctx.fillStyle='rgba(239,228,207,.7)';ctx.fillText(L('Takip et, sorgulamaya devam et.','Follow for more. Keep questioning.'),W/2,1440);ctx.restore();}

// ================== ŞANTİYE KİTİ ==================
// Kullanım: room() yerine site(t). Karakterlere baret + yelek: figure({hat:C.amber, vest:true, ...}).
// Kameralı (kaydırmalı) sahnede parçaları ayrı çağır: siteSky(t) ekran uzayında, skyline()/siteGround() dünya uzayında.
const SITE={concrete:'#22385c',concreteD:'#1a2c4b',steel:'#3b5788',wood:'#8a6a3a',brick:'#b5673d',brickD:'#7a4226',rebar:'#7c8fb0',drum:'#c9d3e3'};
// Baret: (x,y) = kafa merkezi. Elde/yerde/büyük göstermek için doğrudan çağır (rot ile çevir).
function baret(x,y,{s=1,color=C.amber,facing=1,rot=0,alpha=1,glowOn=true,open=false}={}){   // open=true: ters çevrilince içi (ağzı) görünür
  ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(rot);ctx.scale(facing*s,s);
  if(glowOn)glow(color,18);ctx.fillStyle=color;
  ctx.beginPath();ctx.arc(0,-20,44,Math.PI,0);ctx.closePath();ctx.fill();noGlow();   // kubbe
  rr(-48,-27,118,13,6);ctx.fill();                                                   // siperlik (öne uzun)
  ctx.fillStyle=shade(color,0.4);rr(-8,-66,16,42,8);ctx.fill();                      // orta sırt
  ctx.fillStyle=shade(color,-0.22);rr(-44,-27,88,5,2);ctx.fill();                    // bant gölgesi
  if(open){ctx.fillStyle=shade(color,-0.6);ctx.beginPath();ctx.ellipse(0,-25,42,10,0,0,7);ctx.fill();}
  ctx.restore();}
function siteSky(t=0){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a1529');g.addColorStop(0.7,C.bgTop);g.addColorStop(1,'#1a2f52');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let i=0;i<44;i++){const x=(i*211+60)%W,y=(i*127+40)%1320,tw=0.3+0.3*Math.sin(t*1.7+i);ctx.fillStyle=`rgba(255,255,255,${tw})`;ctx.fillRect(x,y,3,3);}}
function skyline(x0=0,x1=W,base=FLOOR,{seed=3,maxH=420,alpha=1}={}){ctx.save();ctx.globalAlpha*=alpha;let x=x0,s=seed*7919+1;const rnd=()=>{s=(s*16807)%2147483647;return (s%1000)/1000;};
  while(x<x1){const bw=70+rnd()*110,bh=120+rnd()*maxH;ctx.fillStyle='#0c1930';ctx.fillRect(x,base-bh,bw,bh);
    for(let yy=base-bh+22;yy<base-20;yy+=38)for(let xx=x+12;xx<x+bw-16;xx+=26){if(rnd()<0.2){ctx.fillStyle=hexA(C.amber,0.4);ctx.fillRect(xx,yy,10,14);}}
    x+=bw+8+rnd()*30;}ctx.restore();}
function siteGround(x0=0,x1=W,y=FLOOR,depth=H-FLOOR){ctx.fillStyle=C.floor;ctx.fillRect(x0,y,x1-x0,depth);ctx.strokeStyle=hexA(C.line,0.6);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();
  let s=11;const rnd=()=>{s=(s*16807)%2147483647;return (s%1000)/1000;};ctx.fillStyle=hexA(C.line,0.4);
  for(let i=0;i<Math.round((x1-x0)/26);i++){const px=x0+rnd()*(x1-x0),py=y+12+rnd()*rnd()*Math.min(depth-20,420);ctx.beginPath();ctx.ellipse(px,py,4+rnd()*9,2+rnd()*3,0,0,7);ctx.fill();}}
function site(t=0,o={}){siteSky(t);if(o.skyline!==false)skyline(-40,W+40,FLOOR,{seed:o.seed||3,maxH:o.maxH||420});siteGround(0,W,FLOOR,H-FLOOR);}
// Betonarme karkas: x sol kenar, w genişlik. i. döşemenin üstü: base - i*fh. filiz=true ise kolonlar üstte devam eder (inşaat sürüyor).
function frameBuilding(x,w,floors,{fh=250,base=FLOOR,cols=3,colW=30,slabH=22,filiz=true}={}){
  const topY=base-floors*fh,ext=filiz?fh*0.45:0;
  for(let c=0;c<cols;c++){const cx=x+(w-colW)*c/(cols-1);ctx.fillStyle=SITE.concreteD;ctx.fillRect(cx,topY-ext,colW,base-topY+ext);
    if(filiz){ctx.strokeStyle=SITE.rebar;ctx.lineWidth=Math.max(3,colW*0.09);ctx.lineCap='butt';[0.2,0.5,0.8].forEach((k,i)=>{ctx.beginPath();ctx.moveTo(cx+colW*k,topY-ext);ctx.lineTo(cx+colW*k,topY-ext-colW*(1.3+0.35*((i+c)%3)));ctx.stroke();});}}
  for(let i=1;i<=floors;i++){const y=base-i*fh;ctx.fillStyle=SITE.concrete;ctx.fillRect(x-14,y,w+28,slabH);ctx.fillStyle=hexA(C.line,0.7);ctx.fillRect(x-14,y,w+28,3);}
  return {top:topY,slab:i=>base-i*fh};}
// İskele: x sol dikme, w genişlik. i. platformun üstü: base - i*lh
function scaffold(x,w,levels,{lh=250,base=FLOOR,rail=true}={}){
  const top=base-levels*lh-(rail?lh*0.42:0);ctx.lineCap='butt';ctx.strokeStyle=SITE.steel;ctx.lineWidth=8;
  for(const px of [x,x+w]){ctx.beginPath();ctx.moveTo(px,base);ctx.lineTo(px,top);ctx.stroke();}
  ctx.lineWidth=4;ctx.strokeStyle=hexA(SITE.steel,0.75);
  for(let i=0;i<levels;i++){const y0=base-i*lh,y1=base-(i+1)*lh;ctx.beginPath();if(i%2){ctx.moveTo(x,y0);ctx.lineTo(x+w,y1);}else{ctx.moveTo(x+w,y0);ctx.lineTo(x,y1);}ctx.stroke();}
  for(let i=1;i<=levels;i++){const y=base-i*lh;ctx.fillStyle=SITE.wood;ctx.fillRect(x-10,y,w+20,12);ctx.fillStyle=shade(SITE.wood,-0.3);ctx.fillRect(x-10,y+12,w+20,4);
    if(rail){ctx.strokeStyle=SITE.steel;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,y-lh*0.4);ctx.lineTo(x+w,y-lh*0.4);ctx.stroke();}}
  return {platform:i=>base-i*lh};}
// Kule vinç: x kule ekseni, facing bom yönü. trolley 0..1 araba konumu, drop halat boyu. Dönüş: kanca ucu.
function crane(x,{h=1150,jib=560,back=190,base=FLOOR,facing=1,trolley=0.65,drop=320,t=0,alpha=1,color=SITE.steel}={}){
  ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineCap='butt';ctx.lineJoin='round';
  const top=base-h,mw=46,jh=34,x1=x+facing*jib,x0=x-facing*back;
  ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x-mw/2,base);ctx.lineTo(x-mw/2,top);ctx.moveTo(x+mw/2,base);ctx.lineTo(x+mw/2,top);ctx.stroke();
  ctx.lineWidth=3;ctx.beginPath();for(let y=base,i=0;y>top;y-=mw,i++){ctx.moveTo(x+(i%2?-1:1)*mw/2,y);ctx.lineTo(x+(i%2?1:-1)*mw/2,Math.max(top,y-mw));}ctx.stroke();
  ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x0,top);ctx.lineTo(x1,top);ctx.moveTo(x,top-jh);ctx.lineTo(x1,top-jh*0.3);ctx.stroke();
  ctx.lineWidth=3;ctx.beginPath();const n=Math.max(4,Math.round(jib/40));for(let i=0;i<n;i++){const a=x+facing*jib*i/n,b=x+facing*jib*(i+0.5)/n,c=x+facing*jib*(i+1)/n;ctx.moveTo(a,top);ctx.lineTo(b,top-jh+jh*0.7*(i+0.5)/n);ctx.lineTo(c,top);}ctx.stroke();
  const ax=x,ay=top-130;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-mw/2,top);ctx.lineTo(ax,ay);ctx.lineTo(x+mw/2,top);ctx.stroke();
  ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(x+facing*jib*0.7,top-jh*0.5);ctx.moveTo(ax,ay);ctx.lineTo(x0,top);ctx.stroke();
  ctx.fillStyle=SITE.concrete;ctx.fillRect(Math.min(x0,x0+facing*70),top,70,56);
  ctx.fillStyle='#16294a';ctx.fillRect(x+(facing>0?mw/2:-mw/2-54),top+8,54,48);ctx.fillStyle=hexA(C.teal,0.55);ctx.fillRect(x+(facing>0?mw/2+8:-mw/2-46),top+16,38,22);
  const tx=x+facing*jib*trolley,hx=tx+Math.sin(t*0.9)*10,hy=top+drop;
  ctx.fillStyle=color;ctx.fillRect(tx-18,top,36,12);ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(tx,top+12);ctx.lineTo(hx,hy);ctx.stroke();
  ctx.lineWidth=5;ctx.strokeStyle=C.amber;ctx.beginPath();ctx.arc(hx,hy+12,12,-0.3,Math.PI*1.1);ctx.stroke();
  const bl=Math.sin(t*4)>0.2?1:0.25;ctx.fillStyle=hexA(C.coral,bl);glow(C.coral,20*bl);ctx.beginPath();ctx.arc(ax,ay-8,7,0,7);ctx.fill();noGlow();
  ctx.restore();return {hook:[hx,hy+24],top:[ax,ay]};}
// Tuğla (96x52), tuğla istifi, koni, bariyer, el arabası, çimento torbası, transmikser, konteyner, projektör
function brick(x,y,{s=1,rot=0,alpha=1}={}){ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);rr(-48,-26,96,52,6);ctx.fillStyle=SITE.brick;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=SITE.brickD;ctx.stroke();
  ctx.fillStyle=SITE.brickD;for(const dx of [-28,0,28]){rr(dx-9,-13,18,26,4);ctx.fill();}ctx.restore();}
function brickStack(x,base=FLOOR,rows=3,cols=3,s=1){for(let r=0;r<rows;r++)for(let c=0;c<cols-(r%2);c++)brick(x+(c+(r%2)*0.5)*100*s+48*s,base-26*s-r*54*s,{s});}  // x = sol kenar
function cone(x,base=FLOOR,s=1){ctx.save();ctx.translate(x,base);ctx.scale(s,s);ctx.fillStyle=C.amber;ctx.beginPath();ctx.moveTo(-26,0);ctx.lineTo(-8,-78);ctx.lineTo(8,-78);ctx.lineTo(26,0);ctx.closePath();ctx.fill();
  ctx.fillStyle=C.cream;ctx.beginPath();ctx.moveTo(-18,-34);ctx.lineTo(-13,-54);ctx.lineTo(13,-54);ctx.lineTo(18,-34);ctx.closePath();ctx.fill();ctx.fillStyle=shade(C.amber,-0.3);rr(-36,-7,72,11,4);ctx.fill();ctx.restore();}
function barrier(x,w=260,base=FLOOR){ctx.fillStyle=SITE.steel;ctx.fillRect(x+14,base-120,8,120);ctx.fillRect(x+w-22,base-120,8,120);
  ctx.save();rr(x,base-128,w,40,6);ctx.clip();ctx.fillStyle=C.cream;ctx.fillRect(x,base-128,w,40);ctx.fillStyle=C.amber;
  for(let i=-1;i<w/40+1;i++){ctx.beginPath();ctx.moveTo(x+i*40,base-88);ctx.lineTo(x+i*40+20,base-88);ctx.lineTo(x+i*40+44,base-128);ctx.lineTo(x+i*40+24,base-128);ctx.closePath();ctx.fill();}ctx.restore();}
function wheelbarrow(x,base=FLOOR,{facing=1,load=true,s=1}={}){ctx.save();ctx.translate(x,base);ctx.scale(facing*s,s);   // tutamak ucu: (x-95*facing*s, base-78*s)
  ctx.strokeStyle=SITE.steel;ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-95,-78);ctx.lineTo(40,-50);ctx.moveTo(-40,-50);ctx.lineTo(-52,0);ctx.stroke();
  if(load){ctx.fillStyle='#6f7f99';ctx.beginPath();ctx.ellipse(2,-86,54,24,0,Math.PI,0);ctx.fill();}
  ctx.fillStyle='#2f4a78';ctx.beginPath();ctx.moveTo(-56,-88);ctx.lineTo(62,-88);ctx.lineTo(40,-44);ctx.lineTo(-36,-44);ctx.closePath();ctx.fill();
  ctx.fillStyle='#0a1222';ctx.beginPath();ctx.arc(52,-22,22,0,7);ctx.fill();ctx.fillStyle=SITE.steel;ctx.beginPath();ctx.arc(52,-22,7,0,7);ctx.fill();ctx.restore();}
function cementBags(x,base=FLOOR,n=3){for(let i=0;i<n;i++){const y=base-34-i*36,dx=(i%2)*10;rr(x+dx,y,110,34,10);ctx.fillStyle=i%2?'#93a0b5':'#a9b4c6';ctx.fill();ctx.fillStyle='#5b6a84';ctx.fillRect(x+dx+38,y+8,34,18);}}
function mixer(x,base=FLOOR,{t=0,facing=1,s=1}={}){ctx.save();ctx.translate(x,base);ctx.scale(facing*s,s);   // transmikser; kabin facing yönünde, tambur döner
  ctx.fillStyle='#16294a';ctx.fillRect(-230,-72,450,24);rr(120,-196,112,136,14);ctx.fillStyle='#2f4a78';ctx.fill();ctx.fillStyle=hexA(C.teal,0.5);rr(162,-178,58,54,8);ctx.fill();
  ctx.save();ctx.translate(-62,-158);ctx.rotate(-0.2);ctx.beginPath();ctx.ellipse(0,0,168,84,0,0,7);ctx.fillStyle=SITE.drum;ctx.fill();ctx.clip();
  ctx.strokeStyle=C.amber;ctx.lineWidth=16;for(let i=-3;i<7;i++){const ox=((t*60)%90)+i*90-260;ctx.beginPath();ctx.moveTo(ox,-100);ctx.lineTo(ox+70,100);ctx.stroke();}ctx.restore();
  ctx.strokeStyle=SITE.steel;ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-218,-150);ctx.lineTo(-292,-74);ctx.stroke();
  for(const wx of [-170,-88,152]){ctx.fillStyle='#0a1222';ctx.beginPath();ctx.arc(wx,-36,36,0,7);ctx.fill();ctx.fillStyle=SITE.steel;ctx.beginPath();ctx.arc(wx,-36,12,0,7);ctx.fill();}
  ctx.restore();}
function container(x,w=420,base=FLOOR,{label=null,lit=1}={}){const h=250,y=base-h-18;ctx.fillStyle='#16294a';ctx.fillRect(x+20,base-18,24,18);ctx.fillRect(x+w-44,base-18,24,18);
  rr(x,y,w,h,8);ctx.fillStyle='#1d3254';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=C.line;ctx.stroke();
  ctx.strokeStyle=hexA(C.line,0.45);ctx.lineWidth=2;for(let xx=x+22;xx<x+w-8;xx+=22){ctx.beginPath();ctx.moveTo(xx,y+10);ctx.lineTo(xx,y+h-10);ctx.stroke();}
  ctx.fillStyle='#0d1a33';rr(x+w-122,y+58,86,h-58,4);ctx.fill();
  ctx.save();glow(C.amber,30*lit);ctx.fillStyle=hexA(C.amber,0.2+0.5*lit);rr(x+40,y+62,150,90,6);ctx.fill();ctx.restore();ctx.strokeStyle=C.line;ctx.lineWidth=4;rr(x+40,y+62,150,90,6);ctx.stroke();
  if(label)tag(label,x+w/2,y-34,C.cream);}
function floodlight(x,{h=620,base=FLOOR,a=1,facing=1}={}){ctx.strokeStyle=SITE.steel;ctx.lineWidth=8;ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x,base-h);ctx.stroke();ctx.fillStyle=SITE.steel;ctx.fillRect(x-34,base-8,68,8);
  const hx=x+facing*34,hy=base-h;ctx.fillStyle='#16294a';rr(hx-40,hy-22,80,40,6);ctx.fill();ctx.save();ctx.globalAlpha=a;glow(C.amber,40);ctx.fillStyle=C.amber;rr(hx-32,hy+10,64,10,4);ctx.fill();ctx.restore();noGlow();
  lampCone(hx,hy+20,620,h-20,a);}
// Şantiye pozları
POSE.lookUp={lean:-7,th:0,sh:0,th2:0,sh2:0,ua:10,fa:24,ua2:10,fa2:24,nodY:-6,look:-6,eyes:'wide'};
POSE.carry={lean:6,th:0,sh:0,th2:0,sh2:0,ua:42,fa:92,ua2:38,fa2:88};
POSE.headHands={lean:-4,th:0,sh:0,th2:0,sh2:0,ua:150,fa:205,ua2:150,fa2:205,eyes:'wide'};   // "eyvah": eller başta
function hammering(p){const k=Math.max(0,Math.sin(p));return {lean:8,th:0,sh:0,th2:0,sh2:0,ua:70+70*k,fa:95+85*k,ua2:30,fa2:80};}   // p = t*hız; kol kalkar, iner
function shoveling(p){const k=0.5+0.5*Math.sin(p);return {lean:14+10*k,th:14,sh:-8,th2:-16,sh2:4,ua:40+30*k,fa:70+40*k,ua2:20+20*k,fa2:60+30*k};}

// ================== SON İŞLEM + ÇALIŞTIRICI ==================
function post(t,frameNo){
  const v=ctx.createRadialGradient(W/2,H*0.55,W*0.35,W/2,H*0.55,H*0.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.6)');
  ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=0.05;ctx.globalCompositeOperation='overlay';const ox=(frameNo*137)%512,oy=(frameNo*271)%512;
  for(let x=-ox;x<W;x+=512)for(let y=-oy;y<H;y+=512)ctx.drawImage(grain,x,y);ctx.restore();
  ctx.save();ctx.globalAlpha=0.55;ctx.font='600 26px Inter';ctx.letterSpacing='3px';ctx.fillStyle=C.cream;ctx.textAlign='center';ctx.fillText(HANDLE,W/2,1780);ctx.restore();
}
const K={run(duration,sceneFn){window.DURATION=duration;
  window.render=(t,frameNo=0)=>{window.__t=t;ctx.save();ctx.letterSpacing='0px';sceneFn(t);ctx.restore();post(t,frameNo);};
  document.fonts.load('800 40px Inter').then(()=>{window.ready=true;window.render(0);});}};
