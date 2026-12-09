import sys
import numpy as np
from audio_kit import Mix

D = 27.0
m = Mix(D=D)
# anlatım (scene.html ile aynı başlangıçlar; tempo 1.0)
VO = [(0.0,'l01'),(3.7,'l02'),(6.3,'l03'),(9.8,'l04'),(16.7,'l05'),(19.9,'l06'),(23.3,'l07')]
for st, n in VO: m.vo(f'seslendirme/{n}.wav', st)
m.pad(gain=0.05, swell_from=19)
# kanca: ilk karede ses + 3 sn sayaç (0.6–3.6)
m.thud(0.0, f=60, gain=0.25); m.ding(0.02, gain=0.1)
for k in range(3): m.tick(0.6 + k, gain=0.16)
for k in np.arange(1.1, 3.6, 1.0): m.tick(k, gain=0.06)
m.tension(1.6, 3.6, gain=0.035)
# tur 1 cevabı
m.thud(3.6, f=50, gain=0.25); m.ding(3.65, gain=0.11)
m.note(3.7, 523.3, g=0.05, dur=1.2); m.note(3.85, 659.3, g=0.05, dur=1.2)
# tur 2: herkes aynı renk
m.whoosh(6.0, 0.4, 0.08); m.thud(6.25, f=45, gain=0.3)
for i in range(5): m.click(6.5 + i * 0.08, 0.06)
# telefonlar açılır
for i, tt in enumerate(np.arange(8.3, 8.95, 0.08)): m.ping(float(tt), gain=0.035 + 0.004 * (i % 3))
m.buzz(8.3, 0.5, gain=0.05)
m.note(9.9, 220, g=0.06, dur=1.4)
# 5 sn arama (11.6–16.6)
m.click(11.4, 0.15)
for k in range(5): m.tick(11.6 + k, gain=0.16)
for k in np.arange(12.1, 16.6, 1.0): m.tick(k, gain=0.06)
m.tension(13.0, 16.6, gain=0.04)
m.thud(16.6, f=50, gain=0.28)
# soru
m.ding(17.45, gain=0.1)
for i in range(5): m.click(17.45 + i * 0.14, 0.08)
m.click(18.85, 0.15); m.ping(18.9, gain=0.07)
# dönüş: sen de telefona bakıyorsun
m.note(20.0, 392, g=0.05, dur=1.2)
m.whoosh(21.25, 0.35, 0.07); m.thud(21.45, f=45, gain=0.3)
m.note(21.45, 466.2, g=0.06, dur=1.4); m.ping(21.95, gain=0.06)
m.whoosh(23.1, 0.35, 0.08)
# takip
for t0, f in [(23.4,392),(24.3,523.3),(24.7,659.3)]: m.note(t0, f, g=0.06, dur=2.0)
m.ping(24.7, gain=0.07)
m.write(sys.argv[1])
