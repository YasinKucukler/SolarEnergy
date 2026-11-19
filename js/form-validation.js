/**
 * İletişim Formu — doğrulama + gönderim (Formspree e-posta ya da WhatsApp) + localStorage kaydı
 *
 * - Alanlar blur'da doğrulanır; hatalı alan yazarken yeniden kontrol edilir
 * - Honeypot (_gotcha) doluysa gönderim sessizce iptal edilir
 * - Mesaj, gönderim sonucundan bağımsız olarak localStorage'a da yazılır (admin paneli okur)
 *
 * GÖNDERİM YOLU (otomatik seçilir):
 * - Formspree kimliği girilmişse (form action = formspree.io/f/KİMLİK): mesaj e-postanıza gelir.
 * - Girilmemişse (action'da YOUR_FORM_ID duruyorsa): form, mesajı WhatsApp hattına hazır yazılmış
 *   olarak açar; ziyaretçi WhatsApp'ta gönder'e basar. Böylece form kimlik girilmeden de çalışır.
 *   Kimlik: Yönetici Paneli → Bildirimler → Formspree (ya da data/site-content.json → formspreeId) + npm run content
 * - Formspree hata verirse ziyaretçiye WhatsApp ile gönderme seçeneği gösterilir.
 *
 * DEĞİŞTİRMEK İÇİN:
 * - Kurallar ve hata metinleri: VALIDATORS
 * - STORAGE_KEY: admin.js ile aynı olmalı
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'solarenerji_messages';

  /* Her kural: geçerliyse '', değilse hata metni döner */
  var VALIDATORS = {
    name: function (v) {
      return v.trim().length >= 2 ? '' : 'Lütfen adınızı girin (en az 2 karakter).';
    },
    email: function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Geçerli bir e-posta adresi girin.';
    },
    phone: function (v) {
      return v.trim() === '' || /^[\d\s\+\-\(\)]{7,}$/.test(v) ? '' : 'Geçerli bir telefon numarası girin.';
    },
    subject: function (v) {
      return v.trim().length >= 2 ? '' : 'Lütfen bir konu girin.';
    },
    message: function (v) {
      return v.trim().length >= 10 ? '' : 'Mesajınız en az 10 karakter olmalıdır.';
    }
  };

  var FIELDS = ['name', 'email', 'phone', 'subject', 'service', 'source_page', 'message'];

  /* Hata metnini göster ya da ('' ile) temizle */
  function setError(input, message) {
    input.classList.toggle('error', !!message);
    var errorEl = input.parentElement.querySelector('.form-error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.toggle('visible', !!message);
    }
  }

  function validateField(input) {
    var validator = VALIDATORS[input.getAttribute('name')];
    if (!validator) return true;
    var error = validator(input.value);
    setError(input, error);
    return !error;
  }

  /* Admin paneli bu kaydı okur */
  function saveToLocalStorage(formData) {
    try {
      var messages = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      var msg = {
        id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        date: new Date().toISOString(),
        status: 'new'
      };
      FIELDS.forEach(function (f) {
        msg[f] = formData.get(f) || '';
      });
      messages.push(msg);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.warn('localStorage kayıt hatası:', e);
    }
  }

  /* Formspree kimliği girilmiş mi? (npm run content action'ı gerçek kimlikle değiştirir) */
  function hasFormspree(form) {
    var action = form.getAttribute('action') || '';
    return /formspree\.io\/f\/[A-Za-z0-9]+$/.test(action) && action.indexOf('YOUR_FORM_ID') === -1;
  }

  function waNumber() {
    var a = document.querySelector('.floating-btn--whatsapp');
    var m = a && /wa\.me\/(\d{10,15})/.exec(a.getAttribute('href') || '');
    return m ? m[1] : '905436194898';
  }

  /** Form içeriğinden WhatsApp mesajı */
  function whatsappUrl(form, formData) {
    var service = form.querySelector('[name="service"]');
    var serviceText = service && service.value ? service.options[service.selectedIndex].text : '';
    var lines = ['Merhaba, web sitenizdeki iletişim formundan yazıyorum.', ''];
    var add = function (label, value) {
      if (value && String(value).trim()) lines.push('*' + label + ':* ' + String(value).trim());
    };
    add('Konu', formData.get('subject'));
    add('Hizmet', serviceText);
    add('Ad Soyad', formData.get('name'));
    add('E-posta', formData.get('email'));
    add('Telefon', formData.get('phone'));
    lines.push('');
    add('Mesaj', formData.get('message'));
    return 'https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  /** Telefonda aynı sekmede (WhatsApp uygulaması), bilgisayarda yeni sekmede WhatsApp Web */
  function openWhatsApp(url) {
    if (window.matchMedia('(max-width: 767px), (pointer: coarse)').matches) {
      window.location.href = url;
      return;
    }
    var w = window.open(url, '_blank');
    if (w) w.opener = null;
    else window.location.href = url;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var successMsg = document.querySelector('.form-message--success');
    var errorMsg = document.querySelector('.form-message--error');
    var inputs = form.querySelectorAll('.form-input, .form-textarea');
    var viaWhatsApp = !hasFormspree(form);

    /* WhatsApp yolu: ziyaretçi ne olacağını baştan bilsin */
    if (viaWhatsApp) {
      var btn = form.querySelector('[type="submit"]');
      btn.innerHTML = '<i class="fab fa-whatsapp"></i> WhatsApp\'tan Gönder';
      btn.classList.remove('btn--primary');
      btn.classList.add('btn--whatsapp'); /* yeşil — css/cart.css */
      var hint = document.createElement('p');
      hint.className = 'contact-form__hint';
      hint.innerHTML =
        '<i class="fas fa-circle-info" aria-hidden="true"></i> Gönder\'e basınca mesajınız WhatsApp\'ta hazır açılır, göndermeniz yeterli.';
      btn.insertAdjacentElement('afterend', hint);
      if (successMsg)
        successMsg.innerHTML =
          '<i class="fas fa-check-circle"></i> WhatsApp açıldı. Mesajı orada göndermeyi unutmayın; en kısa sürede dönüş yapacağız.';
    }

    inputs.forEach(function (input) {
      input.addEventListener('blur', function () {
        validateField(input);
      });
      input.addEventListener('input', function () {
        if (input.classList.contains('error')) validateField(input);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var hp = form.querySelector('[name="_gotcha"]');
      if (hp && hp.value) return;

      var allValid = true;
      inputs.forEach(function (input) {
        if (!validateField(input)) allValid = false;
      });
      if (!allValid) return;

      var submitBtn = form.querySelector('[type="submit"]');
      var originalText = submitBtn.innerHTML;
      var formData = new FormData(form);
      saveToLocalStorage(formData);

      if (viaWhatsApp) {
        var url = whatsappUrl(form, formData);
        if (successMsg) successMsg.classList.add('visible');
        if (errorMsg) errorMsg.classList.remove('visible');
        form.reset();
        openWhatsApp(url);
        return;
      }

      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Gönderiliyor...';
      submitBtn.disabled = true;

      fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' }
      })
        .then(function (response) {
          if (!response.ok) throw new Error('Form gönderilemedi');
          if (successMsg) successMsg.classList.add('visible');
          if (errorMsg) errorMsg.classList.remove('visible');
          form.reset();
        })
        .catch(function () {
          /* E-posta gönderilemedi: mesaj kaybolmasın, WhatsApp ile gönderme seçeneği sun */
          if (errorMsg) {
            var url = whatsappUrl(form, formData);
            errorMsg.innerHTML =
              '<i class="fas fa-exclamation-circle"></i> Mesaj e-postayla gönderilemedi. ' +
              '<a href="' +
              url +
              '" target="_blank" rel="noopener">WhatsApp ile gönderin</a> ya da bizi arayın.';
            errorMsg.classList.add('visible');
          }
        })
        .finally(function () {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        });
    });
  });
})();
