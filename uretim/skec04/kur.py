#!/usr/bin/env python3
"""Uzun bölüm kurgusu: ham klipleri kırpıp birleştirir, bant + altyazı + açılış/kapanış yazılarını bindirir, sesi -14 LUFS yapar.
Kullanım: python3 uretim/skec04/kur.py <ham-klip-klasörü> [çıktı.mp4]
kurgu.json: sahneler[{dosya, bas, son, altyazi[{kim, metin, t0, t1}]}] — zamanlar ham klibin kendi saniyesi."""
import json, os, subprocess, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.abspath(os.path.join(H, '..', '..'))
K = json.load(open(os.path.join(H, 'kurgu.json'), encoding='utf-8'))
HAM = os.path.abspath(sys.argv[1]); CIKTI = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(KOK, 'videolar', K['cikti']))
T = tempfile.mkdtemp(); run = lambda c: subprocess.run(c, check=True)
run(['node', os.path.join(H, 'katmanlar.js'), os.path.join(H, 'kurgu.json'), T])
ins, fc, vs, as_, caps, t, n = [], [], [], [], [], 0.0, 0
for i, s in enumerate(K['sahneler']):
    ins += ['-i', os.path.join(HAM, s['dosya'])]; d = s['son'] - s['bas']
    fc.append(f"[{i}:v]trim={s['bas']}:{s['son']},setpts=PTS-STARTPTS,fps=24,scale=1098:1920:flags=lanczos,crop=1080:1920,setsar=1[v{i}]")
    fc.append(f"[{i}:a]atrim={s['bas']}:{s['son']},asetpts=PTS-STARTPTS,aresample=48000,afade=in:st=0:d=0.06,afade=out:st={d-0.08:.3f}:d=0.08[a{i}]")
    vs.append(f"[v{i}]"); as_.append(f"[a{i}]")
    for a in s['altyazi']:
        caps.append((f"cap_{n}.png", t + a['t0'] - s['bas'], t + a['t1'] - s['bas'])); n += 1
    t += d
N = len(K['sahneler']); TOPLAM = t
fc.append(f"{''.join(vs)}concat=n={N}:v=1:a=0[vc]"); fc.append(f"{''.join(as_)}concat=n={N}:v=0:a=1[ac]")
katman = [('banner.png', 0, TOPLAM), ('acilis.png', K['acilis']['t0'], K['acilis']['t1']), ('kapanis.png', TOPLAM - K['kapanis']['sure'], TOPLAM)] + caps
cur = '[vc]'
for j, (f, a, b) in enumerate(katman):
    ins += ['-i', os.path.join(T, f)]; nxt = f"[o{j}]"
    fc.append(f"{cur}[{N+j}:v]overlay=enable='between(t,{a:.3f},{b:.3f})'{nxt}"); cur = nxt
fc.append(f"{cur}format=yuv420p[v]")
ara = os.path.join(T, 'ara.mp4')
run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[ac]', '-r', '24',
     '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-c:a', 'aac', '-b:a', '192k', ara])
run(['bash', os.path.join(KOK, 'uretim', 'kit', 'loudnorm.sh'), ara, os.path.join(T, 'a.m4a')])
os.makedirs(os.path.dirname(CIKTI), exist_ok=True)
run(['ffmpeg', '-v', 'error', '-y', '-i', ara, '-i', os.path.join(T, 'a.m4a'), '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', CIKTI])
print(CIKTI, f"{TOPLAM:.2f} sn")
