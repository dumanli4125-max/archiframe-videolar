#!/usr/bin/env python3
"""Mavi bareti beyaza çevirir (doygun mavi pikselleri gölgesini koruyarak beyazlatır).
Kullanım: python3 baret.py <girdi.mp4|jpg> <çıktı.mp4|jpg>   — video ise ses aynen kopyalanır."""
import subprocess, sys, json
import numpy as np
def beyazlat(f):                                  # f: (H,W,3) uint8 RGB
    x = f.astype(np.float32) / 255; r, g, b = x[..., 0], x[..., 1], x[..., 2]
    mx = x.max(-1); mn = x.min(-1); sat = (mx - mn) / (mx + 1e-6)
    mavi = (b >= mx - 1e-6) & (b - r > 0.10) & (g - r > -0.02) & (b - g > 0.04)      # ton: mavi (mora/camgöbeğine kaymadan)
    m = np.clip((sat - 0.42) / 0.18, 0, 1) * mavi * np.clip((mx - 0.12) / 0.1, 0, 1)
    # çekirdek maskenin çevresinde (kenar saçağı, siper altı gölgesi) daha gevşek eşikle mavimsi her pikseli de al
    def kutu(v, n):
        k = np.ones(n, np.float32) / n
        for ax in (0, 1): v = np.apply_along_axis(lambda u: np.convolve(u, k, 'same'), ax, v)
        return v
    aday = np.clip((sat - 0.08) / 0.10, 0, 1) * ((b - r > 0.02) & (b >= g - 0.01))   # açık mavi parlama, mor gölge dahil
    for _ in range(3):                                                               # çekirdekten dışa doğru büyüt
        yakin = np.clip(kutu((m > 0.5).astype(np.float32), 31) * 20, 0, 1)
        m = np.maximum(m, aday * yakin)
    m = np.clip(kutu(m, 3) * 1.5, 0, 1)[..., None]
    gri = np.clip(mx * 1.12 + 0.06, 0, 1)[..., None] * np.array([1.0, 1.0, 0.985], np.float32)
    return (np.clip(x * (1 - m) + gri * m, 0, 1) * 255 + 0.5).astype(np.uint8)
def main(a, c):
    p = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'json', a], capture_output=True, text=True).stdout)['streams'][0]
    W, H = p['width'], p['height']
    if c.lower().endswith(('.jpg', '.png')):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        o = beyazlat(np.frombuffer(raw, np.uint8).reshape(H, W, 3))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-i', '-', '-q:v', '2', c], input=o.tobytes()); return
    src = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', a, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    dst = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', p['r_frame_rate'], '-i', '-', '-i', a, '-map', '0:v', '-map', '1:a?',
                            '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-c:a', 'copy', c], stdin=subprocess.PIPE)
    n = W * H * 3
    while True:
        raw = src.stdout.read(n)
        if len(raw) < n: break
        dst.stdin.write(beyazlat(np.frombuffer(raw, np.uint8).reshape(H, W, 3)).tobytes())
    dst.stdin.close(); dst.wait()
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
