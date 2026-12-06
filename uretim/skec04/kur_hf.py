#!/usr/bin/env python3
"""Uzun bölüm kurgusu (HyperFrames'li): ham klipleri kırpıp birleştirir (taban.mp4), bant + başlık + altyazı + kapanış
grafiklerini HyperFrames kompozisyonu olarak hareketli bindirir, sesi -14 LUFS yapar.
Kullanım: python3 uretim/skec04/kur_hf.py <ham-klip-klasörü> [çıktı.mp4] [kurgu.json] [proje-klasörü]
kurgu.json: sahneler[{dosya, bas, son, altyazi[{kim, metin, t0, t1}]}] — zamanlar ham klibin kendi saniyesi.
Gerekenler: node, ffmpeg, npx hyperframes@0.10.15 (ilk çalıştırmada iner), gsap (npm'den iner)."""
import json, os, shutil, subprocess, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.abspath(os.path.join(H, '..', '..'))
HF = 'hyperframes@0.10.15'
KURGU = os.path.abspath(sys.argv[3]) if len(sys.argv) > 3 else os.path.join(H, 'kurgu.json')
K = json.load(open(KURGU, encoding='utf-8'))
HAM = os.path.abspath(sys.argv[1]); CIKTI = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(KOK, 'videolar', K['cikti']))
P = os.path.abspath(sys.argv[4]) if len(sys.argv) > 4 else tempfile.mkdtemp(prefix='hf_')
os.makedirs(P, exist_ok=True); run = lambda c, **k: subprocess.run(c, check=True, **k)

# 1) taban video: sahneleri kırp + birleştir (1080x1920, 24 fps)
ins, fc, vs, as_, t = [], [], [], [], 0.0
for i, s in enumerate(K['sahneler']):
    ins += ['-i', os.path.join(HAM, s['dosya'])]; d = s['son'] - s['bas']
    fc.append(f"[{i}:v]trim={s['bas']}:{s['son']},setpts=PTS-STARTPTS,fps=24,scale=1098:1920:flags=lanczos,crop=1080:1920,setsar=1[v{i}]")
    fc.append(f"[{i}:a]atrim={s['bas']}:{s['son']},asetpts=PTS-STARTPTS,aresample=48000,afade=in:st=0:d=0.06,afade=out:st={d-0.08:.3f}:d=0.08[a{i}]")
    vs.append(f"[v{i}]"); as_.append(f"[a{i}]"); t += d
N = len(K['sahneler']); TOPLAM = t
fc.append(f"{''.join(vs)}concat=n={N}:v=1:a=0,format=yuv420p[v]"); fc.append(f"{''.join(as_)}concat=n={N}:v=0:a=1[ak]")
# espri/geçiş efektleri: sahnede "efekt": [{"t": klip-saniyesi, "tur": "ding|ping|whoosh|thud|tick|click|clang", "g": kazanç}]
sys.path.insert(0, os.path.join(KOK, 'uretim', 'kit')); import numpy as np, wave; from audio_kit import Mix, SR
m = Mix(D=TOPLAM + 0.5); t = 0.0; m.whoosh(0.05, 0.45, 0.10)
if K.get('acilis'): m.thud(K['acilis']['t0'] + 0.15, gain=0.16)
if K.get('kapanis'): m.whoosh(TOPLAM - K['kapanis']['sure'], 0.5, 0.10); m.ding(TOPLAM - K['kapanis']['sure'] + 0.95, 0.07)
for s in K['sahneler']:
    for e in s.get('efekt', []):
        g = {} if 'g' not in e else {'gain': e['g']}
        getattr(m, e['tur'])(t + e['t'] - s['bas'], **g)
    t += s['son'] - s['bas']
w = wave.open(os.path.join(P, 'efekt.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(m.sfx, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
ins += ['-i', os.path.join(P, 'efekt.wav')]; fc.append(f"[ak][{N}:a]amix=inputs=2:normalize=0:duration=first[a]")
run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]', '-r', '24',
     '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-g', '24', '-c:a', 'aac', '-b:a', '192k', os.path.join(P, 'taban.mp4')])

# 2) HyperFrames kompozisyonu
if not os.path.exists(os.path.join(P, 'gsap.min.js')):
    g = tempfile.mkdtemp(); run(['npm', 'install', '--silent', '--prefix', g, 'gsap@3.15.0'])
    shutil.copy(os.path.join(g, 'node_modules', 'gsap', 'dist', 'gsap.min.js'), P)
run(['node', os.path.join(H, 'hf', 'uret.js'), KURGU, P, f"{TOPLAM:.3f}"])

# 3) render (HYPERFRAMES_TELEMETRY kapalı) + ses düzeyi
ara = os.path.join(P, 'ara.mp4'); env = dict(os.environ, HYPERFRAMES_SKIP_SKILLS='1', DO_NOT_TRACK='1')
if '--sadece-proje' in sys.argv: print(P); sys.exit(0)
run(['npx', '-y', HF, 'render', '-f', '24', '-q', 'high', '--crf', '21', '-w', '4', '-o', ara], cwd=P, env=env)
T = tempfile.mkdtemp()
run(['bash', os.path.join(KOK, 'uretim', 'kit', 'loudnorm.sh'), ara, os.path.join(T, 'a.m4a')])
os.makedirs(os.path.dirname(CIKTI), exist_ok=True)
run(['ffmpeg', '-v', 'error', '-y', '-i', ara, '-i', os.path.join(T, 'a.m4a'), '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', CIKTI])
print(CIKTI, f"{TOPLAM:.2f} sn", '| proje:', P)
