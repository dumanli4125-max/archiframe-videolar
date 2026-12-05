#!/usr/bin/env python3
"""Dublaj planı çıkarır: ham klipteki konuşma parçalarını (ayrılan sesin enerjisinden) ve replik WAV'larındaki cümleleri
(sessizliklerden) bulur, sırayla eşler. Kullanım: python3 plan.py <ham.mp4> <plan.json> <wav1> <wav2> ...
Parça sayıları tutmazsa iki listeyi yazdırır; o zaman plan elle yazılır (dublaj.py başlığına bak)."""
import json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ayir
def parcalar(x, sr, esik_db, bosluk, enaz=0.18):
    w = int(0.03 * sr); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); on = e > 10 ** (esik_db / 20)
    seg, bas = [], None
    for i in range(0, len(on), w // 3):
        if on[i] and bas is None: bas = i
        if not on[i] and bas is not None: seg.append([bas / sr, i / sr]); bas = None
    if bas is not None: seg.append([bas / sr, len(on) / sr])
    out = []
    for s in seg:
        if out and s[0] - out[-1][1] < bosluk: out[-1][1] = s[1]
        else: out.append(s)
    return [s for s in out if s[1] - s[0] >= enaz]
def wav(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(b, np.float32); return x / (np.abs(x).max() + 1e-9)
if __name__ == '__main__':
    ham, cikti, wavs = sys.argv[1], sys.argv[2], sys.argv[3:]
    bosluk = float(os.environ.get('BOSLUK', 0.3))
    mix = ayir.load(ham); ses = (mix - ayir.ayir(mix)).mean(0)
    klip = parcalar(ses, 44100, -38, bosluk)
    if os.environ.get('KLIP'): klip = [[float(v) for v in k.split('-')] for k in os.environ['KLIP'].split(',')]   # elle düzeltme
    Z = {}; zp = os.path.join(os.path.dirname(os.path.abspath(wavs[0])), 'zamanlama.json')
    if os.path.exists(zp): Z = json.load(open(zp, encoding='utf-8'))
    tts = []
    for p in wavs:
        z = Z.get(os.path.basename(p)[:-4])
        if not z: a, b = parcalar(wav(p), 16000, -32, 5)[0]; tts.append((p, a, b)); continue
        # cümle sınırı: metindeki . ? ! işaretleri; zaman: kelime zamanları (sınır, iki kelimenin ortası)
        nc = len([c for c in re.split(r'(?<=[.?!])\s+', z['metin'].strip()) if c.strip()])
        # cümle sınırları: dosyadaki en uzun (nc-1) sessizlik
        sg = parcalar(wav(p), 16000, -32, 0.06, 0.05); bos = sorted(sorted(range(len(sg) - 1), key=lambda i: sg[i][1] - sg[i + 1][0])[:nc - 1])
        sin = [0.0] + [(sg[i][1] + sg[i + 1][0]) / 2 for i in bos] + [sg[-1][1] + 0.1]
        assert len(sin) == nc + 1, (p, nc, sg)
        for a, b in zip(sin, sin[1:]): tts.append((p, a, b))
    print('klip :', ' '.join(f"{a:.2f}-{b:.2f}" for a, b in klip))
    print('tts  :', ' '.join(f"{os.path.basename(p)[:-4]}:{a:.2f}-{b:.2f}" for p, a, b in tts))
    if len(klip) != len(tts): print(f"EŞLEŞMEDİ: klipte {len(klip)}, repliklerde {len(tts)} parça"); sys.exit(2)
    kok = os.path.dirname(os.path.abspath(cikti))
    R = [{"wav": os.path.relpath(os.path.abspath(p), kok), "kes": [int(a * 1000), int(b * 1000)], "t0": round(k[0], 2), "t1": round(k[1], 2)} for (p, a, b), k in zip(tts, klip)]
    json.dump({"replikler": R}, open(cikti, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for r in R: print(f"  {r['wav']} {r['kes']} → {r['t0']}–{r['t1']}  (replik {(r['kes'][1]-r['kes'][0])/1000:.2f} sn / klip {r['t1']-r['t0']:.2f} sn)")
