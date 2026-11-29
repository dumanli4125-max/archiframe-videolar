import sys
import numpy as np
from audio_kit import Mix

D = 33.6
m = Mix(D=D)
# anlatım (scene.html ile aynı başlangıçlar; hepsi tempo 1.08)
VO = [(0.0,'l01'),(6.3,'l02'),(11.15,'l03'),(14.45,'l04'),(17.95,'l05'),(22.0,'l06'),(24.95,'l07'),(30.6,'l08')]
for st, n in VO: m.vo(f'seslendirme/{n}.wav', st, tempo=1.08)
m.pad(gain=0.05, swell_from=24)
# kanca: ilk karede ses
m.thud(0.0, f=60, gain=0.25); m.ding(0.02, gain=0.12)
m.ping(1.4, gain=0.08)                 # 649 nabzı
m.note(2.95, 523.3, g=0.05, dur=1.2); m.note(3.1, 659.3, g=0.05, dur=1.2)   # sevindin mi
m.click(3.95, 0.12)
m.thud(5.0, f=50, gain=0.3); m.buzz(5.05, 0.4, gain=0.06)                 # 499
m.whoosh(6.15, 0.35, 0.08)
# etiket şişiyor
m.tension(7.3, 8.3, gain=0.04)
for k in np.arange(7.4, 8.15, 0.06): m.tick(k, gain=0.05)
m.thud(7.5, f=70, gain=0.2)
m.whoosh(9.25, 0.45, 0.07)
m.ding(10.1, gain=0.12); m.ping(10.15, gain=0.07)
m.whoosh(10.95, 0.35, 0.08)
# sepet
m.thud(11.6, f=90, gain=0.15); m.click(11.6, 0.15)
m.note(12.5, 523.3, g=0.05, dur=1.3); m.note(12.7, 784, g=0.04, dur=1.3)
m.ding(13.1, gain=0.1)
# dönüm: gerçek hesap
m.whoosh(14.45, 0.4, 0.07)
m.thud(15.38, f=45, gain=0.35); m.buzz(15.4, 0.6, gain=0.08)
m.note(16.2, 220, g=0.06, dur=2.0)
m.click(17.2, 0.15)
m.whoosh(17.75, 0.35, 0.08)
# 100 kişi
for i in range(12): m.tick(19.3 + i * 0.075, gain=0.06)
m.ping(20.2, gain=0.08)
m.whoosh(21.95, 0.4, 0.06)
for i in range(8): m.tick(22.8 + i * 0.075, gain=0.06)
m.ping(23.4, gain=0.08); m.ping(23.85, gain=0.06)
m.whoosh(24.8, 0.35, 0.08)
# soru
m.click(25.6, 0.15); m.click(26.9, 0.15)
m.note(28.2, 392, g=0.06, dur=1.0); m.note(28.85, 523.3, g=0.06, dur=1.0)
m.ding(29.4, gain=0.1)
m.whoosh(30.5, 0.35, 0.08)
# takip
for t0, f in [(30.7,392),(31.6,523.3),(31.95,659.3)]: m.note(t0, f, g=0.06, dur=2.0)
m.ping(31.95, gain=0.07)
m.write(sys.argv[1])
