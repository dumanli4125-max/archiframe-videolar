import sys
import numpy as np
from audio_kit import Mix

D = 28.4
m = Mix(D=D)
# anlatım (scene.html ile aynı başlangıçlar; hepsi tempo 1.08)
VO = [(0.0,'l01'),(3.85,'l02'),(8.35,'l03'),(12.4,'l04'),(15.65,'l05'),(19.3,'l06'),(24.9,'l07')]
for st, n in VO: m.vo(f'seslendirme/{n}.wav', st, tempo=1.08)
m.pad(gain=0.05, swell_from=19)
# kanca: ilk karede ses
m.thud(0.0, f=60, gain=0.25); m.ding(0.02, gain=0.12)
m.ping(0.37, gain=0.07)                                  # 20.000
m.buzz(1.15, 0.55, gain=0.06); m.steps(0.95, 1.75, rate=0.27, gain=0.12)   # ev sahibi arıyor/geliyor
m.thud(1.85, f=50, gain=0.32)                            # 27.000
m.click(2.4, 0.12)
m.note(3.06, 392, g=0.06, dur=1.0); m.note(3.3, 466.2, g=0.05, dur=1.0)   # yasal mı?
m.whoosh(3.7, 0.35, 0.08)
# tavan
m.thud(3.94, f=45, gain=0.3); m.buzz(3.96, 0.45, gain=0.07)   # sınırı aşıyor
m.click(4.96, 0.14)
m.whoosh(6.26, 0.4, 0.06)
for k in np.arange(6.81, 7.75, 0.07): m.tick(k, gain=0.05)
m.ding(7.75, gain=0.12)
m.whoosh(8.2, 0.35, 0.08)
# hesap
m.click(8.44, 0.14); m.ping(9.74, gain=0.06)
m.tension(10.3, 11.5, gain=0.035)
for k in np.arange(10.48, 11.55, 0.07): m.tick(k, gain=0.045)
m.ding(11.6, gain=0.11)
m.whoosh(12.86, 0.4, 0.07)
m.thud(13.51, f=45, gain=0.35); m.buzz(13.53, 0.6, gain=0.08)   # 774
m.note(14.53, 220, g=0.06, dur=1.6)
m.whoosh(15.5, 0.35, 0.08)
# oran nereden geliyor
m.click(15.74, 0.12); m.click(16.11, 0.12); m.ping(16.39, gain=0.06)
for i in range(12): m.tick(17.13 + i * 0.105, gain=0.06)
m.ding(18.43, gain=0.11)
m.whoosh(19.15, 0.35, 0.08)
# soru
m.click(20.78, 0.15); m.note(20.78, 392, g=0.06, dur=1.0)
m.click(22.63, 0.15); m.note(22.63, 523.3, g=0.06, dur=1.0)
m.ding(23.74, gain=0.1)
m.whoosh(24.75, 0.35, 0.08)
# takip
for t0, f in [(25.0,392),(25.85,523.3),(26.3,659.3)]: m.note(t0, f, g=0.06, dur=2.0)
m.ping(26.3, gain=0.07)
m.write(sys.argv[1])
