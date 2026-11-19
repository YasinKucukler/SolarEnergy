# Ürünler Sayfası — Rehber

`urunler.html`: Hazır paketler ve tek ürünler. Sitede satış ve ödeme yok. Müşteri ürünleri sepete ekler, bilgilerini yazar, sepet **WhatsApp** üzerinden işletme hattına gelir.

## Müşteri ne yapar? (sepet)

1. Ürün kartlarında **Sepete Ekle**'ye basar. Eklenen üründe buton **Sepette ✓** olur; ona tekrar basınca sepet açılır.
2. Sepette ürün varken ekranın altında **Sepetim · N ürün · Fiyat Al** çubuğu görünür. Bilgisayarda üst menüde sayılı sepet ikonu da var.
3. Sepette adetleri **−/+** ile ayarlar. Adet 1'deyken eksi yerine çöp kutusu çıkar ve ürünü sepetten çıkarır.
4. **Fiyat Al** → Ad Soyad, Telefon, Konum (ilçe), Not.
5. **WhatsApp'tan Gönder**: Telefonda WhatsApp uygulaması, bilgisayarda WhatsApp Web açılır. Mesaj tüm sepetle hazır yazılmış gelir, müşteri gönder'e basar. Sepet boşalır.

- Sepet müşterinin tarayıcısında saklanır: sayfayı kapatıp sonra açınca kaybolmaz.
- Siteden kaldırılan bir ürün sepetten de kendiliğinden düşer.
- **Özel Teklif İste** (sayfanın altında) sepetten bağımsızdır: listede olmayan bir şey için. Not alanı zorunludur.

Size düşen mesaj şöyle görünür:

```
Merhaba, web sitenizden teklif almak istiyorum.

*Sepetim:*
1. Bağ Evi Solar Paketi (Paket) × 1
2. Güneş Paneli (Ürün) × 4

*Ad Soyad:* Ali Veli
*Telefon:* 0532 123 45 67
*Konum:* Dalyan
*Not:* Akşam arayın.

https://www.siteniz.com/urunler.html
```

> **Not:** WhatsApp, güvenlik gereği mesajın müşteri onayı olmadan gönderilmesine izin vermez. Bu yüzden son "gönder" dokunuşu müşteriye aittir. Mesajın tamamen otomatik düşmesi için WhatsApp Business API (ücretli, sunucu gerektirir) gerekir.

- Mesaj **`phone1`** numarasına gider (sayfadaki yeşil WhatsApp butonundan okunur). Numara değişirse `npm run content` her yeri günceller.
- Müşterinin adı, telefonu ve konumu sadece kendi tarayıcısında hatırlanır. Bir sonraki talepte yeniden yazmak zorunda kalmaz.
- Bir ürünün linkini paylaşmak için `urunler.html?urun=paket-bag-evi` kullanın. Link o ürünü sepete ekleyip sepeti açar (Instagram/WhatsApp durumunda paylaşmak için ideal).

## Ürün eklemek / değiştirmek

### Yönetici panelinden (önerilen)

1. `admin.html` → giriş → **Ürünler** sekmesi.
2. **Yeni ürün** ya da karttaki kalem ile düzenle. Oklarla sıralayın, çöp kutusuyla silin.
3. Fotoğraf seçerseniz tarayıcıda küçültülür. Yayınlayınca `img/urunler/<id>.jpg` olarak kaydedilir.
4. Değişiklikler önce **taslak** olur. Üstteki **Yayınla** → `site-content.json` indir → komutu çalıştırın → GitHub Desktop'tan push.

Ürünün linkteki kısa adı (`id`) ilk kayıtta addan üretilir ve sonra değişmez. Adı değiştirseniz de paylaşılmış linkler çalışmaya devam eder.

### Elle (JSON)

Kartları HTML'de elle düzenlemeyin. `data/site-content.json` → `"products"` listesini düzenleyin, sonra:

```
npm run content
```

Her ürün:

| Alan       | Zorunlu | Açıklama                                                                                                               |
| ---------- | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| `id`       | ✔       | Küçük harf, rakam, tire. Linkte görünür: `paket-bag-evi`. Benzersiz olmalı                                             |
| `type`     | ✔       | `"paket"` (hazır paket) veya `"urun"` (tek ürün). Kartta ve mesajda tür olarak yazar; adet ikisinde de sepette seçilir |
| `category` | ✔       | `"gunes-enerjisi"`, `"kamera"` (güvenlik) veya `"muhendislik"`. Kart rengi ve filtre buna göre                         |
| `title`    | ✔       | Ürün adı                                                                                                               |
| `desc`     |         | Kısa açıklama (1–2 cümle)                                                                                              |
| `features` |         | Madde listesi, ör. `["4 adet kamera", "Gece görüşü"]`                                                                  |
| `price`    |         | Yazı olarak: `"24.900 ₺"`, `"15.000 ₺'den başlayan"`. Boşsa "Fiyat için teklif alın" yazar                             |
| `badge`    |         | Görselin köşesindeki rozet, ör. `"Çok Tercih Edilen"`, `"Yeni"`. Boş bırakılabilir                                     |
| `icon`     |         | Görsel yoksa gösterilen Font Awesome ikonu, ör. `"fa-solar-panel"`                                                     |
| `image`    |         | Fotoğraf yolu: `img/urunler/paket-bag-evi.jpg` (4:3 oran, ~800×600, WebP/JPG)                                          |

Sıralama: listede yazıldığı sıra.

> Şu an listede **örnek** ürünler var (fiyatsız, fotoğrafsız). Gerçek ürün, fiyat ve fotoğraflarla değiştirin.

## Dosyalar

| Dosya                    | Görev                                                                                                                                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `urunler.html`           | Sayfa. Kartlar `<!-- cms:products:start -->` … `end` arasına otomatik yazılır                                                                                                                                           |
| `css/pages/products.css` | Kart ve filtre stilleri                                                                                                                                                                                                 |
| `js/products.js`         | Filtreler, kartlardaki "Sepete Ekle", `?urun=` linki                                                                                                                                                                    |
| `js/cart.js`             | **Sepet — tüm sayfalarda.** Üst menüdeki ikon, alt çubuk, sepet penceresi, fiyat talebi formu, WhatsApp mesajı (`buildMessage()`). Sepet `kck_cart` olarak tarayıcıda saklanır. Pencere ve çubuğu sayfaya kendisi ekler |
| `css/cart.css`           | Sepet ikonu, alt çubuk ve pencere stilleri (tüm sayfalarda)                                                                                                                                                             |

Yeni bir sayfa eklerseniz sepetin orada da görünmesi için: `<head>`'e `css/cart.css`, sonuna `js/cart.js` (main.js'ten önce) ve üst menüye `#cart-open-header` butonunu ekleyin (mevcut bir sayfadan kopyalayın).
| `scripts/apply-content.js` | `renderProducts()`: JSON'dan kart üretir, alanları doğrular |

- **Konum seçenekleri:** `urunler.html` → `#order-location`
- **Filtre düğmeleri:** `urunler.html` → `.product-filters`

Bu sayfada 3D sahne yok. Liste hızlı açılır, telefonda pil yemez.
