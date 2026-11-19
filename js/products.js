/**
 * Ürünler sayfası — filtreler + kartlardaki "Sepete Ekle"
 *
 * Sepetin kendisi (alt çubuk, pencere, fiyat talebi formu, WhatsApp) tüm sayfalarda ortaktır:
 * js/cart.js. Bu dosya ondan SONRA yüklenmelidir.
 *
 * - "Sepete Ekle": ürünü sepete koyar. Sepetteki ürünün butonu "Sepette ✓" olur; ona basınca sepet açılır.
 * - "Özel Teklif İste": sepetsiz, doğrudan bilgi formu (not zorunlu).
 * - urunler.html?urun=paket-bag-evi: o ürünü sepete ekleyip sepeti açar (paylaşılan linkler için).
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.getElementById('products-grid');
    var Cart = window.KCKCart;
    if (!grid || !Cart) return;

    var cards = [].slice.call(grid.querySelectorAll('.product-card'));

    /* Sayfadaki ürünler: id → { title, type } — sepetteki adları tazelemek için */
    var catalog = {};
    cards.forEach(function (c) {
      var b = c.querySelector('.product-card__cta');
      if (b)
        catalog[b.getAttribute('data-product')] = {
          title: b.getAttribute('data-title'),
          type: b.getAttribute('data-type')
        };
    });
    Cart.sync(catalog);

    /* Kart butonları: sepetteyse "Sepette ✓" */
    Cart.onChange(function () {
      cards.forEach(function (c) {
        var b = c.querySelector('.product-card__cta');
        if (!b) return;
        var inCart = Cart.has(b.getAttribute('data-product'));
        if (b.classList.contains('is-in-cart') === inCart && b.dataset.ready) return;
        b.dataset.ready = '1';
        b.classList.toggle('is-in-cart', inCart);
        b.classList.toggle('btn--primary', !inCart);
        b.classList.toggle('btn--outline', inCart);
        b.innerHTML = inCart
          ? '<i class="fas fa-check" aria-hidden="true"></i> <span>Sepette</span>'
          : '<i class="fas fa-cart-plus" aria-hidden="true"></i> <span>Sepete Ekle</span>';
        b.setAttribute('aria-label', b.getAttribute('data-title') + (inCart ? ' sepette — sepeti aç' : ' sepete ekle'));
      });
    });

    /* Sepette değilse ekle, sepetteyse sepeti aç */
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.product-card__cta');
      if (!b) return;
      var id = b.getAttribute('data-product');
      if (Cart.has(id)) Cart.open('cart', b);
      else Cart.add({ id: id, title: b.getAttribute('data-title'), type: b.getAttribute('data-type') });
    });

    var custom = document.getElementById('custom-request');
    if (custom)
      custom.addEventListener('click', function () {
        Cart.openCustom(custom);
      });

    /* ---- Filtreler ---- */
    var empty = document.getElementById('products-empty');
    var filters = [].slice.call(document.querySelectorAll('.product-filter'));
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filters.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var shown = 0;
        cards.forEach(function (c) {
          var kv = f.split(':');
          var ok = f === 'all' || c.getAttribute('data-' + kv[0]) === kv[1];
          c.hidden = !ok;
          if (ok) {
            shown++;
            c.classList.add('animated'); /* filtrede görünen kart animasyon beklemesin */
          }
        });
        if (empty) empty.hidden = shown > 0;
      });
    });

    /* ---- Paylaşılan link: urunler.html?urun=… → sepete ekle + sepeti aç ---- */
    var wanted = (new URLSearchParams(location.search).get('urun') || '').replace(/[^a-z0-9-]/g, '');
    if (wanted && catalog[wanted]) {
      if (!Cart.has(wanted)) Cart.add({ id: wanted, title: catalog[wanted].title, type: catalog[wanted].type });
      var card = document.getElementById(wanted);
      if (card) card.scrollIntoView({ block: 'center' });
      Cart.open('cart');
    }
  });
})();
