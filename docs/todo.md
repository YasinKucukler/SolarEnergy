# Yapılacaklar

İşaretlemek için `- [ ]` → `- [x]` yapın.

## 1. Acil

- [x] **İletişim formu çalışmıyordu.** Formspree kimliği yokken form artık mesajı WhatsApp'a hazır yazılmış gönderiyor (buton "WhatsApp'tan Gönder"). Formspree e-posta gönderimi başarısız olursa da WhatsApp seçeneği çıkıyor.
- [ ] _(İsteğe bağlı)_ Formun mesajları **e-postayla** da gelsin istenirse: formspree.io'dan ücretsiz form açıp kimliği Yönetici Paneli → Bildirimler'e girin → Yayınla. Form kendiliğinden e-posta yoluna geçer.
- [ ] **Harita konumu boş.** `data/site-content.json` → `mapsLat` / `mapsLng` doldurulacak (Google Maps linkinden alınabilir).
- [ ] **Gerçek proje fotoğrafları.** `img/projeler/` boş, sitede 5 örnek görsel var. Fotoğraflar WebP'ye çevrilip küçültülerek galeriye eklenecek.
- [x] **Proje etiketlerinde yanlış şehirler.** "Ankara / İstanbul / Antalya" kaldırıldı; etiketler iş türü (Ev Çatısı, Karavan, Bağ Evi / Kamera Sistemi, Elektrikli Çit, İş Yeri). Güneş Enerjisi ve Güvenlik galerileri de artık Yönetici Paneli → Projeler'den düzenleniyor.
- [ ] **Proje kartlarında hâlâ "Lorem Ipsum" var** (3 sayfada, 9 kart). Gerçek projelerin adı, kısa açıklaması, yeri (ör. "Ortaca · 5 kWp") ve fotoğrafıyla panelden değiştirilmeli.
- [ ] `data/site-content.json` içindeki `"Whatsapp"` / `"whatsapp"` alanları kullanılmıyor (WhatsApp linki `phone1`/`phone2`'den otomatik üretiliyor). Silinebilir.

## 2. Mobil deneyim (ziyaretçilerin çoğu telefondan)

iPhone 13 boyutunda (390×844) yapılan denetimden:

- [x] **Hakkımızda sayfası yatay taşıyordu.** Sebep, yana kayan giriş animasyonlarıydı (`fade-left/right`). Telefonda bunlar artık aşağıdan geliyor (`css/animations.css`).
- [x] **Footer linkleri büyütüldü.** Telefonda dokunma alanı ~44px (`css/footer.css`).
- [x] **İletişim sayfasındaki telefon/e-posta/Instagram linkleri büyütüldü** (`css/pages/contact.css`).
- [x] **Sabit butonlar telefonda alt çubuk oldu.** 768px altında "WhatsApp · Ara · Yol Tarifi" tam genişlik çubuk; içerikle çakışmıyor, footer'ın altına boşluk bırakılıyor (`css/components.css`). Masaüstü değişmedi.
- [x] **Konum butonu bozuk adrese gidiyordu** (`maps?q=ENLEM,BOYLAM`). Koordinat girilene kadar "Ortaca, Muğla" aramasını açıyor (`scripts/apply-content.js`).
- [x] **12px yazılar büyütüldü.** Müşteri yorumlarındaki unvan (`.testimonial__role`) ve proje etiketleri (`.project-card__tag`) 768px altında 13px (`css/components.css`). Masaüstü değişmedi.
- [x] **Mobil menü animasyonu.** `.mobile-nav` artık `right` yerine `transform: translateX()` ile kayıyor (yeniden yerleşim yok, GPU'da akıcı). Kapalıyken `visibility: hidden`: ekran dışındaki linkler artık Tab ile odaklanmıyor (`css/navigation.css`).
- [ ] **Telefonda 3D sahne.** Gerçek bir orta/düşük seviye Android telefonda kare hızı ve pil tüketimi ölçülmeli. Gerekirse telefonda varsayılan olarak kapalı başlatılıp "3D'yi aç" düğmesi eklenebilir.
- [ ] **Görseller.** `sample5.jpg` 221 KB. Tüm görseller WebP + `srcset` ile telefon boyutunda sunulmalı.
- [ ] **Hero yüksekliği.** Telefonda ilk ekranda hero yazısı uzun, teklif butonu ekranın altında kalıyor. Paragraf kısaltılabilir ya da buton yukarı alınabilir.

## 3. Ürünler sayfası (`urunler.html`, rehber: `docs/urunler.md`)

- [x] Sayfa, filtreler, teklif formu → WhatsApp mesajı, menü ve footer linkleri, testler.
- [ ] **Gerçek ürünler.** Şu an 7 örnek ürün var. `data/site-content.json` → `products` gerçek ürün, fiyat ve rozetlerle doldurulacak.
- [ ] **Ürün fotoğrafları.** `img/urunler/` altına (4:3, ~800×600).
- [x] **Yönetici panelinden ürün düzenleme.** Panelde "Ürünler" sekmesi: ekle, düzenle, sırala, sil, fotoğraf yükle (taslak → yayınla).
- [ ] Ana sayfaya "Öne çıkan paketler" bölümü (2–3 kart, Ürünler sayfasına link).
- [ ] İstenirse: WhatsApp Business API ile mesajın müşteri "gönder"e basmadan düşmesi (ücretli, sunucu gerekir).

## 4. Müşteri kazandıran eklemeler

- [ ] **Güneş enerjisi hesaplayıcı.** Aylık fatura → önerilen sistem gücü (kW), yaklaşık maliyet, geri ödeme süresi.
- [ ] **Müşteri yorumları / referanslar.** Gerçek müşterilerden 3–4 kısa yorum.
- [x] **Sık sorulan sorular (SSS).** 7 sayfada SSS + Google `FAQPage` verisi. Google verisi artık `npm run content` ile sayfadaki sorulardan otomatik üretiliyor (elle iki yerde güncelleme yok). Eklenenler: Güneş Enerjisi'ne şebekeye satış/teşvik ve bulutlu havada üretim; Ürünler sayfasına 5 soruluk SSS.

## 5. Teknik

- [x] **Yumuşak kaydırma (Lenis).** Bilgisayarda tekerlek/touchpad kaydırması ataletle akıyor, anchor linkleri de yumuşak (`js/smooth-scroll.js`, `js/vendor/lenis.min.js`). Telefonda ve "hareketi azalt" açıkken kapalı.
- [ ] **Kullanılmayan kütüphaneler.** Giriş animasyonları zaten var ve kütüphanesiz çalışıyor: 3D sahnenin açılış turu (`js/scene3d.js` → `INTRO`), kaydırınca beliren bölümler (`js/scroll-animations.js` + `css/animations.css`) ve sayaçlar (`js/counters.js`). Bu yüzden `package.json`'daki **GSAP, Lottie ve Motion** hiçbir sayfada yüklenmiyor; **three** de npm'den değil CDN'den (`cdn.jsdelivr.net/npm/three@0.160.0`) geliyor. Dördü `npm uninstall gsap lottie-web motion three` ile kaldırılabilir (sitenin açılış hızını etkilemez, yalnızca proje sadeleşir).
  - [x] **GSAP ile ana sayfa hero girişi denendi (2026-11-24).** Etiket iner, başlık satırları maskeden kayar, "Teknoloji" bir kez parlar, alt yazı ve butonlar sırayla gelir (~1.4 sn). Dosyalar: `js/hero-intro.js`, `js/vendor/gsap.min.js` (~28 KB gzip), `css/animations.css`, `index.html` `<head>` betiği. 2.5 sn içinde başlamazsa yazılar animasyonsuz görünür; "hareketi azalt" açıksa çalışmaz. Test: ANI-05.
  - [ ] Beğenilirse: aynı giriş diğer sayfaların hero'larına da eklenebilir. Beğenilmezse kapatma adımı `js/hero-intro.js` başında yazıyor.
  - [ ] **Lottie, Motion ve three hâlâ kullanılmıyor.** Lottie'nin oynatacağı animasyon dosyası yok; Motion GSAP'in yaptığını tekrar eder. `npm uninstall lottie-web motion three` ile kaldırılabilir. (GSAP npm'de kalabilir; sitede `js/vendor` kopyası kullanılıyor.)
- [x] **SEO — ilçe içeriği.** `hizmet-bolgeleri.html`: Ortaca, Dalyan, Köyceğiz, Dalaman, Fethiye–Göcek, Menteşe için ayrı içerik ve ilgili hizmet sayfalarına iç linkler. Footer'da ve SSS cevaplarında link var, sitemap'te.
- [x] **SEO — önizleme görselleri.** Her sayfaya özel 1200×630 logolu görsel (`img/og/`). Metni değiştirmek için `scripts/og-images.js` → `npm run serve` açıkken `npm run og`.
- [ ] **Alan adı.** Tüm canonical, og:url, og:image ve sitemap adresleri hâlâ `www.orneksite.com`. Alan adı alınınca hepsi değiştirilmeli; **o zamana kadar paylaşılan linklerde önizleme görseli çıkmaz.**
- [x] **404 sayfası** eklendi (`404.html`, `css/pages/notfound.css`). İçindeki tüm yollar kökten (`/css/...`) olduğu için iç içe adreslerde de düzgün açılır. Site bir alt klasörde yayınlanırsa (ör. `kullanici.github.io/SolarEnergy/`) bu yollar güncellenmeli. Apache hostingler için `.htaccess` var.
- [x] **Prettier ile kod biçimlendirme.** Tüm HTML/CSS/JS/MD biçimlendirildi (ayrı commit). Önce/sonra 40 ekran görüntüsü piksel karşılaştırmasıyla aynı. `npm run content` biçime dayanıklı hale getirildi: uzun etiketler bölünse de değerleri bulur, yalnızca boşluk farkı varsa dosyaya dokunmaz. Kontrol: `npm run format:check`. Ana sayfadaki müşteri yorumları `prettier-ignore` ile korunuyor (tırnak işareti CSS ile eklendiği için).
- [ ] `img/logo.svg` kullanılmıyorsa silinecek (geri alınan logo denemesinden kalmış olabilir).

## 6. Devam: Lisanssız görseller (2026-11-27)

Yapılanlar: 24 görsel Wikimedia Commons'tan, **yalnızca CC0 / Kamu malı** (ticari kullanım serbest, atıf gerekmez) seçildi, kırpılıp WebP'ye çevrildi:
`img/urunler/*.webp` (12 ürün, 800×600), `img/projeler/*.webp` (9 proje, 800×533), `img/hizmet-gunes|guvenlik|muhendislik.webp` (ana sayfa kartları, 800×533).
Her görselin kaynak sayfası, lisansı ve yazarı: `docs/gorsel-kaynaklari.json`. `data/site-content.json` içindeki ürün/proje `image` yolları dolduruldu.

- [ ] **`npm run content` çalıştırılacak.** JSON'daki yeni görsel yolları henüz HTML'e uygulanmadı (önce `--dry` ile bakılabilir).
- [ ] **Ana sayfa kartları.** `index.html` 3 hizmet kartı hâlâ `img/sample1-3.jpg` kullanıyor; `img/hizmet-*.webp` ile değiştirilecek (`width="800" height="533"`).
- [ ] **Eski örnek görseller.** `sample1-5.jpg`'nin kaynağı/fotoğrafçısı kayıtlı değil (lisans kanıtlanamıyor). Kartlar değişince: JSON-LD `"image"` alanları (`index.html` → sample5, `gunes-enerjisi.html` → sample1, `guvenlik-sistemleri.html` → sample2, `muhendislik.html` → sample3) yeni görsellere çevrilip `sample1-5.jpg` silinecek. `sample4.jpg` zaten hiçbir yerde kullanılmıyor.
- [ ] **Görselleri gözle kontrol.** Özellikle `urun-aku.webp` (marka yazısı görünmesin diye üstten kırpıldı) ve `urun-inverter.webp` / `urun-kayit-cihazi.webp` (küçük marka logosu olabilir). Beğenilmeyen görsel panelden değiştirilebilir.
- [ ] **Kaynak listesini okunur yap.** `docs/gorsel-kaynaklari.json` → `img/KAYNAKLAR.md` tablosu (görsel, kaynak sayfa, lisans, yazar).
- [ ] **Testler.** `npm test` (ürün/proje kartlarında `<img>` çıktığını ve görsellerin 404 vermediğini kontrol).
- [ ] **Uyarı: proje görselleri temsili.** Proje kartlarındaki fotoğraflar firmanın kendi işleri değil. Site yayına girmeden gerçek proje fotoğraflarıyla değiştirilmeli (yanıltıcı reklam olmasın).
