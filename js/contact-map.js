/* ============================================
   İLETİŞİM HARİTASI — tıklayınca yüklenen Google Haritalar
   Sayfa açılırken Google'a hiç istek gitmez; ziyaretçi "Haritayı göster"e
   basınca iframe eklenir.
   Konum: sağ alttaki konum butonunun (.floating-btn--location) adresinden okunur.
   O adresi `npm run content` Yönetici Paneli'ndeki koordinatlardan üretir;
   koordinat yoksa "Ortaca, Muğla" gösterilir.
   ============================================ */
(function () {
  'use strict';

  var box = document.getElementById('contact-map');
  var btn = document.getElementById('contact-map-btn');
  if (!box || !btn) return;

  function embedUrl() {
    var link = document.querySelector('.floating-btn--location');
    var m = link && /maps\?q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(link.getAttribute('href') || '');
    if (m) return 'https://www.google.com/maps?q=' + m[1] + ',' + m[2] + '&z=15&output=embed';
    return 'https://www.google.com/maps?q=Ortaca%2C%20Mu%C4%9Fla&z=12&output=embed';
  }

  btn.addEventListener('click', function () {
    var frame = document.createElement('iframe');
    frame.src = embedUrl();
    frame.title = 'KCK Tech konumu — Google Haritalar';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    frame.setAttribute('allowfullscreen', '');
    box.innerHTML = '';
    box.appendChild(frame);
    box.classList.add('contact-map--loaded');
    frame.focus();
  });
})();
