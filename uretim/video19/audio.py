import sys
import numpy as np
from audio_kit import Mix

D = 34.0
m = Mix(D=D)
# anlatım (scene.html ile aynı başlangıçlar; tempo perde korunarak)
VO = [(0.00,'l01',1.06),(4.55,'l02',1.06),(8.88,'l03',1.06),(12.98,'l04',1.06),
      (16.55,'l05',1.06),(21.33,'l06',1.06),(25.13,'l07',1.06),(31.12,'l08',1.08)]
for st, n, tp in VO: m.vo(f'seslendirme/{n}.wav', st, tempo=tp)
m.pad(gain=0.04, swell_from=24)
# ilk kare: rakam vuruşu
m.thud(0.0, f=55, gain=0.3); m.ding(0.02, gain=0.08)
m.click(1.9, 0.12)                       # merdiven "yılda bir"
m.tension(3.3, 4.1, gain=0.04); m.ping(4.05, gain=0.07)   # asansör bir kat
m.ping(4.65, gain=0.06)                  # Aralık takvimi
for k in np.arange(6.34, 8.04, 0.06): m.tick(k, gain=0.045)
m.steps(7.7, 8.2, rate=0.25, gain=0.12); m.ding(8.04, gain=0.12)
for k in np.arange(9.3, 10.3, 0.06): m.tick(k, gain=0.045)
m.steps(10.0, 10.5, rate=0.25, gain=0.12); m.ding(10.3, gain=0.12)
m.note(11.9, 523.3, g=0.06, dur=1.2); m.note(12.1, 659.3, g=0.06, dur=1.2)
# dönüm: Dur — kira asansörü
m.whoosh(12.95, 0.45, 0.12); m.thud(13.07, f=45, gain=0.3)
m.tension(13.3, 15.4, gain=0.06)
m.thud(15.43, f=50, gain=0.32); m.buzz(15.45, 0.4, gain=0.05)
m.ping(16.6, gain=0.06)                  # enflasyon
m.ping(18.44, gain=0.06); m.ping(19.19, gain=0.06)
m.tension(20.0, 20.8, gain=0.05); m.ding(20.8, gain=0.08)
m.whoosh(21.3, 0.5, 0.09)
m.ding(23.97, gain=0.1)                  # asansör kapısı
m.note(22.5, 220, g=0.05, dur=2.5)
# anket
m.whoosh(25.1, 0.4, 0.08)
for t0 in (26.92, 28.24, 29.28): m.click(t0, 0.18); m.ping(t0 + 0.02, gain=0.05)
m.ding(30.32, gain=0.12)
for t0, f in [(31.2, 392), (32.0, 523.3), (32.8, 659.3)]: m.note(t0, f, g=0.06, dur=1.5)
m.write(sys.argv[1])
