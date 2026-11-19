/**
 * Ürünler sayfası — filtreler + teklif formu → WhatsApp
 *
 * Akış: "Teklif İste" → form açılır → müşteri adını, telefonunu, konumunu yazar →
 * "WhatsApp'tan Gönder" → WhatsApp, işletme hattına hazır yazılmış bir mesajla açılır.
 * Müşteri sadece "gönder"e basar. Sitede ödeme ve kart bilgisi yoktur.
 *
 * WhatsApp numarası sayfadaki yeşil WhatsApp butonundan okunur (npm run content onu günceller),
 * böylece numara tek yerden yönetilir.
 *
 * DEĞİŞTİRMEK İÇİN:
 * - Mesaj metni: buildMessage()
 * - Doğrulama kuralları ve hata yazıları: RULES
 * - Konum seçenekleri: urunler.html → #order-location
 */
(function () {
  'use strict';

  var FALLBACK_NUMBER = '905436194898';
  var REMEMBER_KEY = 'kck_order_contact'; /* ad/telefon/konum bir sonraki talep için hatırlanır (sadece bu tarayıcıda) */

  var RULES = {
    name: function (v) {
      return v.trim().length >= 2 ? '' : 'Adınızı ve soyadınızı yazın.';
    },
    phone: function (v) {
      var d = v.replace(/\D/g, '');
      if (d.indexOf('90') === 0 && d.length === 12) d = d.slice(2);
      if (d.charAt(0) === '0') d = d.slice(1);
      return /^5\d{9}$/.test(d) || /^[2-4]\d{9}$/.test(d) ? '' : 'Telefonunuzu 05XX XXX XX XX biçiminde yazın.';
    },
    location: function (v) {
      return v ? '' : 'Konumunuzu seçin.';
    },
    qty: function (v) {
      var n = Number(v);
      return Number.isInteger(n) && n >= 1 && n <= 999 ? '' : 'Adet 1 ile 999 arasında olmalı.';
    }
  };

  function waNumber() {
    var a = document.querySelector('.floating-btn--whatsapp');
    var m = a && /wa\.me\/(\d{10,15})/.exec(a.getAttribute('href') || '');
    return m ? m[1] : FALLBACK_NUMBER;
  }

  /* 05436194898 / 5436194898 / +90 543 ... → 0543 619 48 98 */
  function prettyPhone(v) {
    var d = v.replace(/\D/g, '');
    if (d.indexOf('90') === 0 && d.length === 12) d = d.slice(2);
    if (d.charAt(0) === '0') d = d.slice(1);
    return d.length === 10 ? '0' + d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6, 8) + ' ' + d.slice(8) : v.trim();
  }

  function store(get, value) {
    try {
      if (get) return JSON.parse(localStorage.getItem(REMEMBER_KEY) || 'null');
      localStorage.setItem(REMEMBER_KEY, JSON.stringify(value));
    } catch (e) { /* gizli sekme vb. — hatırlamadan devam */ }
    return null;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.getElementById('products-grid');
    var dialog = document.getElementById('order-dialog');
    var form = document.getElementById('order-form');
    if (!grid || !dialog || !form) return;

    var cards = [].slice.call(grid.querySelectorAll('.product-card'));
    var empty = document.getElementById('products-empty');
    var current = null; /* { id, title, type } */
    var lastTrigger = null;

    /* ---- Filtreler ---- */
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
          var ok = f === 'all';
          if (!ok) {
            var kv = f.split(':');
            ok = c.getAttribute('data-' + kv[0]) === kv[1];
          }
          c.hidden = !ok;
          if (ok) {
            shown++;
            c.classList.add('animated'); /* filtrede görünen kart animasyon beklemesin */
          }
        });
        if (empty) empty.hidden = shown > 0;
      });
    });

    /* ---- Form alanları ---- */
    var fields = {
      name: form.elements.name,
      phone: form.elements.phone,
      location: form.elements.location,
      qty: form.elements.qty,
      note: form.elements.note
    };
    var qtyGroup = document.getElementById('order-qty-group');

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
      var input = fields[key];
      if (!RULES[key] || (key === 'qty' && qtyGroup.hidden)) return true;
      var msg = RULES[key](input.value);
      setError(input, msg);
      return !msg;
    }

    Object.keys(RULES).forEach(function (key) {
      fields[key].addEventListener('blur', function () { check(key); });
      fields[key].addEventListener('input', function () {
        if (fields[key].classList.contains('error')) check(key);
      });
      fields[key].addEventListener('change', function () {
        if (fields[key].classList.contains('error')) check(key);
      });
    });

    /* ---- Aç / kapat ---- */
    function open(id, title, type, trigger) {
      current = { id: id, title: title, type: type };
      lastTrigger = trigger || null;
      document.getElementById('order-title').textContent = title;
      qtyGroup.hidden = type !== 'Ürün'; /* paket ve özel talepte adet sorulmaz */
      fields.qty.value = '1';
      fields.note.value = '';
      Object.keys(RULES).forEach(function (k) { setError(fields[k], ''); });

      var saved = store(true);
      if (saved) {
        if (!fields.name.value) fields.name.value = saved.name || '';
        if (!fields.phone.value) fields.phone.value = saved.phone || '';
        if (!fields.location.value) fields.location.value = saved.location || '';
      }

      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      document.documentElement.classList.add('dialog-open');

      /* Telefonda klavye ekranı kaplamasın diye boş ilk alana odaklanılır, doluysa forma değil butona */
      var first = !fields.name.value ? fields.name : !fields.phone.value ? fields.phone : null;
      if (first) first.focus();
      else form.querySelector('[type="submit"]').focus();
    }

    function close() {
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
    }

    dialog.addEventListener('close', function () {
      document.documentElement.classList.remove('dialog-open');
      if (lastTrigger) lastTrigger.focus();
    });

    /* Karartılmış arka plana dokununca kapanır */
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-close]')) close();
    });

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.product-card__cta');
      if (!btn) return;
      open(btn.getAttribute('data-product'), btn.getAttribute('data-title'), btn.getAttribute('data-type'), btn);
    });

    /* ---- Mesaj ---- */
    function buildMessage() {
      var lines = [
        'Merhaba, web sitenizden teklif almak istiyorum.',
        '',
        '*Ürün:* ' + current.title + (current.type && current.type !== 'Özel' ? ' (' + current.type + ')' : '')
      ];
      if (!qtyGroup.hidden) lines.push('*Adet:* ' + fields.qty.value);
      lines.push('*Ad Soyad:* ' + fields.name.value.trim());
      lines.push('*Telefon:* ' + prettyPhone(fields.phone.value));
      lines.push('*Konum:* ' + fields.location.value);
      var note = fields.note.value.trim();
      if (note) lines.push('*Not:* ' + note);
      if (current.id !== 'ozel-talep' && /^https?:/.test(location.protocol)) {
        lines.push('', location.origin + location.pathname + '#' + current.id);
      }
      return lines.join('\n');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var firstBad = null;
      Object.keys(RULES).forEach(function (k) {
        if (!check(k)) {
          ok = false;
          if (!firstBad) firstBad = fields[k];
        }
      });
      if (!ok) {
        firstBad.focus();
        return;
      }

      store(false, {
        name: fields.name.value.trim(),
        phone: fields.phone.value.trim(),
        location: fields.location.value
      });

      var url = 'https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(buildMessage());
      /* Telefonda aynı sekmede açılır (WhatsApp uygulamasına geçer); bilgisayarda yeni sekmede WhatsApp Web */
      var mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
      close();
      if (mobile) {
        window.location.href = url;
      } else {
        var w = window.open(url, '_blank');
        if (w) w.opener = null;
        else window.location.href = url; /* açılır pencere engellendiyse */
      }
    });

    /* ---- Paylaşılan link: urunler.html?urun=paket-bag-evi doğrudan formu açar ---- */
    var wanted = new URLSearchParams(location.search).get('urun');
    if (wanted) {
      var btn = grid.querySelector('.product-card__cta[data-product="' + wanted.replace(/[^a-z0-9-]/g, '') + '"]');
      if (btn) {
        btn.closest('.product-card').scrollIntoView({ block: 'center' });
        open(btn.getAttribute('data-product'), btn.getAttribute('data-title'), btn.getAttribute('data-type'), btn);
      }
    }
  });
})();
