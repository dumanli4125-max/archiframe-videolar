import sys
import numpy as np
from audio_kit import Mix

D = 27.9
m = Mix(D=D)
# anlatım (scene.html ile aynı başlangıçlar; tempo 1.0)
VO = [(0.0,'l01'),(5.0,'l02'),(6.5,'l03'),(12.4,'l04'),(16.5,'l05'),(20.5,'l06'),(24.2,'l07')]
for st, n in VO: m.vo(f'seslendirme/{n}.wav', st)
m.pad(gain=0.05, swell_from=20)
# kanca: ilk karede ses + 5 sn sayaç
m.thud(0.0, f=60, gain=0.25); m.ding(0.02, gain=0.1)
for k in range(5): m.tick(float(k) + 0.02, gain=0.16)
for k in np.arange(0.5, 5.0, 1.0): m.tick(k, gain=0.06)
m.tension(3.0, 5.0, gain=0.04)
# ışıklar gider / gelir
m.click(5.0, 0.25); m.thud(5.15, f=40, gain=0.4); m.buzz(5.02, 0.18, gain=0.08)
m.note(5.3, 110, g=0.07, dur=1.2)
m.click(6.35, 0.2); m.buzz(6.36, 0.12, gain=0.06); m.ding(6.5, gain=0.09)
m.ping(7.4, gain=0.07)
m.note(8.6, 392, g=0.06, dur=1.0); m.note(8.8, 466.2, g=0.05, dur=1.0)
# 3 sn arama
for k in range(3): m.tick(9.2 + k, gain=0.16)
for k in np.arange(9.7, 12.2, 1.0): m.tick(k, gain=0.06)
m.tension(9.2, 12.2, gain=0.04)
m.thud(12.2, f=50, gain=0.25)
# dönüm: bir şey daha var
m.whoosh(12.35, 0.4, 0.08); m.thud(12.5, f=45, gain=0.3)
m.buzz(14.1, 0.5, gain=0.07); m.click(14.1, 0.15)
m.note(15.3, 220, g=0.06, dur=1.4)
# gizli zam
m.whoosh(16.45, 0.4, 0.07); m.thud(16.7, f=45, gain=0.3)
m.ping(18.2, gain=0.07)
for i in range(6): m.tick(19.4 + i * 0.09, gain=0.06)
# soru
m.whoosh(20.4, 0.35, 0.08); m.ding(20.6, gain=0.1)
m.click(21.6, 0.15); m.ping(22.5, gain=0.07)
m.whoosh(24.05, 0.35, 0.08)
# takip
for t0, f in [(24.3,392),(25.2,523.3),(25.6,659.3)]: m.note(t0, f, g=0.06, dur=2.0)
m.ping(25.6, gain=0.07)
m.write(sys.argv[1])
