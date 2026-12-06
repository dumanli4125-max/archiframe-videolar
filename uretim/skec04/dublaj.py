#!/usr/bin/env python3
"""Dublaj: ham klipteki konuşmayı siler (ayir.py), ortam sesini korur, sabit seslerle üretilmiş replikleri
dudak zamanlamasına oturtur. Kullanım: python3 dublaj.py <ham.mp4> <plan.json> <çıktı.mp4>
plan.json: {"replikler":[{"wav":"yol.wav","kes":[0,1900],"t0":1.0,"t1":2.6,"tempo":null,"kaydir":0}]} — t0/t1 ham klipteki özgün
repliğin başı/sonu (sn); kes = wav içinden alınacak aralık (ms, isteğe bağlı: bir dosyadaki cümleleri ayrı ayrı oturtmak için).
tempo verilmezse replik özgün süreye sığacak şekilde 0.92–1.12 arasında ayarlanır (perde korunur)."""
import json, os, subprocess, sys, tempfile, wave
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ayir
SR = 44100
_K = {}
def kazanc(p):                                        # dosyanın tepe seviyesini -1 dB'ye getiren kazanç (kısık kayıtlarda kelime sonları kırpılmasın)
    if p not in _K:
        b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        _K[p] = 0.89 / max(float(np.abs(np.frombuffer(b, np.float32)).max()), 1e-4)
    return _K[p]
def tts(p, tempo, kes=None, sik=False):               # replik → mono 44.1k, baş/son sessizliği kırpılmış; sik: iç duraklamaları kısalt
    on = ['-ss', f"{kes[0] / 1000:.3f}", '-to', f"{kes[1] / 1000:.3f}"] if kes else []
    f = f"volume={kazanc(p):.4f},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse," + ("silenceremove=stop_periods=-1:stop_duration=0.16:stop_threshold=-40dB:stop_silence=0.1," if sik else "") + f"atempo={tempo:.4f},highpass=f=90"
    b = subprocess.run(['ffmpeg', '-v', 'error', *on, '-i', p, '-af', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).copy()
def sure(p, kes=None, sik=False): return len(tts(p, 1.0, kes, sik)) / SR
rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12))
def yumusak(mask, ms=60):                             # 0/1 maskeyi yumuşat
    n = int(SR * ms / 1000); k = np.hanning(2 * n + 1); k /= k.sum(); return np.clip(np.convolve(mask, k, 'same'), 0, 1)
def main(ham, plan, cikti):
    P = json.load(open(plan, encoding='utf-8')); kok = os.path.dirname(os.path.abspath(plan))
    mix = ayir.load(ham); ortam = ayir.ayir(mix); ses = mix - ortam; n = mix.shape[1]
    # konuşma maskesi: ayrılan sesin yüksek olduğu yerler
    w = int(0.05 * SR); e = np.sqrt(np.convolve(ses.mean(0) ** 2, np.ones(w) / w, 'same')); konus = (e > 10 ** (-45 / 20)).astype(np.float32)
    konus = (np.convolve(konus, np.ones(int(0.25 * SR)), 'same') > 0).astype(np.float32); m = yumusak(konus)
    # yatak: konuşmasız ortam parçalarından döngü (konuşma sırasında ortam kısıldığı için boşluğu doldurur)
    sessiz = ortam[:, konus < 0.5]
    if sessiz.shape[1] > SR:
        f = int(0.3 * SR); r = np.linspace(0, 1, f, dtype=np.float32); d = sessiz.copy(); d[:, :f] = d[:, :f] * r + d[:, -f:] * (1 - r); d = d[:, :-f]
        yatak = np.tile(d, (1, n // d.shape[1] + 2))[:, :n]; ortam = ortam + yatak * m * 0.9
    hedef = np.median([rms(ses[:, int(r['t0'] * SR):int(r['t1'] * SR)]) for r in P['replikler']]) * P.get('seviye', 0.85)
    out = ortam.copy(); son = -SR
    for r in P['replikler']:
        p = r['wav'] if os.path.isabs(r['wav']) else os.path.join(kok, r['wav']); oz = r['t1'] - r['t0']
        kes = r.get('kes'); sik = sure(p, kes) / oz > 1.08                      # sığmıyorsa önce iç duraklamaları kısalt
        tempo = r.get('tempo') or float(np.clip(sure(p, kes, sik) / oz, 0.92, 1.08)); x = tts(p, tempo, kes, sik)
        x *= hedef / rms(x); f = int(0.012 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        i = max(int((r['t0'] + r.get('kaydir', 0.0)) * SR), son + int(0.07 * SR))  # önceki replikle üst üste binmesin
        x = x[:max(0, n - i)]; out[:, i:i + len(x)] += x; son = i + len(x)
        print(f"{os.path.basename(p)}: {i / SR:.2f}–{(i + len(x)) / SR:.2f} (özgün {r['t0']:.2f}–{r['t1']:.2f}), tempo {tempo:.2f}")
    out = np.clip(out, -1, 1); t = tempfile.mkdtemp(); wv = os.path.join(t, 'a.wav')
    d = (out.T * 32767).astype('<i2'); f = wave.open(wv, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(d.tobytes()); f.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ham, '-i', wv, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', cikti], check=True)
if __name__ == '__main__': main(*sys.argv[1:4])
