import sys
import numpy as np
from audio_kit import Mix

D = 27.5
m = Mix(D=D)
# anlatım (scene.html ile aynı başlangıçlar; hepsi tempo 1.08)
VO = [(0.0,'l01'),(3.35,'l02'),(7.5,'l03'),(11.3,'l04'),(15.95,'l05'),(19.7,'l06'),(24.1,'l07')]
for st, n in VO: m.vo(f'seslendirme/{n}.wav', st, tempo=1.08)
m.pad(gain=0.05, swell_from=19)
# kanca: ilk karede ses
m.thud(0.0, f=60, gain=0.25); m.ding(0.02, gain=0.12)
m.ping(0.46, gain=0.07)                                  # 20.000
m.click(1.85, 0.15); m.ding(2.05, gain=0.1)              # 4.000 ödendi
m.note(2.41, 392, g=0.06, dur=1.0); m.note(2.65, 466.2, g=0.05, dur=1.0)   # borç bitti mi?
m.whoosh(3.2, 0.35, 0.08)
# oh be → kurtulmadın
m.note(3.45, 523.3, g=0.05, dur=1.2); m.note(3.6, 659.3, g=0.05, dur=1.2)
m.thud(5.02, f=45, gain=0.32); m.buzz(5.04, 0.45, gain=0.07)
m.click(5.66, 0.12); m.thud(5.94, f=50, gain=0.28)
m.tension(6.5, 7.4, gain=0.04)
for k in np.arange(6.5, 7.35, 0.12): m.tick(k, gain=0.045)
m.whoosh(7.35, 0.35, 0.08)
# oran
for k in np.arange(8.43, 9.3, 0.07): m.tick(k, gain=0.05)
m.thud(9.3, f=50, gain=0.25)
m.click(10.0, 0.12); m.click(10.2, 0.1); m.click(10.4, 0.1)
m.whoosh(11.15, 0.35, 0.08)
# 493
m.click(11.39, 0.12); m.ping(12.41, gain=0.06)
m.tension(13.24, 14.1, gain=0.035)
for k in np.arange(13.24, 14.1, 0.07): m.tick(k, gain=0.045)
m.thud(14.1, f=45, gain=0.33); m.buzz(14.12, 0.5, gain=0.07)
m.click(15.0, 0.15); m.note(15.0, 220, g=0.06, dur=1.4)
m.whoosh(15.8, 0.35, 0.08)
# asgari oranlar
m.ping(17.43, gain=0.07); m.ping(18.26, gain=0.07); m.ping(19.19, gain=0.07)
m.whoosh(19.55, 0.35, 0.08)
# soru
m.click(20.63, 0.15); m.note(20.63, 392, g=0.06, dur=1.0)
m.click(21.55, 0.15); m.note(21.55, 523.3, g=0.06, dur=1.0)
m.ding(22.85, gain=0.1)
m.whoosh(23.95, 0.35, 0.08)
# takip
for t0, f in [(24.2,392),(24.95,523.3),(25.3,659.3)]: m.note(t0, f, g=0.06, dur=2.0)
m.ping(25.3, gain=0.07)
m.write(sys.argv[1])
