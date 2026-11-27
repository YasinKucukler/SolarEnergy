/**
 * Hero Giriş Animasyonu — GSAP (ana sayfa)
 * =========================================
 *
 * Sayfa açılınca hero sırayla gelir (~1.4 sn):
 *   1. Üst etiket yukarıdan iner, şimşek ikonu "şarj olur"
 *   2. Başlık satırları maskenin altından kayarak çıkar
 *   3. "Teknoloji" kelimesi güneş ışığı gibi bir kez parlar
 *   4. Alt yazı ve butonlar sırayla belirir
 *
 * HIZ GÜVENCESİ:
 * - <head>'deki küçük betik <html>'e "hero-intro" ekler; hero yazıları ilk çizimde gizli başlar
 *   (yazı önce görünüp sonra kaybolmasın diye). GSAP 2.5 sn içinde başlamazsa o betik sınıfı
 *   kaldırır ve yazılar animasyonsuz görünür. JS kapalıysa sınıf hiç eklenmez.
 * - "Hareketi azalt" açıksa animasyon yok (head betiği sınıfı eklemez).
 * - Bitince tüm satır içi stiller temizlenir: buton hover'ları ve 3D sahnenin hero kaydırma
 *   efekti (--hero-p) normal çalışır.
 *
 * Kütüphane: js/vendor/gsap.min.js (node_modules/gsap/dist'ten kopya, v3.15.1)
 *
 * DEĞİŞTİRMEK İÇİN:
 * - SPEED: 1 = normal, 1.5 = daha hızlı, 0.8 = daha ağır
 * - GLOW: "Teknoloji" parlamasının rengi
 * - Kapatmak: index.html'den gsap.min.js ve hero-intro.js satırlarını ve <head>'deki
 *   "hero-intro" betiğini silin.
 */
(function () {
  'use strict';

  var SPEED = 1;
  var GLOW = 'rgba(251, 191, 36, 0.75)';

  var root = document.documentElement;

  function reveal() {
    root.classList.remove('hero-intro');
  }

  if (!root.classList.contains('hero-intro')) return;
  if (!window.gsap) return reveal();

  var hero = document.querySelector('.hero__content');
  if (!hero) return reveal();

  var gsap = window.gsap;
  /* GSAP takılan kareleri "telafi etmek" için zamanı yavaşlatır; 3D sahne yüklenirken bu, butonların
     saniyelerce soluk kalmasına yol açıyordu. Gerçek saate bağlı kalsın: geç kalan kare ileri atlar. */
  gsap.ticker.lagSmoothing(0);
  var label = hero.querySelector('.hero__label');
  var icon = label && label.querySelector('i');
  var title = hero.querySelector('.hero__title');
  var accent = title && title.querySelector('span');
  var subtitle = hero.querySelector('.hero__subtitle');
  var buttons = hero.querySelectorAll('.hero__buttons > *');

  /* Başlığı <br>'lerden satırlara böl: her satır bir maske, içindeki kayarak çıkar.
     HTML'e dokunulmaz; bölme yalnızca tarayıcıda yapılır, ekran okuyucu metni aynı okur. */
  var lines = [];
  if (title) {
    var groups = [[]];
    Array.prototype.slice.call(title.childNodes).forEach(function (n) {
      if (n.nodeName === 'BR') groups.push([]);
      else groups[groups.length - 1].push(n);
    });
    title.textContent = '';
    groups.forEach(function (nodes) {
      var mask = document.createElement('span');
      mask.className = 'hero-line';
      var inner = document.createElement('span');
      inner.className = 'hero-line__inner';
      nodes.forEach(function (n) {
        inner.appendChild(n);
      });
      mask.appendChild(inner);
      title.appendChild(mask);
      lines.push(inner);
    });
  }

  /* Başlangıç durumları — sınıf kalkmadan önce, aynı karede (yanıp sönme olmasın) */
  var parts = [label, title, subtitle].concat(Array.prototype.slice.call(buttons)).filter(Boolean);
  gsap.set(parts, { opacity: 1 });
  if (label) gsap.set(label, { opacity: 0, y: -14 });
  if (icon) gsap.set(icon, { scale: 0, rotate: -90 });
  gsap.set(lines, { yPercent: 110 });
  if (subtitle) gsap.set(subtitle, { opacity: 0, y: 18 });
  gsap.set(buttons, { opacity: 0, y: 18 });
  reveal();

  var tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: function () {
      gsap.set(parts.concat(lines, icon || [], accent || []), { clearProps: 'all' });
    }
  });
  tl.timeScale(SPEED);

  if (label) tl.to(label, { opacity: 1, y: 0, duration: 0.5 }, 0.05);
  if (icon) tl.to(icon, { scale: 1, rotate: 0, duration: 0.6, ease: 'back.out(3)' }, 0.2);

  tl.to(lines, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12 }, 0.15);
  /* Satırlar yerine oturunca maskeyi aç: parlama kesilmesin */
  tl.set(title ? title.querySelectorAll('.hero-line') : [], { overflow: 'visible' }, 0.95);

  if (accent) {
    tl.fromTo(
      accent,
      { textShadow: '0 0 0px rgba(251, 191, 36, 0)' },
      { textShadow: '0 0 28px ' + GLOW, duration: 0.35, ease: 'power2.out', yoyo: true, repeat: 1 },
      0.95
    );
  }

  if (subtitle) tl.to(subtitle, { opacity: 1, y: 0, duration: 0.6 }, 0.5);
  tl.to(buttons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, 0.6);

  /* Kesin üst sınır: cihaz ne kadar meşgul olursa olsun 2.5 sn'de hero tamamen görünür */
  setTimeout(function () {
    if (tl.progress() < 1) tl.progress(1);
  }, 2500);
})();
