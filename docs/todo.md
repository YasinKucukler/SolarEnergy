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
- [ ] **Görseller.** `sample5.jpg` silindi ve tüm görseller artık WebP (en büyüğü ~115 KB). Eksik olan: `srcset` ile telefona daha küçük (ör. 400px) sürüm sunmak.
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

## 7. KVKK ve çerez (2026-11-29)

- [x] **KVKK Aydınlatma Metni** (`gizlilik.html`) ve **Çerez Politikası** (`cerez-politikasi.html`). Sitenin gerçekte ne yaptığına göre yazıldı: analiz/reklam çerezi yok; tarayıcıda yalnızca `theme`, `kck_cart`, `solarenerji_messages`, `kck_cookie_notice` saklanıyor; dış servisler Google Fonts, cdnjs, jsDelivr, WhatsApp, Formspree, Gmail, Google Haritalar (yalnızca tıklanınca). Stil: `css/pages/legal.css`.
- [x] **Çerez bilgilendirme kutusu** (`js/cookie-notice.js`): tüm sayfalarda, "Tamam" ile kapanır ve bir daha çıkmaz. Takip çerezi olmadığı için onay değil bilgilendirme.
- [x] Footer'a iki yasal link (admin hariç tüm sayfalar), iletişim formu ve sepet penceresine "KVKK Aydınlatma Metni" linki, sitemap. Testler: LEG-01 → LEG-04.
- [ ] **Firma bilgileri eksik.** Aydınlatma Metni'nde veri sorumlusu olarak "KCK Tech — Küçükler Mühendislik, Ortaca, Muğla" yazıyor. **Tam ticari unvan** (şahıs şirketiyse sahibinin adı soyadı) ve **açık adres** eklenmeli (`gizlilik.html` → "1. Veri sorumlusu").
- [ ] **Saklama süresini onaylayın.** Teklif aşamasında kalan yazışmalar için "en fazla 1 yıl" yazdım; farklı bir süre istenirse `gizlilik.html` → "6." güncellenmeli.
- [ ] **Hukukçu kontrolü önerilir.** Özellikle yurt dışına aktarım (WhatsApp, Formspree, Google) kısmı: 2024 KVKK değişikliğinden sonra bu aktarımların dayanağı ayrıca değerlendirilmeli.
- [ ] **İletişim formu mesajın kopyasını ziyaretçinin tarayıcısında süresiz saklıyor** (`solarenerji_messages`). Metinde açıkça yazıldı. Çözümü 8. bölümde: kayıt Google E-Tablo'ya taşınacak.
- [ ] _(İsteğe bağlı)_ Google Fonts ve Font Awesome siteye kopyalanırsa (self-host) ziyaretçinin IP'si hiç Google/Cloudflare'a gitmez; metindeki o satırlar da kalkar.
- [ ] Siteye ileride Google Analytics vb. eklenirse: kutu "Kabul / Reddet" onay kutusuna çevrilmeli, araç onaydan sonra yüklenmeli ve Çerez Politikası güncellenmeli.

## 8. Talepleri ortak bir yerde toplamak (Google E-Tablo) — karar bekliyor

**Sorun:** İletişim formu mesajın kopyasını **ziyaretçinin kendi tarayıcısına** yazıyor (`solarenerji_messages`, `js/form-validation.js`). Yönetici Paneli'ndeki "Mesajlar" listesi yalnızca açıldığı tarayıcıdaki kayıtları okuyabildiği için müşterilerin mesajlarını ortaklar **göremiyor**; listede yalnızca o bilgisayardan gönderilmiş test mesajları çıkıyor. Kopya ziyaretçide kaldığı için ayrıca gizlilik riski var (ortak bilgisayarda bir sonraki kişi görebilir).

**İstenen:** Şirketin iki ortağı, gelen tüm talepleri ve teklifleri panelde toplu görebilsin.

**Plan:** kayıt ziyaretçinin tarayıcısından şirketin Google hesabındaki bir Google E-Tablo'ya taşınacak (kiralık sunucu yok, ücretsiz).

- [ ] **Kayıt:** İletişim formu ve sepetteki fiyat talebi gönderilince talep Google E-Tablo'ya satır olarak eklensin (Google Apps Script ile). Ziyaretçinin tarayıcısına kopya yazılmasın; eski ziyaretçilerde kalmış `solarenerji_messages` kopyası da silinsin.
- [ ] **Bildirim aynen kalsın:** Mesaj yine WhatsApp'a ya da (Formspree açıksa) e-postaya da gelsin.
- [ ] **Panel → Mesajlar:** veriyi tablodan okusun. Tüm talepler toplu, arama, hizmete göre filtre, durum (Yeni / Okundu / Yanıtlandı), iç not, CSV. Bir ortağın değişikliğini diğeri de görsün. Sepetten gelen fiyat talepleri (ürünler ve adetler) de listede olsun.
- [ ] **Güvenlik:** Panel şifresi şu an tarayıcıda kontrol ediliyor; gerçek müşteri verisi görüneceği için şifre Google tarafında kontrol edilmeli. Yanlış şifreyle hiçbir veri dönmemeli.
- [ ] **KVKK metinlerini güncelle:** "Bilgilerinize yalnızca şirketin iki ortağı erişir; kayıtlar şirketin Google hesabında saklanır." `cerez-politikasi.html` tablosundan `solarenerji_messages` satırını kaldır.
- [ ] **Kurulum rehberi** (`docs/` altında, ~10 dakika): tabloyu oluştur → kodu yapıştır → "Yayınla" → çıkan adresi panele/siteye gir. Kurulumu şirket hesabıyla giriş yapan kişi yapmalı.
- [ ] **Testler:** form/sepet gönderiminde Google'a istek gittiğini ve tarayıcıya kopya yazılmadığını; panelin listeyi uzaktan okuduğunu kontrol et (Google isteği testte taklit edilir). FRM-21/22/23, ADM-08/09/10/17/24, E2E-01/02/03/06 yeni yapıya göre güncellenecek.

**Başlamadan cevaplanması gerekenler:**

- [ ] Kayıtlar hangi Google hesabında tutulsun? (`kcktech48@gmail.com` mu, başka bir hesap mı?)
- [ ] İki ortak panele aynı şifreyle mi girsin, ayrı şifrelerle mi? (Ayrı şifrede değişikliği kimin yaptığı görünür.)

**Alternatif (gerekirse):** Firebase / Supabase gibi bir veritabanı servisi. Gerçek kullanıcı girişi verir ama kurulumu ve bakımı daha ağır. Şimdilik Google E-Tablo yeterli.

## 6. Devam: Lisanssız görseller (2026-11-27)

Yapılanlar: 24 görsel Wikimedia Commons'tan, **yalnızca CC0 / Kamu malı** (ticari kullanım serbest, atıf gerekmez) seçildi, kırpılıp WebP'ye çevrildi:
`img/urunler/*.webp` (12 ürün, 800×600), `img/projeler/*.webp` (9 proje, 800×533), `img/hizmet-gunes|guvenlik|muhendislik.webp` (ana sayfa kartları, 800×533).
Her görselin kaynak sayfası, lisansı ve yazarı: `docs/gorsel-kaynaklari.json`. `data/site-content.json` içindeki ürün/proje `image` yolları dolduruldu.

- [x] **`npm run content` çalıştırıldı (2026-11-29).** 12 ürün kartı ve 9 proje kartı artık `<img>` ile görsel gösteriyor. Ayrıca betik `<img ... />` yazacak şekilde düzeltildi: önceden `<img ...>` yazıyordu, Prettier `/>` ekleyince betik her çalıştığında dosyaları yeniden yazıyordu. Şimdi `npm run content` → `npm run format` → `npm run content` "Değişiklik yok" diyor.
- [x] **Ana sayfa kartları.** `index.html` 3 hizmet kartı `img/hizmet-gunes|guvenlik|muhendislik.webp` kullanıyor (`width="800" height="533"`).
- [x] **Eski örnek görseller silindi.** JSON-LD `"image"` alanları güncellendi: `index.html` ve `gunes-enerjisi.html` → `hizmet-gunes.webp`, `guvenlik-sistemleri.html` → `hizmet-guvenlik.webp`, `muhendislik.html` → `hizmet-muhendislik.webp`. `img/sample1-5.jpg` silindi. Eski tarayıcı test sayfası (`tests/test-runner.html` → SEO07, IMGF) de yeni dosyalara çevrildi. (`docs/performans-raporu.md`, `review.md`, `tests/test-cases.md` içindeki sample anmaları geçmiş kayıt olarak bırakıldı.)
- [x] **Görseller gözle kontrol edildi.** 24 görselin hepsine bakıldı. Sorunlu olanlar:
  - [x] **`urun-aku.webp` değiştirildi (2026-11-29).** Yeni görsel: akü odasındaki akülerin üst yüzü, kırmızı/mavi bağlantı kuşakları (CC0, `EmergencyBattery.jpg`). Yan yüzlerdeki marka etiketleri kırpılarak dışarıda bırakıldı. Eski not: Üstten kırpma yetmemiş: üstte "ROMBAT" logosu, altta büyük "ROMBAT CYCLON" yazısı duruyor. Başka bir markanın aküsü, satılan ürün gibi görünüyor. Markasız bir akü fotoğrafı (ya da kendi stoktaki akünün fotoğrafı) konmalı.
  - [ ] `urun-inverter.webp`: inverterde "SAMESUN", yandaki kutuda küçük "EATON" logosu ve İngilizce uyarı etiketleri okunuyor. Kabul edilebilir ama gerçek ürün fotoğrafı gelince ilk değişecek olanlardan.
  - [ ] `urun-kayit-cihazi.webp`: monitörde küçük "LOREX" yazısı ve sol altta İngilizce bir sergi etiketi var. Ekrandaki kişilerin yüzleri zaten bulanık.
  - [ ] `paket-elektrikli-cit.webp`: İngilizce "ELECTRIC FENCE" levhası ve küçük Gallagher logosu. Türkçe bir uyarı levhası daha yerinde olur.
  - [ ] `hizmet-muhendislik.webp` (ana sayfa Mühendislik kartı): 3D baskı parçaların arasında bıçağa benzeyen siyah bir parça öne çıkıyor. İstenirse `p-muh-2.webp` gibi daha sade bir baskı görseliyle değiştirilebilir.
  - Diğerleri (paneller, kameralar, karavan, bağ evi, şarj kontrol cihazı, 3D yazıcı, kod ekranı) sorunsuz.
- [x] **Kaynak listesi okunur hale getirildi.** `img/KAYNAKLAR.md`: 24 görsel, kullanıldığı yer, kaynak sayfa linki, lisans (16 CC0, 8 Kamu malı), yazar. Yeni stok görsel eklenirse hem JSON'a hem bu tabloya yazılmalı.
- [x] **Testler.** `npm test`: 232 testin hepsi geçti. Eklenenler: IMG-08 (ürün ve proje kartlarının her birinde tek `<img>`, `.webp`, dosya 200 dönüyor), IMG-09 (hiçbir sayfada `sample*.jpg` kalmadı). IDX-02 artık `img/hizmet-*.webp` bekliyor.
- [x] **Görseli olmayan sayfalar (2026-11-29).** Hakkımızda, Hizmet Bölgeleri ve İletişim'de hiç fotoğraf yoktu. 7 yeni görsel (`img/hakkimizda-hikaye.webp`, `img/bolgeler/*.webp`, 800×533 / 800×600, 34–115 KB, hepsi `loading="lazy"`):
  - **Hakkımızda:** "Hikayemiz" yanındaki şimşek ikonu yerine çatıya kurulmuş panel fotoğrafı (kişisiz, kamu malı).
  - **Hizmet Bölgeleri:** 6 ilçe kartının üstüne yer adı yazılı fotoğraf: Dalyan Çayı, Köyceğiz Gölü, Dalaman Havalimanı, Fethiye, Muğla merkez pazarı, Ortaca (Gökbel köyü).
  - **İletişim:** "Harita yakında eklenecek" kutusu yerine Dalyan fotoğrafı + "Haritayı göster" butonu. Google Haritalar ancak butona basılınca yüklenir (açılışta Google'a istek gitmez). Konum, panele girilen koordinattan okunur; koordinat yoksa "Ortaca, Muğla" (`js/contact-map.js`).
  - Testler: IMG-10, IMG-11.
- [x] **Hizmet kartları (2026-11-29).** Güneş Enerjisi (5), Güvenlik Sistemleri (5) ve Mühendislik (3) sayfalarındaki "Çözümlerimiz" kartlarında ikon yerine fotoğraf var (`img/hizmetler/*.webp`, 800×533, 10–103 KB, `loading="lazy"`). Hepsi CC0 / Kamu malı, atıf gerekmez; kaynaklar `img/KAYNAKLAR.md`. Marka görünenler kırpıldı: 3D yazıcıda fotoğrafçı filigranı ve yan etiketler, tablette stand markası, katlanır panelde iki yandaki marka tutamakları. Yapay zekâ ile üretilmiş görünen bir ofis görseli yerine gerçek fotoğraf seçildi. Test: IMG-12.
  - [ ] `gunes-tasinabilir.webp` (açılmış katlanır panel) kartta biraz soyut duruyor; kampta kullanılan bir taşınabilir panel fotoğrafı daha iyi olur (gerçek ürün fotoğrafı gelince).
- [ ] **Ortaca fotoğrafı zayıf ve atıf istiyor.** Ortaca merkezinin CC0/kamu malı fotoğrafı yok; Ortaca'ya bağlı Gökbel köyünün CC BY-SA 3.0 fotoğrafı kullanıldı. Bu lisans gereği fotoğrafın üstünde "Foto: uğur baysan, CC BY-SA 3.0" yazısı var, **kaldırılmamalı**. Firmanın Ortaca'daki dükkan/atölye ya da ilçe merkezinden çekeceği bir fotoğraf daha iyi olur; o zaman atıf da gerekmez.
- [ ] **Hakkımızda ekip kartları.** Hâlâ baş harfli avatar ve örnek isimler (Ali Yıldız, Selin Kara, Murat Özkan). Gerçek ekip isimleri ve istenirse fotoğrafları girilmeli; stok insan fotoğrafı konmadı (yanıltıcı olur).
- [ ] **Uyarı: proje görselleri temsili.** Proje kartlarındaki fotoğraflar firmanın kendi işleri değil. Site yayına girmeden gerçek proje fotoğraflarıyla değiştirilmeli (yanıltıcı reklam olmasın).
