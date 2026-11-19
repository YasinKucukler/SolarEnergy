/**
 * Yumuşak Kaydırma — Lenis
 * ========================
 *
 * Fare tekerleği ve dokunmatik yüzeyle (touchpad) kaydırma ataletle, yumuşakça süzülür.
 * #anchor linkleri de (ör. "Hizmetlerimiz") sabit üst menüyü hesaba katarak aynı yumuşaklıkla gider.
 *
 * NE ZAMAN AÇIK?
 * - Fareli / touchpad'li cihazlarda (bilgisayar). Telefon ve tablette parmakla kaydırma zaten
 *   doğal ve akıcıdır; orada Lenis hiç başlatılmaz (pil ve hız için).
 * - "Hareketi azalt" ayarı açık olan ziyaretçilerde kapalıdır.
 * - Lenis yüklenemezse sayfa normal kaydırmayla çalışır, anchor linkleri tarayıcının
 *   kendi yumuşak kaydırmasını kullanır.
 *
 * Kütüphane: js/vendor/lenis.min.js (node_modules/lenis/dist'ten kopya, v1.3.27)
 * Pencere/menü açıkken arka sayfa kaymaz: <html class="dialog-open"> olunca Lenis durur.
 * Kendi içinde kayan alanlar (sepet penceresi, mobil menü) data-lenis-prevent ile hariç tutulur.
 *
 * DEĞİŞTİRMEK İÇİN:
 * - LERP: atalet. Küçük = daha ağır/uzun süzülme (0.06), büyük = daha çabuk (0.15)
 * - WHEEL: tekerlek hassasiyeti (1 = normal)
 * - ANCHOR_DURATION: anchor linkine gitme süresi (saniye)
 */
(function () {
  'use strict';

  var LERP = 0.09;
  var WHEEL = 1;
  var ANCHOR_DURATION = 1.2;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var lenis = null;

  if (window.Lenis && !reduced && finePointer) {
    try {
      lenis = new window.Lenis({
        lerp: LERP,
        wheelMultiplier: WHEEL,
        smoothWheel: true,
        autoRaf: true,
        anchors: false /* anchor linklerini aşağıda kendimiz yönetiyoruz (üst menü payı için) */
      });
      window.kckLenis = lenis; /* diğer betikler gerekirse: window.kckLenis.scrollTo(...) */
    } catch (e) {
      lenis = null;
    }
  }

  /* Pencere (sepet) veya mobil menü açıkken arka sayfa kaymasın */
  if (lenis && 'MutationObserver' in window) {
    var root = document.documentElement;
    new MutationObserver(function () {
      if (root.classList.contains('dialog-open')) lenis.stop();
      else lenis.start();
    }).observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.querySelector('.header');

    /* Kendi içinde kayan alanlar: tekerlek oraya gitsin, sayfaya değil */
    ['.mobile-nav', '.order-dialog', '.admin-message-detail'].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        el.setAttribute('data-lenis-prevent', '');
      });
    });

    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[href^="#"]');
      if (!link) return;
      var href = link.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      var target;
      try {
        target = document.querySelector(href);
      } catch (err) {
        return;
      }
      if (!target) return;

      e.preventDefault();
      var offset = header ? header.offsetHeight : 0;
      if (lenis) {
        lenis.scrollTo(target, { offset: -offset, duration: ANCHOR_DURATION });
      } else {
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.pageYOffset - offset,
          behavior: reduced ? 'auto' : 'smooth'
        });
      }
      if (history.replaceState) history.replaceState(null, '', href);
    });
  });
})();
