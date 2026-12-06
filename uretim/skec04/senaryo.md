# ŞANTİYE HALLERİ • Bölüm 2 "Beton Günü" — GEÇERLİ SENARYO: en alttaki v4 (06.12.2026)

Kullanıcı istekleri (05.12.2026): süre 1.5–2 dk; baş roller kontrol görevlisi + şantiye şefi; ustalar figüran;
hitap "hocam" / "şefim" ("kontrol bey" denmez); konu zorlama olmasın; **ortam gerçekçi olsun**.

## Görünüm
Gerçek çekim görünümü (çizgi film/3D oyuncak değil): gerçek bir Türkiye şantiyesi. Konteyner ofis, çamurlu zemin, ahşap döşeme kalıbı,
çelik dikmeler, kiriş ve döşeme donatısı, kolon filizleri, beton pompası, transmikser, iskele, branda, el arabası, su bidonu.
Kontrol: ~50, ince, gözlüklü, beyaz baret, gömlek üstüne reflektörlü yelek, elinde pafta + şerit metre.
Şef: ~40, toplu, kirli sakal, mavi baret, turuncu yelek, elinde telefon/telsiz. Ustalar: demirciler, kalıpçılar, pompacı (konuşmaz).

## Sahneler (7 × 15 sn)
| # | Yer | Olay | Replikler |
|---|-----|------|-----------|
| 1 | Sabah, konteyner önü | Şef telefonda beton santraliyle konuşur, sonra ustalara seslenir | Şef: "Alo santral, günaydın. Bugün döşeme betonu var. İlk mikser dokuzda burada olsun." / "Ustalar! Dokuzda beton var." |
| 2 | Döşeme kalıbının üstü | Kontrol paftayla gelir; pompa arkada kuruluyor | Şef: "Hocam günaydın. Pompa kuruldu, beton yolda. Demire bir bakın." — Kontrol: "Günaydın şefim. Önce bakalım." |
| 3 | Kiriş başı, yakın plan | Kontrol etriye aralığını metreyle ölçer | Kontrol: "Kiriş etriyeleri seyrek şefim. Kolon dibinde on santim olacak, burası yirmi." — Şef: "Usta gözü hocam, şaşmaz." — Kontrol: "Metre de şaşmaz." |
| 4 | Aynı yer, ikili plan | Aşağıda mikser korna çalar; şef pazarlık eder | Şef: "Usta sıklaştırır hocam, biz dökelim. Mikser kapıda." — Kontrol: "Önce sıklaştır, sonra dök. Bu haliyle imzalamam." |
| 5 | Kalıp üstü, genel plan | Şef ustaları toplar, demirciler etriye bağlar; şef telefonda | Şef: "Ustalar! Kiriş başlarına etriye atılacak. Yarım saat!" / (telefonda) "Abi mikseri yarım saat tut." |
| 6 | Kiriş başı | Kontrol tekrar ölçer, tutanağı imzalar | Kontrol: "On santim. Paspayı da tamam. Dökebilirsin şefim." — Şef: "Sağ olun hocam." |
| 7 | Döküm | Pompa hortumundan beton akar, vibratör, mastar; ustalar çalışır | Kontrol: "Yarın perde demirine bakacağım." — Şef: "Yarın da mı hocam..." |

Ekran yazıları kurguda (`kurgu.json`): üst bant "ŞANTİYE HALLERİ • BÖLÜM 2", açılışta "BETON GÜNÜ", ŞEF/KONTROL etiketli replik altyazıları, finalde soru "Sizin şantiyede son sözü kim söyler?".

## Üretim notları (05.12.2026)
- Çıktı: `videolar/santiye/02-beton-gunu.mp4` (1080x1920, 97.6 sn, -14 LUFS). Kurgu: `python3 uretim/skec04/kur.py <ham-klip-klasörü>`
  (ham klipler s1.mp4…s7.mp4, 768x1344, 15 sn; depoda değil, Canva hesabında: s1 VAHc5H80UOQ, s2 VAHc45Opszk, s3 VAHc4_7agps,
  s4 VAHc49amuxI, s5 VAHc4x-zWZc, s6 VAHc4wzZaLQ, s7 VAHc5Gt5CI8).
- Karakter sürekliliği: sahne 2'den alınan `ref/ikili.jpg` (iki baş rol aynı karede) sahne 3–7'de, `ref/sef.jpg` sahne 1'de referans verildi.
- Kurguda değişen replikler: sahne 1'de "günaydın" yazılmadı; sahne 2'de iki "günaydın" da kesildi (ses "günyadan" gibi çıktı),
  kontrolün cümlesi "Önce bakalım." olarak kaldı. Diğer replikler yazıya dökülüp kelime kelime doğrulandı.
- Altyazı bitişleri plan değişimlerine hizalı (scene-detect ile bulunan kesme anları).
- Bilinen kusurlar: şerit metre/eldiven üzerindeki yazılar anlamsız; kontrolün sakalı sahneden sahneye biraz değişiyor;
  sahne 1'de ustalar çay içerken baretli, kalkarken tekrar baret takıyor; sahne 7'de figüranlar turuncu yelek + beyaz baretli.
- Sıradaki bölüm fikirleri: Hakediş, İş programı (`uretim/skec03/senaryo.md`).

## Geri bildirim (05.12.2026, bölüm izlendikten sonra) — v2 için
- Şef "hocam" demesin; kontrole adıyla **"Kemal Bey"** diye seslensin (kontrol şefe "şefim" demeye devam ediyor).
- Seslendirme her sahnede doğal değil: ton yapay, cümleler yazı dili, vurgu/telaffuz bozuk, ses sahneden sahneye değişiyor.
- Çözüm denemesi: video modelinin kendi sesi yerine **dublaj** — `ayir.py` klipteki konuşmayı siler, ortam sesini korur;
  `dublaj.py` karakter başına sabit sesle (Speko/Cartesia: Kemal Bey = "Emre", şef = "Aykut", sonic-3.5, speed 1.0) üretilen
  replikleri dudak zamanlamasına oturtur. Örnek: yeniden üretilen sahne 3 (Canva VAHc5I1hAJs, şef "Usta gözü Kemal Bey, şaşmaz." diyor).
- Onay bekleyen v2 replikleri (daha gündelik):
  1. Şef (telefon): "Alo, santral mi? Bugün döşeme döküyoruz. İlk mikser dokuzda burada olsun, geç kalmasın." / "Hadi ustalar, çaylar bitsin! Dokuzda beton geliyor."
  2. Şef: "Kemal Bey, hoş geldiniz. Pompa kuruldu, beton yolda. Demire bir bakın, dökelim." — Kontrol: "Dur bakalım şefim, önce bir ölçelim."
  3. Kontrol: "Kiriş etriyeleri seyrek şefim. Kolon dibinde on santim olacak, burası yirmi." — Şef: "Usta gözü Kemal Bey, şaşmaz." — Kontrol: "Metre de şaşmaz." (üretildi)
  4. Şef: "Kemal Bey, mikser kapıda bekliyor. Bu seferlik böyle dökelim." — Kontrol: "Olmaz şefim. Önce etriye, sonra beton. Böyle imza atmam."
  5. Şef: "Ustalar, buraya! Kiriş başlarına etriye ekliyoruz. Yarım saatte bitsin!" / (telefon) "Abi, mikseri yarım saat beklet."
  6. Kontrol: "Hah, şimdi oldu. On santim. Paspayı da tamam." / "Dök şefim, hayırlı olsun." — Şef: "Sağ olun Kemal Bey."
  7. Kontrol: "Yarın perde demirine bakacağım, haberin olsun." — Şef: "Yarın da mı Kemal Bey ya..."

## v3 (05.12.2026) — kullanıcının eklediği iki usul kuralı ile, ÜRETİLDİ
Kullanıcı: "Laboratuvara da haber verdiğini kontrolde belirtsin" + "Demir teslim alınmadan beton siparişi vermeyeceğini belirtsin" (söyleyen: şef).
Hikâye değişti: beton sabah sipariş EDİLMİYOR; şef santrale "araçları hazır tutun" der, Kemal Bey demiri teslim alınca siparişi verir.
"Mikser kapıda" baskısı kalktı, yerine "santral sıra veriyor, öğleden sonraya atarlar" geldi.
1. Şef (telefon): "Alo, santral mi? Bugün döşeme betonumuz var, araçları hazır tutun. Siparişi kontrolden sonra vereceğim." / "Hadi ustalar, çaylar bitsin! Kemal Bey geliyor."
2. Şef: "Kemal Bey, hoş geldiniz. Pompa kuruldu, laboratuvara haber verdim. Siz demiri teslim almadan beton siparişi vermiyorum." — Kemal Bey: "İyi etmişsin şefim. Önce demire bir bakalım."
3. Kemal Bey: "Kiriş etriyeleri seyrek şefim. Kolon dibinde on santim olacak, burası yirmi." — Şef: "Usta gözü Kemal Bey, şaşmaz." — Kemal Bey: "Metre de şaşmaz." (üretildi: VAHc5I1hAJs)
4. Şef: "Kemal Bey, santral sıra veriyor. Geç kalırsak öğleden sonraya atarlar. Böyle teslim alsanız?" — Kemal Bey: "Olmaz şefim. Önce etriye, sonra beton. Böyle imza atmam."
5. Şef: "Ustalar, buraya! Kiriş başlarına etriye ekliyoruz. Yarım saatte bitsin!" / (telefon) "Abi, yarım saat sonra arıyorum. Aracı hazır tut."
6. Kemal Bey: "Hah, şimdi oldu. On santim. Paspayı da tamam." / "Teslim aldım şefim. Ver siparişi." — Şef: "Sağ olun Kemal Bey. Alo santral, gönder betonu!"
7. Kemal Bey: "Yarın perde demirine bakacağım, haberin olsun." — Şef: "Yarın da mı Kemal Bey ya..."
Not: v2 sahne 2 (VAHc5ccWRT4, "beton yolda" diyor) v3 ile çeliştiği için kullanılmayacak.

## v3 üretim notları (06.12.2026)
- Kullanıcı (05.12): "Şef te beyaz baret taksın" → **şef de beyaz baretli** (ustalar sarı). Sahne 2–5 mavi baretle üretilmişti; `baret.py` ile görüntüde
  beyaza çevrildi. Sahne 1, 6, 7 beyaz baretli referansla (`ref/ikili_beyaz.jpg`, `ref/sef_beyaz.jpg`; Canva MAHc5hQdKcY, MAHc5tKWvZE) doğrudan üretildi.
- Hitap: şef → "Kemal Bey", kontrol → "şefim". "Hocam" ve "kontrol bey" yok.
- Ham klipler: s1 VAHc8f53jRw, s2 VAHc5QTa3Nc, s3 VAHc5I1hAJs, s4 VAHc5oKXmQs, s5 VAHc5ihlGdg, s6 VAHc8OUVKDw, s7 VAHc8JHJd7M.
- **Ses dublaj:** klibin kendi konuşması ayrılıp atılır (`ayir.py`), şantiye ortam sesi kalır; replikler sabit iki sesle okunur
  (Kemal Bey: Cartesia "Emre", şef: Cartesia "Aykut" `91e91d74-8eb4-43cd-97d3-7466c21db00d`, sonic-3.5, speed 1) ve klipteki dudak
  aralıklarına oturtulur (`plan.py` → `seslendirme/plan_sN.json`, `dublaj.py`). Parça sayısı tutmazsa `KLIP=a-b,c-d,...` ile elle verilir.
- Ders: şefin ses dosyaları ~20 dB kısık geliyor; sessizlik kırpma eşiği mutlak dB olunca kelime sonları ("vermiyorum", "atarlar") kırpıldı.
  `dublaj.py` artık her dosyayı önce tepe seviyesine getiriyor. Bitmiş bölümün sesi her seferinde yazıya dökülüp kontrol edilmeli (`kontrol/02-ses.mp3`).
- Bilinen kusurlar: dudak eşleşmesi dublaj olduğu için birebir değil (4. sahnede şefin repliği dudaklardan ~0,3 sn uzun);
  sahne 2–5'te baret sonradan boyandığı için çok yakından bakılınca kenarında ince gri geçiş olabilir.
- Kurgu: `python3 uretim/skec04/kur.py <dublajlı klip klasörü>` → `videolar/santiye/02-beton-gunu.mp4` (98 sn, -14 LUFS). Yayınlanmadı.

## Yeni Kemal Bey + HyperFrames denemesi (06.12.2026)

- Kullanıcı kararı: görünüm gerçekçi kalır (karikatür yok), kontrol görevlisi kullanıcının verdiği fotoğraftaki kişiye benzer.
  Referans: iki panelli görsel (sol = fotoğraf, sağ = beyaz baretli şef), Canva varlığı `MAHc8i6IWwY`. Fotoğrafın kendisi depoda DEĞİL.
- Deneme sahnesi (3. sahne diyaloğu): Canva `VAHc8_NKZ9k`. Yüz ve iki beyaz baret tuttu. Dublaj planı `seslendirme/plan_t3.json`
  (`KLIP=1.86-3.40,3.75-6.52,8.24-10.00,11.94-12.93`).
- Grafikler artık HyperFrames ile de kurulabiliyor: `hf/uret.js` kurgu JSON'undan kompozisyon üretir (bant düşer, başlık kelime kelime patlar,
  altyazı kelimeleri konuşma hızında gelir, vurgu kelimesi büyür, kapanış kartı sırayla gelir). Derleme:
  `python3 uretim/skec04/kur_hf.py <dublajlı-klip-klasörü> <çıktı.mp4> [kurgu.json] [proje-klasörü]`
  (hyperframes@0.10.15, telemetri kapalı, 24 fps, crf 21; 14 sn ≈ 1,5 dk render). Eski sabit katmanlı yol: `kur.py`.
- Bekleyen: kullanıcı denemeyi onaylarsa Kemal Bey'in göründüğü 2–7. sahneler yeni yüzle yeniden üretilecek, bölüm `kur_hf.py` ile kurulacak.

## v4 senaryo (06.12.2026) — GEÇERLİ

Kullanıcı geri bildirimi (deneme sahnesinden sonra): "Usta gözü şaşmaz diyor ama şaşmış" (replik mantıksız), **sesler canlı/animasyonlu olsun**,
**espri ekle**, **cümleler karşılıklı tutarlı olsun** (her replik bir öncekine cevap versin), senaryo düzgün yazılsın.

Yazım kuralları (v4): her replik bir öncekine cevap; mazeret söylenince karşı taraf onu somut veriyle çürütür, şef de kabul eder;
iki koşan şaka var (**çay** ve **ustanın gözü/gözlük**); ustalar yine konuşmaz (şef ustanın lafını aktarır).
Önceki kurallar aynen: "Kemal Bey" / "şefim", laboratuvara haber, demir teslim alınmadan sipariş yok, santral sıra veriyor, iki beyaz baret.

| # | Yer / olay | Replikler |
|---|-----------|-----------|
| 1 | Sabah, konteyner önü. Şef telefonda, ustalar çayda. | ŞEF (telefonda): "Alo santral? Bugün döşeme betonumuz var, sıramızı tut. Siparişi, Kemal Bey demiri teslim alınca vereceğim." — ŞEF (ustalara): "Hadi beyler, çaylar bitsin! Kemal Bey geliyor. Adam etriyeyi rüyasında sayıyor." |
| 2 | Kalıp üstü. Şef elinde çayla karşılar. | ŞEF: "Kemal Bey, hoş geldiniz! Pompa kuruldu, laboratuvara da haber verdim." — KEMAL BEY: "Beton siparişi?" — ŞEF: "Vermedim. Siz demiri teslim almadan mikser çağırmam." — KEMAL BEY: "Güzel. Çay da demirden sonra şefim." |
| 3 | Kiriş başı. Kemal Bey metreyle ölçer. | KEMAL BEY: "Şefim, kiriş ucunda etriye on santimde bir olacak. Burası yirmi." — ŞEF: "Usta 'gözüm şaşmaz' dedi Kemal Bey." — KEMAL BEY: "Şaşmış şefim. Tam on santim." — ŞEF: "Ustaya gözlük alacağım." |
| 4 | Aynı yer. Şefin telefonu çalar, pazarlık dener. | ŞEF: "Kemal Bey, santral sıra veriyor. Böyle teslim alsanız, etriyeyi sonra eklesek?" — KEMAL BEY: "Betonun içine mi şefim? Kırıcıyla mı?" — ŞEF: "Öyle deyince saçma oldu." |
| 5 | Kalıp üstü, genel plan. Ustalar çayı bırakıp koşar. | ŞEF (ustalara): "Ustalar! Kiriş uçlarına etriye ekliyoruz. Yarım saatte bitsin!" — ŞEF (telefonda): "Abi, yarım saat daha bekle. Çok acelen varsa gel, Kemal Bey'e sen anlat." |
| 6 | Kiriş başı. İkinci ölçüm, tutanak imzası. | KEMAL BEY: "Hah, şimdi on santim. Paspayı da tamam." — ŞEF: "Bu sefer usta metreyle attı Kemal Bey." — KEMAL BEY: "Belli oluyor. Demiri teslim aldım şefim, ver siparişi." |
| 7 | Kalıp kenarı. Sipariş verilir, çay sonunda gelir. | ŞEF (telefonda): "Alo santral, gönder betonu!" — ŞEF: "Kemal Bey, artık bir çay içer miyiz?" — KEMAL BEY: "İçeriz şefim. Ama mikser gelince slump'a bakarım." — ŞEF: "Çayın da slump'ına bakın bari." |
| 8 | Döküm. İkisi çay elde pompayı izler. | KEMAL BEY: "Güzel döküm şefim. Yarın perde demirine bakacağım." — ŞEF: "Yarın da mı Kemal Bey..." — KEMAL BEY: "Usta gözlüğünü taksın." — ŞEF (ustalara): "Duydunuz! Yarın herkes metreyle gelsin!" |

Kapanış kartı: "Sizin şantiyede *son sözü* kim söyler?" / "Yoruma yaz".

Ses (v4): yine sabit sesler (Kemal Bey = Emre, Şef = Aykut, sonic-3.5) ama **hız kısıtı yok** ve her replikte duygu etiketi
(`<emotion value="excited" />` vb. — etiket okunmuyor, perdeyi/enerjiyi değiştiriyor; ölçüm: `scratchpad/tools/canli.py`).
"slump" seslendirmede "slamp" yazılır. Dosyalar `seslendirme/v4/`.
