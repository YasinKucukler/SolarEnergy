# Yapılacaklar

İşaretlemek için `- [ ]` → `- [x]` yapın.

## 1. Acil

- [ ] **İletişim formu çalışmıyor.** `contact.html` formu hâlâ `formspree.io/f/YOUR_FORM_ID` adresine gidiyor, mesajlar kayboluyor. formspree.io'dan form açıp kimliği `data/site-content.json` → `formspreeId` alanına yazın, sonra `npm run content`.
- [ ] **Harita konumu boş.** `data/site-content.json` → `mapsLat` / `mapsLng` doldurulacak (Google Maps linkinden alınabilir).
- [ ] **Gerçek proje fotoğrafları.** `img/projeler/` boş, sitede 5 örnek görsel var. Fotoğraflar WebP'ye çevrilip küçültülerek galeriye eklenecek.
- [ ] **Proje etiketlerinde yanlış şehirler.** Güneş Enerjisi ve Güvenlik sayfalarındaki proje kartlarında "Ankara / İstanbul / Antalya" yazıyor; işletme Ortaca/Muğla merkezli, gerçek yerlerle değiştirilmeli.
- [ ] `data/site-content.json` içindeki `"Whatsapp"` / `"whatsapp"` alanları kullanılmıyor (WhatsApp linki `phone1`/`phone2`'den otomatik üretiliyor). Silinebilir.

## 2. Mobil deneyim (ziyaretçilerin çoğu telefondan)

iPhone 13 boyutunda (390×844) yapılan denetimden:

- [x] **Hakkımızda sayfası yatay taşıyordu.** Sebep, yana kayan giriş animasyonlarıydı (`fade-left/right`). Telefonda bunlar artık aşağıdan geliyor (`css/animations.css`).
- [x] **Footer linkleri büyütüldü.** Telefonda dokunma alanı ~44px (`css/footer.css`).
- [x] **İletişim sayfasındaki telefon/e-posta/Instagram linkleri büyütüldü** (`css/pages/contact.css`).
- [x] **Sabit butonlar telefonda alt çubuk oldu.** 768px altında "WhatsApp · Ara · Yol Tarifi" tam genişlik çubuk; içerikle çakışmıyor, footer'ın altına boşluk bırakılıyor (`css/components.css`). Masaüstü değişmedi.
- [x] **Konum butonu bozuk adrese gidiyordu** (`maps?q=ENLEM,BOYLAM`). Koordinat girilene kadar "Ortaca, Muğla" aramasını açıyor (`scripts/apply-content.js`).
- [ ] **12px yazılar.** Müşteri yorumlarındaki unvan (`.testimonial__role`) ve proje etiketleri (`.project-card__tag`) telefonda zor okunuyor, 13–14px'e çıkarılmalı.
- [ ] **Mobil menü animasyonu.** `.mobile-nav` `right` özelliğiyle kayıyor (her karede yeniden yerleşim). `transform: translateX()` ile daha akıcı olur.
- [ ] **Telefonda 3D sahne.** Gerçek bir orta/düşük seviye Android telefonda kare hızı ve pil tüketimi ölçülmeli. Gerekirse telefonda varsayılan olarak kapalı başlatılıp "3D'yi aç" düğmesi eklenebilir.
- [ ] **Görseller.** `sample5.jpg` 221 KB. Tüm görseller WebP + `srcset` ile telefon boyutunda sunulmalı.
- [ ] **Hero yüksekliği.** Telefonda ilk ekranda hero yazısı uzun, teklif butonu ekranın altında kalıyor. Paragraf kısaltılabilir ya da buton yukarı alınabilir.

## 3. Ürünler sayfası (`urunler.html`, rehber: `docs/urunler.md`)

- [x] Sayfa, filtreler, teklif formu → WhatsApp mesajı, menü ve footer linkleri, testler.
- [ ] **Gerçek ürünler.** Şu an 7 örnek ürün var. `data/site-content.json` → `products` gerçek ürün, fiyat ve rozetlerle doldurulacak.
- [ ] **Ürün fotoğrafları.** `img/urunler/` altına (4:3, ~800×600).
- [ ] **Yönetici panelinden ürün düzenleme.** Şimdilik JSON elle düzenleniyor; panelde projelerdeki gibi bir "Ürünler" sekmesi eklenebilir.
- [ ] Ana sayfaya "Öne çıkan paketler" bölümü (2–3 kart, Ürünler sayfasına link).
- [ ] İstenirse: WhatsApp Business API ile mesajın müşteri "gönder"e basmadan düşmesi (ücretli, sunucu gerekir).

## 4. Müşteri kazandıran eklemeler

- [ ] **Güneş enerjisi hesaplayıcı.** Aylık fatura → önerilen sistem gücü (kW), yaklaşık maliyet, geri ödeme süresi.
- [ ] **Müşteri yorumları / referanslar.** Gerçek müşterilerden 3–4 kısa yorum.
- [ ] **Sık sorulan sorular (SSS).** Teşvik, kurulum süresi, bakım vb. Google'da öne çıkması için `FAQPage` şeması ile.

## 5. Teknik

- [ ] **Kullanılmayan kütüphaneler.** GSAP, Lenis, Lottie kurulu ama kullanılmıyor. Ya kullanılacak (yumuşak kaydırma, sayaç animasyonları) ya da kaldırılacak.
- [ ] **SEO.** Hizmet verilen ilçeler (Dalaman, Köyceğiz, Fethiye, Dalyan…) için içerik; sosyal medya önizleme görselleri (`og:image`) kontrol edilecek.
- [ ] **404 sayfası** yok, eklenecek.
- [ ] **Prettier ile kod biçimlendirme.** `npm run format` (ayrı bir commit olarak).
- [ ] `img/logo.svg` kullanılmıyorsa silinecek (geri alınan logo denemesinden kalmış olabilir).
