/**
 * Sepet — tüm sayfalarda
 * ======================
 *
 * Ürünler sayfasında sepete eklenen ürünler sitenin her yerinde durur:
 * - Üst menüde sayılı sepet ikonu (bilgisayar/tablet; telefonda yer yok, gizli)
 * - Sepette ürün varken ekranın altında "Sepetim · N ürün · Fiyat Al" çubuğu
 * - Sepet penceresi: adet −/+, çıkar → "Fiyat Al" → ad, telefon, konum, not →
 *   WhatsApp işletme hattına tüm sepetle hazır mesaj açılır, müşteri gönder'e basar.
 * Sitede ödeme ve kart bilgisi yoktur.
 *
 * VERİ: Sepet bu tarayıcıda saklanır (localStorage "kck_cart"): [{ id, title, type, qty }].
 * Ad ve tür sepete eklenirken kaydedilir ki her sayfada gösterilebilsin. Ürünler sayfası
 * açılınca güncel adlarla tazelenir; siteden kaldırılan ürünler sepetten düşer.
 *
 * HTML: Pencere ve alt çubuk bu dosya tarafından sayfanın sonuna eklenir.
 * Üst menüdeki ikon her sayfanın HTML'inde yazılıdır (#cart-open-header) — yoksa sorun olmaz.
 * WhatsApp numarası sayfadaki yeşil WhatsApp butonundan okunur (npm run content günceller).
 *
 * Ürünler sayfası (js/products.js) şunları kullanır: KCKCart.add / has / open / openCustom / sync / onChange
 *
 * DEĞİŞTİRMEK İÇİN:
 * - Mesaj metni: buildMessage()
 * - Konum seçenekleri: LOCATIONS
 * - Doğrulama kuralları: RULES
 */
(function () {
  'use strict';

  var FALLBACK_NUMBER = '905436194898';
  var CART_KEY = 'kck_cart';
  var REMEMBER_KEY = 'kck_order_contact'; /* ad/telefon/konum bir sonraki talep için hatırlanır */
  var MAX_QTY = 99;
  var LOCATIONS = [
    'Ortaca',
    'Dalyan',
    'Dalaman',
    'Köyceğiz',
    'Fethiye',
    'Göcek',
    'Menteşe',
    'Muğla (diğer)',
    'Muğla dışı'
  ];

  var RULES = {
    name: function (v) {
      return v.trim().length >= 2 ? '' : 'Adınızı ve soyadınızı yazın.';
    },
    phone: function (v) {
      var d = digits10(v);
      return /^5\d{9}$/.test(d) || /^[2-4]\d{9}$/.test(d) ? '' : 'Telefonunuzu 05XX XXX XX XX biçiminde yazın.';
    },
    location: function (v) {
      return v ? '' : 'Konumunuzu seçin.';
    },
    note: function (v, customOnly) {
      return !customOnly || v.trim().length >= 5 ? '' : 'Neye ihtiyacınız olduğunu kısaca yazın.';
    }
  };

  /* ---- Yardımcılar ---- */
  function digits10(v) {
    var d = String(v).replace(/\D/g, '');
    if (d.indexOf('90') === 0 && d.length === 12) d = d.slice(2);
    if (d.charAt(0) === '0') d = d.slice(1);
    return d;
  }

  /* 05436194898 / 5436194898 / +90 543 ... → 0543 619 48 98 */
  function prettyPhone(v) {
    var d = digits10(v);
    return d.length === 10
      ? '0' + d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6, 8) + ' ' + d.slice(8)
      : v.trim();
  }

  function waNumber() {
    var a = document.querySelector('.floating-btn--whatsapp');
    var m = a && /wa\.me\/(\d{10,15})/.exec(a.getAttribute('href') || '');
    return m ? m[1] : FALLBACK_NUMBER;
  }

  /** Ürünler sayfasının tam adresi. Logodaki bağlantıdan (ana sayfa) türetilir; böylece
      404 sayfası /a/b/ gibi iç içe bir adreste açılsa da doğru yere gider. */
  function productsUrl() {
    var logo = document.querySelector('.header .logo');
    try {
      return new URL('urunler.html', logo ? logo.href : location.href).href;
    } catch (e) {
      return 'urunler.html';
    }
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function load(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || 'null');
    } catch (e) {
      return null;
    }
  }
  function save(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* gizli sekme vb. — sepet sadece bu sayfa açıkken yaşar */
    }
  }

  function readCart() {
    var list = load(CART_KEY);
    if (!Array.isArray(list)) return [];
    return list
      .filter(function (it) {
        return it && /^[a-z0-9-]+$/.test(it.id || '') && it.title && it.qty >= 1;
      })
      .map(function (it) {
        return {
          id: it.id,
          title: String(it.title),
          type: String(it.type || 'Ürün'),
          qty: Math.min(MAX_QTY, Math.floor(it.qty))
        };
      });
  }

  /* ---- Sayfaya eklenen HTML (pencere + alt çubuk) ---- */
  var MARKUP =
    '<div class="cart-bar" id="cart-bar" hidden>' +
    '<button type="button" class="cart-bar__btn" id="cart-open-bar">' +
    '<span class="cart-bar__icon"><i class="fas fa-cart-shopping" aria-hidden="true"></i></span>' +
    '<span class="cart-bar__text"><strong>Sepetim</strong> <span id="cart-bar-count">0 ürün</span></span>' +
    '<span class="cart-bar__cta">Fiyat Al <i class="fas fa-arrow-right" aria-hidden="true"></i></span>' +
    '</button>' +
    '</div>' +
    '<div class="sr-only" id="cart-live" aria-live="polite"></div>' +
    /* data-lenis-prevent: yumuşak kaydırma (js/smooth-scroll.js) pencerenin kendi kaydırmasına karışmasın */
    '<dialog class="order-dialog" id="order-dialog" aria-labelledby="order-title" data-lenis-prevent>' +
    /* Adım 1: Sepet */
    '<div class="order-step" id="cart-step">' +
    '<div class="order-dialog__head">' +
    '<div><span class="order-dialog__label">Sepetim</span>' +
    '<h2 class="order-dialog__title" id="order-title">Seçtiğiniz ürünler</h2></div>' +
    '<button type="button" class="order-dialog__close" data-close aria-label="Kapat"><i class="fas fa-xmark"></i></button>' +
    '</div>' +
    '<div class="order-dialog__body">' +
    '<ul class="cart-list" id="cart-list"></ul>' +
    '<div class="cart-empty" id="cart-empty" hidden>' +
    '<i class="fas fa-cart-shopping" aria-hidden="true"></i>' +
    '<p>Sepetiniz boş. <a href="urunler.html" id="cart-products-link">Ürünler</a> sayfasındaki <strong>Sepete Ekle</strong> ile başlayın.</p>' +
    '</div>' +
    '<p class="order-dialog__hint"><i class="fas fa-circle-info" aria-hidden="true"></i> ' +
    "Sitede ödeme alınmaz. Sepetiniz WhatsApp'tan bize ulaşır; fiyat ve kurulumu sizinle netleştiririz.</p>" +
    '</div>' +
    '<div class="order-dialog__foot order-dialog__foot--split">' +
    '<button type="button" class="btn btn--outline" id="cart-continue">Alışverişe devam</button>' +
    '<button type="button" class="btn btn--primary" id="cart-next">Fiyat Al <i class="fas fa-arrow-right" aria-hidden="true"></i></button>' +
    '</div>' +
    '</div>' +
    /* Adım 2: Bilgiler */
    '<form class="order-form order-step" id="order-form" method="dialog" novalidate hidden>' +
    '<div class="order-dialog__head">' +
    '<button type="button" class="order-dialog__back" id="order-back" aria-label="Sepete dön"><i class="fas fa-arrow-left"></i></button>' +
    '<div><span class="order-dialog__label">Teklif talebi</span>' +
    '<h2 class="order-dialog__title" id="order-form-title">Bilgileriniz</h2></div>' +
    '<button type="button" class="order-dialog__close" data-close aria-label="Kapat"><i class="fas fa-xmark"></i></button>' +
    '</div>' +
    '<div class="order-dialog__body">' +
    '<p class="order-summary" id="order-summary"></p>' +
    '<div class="form-group"><label class="form-label" for="order-name">Ad Soyad *</label>' +
    '<input class="form-input" id="order-name" name="name" type="text" autocomplete="name" required>' +
    '<div class="form-error" role="alert"></div></div>' +
    '<div class="form-group"><label class="form-label" for="order-phone">Telefon *</label>' +
    '<input class="form-input" id="order-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="05XX XXX XX XX" required>' +
    '<div class="form-error" role="alert"></div></div>' +
    '<div class="form-group"><label class="form-label" for="order-location">Konum *</label>' +
    '<select class="form-select form-input" id="order-location" name="location" required><option value="">Seçin</option>' +
    LOCATIONS.map(function (l) {
      return '<option>' + esc(l) + '</option>';
    }).join('') +
    '</select><div class="form-error" role="alert"></div></div>' +
    '<div class="form-group"><label class="form-label" for="order-note">Not <span class="form-optional">(isteğe bağlı)</span></label>' +
    '<textarea class="form-textarea form-input" id="order-note" name="note" rows="3" maxlength="500"></textarea>' +
    '<div class="form-error" role="alert"></div></div>' +
    '<p class="order-dialog__hint"><i class="fas fa-circle-info" aria-hidden="true"></i> ' +
    "Gönder'e basınca WhatsApp bu bilgilerle hazır bir mesaj açar. Mesajı göndermeniz yeterli. " +
    'Bilgileriniz sadece size dönüş yapmak için kullanılır (<a href="' +
    (document.body.getAttribute('data-page') === '404' ? '/' : '') +
    'gizlilik.html" target="_blank">KVKK Aydınlatma Metni</a>).</p>' +
    '</div>' +
    '<div class="order-dialog__foot">' +
    '<button type="submit" class="btn btn--whatsapp btn--lg order-dialog__submit">' +
    '<i class="fab fa-whatsapp" aria-hidden="true"></i> WhatsApp\'tan Gönder</button>' +
    '</div>' +
    '</form>' +
    '</dialog>';

  /* ==========================================================
     SEPET
     ========================================================== */
  var cart = readCart();
  var listeners = [];
  var $ = function (id) {
    return document.getElementById(id);
  };
  var ready = false;

  function find(id) {
    for (var i = 0; i < cart.length; i++) if (cart[i].id === id) return i;
    return -1;
  }
  function totalQty() {
    return cart.reduce(function (s, it) {
      return s + it.qty;
    }, 0);
  }

  function commit() {
    save(CART_KEY, cart.length ? cart : null);
    render();
  }

  function announce(text) {
    var live = $('cart-live');
    if (!live) return;
    live.textContent = '';
    setTimeout(function () {
      live.textContent = text;
    }, 30);
  }

  function render() {
    listeners.forEach(function (fn) {
      fn();
    });
    if (!ready) return;
    var n = cart.length;
    var qty = totalQty();
    var badge = $('cart-badge');
    var headerBtn = $('cart-open-header');
    if (badge) {
      badge.hidden = n === 0;
      badge.textContent = String(qty);
    }
    if (headerBtn) headerBtn.setAttribute('aria-label', n ? 'Sepeti aç (' + qty + ' adet)' : 'Sepeti aç (boş)');
    $('cart-bar').hidden = n === 0;
    $('cart-bar-count').textContent = n + ' ürün' + (qty !== n ? ' · ' + qty + ' adet' : '');

    $('cart-list').innerHTML = cart
      .map(function (it) {
        return (
          '<li class="cart-item" data-id="' +
          it.id +
          '">' +
          '<div class="cart-item__info"><span class="cart-item__type">' +
          esc(it.type) +
          '</span>' +
          '<span class="cart-item__title">' +
          esc(it.title) +
          '</span></div>' +
          '<div class="cart-qty" role="group" aria-label="' +
          esc(it.title) +
          ' adedi">' +
          '<button type="button" data-act="dec" aria-label="' +
          (it.qty === 1 ? 'Sepetten çıkar' : 'Azalt') +
          '">' +
          (it.qty === 1 ? '<i class="fas fa-trash-can"></i>' : '<i class="fas fa-minus"></i>') +
          '</button>' +
          '<span class="cart-qty__value">' +
          it.qty +
          '</span>' +
          '<button type="button" data-act="inc" aria-label="Artır"' +
          (it.qty >= MAX_QTY ? ' disabled' : '') +
          '><i class="fas fa-plus"></i></button>' +
          '</div></li>'
        );
      })
      .join('');
    $('cart-empty').hidden = n > 0;
    $('cart-next').disabled = n === 0;
    $('order-title').textContent = n ? n + ' ürün seçtiniz' : 'Sepetiniz boş';
  }

  function add(item) {
    var i = find(item.id);
    if (i === -1) cart.push({ id: item.id, title: item.title, type: item.type || 'Ürün', qty: 1 });
    else cart[i].qty = Math.min(MAX_QTY, cart[i].qty + 1);
    commit();
    announce(item.title + ' sepete eklendi. Sepette ' + cart.length + ' ürün var.');
    var bar = $('cart-bar');
    if (bar) {
      bar.classList.remove('is-bump');
      void bar.offsetWidth; /* animasyonu yeniden başlat */
      bar.classList.add('is-bump');
    }
  }

  function setQty(id, qty) {
    var i = find(id);
    if (i === -1) return;
    if (qty < 1) cart.splice(i, 1);
    else cart[i].qty = Math.min(MAX_QTY, qty);
    commit();
  }

  /** Ürünler sayfası açılınca: adları/türleri güncelle, siteden kalkan ürünleri düşür */
  function sync(catalog) {
    var before = JSON.stringify(cart);
    cart = cart
      .filter(function (it) {
        return catalog[it.id];
      })
      .map(function (it) {
        return { id: it.id, title: catalog[it.id].title, type: catalog[it.id].type, qty: it.qty };
      });
    if (JSON.stringify(cart) !== before) commit();
    else render();
  }

  /* ==========================================================
     PENCERE + FORM
     ========================================================== */
  var dialog, form, fields;
  var customOnly = false; /* "Özel Teklif İste": sepetsiz talep */
  var lastTrigger = null;

  function setError(input, msg) {
    input.classList.toggle('error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    var el = input.parentElement.querySelector('.form-error');
    if (el) {
      el.textContent = msg;
      el.classList.toggle('visible', !!msg);
    }
  }

  function check(key) {
    var msg = RULES[key](fields[key].value, customOnly);
    setError(fields[key], msg);
    return !msg;
  }

  function showStep(step) {
    $('cart-step').hidden = step !== 'cart';
    form.hidden = step !== 'form';
    if (step === 'form') {
      $('order-back').hidden = customOnly;
      $('order-form-title').textContent = customOnly ? 'Özel teklif talebi' : 'Bilgileriniz';
      $('order-summary').textContent = customOnly
        ? 'Listede olmayan bir ürün ya da size özel bir sistem için, ihtiyacınızı not kısmına yazın.'
        : cart
            .map(function (it) {
              return it.title + ' × ' + it.qty;
            })
            .join(' · ');
      fields.note.placeholder = customOnly
        ? 'Ör. Bağ evime 2 kW güneş sistemi ve 2 kamera istiyorum'
        : 'Nerede kullanacaksınız, ne zaman aranmak istersiniz?';
      var saved = load(REMEMBER_KEY);
      if (saved) {
        if (!fields.name.value) fields.name.value = saved.name || '';
        if (!fields.phone.value) fields.phone.value = saved.phone || '';
        if (!fields.location.value) fields.location.value = saved.location || '';
      }
      Object.keys(RULES).forEach(function (k) {
        setError(fields[k], '');
      });
      var first =
        customOnly && fields.name.value && fields.phone.value
          ? fields.note
          : !fields.name.value
            ? fields.name
            : !fields.phone.value
              ? fields.phone
              : null;
      (first || form.querySelector('[type="submit"]')).focus();
    } else {
      var focusEl = dialog.querySelector('#cart-list button');
      if (!focusEl) focusEl = $('cart-next').disabled ? $('cart-continue') : $('cart-next');
      focusEl.focus();
    }
  }

  function open(step, trigger) {
    if (!ready) return;
    lastTrigger = trigger || document.activeElement;
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    document.documentElement.classList.add('dialog-open');
    showStep(step || 'cart');
  }

  function close() {
    if (!dialog.open) return;
    if (typeof dialog.close === 'function') dialog.close();
    else {
      dialog.removeAttribute('open');
      onClosed();
    }
  }

  function onClosed() {
    document.documentElement.classList.remove('dialog-open');
    customOnly = false;
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  }

  function buildMessage() {
    var lines = ['Merhaba, web sitenizden teklif almak istiyorum.', ''];
    if (customOnly) {
      lines.push('*Özel talep* (listede olmayan)');
    } else {
      lines.push('*Sepetim:*');
      cart.forEach(function (it, i) {
        lines.push(i + 1 + '. ' + it.title + ' (' + it.type + ') × ' + it.qty);
      });
    }
    lines.push('');
    lines.push('*Ad Soyad:* ' + fields.name.value.trim());
    lines.push('*Telefon:* ' + prettyPhone(fields.phone.value));
    lines.push('*Konum:* ' + fields.location.value);
    var note = fields.note.value.trim();
    if (note) lines.push('*Not:* ' + note);
    if (/^https?:$/.test(location.protocol)) lines.push('', productsUrl());
    return lines.join('\n');
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!customOnly && !cart.length) {
      showStep('cart');
      return;
    }
    var firstBad = null;
    Object.keys(RULES).forEach(function (k) {
      if (!check(k) && !firstBad) firstBad = fields[k];
    });
    if (firstBad) {
      firstBad.focus();
      return;
    }

    save(REMEMBER_KEY, {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim(),
      location: fields.location.value
    });
    var url = 'https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(buildMessage());

    /* Talep WhatsApp'a aktarıldı: sepet boşalır, not temizlenir */
    if (!customOnly) {
      cart = [];
      commit();
    }
    fields.note.value = '';
    close();

    /* Telefonda aynı sekmede (WhatsApp uygulamasına geçer); bilgisayarda yeni sekmede WhatsApp Web */
    var mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    if (mobile) {
      window.location.href = url;
    } else {
      var w = window.open(url, '_blank');
      if (w) w.opener = null;
      else window.location.href = url; /* açılır pencere engellendiyse */
    }
  }

  function init() {
    if (!document.getElementById('order-dialog')) {
      var wrap = document.createElement('div');
      wrap.innerHTML = MARKUP;
      while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
    }
    dialog = $('order-dialog');
    form = $('order-form');
    fields = {
      name: form.elements.name,
      phone: form.elements.phone,
      location: form.elements.location,
      note: form.elements.note
    };
    ready = true;

    dialog.addEventListener('close', onClosed);
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-close]')) {
        close();
        return;
      }
      var btn = e.target.closest('.cart-qty button');
      if (!btn) return;
      var id = btn.closest('.cart-item').getAttribute('data-id');
      var it = cart[find(id)];
      if (!it) return;
      var act = btn.getAttribute('data-act');
      var removing = act === 'dec' && it.qty === 1;
      setQty(id, it.qty + (act === 'inc' ? 1 : -1));
      if (removing) {
        announce(it.title + ' sepetten çıkarıldı.');
        showStep('cart'); /* odak silinen satırla kaybolmasın */
      } else {
        var again = dialog.querySelector('.cart-item[data-id="' + id + '"] [data-act="' + act + '"]');
        if (again) again.focus();
      }
    });

    /* "Alışverişe devam": ürünler sayfasındaysa kapat, değilse ürünlere git */
    $('cart-continue').addEventListener('click', function () {
      if (document.getElementById('products-grid')) close();
      else window.location.href = productsUrl();
    });
    $('cart-products-link').href = productsUrl();
    $('cart-next').addEventListener('click', function () {
      if (cart.length) showStep('form');
    });
    $('order-back').addEventListener('click', function () {
      showStep('cart');
    });
    $('cart-open-bar').addEventListener('click', function () {
      open('cart', this);
    });
    var headerBtn = $('cart-open-header');
    if (headerBtn)
      headerBtn.addEventListener('click', function () {
        open('cart', this);
      });

    Object.keys(RULES).forEach(function (key) {
      var input = fields[key];
      input.addEventListener('blur', function () {
        if (key !== 'note' || input.value) check(key);
      });
      ['input', 'change'].forEach(function (ev) {
        input.addEventListener(ev, function () {
          if (input.classList.contains('error')) check(key);
        });
      });
    });
    form.addEventListener('submit', onSubmit);

    /* Sepet başka sekmede değişirse bu sekme de güncellensin */
    window.addEventListener('storage', function (e) {
      if (e.key !== CART_KEY) return;
      cart = readCart();
      render();
    });

    render();
  }

  window.KCKCart = {
    add: add,
    has: function (id) {
      return find(id) !== -1;
    },
    open: open,
    openCustom: function (trigger) {
      customOnly = true;
      open('form', trigger);
    },
    sync: sync,
    onChange: function (fn) {
      listeners.push(fn);
      fn();
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
