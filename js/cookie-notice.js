/* ============================================
   ÇEREZ BİLGİLENDİRMESİ — sayfanın altında küçük kutu
   Sitede reklam/analiz çerezi olmadığı için onay değil, bilgilendirme:
   "Tamam"a basılınca bir daha gösterilmez (localStorage: kck_cookie_notice).
   Metni değiştirmek için: aşağıdaki TEXT. Ayrıntılı metin: cerez-politikasi.html
   Siteye analiz/reklam aracı eklenirse bu kutu "Kabul et / Reddet" seçenekli
   onay kutusuna çevrilmeli ve araç yalnızca onaydan sonra yüklenmelidir.
   ============================================ */
(function () {
  'use strict';

  var KEY = 'kck_cookie_notice';
  var TEXT =
    'Sitemizde reklam veya takip çerezi kullanılmaz. Tema ve sepet gibi tercihleriniz yalnızca kendi tarayıcınızda saklanır.';

  function seen() {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function remember() {
    try {
      localStorage.setItem(KEY, '1');
    } catch (e) {
      /* gizli pencere vb.: kutu yalnızca bu sayfada kapanır */
    }
  }

  function show() {
    if (seen()) return;
    /* 404 sayfası iç içe adreslerde de açılır; linki kökten ver */
    var base = document.body.getAttribute('data-page') === '404' ? '/' : '';

    var box = document.createElement('div');
    box.className = 'cookie-notice';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Çerez bilgilendirmesi');
    box.innerHTML =
      '<p class="cookie-notice__text"><i class="fas fa-cookie-bite" aria-hidden="true"></i> ' +
      TEXT +
      ' <a href="' +
      base +
      'cerez-politikasi.html">Çerez Politikası</a></p>' +
      '<button type="button" class="btn btn--primary btn--sm cookie-notice__ok">Tamam</button>';

    box.querySelector('.cookie-notice__ok').addEventListener('click', function () {
      remember();
      box.remove();
    });
    document.body.appendChild(box);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
