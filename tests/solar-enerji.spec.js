// ============================================================================
// SolarEnerji — Tum Test Senaryolari
// Calistirmak icin: npm install && npx playwright install && npm test
// Goruntuleyerek: npm run test:headed
// UI ile: npm run test:ui
// ============================================================================

const { test, expect } = require('@playwright/test');

// Tum sayfa yollari
const PAGES = {
  home: '/',
  solar: '/gunes-enerjisi.html',
  camera: '/guvenlik-sistemleri.html',
  engineering: '/muhendislik.html',
  contact: '/contact.html',
  admin: '/admin.html',
  about: '/about.html',
  products: '/urunler.html',
  regions: '/hizmet-bolgeleri.html'
};

// Gercek admin sifresi repoda yok (admin.js sadece SHA-256 ozetini tutar).
// Testler admin.js'i yuklerken ozeti bu test sifresinin ozetiyle degistirir.
const ADMIN_PASSWORD = 'test-sifre-123';
const ADMIN_PASSWORD_HASH = require('crypto').createHash('sha256').update(ADMIN_PASSWORD, 'utf8').digest('hex');

test.beforeEach(async ({ page }) => {
  // Cerez bilgilendirme kutusu alttaki butonlarin onune gecmesin (kutunun kendi testi: LEG-03, temiz oturumda)
  await page.addInitScript(() => {
    try {
      localStorage.setItem('kck_cookie_notice', '1');
    } catch (e) {}
  });
  // WhatsApp'a giden yonlendirmeler gercek siteye gitmesin (iletisim formu ve sepet)
  await page.context().route('https://wa.me/**', (r) => r.fulfill({ body: 'ok' }));
  await page.route('**/js/admin.js', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /var ADMIN_PASSWORD_HASH = '[0-9a-f]{64}'/,
      `var ADMIN_PASSWORD_HASH = '${ADMIN_PASSWORD_HASH}'`
    );
    await route.fulfill({ response, body });
  });
});

// ============================================================================
// 1. NAVIGASYON VE HEADER
// ============================================================================
test.describe('1. Navigasyon ve Header', () => {
  test('NAV-01: Header 6 nav linki dogru sayfalara yonlendirir', async ({ page }) => {
    await page.goto(PAGES.home);
    const navLinks = page.locator('.nav .nav__link');
    await expect(navLinks).toHaveCount(6);

    const expectedHrefs = [
      'index.html',
      'gunes-enerjisi.html',
      'guvenlik-sistemleri.html',
      'muhendislik.html',
      'urunler.html',
      'contact.html'
    ];
    for (let i = 0; i < expectedHrefs.length; i++) {
      const href = await navLinks.nth(i).getAttribute('href');
      expect(href).toContain(expectedHrefs[i]);
    }
  });

  test('NAV-02: Aktif sayfanin nav linki vurgulu', async ({ page }) => {
    await page.goto(PAGES.solar);
    await expect(page.locator('.nav__link--active')).toHaveCount(1);
    const activeHref = await page.locator('.nav__link--active').getAttribute('href');
    expect(activeHref).toContain('gunes-enerjisi.html');
  });

  test('NAV-03: about.html sayfasinda hicbir nav linki aktif degil', async ({ page }) => {
    await page.goto(PAGES.about);
    // about.html ust menude yok, dolayisiyla aktif link olmamali
    const activeLinks = page.locator('.nav__link--active');
    await expect(activeLinks).toHaveCount(0);
  });

  test('NAV-04: 50px+ scroll sonrasi header golge efekti', async ({ page }) => {
    await page.goto(PAGES.home);
    const header = page.locator('.header');
    await expect(header).not.toHaveClass(/header--scrolled/);

    await page.evaluate(() => window.scrollTo(0, 100));
    await page.waitForTimeout(200);
    await expect(header).toHaveClass(/header--scrolled/);
  });

  test('NAV-05: Scroll uste donunce golge kaybolur', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.evaluate(() => window.scrollTo(0, 100));
    await page.waitForTimeout(200);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await expect(page.locator('.header')).not.toHaveClass(/header--scrolled/);
  });

  test('NAV-07: Header sabit pozisyonda (fixed)', async ({ page }) => {
    await page.goto(PAGES.home);
    const position = await page.locator('.header').evaluate((el) => getComputedStyle(el).position);
    expect(position).toBe('fixed');
  });

  test('NAV-09: Footer Hakkimizda linki about.html sayfasina gider', async ({ page }) => {
    await page.goto(PAGES.home);
    const aboutLink = page.locator('footer a[href="about.html"]');
    await expect(aboutLink).toBeVisible();
    await aboutLink.click();
    await expect(page).toHaveURL(/about\.html/);
  });

  test('NAV-10: Footer hizmet linkleri dogru sayfalara yonlendirir', async ({ page }) => {
    await page.goto(PAGES.home);
    // Footer'da hem "Hızlı Linkler" hem "Hizmetler" sütununda link olabilir — en az biri yeterli
    const footerLinks = page.locator('footer');
    for (const href of ['gunes-enerjisi.html', 'guvenlik-sistemleri.html', 'muhendislik.html']) {
      expect(await footerLinks.locator(`a[href="${href}"]`).count()).toBeGreaterThan(0);
    }
  });
});

// ============================================================================
// 2. MOBIL MENU
// ============================================================================
test.describe('2. Mobil Menu', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('MOB-01: 375px genislikte hamburger gorunur, desktop nav gizli', async ({ page }) => {
    await page.goto(PAGES.home);
    await expect(page.locator('.hamburger')).toBeVisible();
    const navDisplay = await page.locator('.nav').evaluate((el) => getComputedStyle(el).display);
    expect(navDisplay).toBe('none');
  });

  test('MOB-03: Hamburger tiklayinca menu acilir', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.locator('.hamburger').click();
    await expect(page.locator('.mobile-nav')).toHaveClass(/mobile-nav--open/);
    await expect(page.locator('.nav-overlay')).toHaveClass(/nav-overlay--visible/);
  });

  test('MOB-05: Overlay tiklayinca menu kapanir', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.locator('.hamburger').click();
    await expect(page.locator('.mobile-nav')).toHaveClass(/mobile-nav--open/);
    // Menü sağdan ekranın %80'ini kaplar — overlay'e soldaki açık şeritten tıkla
    await page.locator('.nav-overlay').click({ position: { x: 20, y: 300 } });
    await expect(page.locator('.mobile-nav')).not.toHaveClass(/mobile-nav--open/);
  });

  test('MOB-06: Escape tusuyla menu kapanir', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.locator('.hamburger').click();
    await expect(page.locator('.mobile-nav')).toHaveClass(/mobile-nav--open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('.mobile-nav')).not.toHaveClass(/mobile-nav--open/);
  });

  test('MOB-07: Menu linkine tiklayinca menu kapanir ve sayfa degisir', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.locator('.hamburger').click();
    await page.locator('.mobile-nav__link[href="contact.html"]').click();
    await expect(page).toHaveURL(/contact\.html/);
  });

  test('MOB-08: Menu acikken body scroll kitli', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.locator('.hamburger').click();
    const overflow = await page.evaluate(() => document.body.style.overflow);
    expect(overflow).toBe('hidden');
  });

  test('MOB-09: Menu kapandiktan sonra body scroll serbest', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.locator('.hamburger').click();
    await page.keyboard.press('Escape');
    const overflow = await page.evaluate(() => document.body.style.overflow);
    expect(overflow).toBe('');
  });

  test('MOB-11: aria-expanded menu acikken true', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.locator('.hamburger').click();
    await expect(page.locator('.hamburger')).toHaveAttribute('aria-expanded', 'true');
  });

  test('MOB-12: aria-expanded menu kapalikken false', async ({ page }) => {
    await page.goto(PAGES.home);
    await expect(page.locator('.hamburger')).toHaveAttribute('aria-expanded', 'false');
  });

  test('MOB-13: admin.html de hamburger yok — hata uretmez', async ({ page }) => {
    await page.goto(PAGES.admin);
    await expect(page.locator('.hamburger')).toHaveCount(0);
    // Sayfa hatasiz yuklenmeli
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.waitForTimeout(500);
    expect(errors.length).toBe(0);
  });
});

// ============================================================================
// 3. TEMA (DARK / LIGHT)
// ============================================================================
test.describe('3. Tema (Dark/Light Mode)', () => {
  test('THM-01: Toggle ile dark mode aktif olur', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.evaluate(() => localStorage.removeItem('theme'));
    await page.reload();
    await page.locator('.theme-toggle').first().click();
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(theme).toBe('dark');
  });

  test('THM-02: Tekrar toggle ile light mode doner', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.evaluate(() => localStorage.setItem('theme', 'light'));
    await page.reload();
    const toggle = page.locator('.theme-toggle').first();
    await toggle.click(); // dark
    await toggle.click(); // light
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(theme).toBe('light');
  });

  test('THM-03: Tema sayfa degistirince korunur', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.evaluate(() => localStorage.setItem('theme', 'dark'));
    await page.goto(PAGES.contact);
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(theme).toBe('dark');
  });

  test('THM-06: localStorage dark iken beyaz flas olmaz', async ({ page }) => {
    // Tema sayfanın kendi scriptlerinden ÖNCE yazılmalı (about:blank'te localStorage erişilemez)
    await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
    await page.goto(PAGES.home);
    // Sayfa yuklenir yuklenmez dark olmali
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(theme).toBe('dark');
  });

  test('THM-11: Tum sayfalarda tema toggle calisiyor', async ({ page }) => {
    const publicPages = [PAGES.home, PAGES.solar, PAGES.camera, PAGES.engineering, PAGES.contact, PAGES.about];
    for (const url of publicPages) {
      await page.goto(url);
      const toggle = page.locator('.theme-toggle').first();
      await expect(toggle).toBeVisible();
    }
  });
});

// ============================================================================
// 4. SCROLL ANIMASYONLARI
// ============================================================================
test.describe('4. Scroll Animasyonlari', () => {
  test('ANI-01: data-animate elementleri scroll ile animated sinifi alir', async ({ page }) => {
    await page.goto(PAGES.home);
    // Adim adim kaydir (en alta atlamak telefonda yalnizca footer'i gosterir, araya giren bolumler tetiklenmez)
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= height; y += 400) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(50);
    }
    await page.waitForTimeout(800);
    const total = await page.locator('[data-animate]').count();
    const animatedCount = await page.locator('[data-animate].animated').count();
    expect(animatedCount).toBe(total);
  });

  test('ANI-05: Ana sayfa hero giris animasyonu biter, yazilar ve butonlar gorunur kalir', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(PAGES.home);
    await page.waitForTimeout(2200);
    expect(await page.evaluate(() => document.documentElement.classList.contains('hero-intro'))).toBe(false);
    for (const sel of ['.hero__label', '.hero__title', '.hero__subtitle', '.hero__buttons .btn']) {
      await expect(page.locator(sel).first()).toHaveCSS('opacity', '1');
    }
    await expect(page.locator('.hero__title')).toHaveText(/Profesyonel\s*Teknoloji Çözümleri/);
    // Bitince satir ici transform kalmaz (buton hover'lari ve 3D hero kaydirmasi bozulmasin)
    const leftover = await page.evaluate(
      () =>
        [...document.querySelectorAll('.hero__content *')].filter((e) =>
          /transform|opacity/.test(e.getAttribute('style') || '')
        ).length
    );
    expect(leftover).toBe(0);
    expect(errors).toEqual([]);
  });

  test('ANI-04: prefers-reduced-motion aktifken animasyon yok', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(PAGES.home);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1000);
    const animatedCount = await page.locator('[data-animate].animated').count();
    expect(animatedCount).toBe(0);
  });
});

// ============================================================================
// 5. ANIMASYONLU SAYACLAR
// ============================================================================
test.describe('5. Animasyonlu Sayaclar', () => {
  test('CNT-01: Sayaclar gorunur olunca animasyonla sayar', async ({ page }) => {
    await page.goto(PAGES.home);
    const statsSection = page.locator('.counter').first();
    await statsSection.scrollIntoViewIfNeeded();
    // Animasyonun bitmesini bekle (2 saniye duration + tampon)
    await page.waitForTimeout(2500);
    const counters = page.locator('.counter');
    const count = await counters.count();
    for (let i = 0; i < count; i++) {
      const text = await counters.nth(i).textContent();
      // Sayac 0 olmamali (animasyon tamamlanmis olmali)
      expect(text.trim()).not.toBe('0');
    }
  });

  test('CNT-02: Sayac son degerleri dogru (suffix dahil)', async ({ page }) => {
    await page.goto(PAGES.home);
    const counter = page.locator('.counter').first();
    await counter.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    const text = await counter.textContent();
    // data-suffix varsa (orn. "+") iceride olmali
    expect(text.trim().length).toBeGreaterThan(0);
  });
});

// ============================================================================
// 6. YUMUSAK KAYDIRMA
// ============================================================================
test.describe('6. Yumusak Kaydirma', () => {
  test('SCR-01: #hizmetler anchor linki hizmetler bolumune kaydirir', async ({ page }) => {
    await page.goto(PAGES.home);
    const scrollBefore = await page.evaluate(() => window.scrollY);
    const anchorLink = page.locator('a[href="#hizmetler"]').first();
    if ((await anchorLink.count()) > 0) {
      await anchorLink.click();
      await page.waitForTimeout(1000);
      const scrollAfter = await page.evaluate(() => window.scrollY);
      expect(scrollAfter).toBeGreaterThan(scrollBefore);
    }
  });
});

// ============================================================================
// 7. ILETISIM FORMU
// ============================================================================
test.describe('7. Iletisim Formu', () => {
  test.describe('7.1 Form Dogrulama', () => {
    test('FRM-02: Ad alani 1 karakter — hata mesaji gorunur', async ({ page }) => {
      await page.goto(PAGES.contact);
      const nameInput = page.locator('#name');
      await nameInput.fill('A');
      await nameInput.blur();
      const errorEl = page.locator('#name').locator('..').locator('.form-error');
      await expect(errorEl).toBeVisible();
    });

    test('FRM-03: Ad alani 2 karakter — gecerli', async ({ page }) => {
      await page.goto(PAGES.contact);
      const nameInput = page.locator('#name');
      await nameInput.fill('AB');
      await nameInput.blur();
      await expect(nameInput).not.toHaveClass(/error/);
    });

    test('FRM-04: Sadece bosluk — hata mesaji', async ({ page }) => {
      await page.goto(PAGES.contact);
      const nameInput = page.locator('#name');
      await nameInput.fill('   ');
      await nameInput.blur();
      const hasError = await nameInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(true);
    });

    test('FRM-05: Gecersiz email — hata mesaji', async ({ page }) => {
      await page.goto(PAGES.contact);
      const emailInput = page.locator('#email');
      await emailInput.fill('abc');
      await emailInput.blur();
      const hasError = await emailInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(true);
    });

    test('FRM-06: Gecerli email (a@b.c) — hata yok', async ({ page }) => {
      await page.goto(PAGES.contact);
      const emailInput = page.locator('#email');
      await emailInput.fill('a@b.c');
      await emailInput.blur();
      const hasError = await emailInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(false);
    });

    test('FRM-08: Telefon bos — gecerli (istege bagli)', async ({ page }) => {
      await page.goto(PAGES.contact);
      const phoneInput = page.locator('#phone');
      await phoneInput.focus();
      await phoneInput.blur();
      const hasError = await phoneInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(false);
    });

    test('FRM-09: Telefon 6 karakter — hata', async ({ page }) => {
      await page.goto(PAGES.contact);
      const phoneInput = page.locator('#phone');
      await phoneInput.fill('123456');
      await phoneInput.blur();
      const hasError = await phoneInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(true);
    });

    test('FRM-10: Telefon 7 karakter — gecerli', async ({ page }) => {
      await page.goto(PAGES.contact);
      const phoneInput = page.locator('#phone');
      await phoneInput.fill('1234567');
      await phoneInput.blur();
      const hasError = await phoneInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(false);
    });

    test('FRM-11: Telefon ozel karakterli — gecerli', async ({ page }) => {
      await page.goto(PAGES.contact);
      const phoneInput = page.locator('#phone');
      await phoneInput.fill('+90 (555) 123-45-67');
      await phoneInput.blur();
      const hasError = await phoneInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(false);
    });

    test('FRM-14: Mesaj 9 karakter — hata', async ({ page }) => {
      await page.goto(PAGES.contact);
      const msgInput = page.locator('#message');
      await msgInput.fill('123456789');
      await msgInput.blur();
      const hasError = await msgInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(true);
    });

    test('FRM-15: Mesaj 10 karakter — gecerli', async ({ page }) => {
      await page.goto(PAGES.contact);
      const msgInput = page.locator('#message');
      await msgInput.fill('1234567890');
      await msgInput.blur();
      const hasError = await msgInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(false);
    });

    test('FRM-16: Hatali alan duzeltilince hata temizlenir', async ({ page }) => {
      await page.goto(PAGES.contact);
      const nameInput = page.locator('#name');
      await nameInput.fill('A');
      await nameInput.blur();
      // Hata var
      let hasError = await nameInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(true);
      // Duzelt
      await nameInput.fill('Ahmet Yilmaz');
      // input eventi ile hata temizlenmeli
      hasError = await nameInput.evaluate((el) => el.classList.contains('error'));
      expect(hasError).toBe(false);
    });
  });

  test.describe('7.2 Form Gonderimi', () => {
    test('FRM-17: Gecerli form gonderimi — buton spinner gosterir', async ({ page }) => {
      await page.goto(PAGES.contact);
      // Formu doldur
      await page.locator('#name').fill('Test Kullanici');
      await page.locator('#email').fill('test@test.com');
      await page.locator('#subject').fill('Test Konusu');
      await page.locator('#message').fill('Bu bir test mesajidir, en az 10 karakter.');

      // Formspree istegini yakala (placeholder URL basarisiz olacak)
      const submitBtn = page.locator('#contact-form button[type="submit"]');
      await submitBtn.click();

      // Buton gecici olarak devre disi olmali
      // Not: Placeholder URL ile hata alinacak ama localStorage'a kaydedilmeli
      await page.waitForTimeout(2000);
    });

    test('FRM-21: Honeypot doldurulursa form gonderilmez', async ({ page }) => {
      await page.goto(PAGES.contact);
      await page.locator('#name').fill('Bot Test');
      await page.locator('#email').fill('bot@test.com');
      await page.locator('#subject').fill('Spam');
      await page.locator('#message').fill('Bu bir spam mesajidir test.');

      // Honeypot alanini doldur
      await page.locator('input[name="_gotcha"]').fill('spam', { force: true });

      // Mesaj sayisini kaydet
      const beforeCount = await page.evaluate(() => {
        const msgs = JSON.parse(localStorage.getItem('solarenerji_messages') || '[]');
        return msgs.length;
      });

      await page.locator('#contact-form button[type="submit"]').click();
      await page.waitForTimeout(1000);

      // localStorage'a eklenmemis olmali
      const afterCount = await page.evaluate(() => {
        const msgs = JSON.parse(localStorage.getItem('solarenerji_messages') || '[]');
        return msgs.length;
      });
      expect(afterCount).toBe(beforeCount);
    });

    test('FRM-22: Gonderim sonrasi mesaj localStorage a kaydedilir', async ({ page }) => {
      await page.goto(PAGES.contact);
      // Onceki mesajlari temizle
      await page.evaluate(() => localStorage.removeItem('solarenerji_messages'));

      await page.locator('#name').fill('Kayit Testi');
      await page.locator('#email').fill('kayit@test.com');
      await page.locator('#subject').fill('Kayit Konusu');
      await page.locator('#message').fill('Bu mesaj localStorage a kaydedilmeli.');
      await page.locator('#contact-form button[type="submit"]').click();
      await page.waitForTimeout(1000);
      await page.goto(PAGES.contact); // telefonda form WhatsApp'a gecer; sayfaya donup kaydi oku

      const messages = await page.evaluate(() => {
        return JSON.parse(localStorage.getItem('solarenerji_messages') || '[]');
      });
      expect(messages.length).toBe(1);
      expect(messages[0].name).toBe('Kayit Testi');
      expect(messages[0].email).toBe('kayit@test.com');
      expect(messages[0].status).toBe('new');
    });

    test('FRM-23: Kaydedilen mesaj tum alanlari icerir', async ({ page }) => {
      await page.goto(PAGES.contact);
      await page.evaluate(() => localStorage.removeItem('solarenerji_messages'));

      await page.locator('#name').fill('Tam Alan Testi');
      await page.locator('#email').fill('alan@test.com');
      await page.locator('#phone').fill('5551234567');
      await page.locator('#subject').fill('Alan Testi');
      await page.locator('#service').selectOption('kamera');
      await page.locator('#message').fill('Tum alanlarin kaydedildigini test ediyorum.');
      await page.locator('#contact-form button[type="submit"]').click();
      await page.waitForTimeout(1000);
      await page.goto(PAGES.contact);

      const messages = await page.evaluate(() => {
        return JSON.parse(localStorage.getItem('solarenerji_messages') || '[]');
      });
      const msg = messages[0];
      expect(msg).toHaveProperty('name');
      expect(msg).toHaveProperty('email');
      expect(msg).toHaveProperty('phone');
      expect(msg).toHaveProperty('subject');
      expect(msg).toHaveProperty('service');
      expect(msg).toHaveProperty('message');
      expect(msg).toHaveProperty('date');
      expect(msg).toHaveProperty('status');
    });

    test('FRM-24: Formspree kimligi yokken form mesaji WhatsApp ile gonderir', async ({ page }) => {
      await page.goto(PAGES.contact);
      const btn = page.locator('#contact-form button[type="submit"]');
      await expect(btn).toContainText('WhatsApp');
      await page.locator('#name').fill('Wp Testi');
      await page.locator('#email').fill('wp@test.com');
      await page.locator('#phone').fill('0532 123 45 67');
      await page.locator('#subject').fill('Kamera teklifi');
      await page.locator('#service').selectOption('kamera');
      await page.locator('#message').fill('Bahceye iki kamera istiyorum, fiyat alabilir miyim?');
      const [req] = await Promise.all([
        page.context().waitForEvent('request', (r) => /wa\.me/.test(r.url())),
        btn.click()
      ]);
      const u = new URL(req.url());
      expect(u.pathname).toMatch(/^\/90\d{10}$/);
      const text = u.searchParams.get('text');
      expect(text).toContain('*Konu:* Kamera teklifi');
      expect(text).toContain('*Hizmet:* Güvenlik Sistemleri');
      expect(text).toContain('*Ad Soyad:* Wp Testi');
      expect(text).toContain('*E-posta:* wp@test.com');
      expect(text).toContain('Bahceye iki kamera istiyorum');
    });

    test('FRM-25: Formspree kimligi girilince e-posta yoluyla gonderir', async ({ page }) => {
      await page.route('**/contact.html', async (route) => {
        const res = await route.fetch();
        const body = (await res.text()).replace('formspree.io/f/YOUR_FORM_ID', 'formspree.io/f/abc123');
        await route.fulfill({ response: res, body });
      });
      let posted = false;
      await page.route('https://formspree.io/**', (r) => {
        posted = true;
        return r.fulfill({ status: 200, body: '{"ok":true}', contentType: 'application/json' });
      });
      await page.goto(PAGES.contact);
      await expect(page.locator('#contact-form button[type="submit"]')).toContainText('Mesaj Gönder');
      await page.locator('#name').fill('Eposta Testi');
      await page.locator('#email').fill('e@test.com');
      await page.locator('#subject').fill('Konu');
      await page.locator('#message').fill('E-posta ile gitmesi gereken mesaj.');
      await page.locator('#contact-form button[type="submit"]').click();
      await expect(page.locator('.form-message--success')).toBeVisible();
      expect(posted).toBe(true);
    });
  });

  test.describe('7.3 Kaynak Sayfa Tespiti', () => {
    test('SRC-01: source=gunes-enerjisi — baslik ve form degisir', async ({ page }) => {
      await page.goto(PAGES.contact + '?source=gunes-enerjisi');
      const title = await page.locator('#contact-page-title').textContent();
      expect(title).toContain('Güneş Enerjisi');

      await expect(page.locator('#service')).toHaveValue('gunes-enerjisi');
    });

    test('SRC-02: source=kamera — baslik ve form degisir', async ({ page }) => {
      await page.goto(PAGES.contact + '?source=kamera');
      const title = await page.locator('#contact-page-title').textContent();
      expect(title).toContain('Güvenlik Sistemleri');

      await expect(page.locator('#service')).toHaveValue('kamera');
    });

    test('SRC-03: source=muhendislik — baslik ve form degisir', async ({ page }) => {
      await page.goto(PAGES.contact + '?source=muhendislik');
      const title = await page.locator('#contact-page-title').textContent();
      expect(title).toContain('Mühendislik');

      await expect(page.locator('#service')).toHaveValue('muhendislik');
    });

    test('SRC-04: source=diger (tanimsiz) — degisiklik yok', async ({ page }) => {
      await page.goto(PAGES.contact + '?source=diger');
      const title = await page.locator('#contact-page-title').textContent();
      expect(title).toContain('İletişim');
    });

    test('SRC-05: source parametresi yok — varsayilan', async ({ page }) => {
      await page.goto(PAGES.contact);
      const title = await page.locator('#contact-page-title').textContent();
      expect(title).toContain('İletişim');

      const serviceVal = await page.locator('#service').inputValue();
      expect(serviceVal).toBe('');
    });
  });
});

// ============================================================================
// 8. YONETICI PANELI
// ============================================================================
test.describe('8. Yonetici Paneli', () => {
  test.describe('8.1 Giris', () => {
    test('ADM-01: Dogru sifre ile giris — dashboard gorunur', async ({ page }) => {
      await page.goto(PAGES.admin);
      await page.locator('#admin-password').fill(ADMIN_PASSWORD);
      await page.locator('#login-form button[type="submit"]').click();
      await expect(page.locator('#admin-dashboard')).toBeVisible();
    });

    test('ADM-02: Yanlis sifre — hata mesaji', async ({ page }) => {
      await page.goto(PAGES.admin);
      await page.locator('#admin-password').fill('yanlis123');
      await page.locator('#login-form button[type="submit"]').click();
      await expect(page.locator('#login-error')).toBeVisible();
    });

    test('ADM-03: Sonunda bosluk olan sifre — hata mesaji', async ({ page }) => {
      await page.goto(PAGES.admin);
      await page.locator('#admin-password').fill(ADMIN_PASSWORD + ' ');
      await page.locator('#login-form button[type="submit"]').click();
      await expect(page.locator('#login-error')).toBeVisible();
    });

    test('ADM-05: Giris sonrasi sayfa yenilemede oturum devam eder', async ({ page }) => {
      await page.goto(PAGES.admin);
      await page.locator('#admin-password').fill(ADMIN_PASSWORD);
      await page.locator('#login-form button[type="submit"]').click();
      await expect(page.locator('#admin-dashboard')).toBeVisible();

      await page.reload();
      await expect(page.locator('#admin-dashboard')).toBeVisible();
    });
  });

  test.describe('8.2 Dashboard ve Mesajlar', () => {
    test('ADM-08: Mesaj yokken bos durum mesaji gorunur', async ({ page }) => {
      await page.goto(PAGES.admin);
      await page.evaluate(() => localStorage.removeItem('solarenerji_messages'));
      await page.locator('#admin-password').fill(ADMIN_PASSWORD);
      await page.locator('#login-form button[type="submit"]').click();
      await expect(page.locator('#empty-state')).toBeVisible();
    });

    test('ADM-09: Mesajlar varken listede gorunur', async ({ page }) => {
      await page.goto(PAGES.admin);
      // Test mesajlari ekle
      await page.evaluate(() => {
        const messages = [
          {
            name: 'Ali',
            email: 'ali@test.com',
            subject: 'Test 1',
            service: 'gunes-enerjisi',
            message: 'Mesaj 1',
            date: new Date().toISOString(),
            status: 'new'
          },
          {
            name: 'Veli',
            email: 'veli@test.com',
            subject: 'Test 2',
            service: 'kamera',
            message: 'Mesaj 2',
            date: new Date().toISOString(),
            status: 'new'
          },
          {
            name: 'Ayse',
            email: 'ayse@test.com',
            subject: 'Test 3',
            service: 'muhendislik',
            message: 'Mesaj 3',
            date: new Date().toISOString(),
            status: 'new'
          }
        ];
        localStorage.setItem('solarenerji_messages', JSON.stringify(messages));
      });
      await page.locator('#admin-password').fill(ADMIN_PASSWORD);
      await page.locator('#login-form button[type="submit"]').click();
      await expect(page.locator('#empty-state')).not.toBeVisible();

      // Istatistik kontrolleri
      await expect(page.locator('#stat-total')).toHaveText('3');
      await expect(page.locator('#stat-solar')).toHaveText('1');
      await expect(page.locator('#stat-camera')).toHaveText('1');
      await expect(page.locator('#stat-eng')).toHaveText('1');
    });

    test('ADM-10: 15 mesaj varken sadece son 10 gorunur', async ({ page }) => {
      await page.goto(PAGES.admin);
      await page.evaluate(() => {
        const messages = [];
        for (let i = 1; i <= 15; i++) {
          messages.push({
            name: `Kisi ${i}`,
            email: `kisi${i}@test.com`,
            subject: `Konu ${i}`,
            service: 'gunes-enerjisi',
            message: `Mesaj ${i}`,
            date: new Date(2025, 0, i).toISOString(),
            status: 'new'
          });
        }
        localStorage.setItem('solarenerji_messages', JSON.stringify(messages));
      });
      await page.locator('#admin-password').fill(ADMIN_PASSWORD);
      await page.locator('#login-form button[type="submit"]').click();

      const rows = page.locator('#messages-list .message-row, #messages-list tr, #messages-list .admin-message');
      const rowCount = await rows.count();
      expect(rowCount).toBeLessThanOrEqual(10);
    });

    test('ADM-17: Mesaj satirina tiklayinca detay modali acilir', async ({ page }) => {
      await page.goto(PAGES.admin);
      await page.evaluate(() => {
        const messages = [
          {
            name: 'Modal Test',
            email: 'modal@test.com',
            subject: 'Modal Konusu',
            service: 'kamera',
            message: 'Detay modali test mesaji',
            date: new Date().toISOString(),
            status: 'new'
          }
        ];
        localStorage.setItem('solarenerji_messages', JSON.stringify(messages));
      });
      await page.locator('#admin-password').fill(ADMIN_PASSWORD);
      await page.locator('#login-form button[type="submit"]').click();

      // Ilk mesaj satirina tikla
      const firstRow = page.locator('#messages-list').locator('*[data-index]').first();
      if ((await firstRow.count()) > 0) {
        await firstRow.click();
        await expect(page.locator('#message-detail')).toBeVisible();
      }
    });

    test('ADM-24: XSS denemesi — script calismaz', async ({ page }) => {
      await page.goto(PAGES.admin);
      await page.evaluate(() => {
        const messages = [
          {
            name: '<script>alert("xss")</script>',
            email: 'xss@test.com',
            subject: 'XSS Test',
            service: 'kamera',
            message: '<img onerror=alert(1) src=x>',
            date: new Date().toISOString(),
            status: 'new'
          }
        ];
        localStorage.setItem('solarenerji_messages', JSON.stringify(messages));
      });

      // Alert olusursa yakala
      let alertFired = false;
      page.on('dialog', async (dialog) => {
        alertFired = true;
        await dialog.dismiss();
      });

      await page.locator('#admin-password').fill(ADMIN_PASSWORD);
      await page.locator('#login-form button[type="submit"]').click();
      await page.waitForTimeout(1000);

      expect(alertFired).toBe(false);
    });
  });

  test.describe('8.3 Cikis', () => {
    test('ADM-26: Cikis butonu giris ekranina dondurur', async ({ page }) => {
      await page.goto(PAGES.admin);
      await page.locator('#admin-password').fill(ADMIN_PASSWORD);
      await page.locator('#login-form button[type="submit"]').click();
      await expect(page.locator('#admin-dashboard')).toBeVisible();

      await page.locator('#logout-btn').click();
      await expect(page.locator('#login-form')).toBeVisible();
      await expect(page.locator('#admin-dashboard')).not.toBeVisible();
    });

    test('ADM-27: Cikis sonrasi sessionStorage temizlenir', async ({ page }) => {
      await page.goto(PAGES.admin);
      await page.locator('#admin-password').fill(ADMIN_PASSWORD);
      await page.locator('#login-form button[type="submit"]').click();
      await page.locator('#logout-btn').click();

      const session = await page.evaluate(() => sessionStorage.getItem('solarenerji_admin_session'));
      expect(session).toBeNull();
    });
  });
});

// ============================================================================
// 9. SAYFA BAZLI TESTLER
// ============================================================================
test.describe('9. Sayfa Bazli Testler', () => {
  test.describe('9.1 Ana Sayfa', () => {
    test('IDX-01: 3 hizmet karti dogru sayfalara yonlendirir', async ({ page }) => {
      await page.goto(PAGES.home);
      const cards = page.locator('a.image-card--clickable');
      await expect(cards).toHaveCount(3);

      const hrefs = [];
      for (let i = 0; i < 3; i++) {
        hrefs.push(await cards.nth(i).getAttribute('href'));
      }
      expect(hrefs).toContain('gunes-enerjisi.html');
      expect(hrefs).toContain('guvenlik-sistemleri.html');
      expect(hrefs).toContain('muhendislik.html');
    });

    test('IDX-02: Hizmet kartlarindaki gorseller yukleniyor', async ({ page }) => {
      await page.goto(PAGES.home);
      const images = page.locator('.image-card__image');
      const count = await images.count();
      expect(count).toBe(3);

      for (let i = 0; i < count; i++) {
        const src = await images.nth(i).getAttribute('src');
        expect(src).toMatch(/^img\/hizmet-[a-z]+\.webp$/);
      }
    });

    test('IDX-03: Gorsellerde loading=lazy attribute var', async ({ page }) => {
      await page.goto(PAGES.home);
      const images = page.locator('.image-card__image');
      const count = await images.count();
      for (let i = 0; i < count; i++) {
        await expect(images.nth(i)).toHaveAttribute('loading', 'lazy');
      }
    });

    test('IDX-04: Gorsellerde alt attribute var', async ({ page }) => {
      await page.goto(PAGES.home);
      const images = page.locator('.image-card__image');
      const count = await images.count();
      for (let i = 0; i < count; i++) {
        const alt = await images.nth(i).getAttribute('alt');
        expect(alt).toBeTruthy();
        expect(alt.length).toBeGreaterThan(0);
      }
    });

    test('IDX-07: Floating WhatsApp butonu gorunur', async ({ page }) => {
      await page.goto(PAGES.home);
      const waBtn = page.locator('a.floating-btn--whatsapp[href*="wa.me"]');
      await expect(waBtn).toBeVisible();
    });

    test('IDX-08: Floating telefon butonu gorunur', async ({ page }) => {
      await page.goto(PAGES.home);
      const phoneBtn = page.locator('a.floating-btn--phone[href^="tel:"]');
      await expect(phoneBtn).toBeVisible();
    });
  });

  test.describe('9.2 Gunes Enerjisi', () => {
    test('GNS-01: CTA butonu contact?source=gunes-enerjisi ye yonlendirir', async ({ page }) => {
      await page.goto(PAGES.solar);
      const ctaLink = page.locator('a[href*="contact.html?source=gunes-enerjisi"]').first();
      await expect(ctaLink).toBeVisible();
    });

    test('GNS-02: Aktif nav linki Gunes Enerjisi', async ({ page }) => {
      await page.goto(PAGES.solar);
      const activeLink = page.locator('.nav__link--active');
      const href = await activeLink.getAttribute('href');
      expect(href).toContain('gunes-enerjisi');
    });
  });

  test.describe('9.3 Güvenlik Sistemleri', () => {
    test('KAM-01: CTA butonu contact?source=kamera ya yonlendirir', async ({ page }) => {
      await page.goto(PAGES.camera);
      const ctaLink = page.locator('a[href*="contact.html?source=kamera"]').first();
      await expect(ctaLink).toBeVisible();
    });

    test('KAM-02: Aktif nav linki Güvenlik Sistemleri', async ({ page }) => {
      await page.goto(PAGES.camera);
      const activeLink = page.locator('.nav__link--active');
      const href = await activeLink.getAttribute('href');
      expect(href).toContain('guvenlik-sistemleri');
    });
  });

  test.describe('9.4 Muhendislik', () => {
    test('MUH-01: CTA butonu contact?source=muhendislik e yonlendirir', async ({ page }) => {
      await page.goto(PAGES.engineering);
      const ctaLink = page.locator('a[href*="contact.html?source=muhendislik"]').first();
      await expect(ctaLink).toBeVisible();
    });

    test('MUH-02: Aktif nav linki Muhendislik', async ({ page }) => {
      await page.goto(PAGES.engineering);
      const activeLink = page.locator('.nav__link--active');
      const href = await activeLink.getAttribute('href');
      expect(href).toContain('muhendislik');
    });
  });

  test.describe('9.5 Hakkimizda', () => {
    test('ABT-01: Sayfa sorunsuz yuklenir', async ({ page }) => {
      const response = await page.goto(PAGES.about);
      expect(response.status()).toBe(200);
    });

    test('ABT-02: Bize Ulasin butonu contact.html e gider', async ({ page }) => {
      await page.goto(PAGES.about);
      // Hikaye bölümündeki "Bize Ulaşın" butonu (header CTA mobilde gizli olduğu için onu seçme)
      const contactLink = page.locator('.story__content a[href="contact.html"]');
      await expect(contactLink).toBeVisible();
    });
  });
});

// ============================================================================
// 10. RESPONSIVE TASARIM
// ============================================================================
test.describe('10. Responsive Tasarim', () => {
  test('RES-01: 320px genislikte yatay tasma yok', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(PAGES.home);
    const overflowing = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(overflowing).toBe(false);
  });

  test('RES-03: 768px de masaustu nav gorunur, hamburger gizli', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(PAGES.home);
    const navDisplay = await page.locator('.nav').evaluate((el) => getComputedStyle(el).display);
    expect(navDisplay).toBe('flex');
    const hamDisplay = await page.locator('.hamburger').evaluate((el) => getComputedStyle(el).display);
    expect(hamDisplay).toBe('none');
  });

  test('RES-09: Floating butonlar mobilde gorunur', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(PAGES.home);
    await expect(page.locator('a.floating-btn--whatsapp[href*="wa.me"]')).toBeVisible();
    await expect(page.locator('a.floating-btn--phone[href^="tel:"]')).toBeVisible();
  });

  test('RES-10: Form alanlari mobilde tam genislik', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(PAGES.contact);
    const inputWidth = await page.locator('#name').evaluate((el) => {
      const style = getComputedStyle(el);
      const parentWidth = el.parentElement.clientWidth;
      return el.offsetWidth / parentWidth;
    });
    // En az %90 genislik kaplamali
    expect(inputWidth).toBeGreaterThan(0.9);
  });
});

// ============================================================================
// 11. SEO VE META ETIKETLER
// ============================================================================
test.describe('11. SEO ve Meta Etiketler', () => {
  test('SEO-01: Her sayfanin benzersiz title etiketi var', async ({ page }) => {
    const titles = [];
    for (const url of Object.values(PAGES)) {
      await page.goto(url);
      const title = await page.title();
      expect(title).toBeTruthy();
      expect(title.length).toBeGreaterThan(0);
      expect(title.length).toBeLessThanOrEqual(70);
      titles.push(title);
    }
    // Tum title'lar benzersiz olmali
    const unique = new Set(titles);
    expect(unique.size).toBe(titles.length);
  });

  test('SEO-02: Her sayfanin meta description etiketi var', async ({ page }) => {
    const publicPages = [
      PAGES.home,
      PAGES.solar,
      PAGES.camera,
      PAGES.engineering,
      PAGES.contact,
      PAGES.about,
      PAGES.products,
      PAGES.regions
    ];
    for (const url of publicPages) {
      await page.goto(url);
      const desc = await page.locator('meta[name="description"]').getAttribute('content');
      expect(desc).toBeTruthy();
      expect(desc.length).toBeGreaterThan(0);
      expect(desc.length).toBeLessThanOrEqual(160);
    }
  });

  test('SEO-03: Genel sayfalarda Open Graph etiketleri var', async ({ page }) => {
    const publicPages = [PAGES.home, PAGES.solar, PAGES.camera, PAGES.engineering];
    for (const url of publicPages) {
      await page.goto(url);
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:description"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:url"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    }
  });

  test('SEO-06: admin.html noindex nofollow', async ({ page }) => {
    await page.goto(PAGES.admin);
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toContain('noindex');
    expect(robots).toContain('nofollow');
  });

  test('SEO-07: og:image her sayfaya ozel, 1200x630 ve dosya mevcut', async ({ page, request }) => {
    const expected = [
      { url: PAGES.home, img: 'og/home.jpg' },
      { url: PAGES.solar, img: 'og/gunes-enerjisi.jpg' },
      { url: PAGES.camera, img: 'og/guvenlik-sistemleri.jpg' },
      { url: PAGES.engineering, img: 'og/muhendislik.jpg' },
      { url: PAGES.products, img: 'og/urunler.jpg' },
      { url: PAGES.regions, img: 'og/hizmet-bolgeleri.jpg' },
      { url: PAGES.about, img: 'og/about.jpg' },
      { url: PAGES.contact, img: 'og/contact.jpg' }
    ];
    for (const { url, img } of expected) {
      await page.goto(url);
      const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(ogImage).toContain(img);
      await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
      await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
      // Alan adi henuz yok: dosyanin yerelde var oldugunu ve boyutunu kontrol et
      const res = await request.get('/img/' + img);
      expect(res.status()).toBe(200);
      const buf = await res.body();
      // JPEG SOF0/SOF2 basligindan boyut oku
      let w = 0,
        h = 0;
      for (let i = 2; i < buf.length - 9; i++) {
        if (buf[i] === 0xff && (buf[i + 1] === 0xc0 || buf[i + 1] === 0xc2)) {
          h = buf.readUInt16BE(i + 5);
          w = buf.readUInt16BE(i + 7);
          break;
        }
      }
      expect([w, h]).toEqual([1200, 630]);
    }
  });

  test('SEO-12: SSS olan her sayfada Google FAQPage verisi sayfadaki sorularla birebir ayni', async ({ page }) => {
    const pages = [
      PAGES.home,
      PAGES.solar,
      PAGES.camera,
      PAGES.engineering,
      PAGES.about,
      PAGES.contact,
      PAGES.products
    ];
    for (const url of pages) {
      await page.goto(url);
      const r = await page.evaluate(() => {
        const clean = (el) => {
          const c = el.cloneNode(true);
          c.querySelectorAll('.faq__more').forEach((a) => a.remove());
          return c.textContent.replace(/\s+/g, ' ').trim();
        };
        const visible = [...document.querySelectorAll('details.faq__item')].map((d) => [
          clean(d.querySelector('.faq__question')),
          clean(d.querySelector('.faq__answer'))
        ]);
        const blocks = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
          JSON.parse(s.textContent)
        );
        const faq = blocks.find((b) => b['@type'] === 'FAQPage');
        const ld = faq ? faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]) : null;
        return { visible, ld };
      });
      expect(r.visible.length, url).toBeGreaterThan(0);
      expect(r.ld, url).toEqual(r.visible);
    }
  });

  test('SEO-11: Hizmet Bolgeleri sayfasi ilceleri ve hizmet linklerini icerir', async ({ page }) => {
    await page.goto(PAGES.regions);
    for (const ilce of ['Ortaca', 'Dalyan', 'Köyceğiz', 'Dalaman', 'Fethiye ve Göcek', 'Menteşe']) {
      await expect(page.locator('h2.region__name', { hasText: ilce })).toHaveCount(1);
    }
    expect(await page.locator('.region__needs a[href="gunes-enerjisi.html"]').count()).toBeGreaterThan(0);
    expect(await page.locator('.region__needs a[href="guvenlik-sistemleri.html"]').count()).toBeGreaterThan(0);
    // Diger sayfalardan footer'da link var
    await page.goto(PAGES.home);
    await expect(page.locator('.footer a[href="hizmet-bolgeleri.html"]')).toHaveCount(1);
  });

  test('SEO-10: Favicon (favicon.png) yukleniyor', async ({ page }) => {
    await page.goto(PAGES.home);
    const favicon = page.locator('link[rel="icon"]');
    await expect(favicon).toHaveCount(1);
    const href = await favicon.getAttribute('href');
    expect(href).toContain('favicon.png');
  });
});

// ============================================================================
// 12. ERISILEBILIRLIK
// ============================================================================
test.describe('12. Erisilebilirlik', () => {
  test('A11-03: Escape tusu ile mobil menu kapanir', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(PAGES.home);
    await page.locator('.hamburger').click();
    await expect(page.locator('.mobile-nav')).toHaveClass(/mobile-nav--open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('.mobile-nav')).not.toHaveClass(/mobile-nav--open/);
  });

  test('A11-05: ARIA rolleri mevcut', async ({ page }) => {
    await page.goto(PAGES.home);
    // Navigation role
    const navRole = page.locator('[role="navigation"]');
    expect(await navRole.count()).toBeGreaterThan(0);
  });

  test('A11-06: Honeypot alaninda tabindex=-1', async ({ page }) => {
    await page.goto(PAGES.contact);
    const honeypot = page.locator('input[name="_gotcha"]');
    await expect(honeypot).toHaveAttribute('tabindex', '-1');
  });
});

// ============================================================================
// 13. ENTEGRASYON TESTLERI (UCTAN UCA)
// ============================================================================
test.describe('13. Uctan Uca Akislar', () => {
  test('E2E-01: Gunes enerjisi akisi: index → gunes → contact → admin', async ({ page }) => {
    // Temizle
    await page.goto(PAGES.admin);
    await page.evaluate(() => localStorage.removeItem('solarenerji_messages'));

    // 1. Ana sayfadan gunes enerjisi kartina tikla
    await page.goto(PAGES.home);
    await page.locator('a.image-card--clickable[href="gunes-enerjisi.html"]').click();
    await expect(page).toHaveURL(/gunes-enerjisi/);

    // 2. CTA butonuna tikla
    await page.locator('a[href*="contact.html?source=gunes-enerjisi"]').first().click();
    await expect(page).toHaveURL(/contact\.html\?source=gunes-enerjisi/);

    // 3. Form otomatik doldurulmus mu kontrol et
    await expect(page.locator('#service')).toHaveValue('gunes-enerjisi');

    // 4. Formu tamamla ve gonder
    await page.locator('#name').fill('E2E Test Kullanici');
    await page.locator('#email').fill('e2e@test.com');
    await page.locator('#message').fill('Bu bir uctan uca test mesajidir.');
    await page.locator('#contact-form button[type="submit"]').click();
    await page.waitForTimeout(2000);

    // 5. Admin paneline git ve mesaji gor
    await page.goto(PAGES.admin);
    await page.locator('#admin-password').fill(ADMIN_PASSWORD);
    await page.locator('#login-form button[type="submit"]').click();

    await expect(page.locator('#stat-total')).toHaveText('1');
    await expect(page.locator('#stat-solar')).toHaveText('1');
  });

  test('E2E-02: Kamera akisi: index → kamera → contact → admin', async ({ page }) => {
    await page.goto(PAGES.admin);
    await page.evaluate(() => localStorage.removeItem('solarenerji_messages'));

    await page.goto(PAGES.home);
    await page.locator('a.image-card--clickable[href="guvenlik-sistemleri.html"]').click();
    await expect(page).toHaveURL(/guvenlik-sistemleri/);

    await page.locator('a[href*="contact.html?source=kamera"]').first().click();
    await expect(page).toHaveURL(/contact\.html\?source=kamera/);

    await expect(page.locator('#service')).toHaveValue('kamera');

    await page.locator('#name').fill('Kamera Test');
    await page.locator('#email').fill('kamera@test.com');
    await page.locator('#message').fill('Kamera kurulumu hakkinda bilgi istiyorum.');
    await page.locator('#contact-form button[type="submit"]').click();
    await page.waitForTimeout(2000);

    await page.goto(PAGES.admin);
    await page.locator('#admin-password').fill(ADMIN_PASSWORD);
    await page.locator('#login-form button[type="submit"]').click();
    await expect(page.locator('#stat-camera')).toHaveText('1');
  });

  test('E2E-03: Muhendislik akisi: index → muhendislik → contact → admin', async ({ page }) => {
    await page.goto(PAGES.admin);
    await page.evaluate(() => localStorage.removeItem('solarenerji_messages'));

    await page.goto(PAGES.home);
    await page.locator('a.image-card--clickable[href="muhendislik.html"]').click();
    await expect(page).toHaveURL(/muhendislik/);

    await page.locator('a[href*="contact.html?source=muhendislik"]').first().click();
    await expect(page).toHaveURL(/contact\.html\?source=muhendislik/);

    await expect(page.locator('#service')).toHaveValue('muhendislik');

    await page.locator('#name').fill('Muhendislik Test');
    await page.locator('#email').fill('eng@test.com');
    await page.locator('#message').fill('Muhendislik destegi hakkinda bilgi istiyorum.');
    await page.locator('#contact-form button[type="submit"]').click();
    await page.waitForTimeout(2000);

    await page.goto(PAGES.admin);
    await page.locator('#admin-password').fill(ADMIN_PASSWORD);
    await page.locator('#login-form button[type="submit"]').click();
    await expect(page.locator('#stat-eng')).toHaveText('1');
  });

  test('E2E-05: Tema tum sayfalarda korunur', async ({ page }) => {
    await page.goto(PAGES.home);
    await page.evaluate(() => localStorage.setItem('theme', 'dark'));

    const checkPages = [PAGES.home, PAGES.solar, PAGES.contact, PAGES.about];
    for (const url of checkPages) {
      await page.goto(url);
      const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
      expect(theme).toBe('dark');
    }
  });

  test('E2E-06: Admin mesaj durumu guncelleme kalici', async ({ page }) => {
    // Mesaj ekle
    await page.goto(PAGES.admin);
    await page.evaluate(() => {
      const messages = [
        {
          name: 'Durum Test',
          email: 'durum@test.com',
          subject: 'Durum',
          service: 'kamera',
          message: 'Durum testi',
          date: new Date().toISOString(),
          status: 'new'
        }
      ];
      localStorage.setItem('solarenerji_messages', JSON.stringify(messages));
    });

    // Giris yap
    await page.locator('#admin-password').fill(ADMIN_PASSWORD);
    await page.locator('#login-form button[type="submit"]').click();

    // Mesaja tikla ve okundu isaretle
    const firstRow = page.locator('#messages-list').locator('*[data-index]').first();
    if ((await firstRow.count()) > 0) {
      await firstRow.click();
      await page.locator('#btn-mark-read').click();
      await page.waitForTimeout(500);

      // Sayfayi yenile ve durumu kontrol et
      await page.reload();
      const messages = await page.evaluate(() => {
        return JSON.parse(localStorage.getItem('solarenerji_messages') || '[]');
      });
      expect(messages[0].status).toBe('read');
    }
  });
});

// ============================================================================
// 14. GORSELLER
// ============================================================================
test.describe('14. Gorseller', () => {
  test('IMG-01 → IMG-03: Hizmet karti gorselleri yukleniyor', async ({ page }) => {
    await page.goto(PAGES.home);
    const images = page.locator('.image-card__image');
    const count = await images.count();
    expect(count).toBe(3);

    for (let i = 0; i < count; i++) {
      const loaded = await images.nth(i).evaluate((img) => img.complete && img.naturalHeight > 0);
      expect(loaded).toBe(true);
    }
  });

  test('IMG-06: logo.png header ve footer da gorunur', async ({ page }) => {
    await page.goto(PAGES.home);
    const headerLogo = page.locator('.header img[src*="logo.png"]');
    await expect(headerLogo).toBeVisible();

    const footerLogo = page.locator('footer img[src*="logo.png"]');
    await expect(footerLogo).toBeVisible();
  });

  test('IMG-07: Gorsel kartlari object-fit: cover kullaniyor', async ({ page }) => {
    await page.goto(PAGES.home);
    const img = page.locator('.image-card__image').first();
    const objectFit = await img.evaluate((el) => getComputedStyle(el).objectFit);
    expect(objectFit).toBe('cover');
  });

  test('IMG-08: Urun ve proje kartlarinda gorsel var ve dosyalar 404 vermiyor', async ({ page, request }) => {
    const pages = [
      { url: PAGES.products, card: '.product-card', min: 12 },
      { url: PAGES.solar, card: '.project-card', min: 3 },
      { url: PAGES.camera, card: '.project-card', min: 3 },
      { url: PAGES.engineering, card: '.project-card', min: 3 }
    ];
    for (const p of pages) {
      await page.goto(p.url);
      const cards = page.locator(p.card);
      const count = await cards.count();
      expect(count, p.url).toBeGreaterThanOrEqual(p.min);
      for (let i = 0; i < count; i++) {
        const img = cards.nth(i).locator('img');
        await expect(img, `${p.url} kart ${i + 1}`).toHaveCount(1);
        const src = await img.getAttribute('src');
        expect(src).toMatch(/\.webp$/);
        const res = await request.get('/' + src);
        expect(res.status(), src).toBe(200);
      }
    }
  });

  test('IMG-10: Hakkimizda, Hizmet Bolgeleri ve Iletisim sayfalarinda fotograf var ve yukleniyor', async ({
    page,
    request
  }) => {
    const pages = [
      { url: PAGES.about, sel: '.story__image img', count: 1 },
      { url: PAGES.regions, sel: '.region__photo img', count: 6 },
      { url: PAGES.contact, sel: '.contact-map__bg', count: 1 }
    ];
    for (const p of pages) {
      await page.goto(p.url);
      const imgs = page.locator(p.sel);
      await expect(imgs, p.url).toHaveCount(p.count);
      for (let i = 0; i < p.count; i++) {
        const src = await imgs.nth(i).getAttribute('src');
        const res = await request.get('/' + src);
        expect(res.status(), src).toBe(200);
      }
    }
    // CC BY-SA fotografin atfi gorunur olmali
    await page.goto(PAGES.regions);
    await expect(page.locator('#ortaca .region__caption a')).toContainText('CC BY-SA 3.0');
  });

  test('IMG-11: Iletisim haritasi tiklanmadan Google a istek atmaz, tiklayinca yuklenir', async ({ page }) => {
    const googleRequests = [];
    await page.route('https://www.google.com/maps**', (route) => {
      googleRequests.push(route.request().url());
      route.fulfill({ status: 200, contentType: 'text/html', body: '<p>harita</p>' });
    });
    await page.goto(PAGES.contact);
    await page.locator('#contact-map').scrollIntoViewIfNeeded();
    expect(googleRequests).toHaveLength(0);
    await page.locator('#contact-map-btn').click();
    const frame = page.locator('#contact-map iframe');
    await expect(frame).toHaveCount(1);
    expect(await frame.getAttribute('src')).toContain('output=embed');
  });

  test('IMG-12: Hizmet sayfalarindaki her hizmet kartinda fotograf var ve yukleniyor', async ({ page, request }) => {
    const pages = [
      { url: PAGES.solar, count: 5 },
      { url: PAGES.camera, count: 5 },
      { url: PAGES.engineering, count: 3 }
    ];
    for (const p of pages) {
      await page.goto(p.url);
      const cards = page.locator('.service-image-card__image');
      await expect(cards, p.url).toHaveCount(p.count);
      for (let i = 0; i < p.count; i++) {
        const img = cards.nth(i).locator('img');
        await expect(img, `${p.url} kart ${i + 1}`).toHaveCount(1);
        expect(await img.getAttribute('alt')).toBeTruthy();
        const src = await img.getAttribute('src');
        expect(src).toMatch(/^img\/hizmetler\/.+\.webp$/);
        const res = await request.get('/' + src);
        expect(res.status(), src).toBe(200);
      }
    }
  });

  test('IMG-09: Eski sample*.jpg gorselleri hicbir sayfada kullanilmiyor', async ({ page }) => {
    for (const url of Object.values(PAGES)) {
      await page.goto(url);
      const html = await page.content();
      expect(html, url).not.toMatch(/sample\d\.jpg/);
    }
  });
});

// ============================================================================
// 15. PERFORMANS
// ============================================================================
test.describe('15. Performans', () => {
  test('PRF-05: Google Fonts preconnect mevcut', async ({ page }) => {
    await page.goto(PAGES.home);
    const preconnect = page.locator('link[rel="preconnect"][href*="fonts.googleapis.com"]');
    await expect(preconnect).toHaveCount(1);
  });

  test('PRF-06: JS dosyalari body sonunda yukleniyor', async ({ page }) => {
    await page.goto(PAGES.home);
    // head icinde script olmamali (inline tema scripti haric)
    const bodyScripts = await page.evaluate(() => {
      const scripts = document.querySelectorAll('body > script[src]');
      return scripts.length;
    });
    expect(bodyScripts).toBeGreaterThan(0);
  });

  test('PRF-07: Tum sayfalar 200 durum koduyla yukleniyor', async ({ page }) => {
    for (const url of Object.values(PAGES)) {
      const response = await page.goto(url);
      expect(response.status()).toBe(200);
    }
  });
});

// ============================================================================
// 15b. 404 SAYFASI
// ============================================================================
test.describe('15b. 404 Sayfasi', () => {
  test('NF-01: Olmayan ic ice adres 404 sayfasini stilleri ve linkleriyle gosterir', async ({ page }) => {
    const res = await page.goto('/olmayan/klasor/sayfa');
    expect(res.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('Aradığınız sayfa bulunamadı');
    // Stiller yuklendi (iç ice adreste goreli yol olsaydi yuklenmezdi)
    const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(font).toContain('Inter');
    expect(await page.locator('.header .logo__img').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    // Tum yerel linkler kokten
    const rel = await page.evaluate(() =>
      [...document.querySelectorAll('[href],[src]')]
        .map((e) => e.getAttribute('href') || e.getAttribute('src'))
        .filter((u) => u && !/^(https?:|#|mailto:|tel:|\/|data:)/.test(u))
    );
    expect(rel).toEqual([]);
    await page.locator('.notfound__actions a', { hasText: 'Ürünler' }).click();
    await expect(page).toHaveURL(/\/urunler\.html$/);
  });

  test('NF-02: 404 sayfasi arama motorlarina kapali', async ({ page }) => {
    await page.goto('/olmayan-sayfa');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

// ============================================================================
// 16. URUNLER SAYFASI — teklif formu WhatsApp'a yonlendirir
// ============================================================================
test.describe('16. Urunler', () => {
  test('PRD-01: Urun kartlari ve Sepete Ekle butonlari var', async ({ page }) => {
    await page.goto(PAGES.products);
    const cards = page.locator('.product-card');
    expect(await cards.count()).toBeGreaterThan(0);
    await expect(page.locator('.product-card .product-card__cta')).toHaveCount(await cards.count());
  });

  test('PRD-02: Filtre sadece secilen kategoriyi gosterir', async ({ page }) => {
    await page.goto(PAGES.products);
    await page.click('[data-filter="category:kamera"]');
    const visible = page.locator('.product-card:visible');
    expect(await visible.count()).toBeGreaterThan(0);
    for (const c of await visible.all()) await expect(c).toHaveAttribute('data-category', 'kamera');
    await expect(page.locator('[data-filter="category:kamera"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('PRD-03: Sepete ekle — sayac, alt cubuk ve "Sepette" durumu; sepet yenilemede korunur', async ({ page }) => {
    await page.goto(PAGES.products);
    await page.evaluate(() => localStorage.removeItem('kck_cart'));
    await page.reload();
    await expect(page.locator('#cart-bar')).toBeHidden();
    const btns = page.locator('.product-card__cta');
    await btns.nth(0).click();
    await btns.nth(1).click();
    await expect(page.locator('#cart-badge')).toHaveText('2');
    await expect(page.locator('#cart-bar')).toBeVisible();
    await expect(btns.nth(0)).toHaveClass(/is-in-cart/);
    // Sepetteki urune tekrar basmak sepeti acar (ikinci kez eklemez)
    await btns.nth(0).click();
    await expect(page.locator('#order-dialog')).toBeVisible();
    await expect(page.locator('#cart-list .cart-item')).toHaveCount(2);
    await page.keyboard.press('Escape');
    await page.reload();
    await expect(page.locator('#cart-badge')).toHaveText('2');
  });

  test('PRD-04: Sepet adetleri ve WhatsApp mesaji tum sepeti icerir; gonderince sepet bosalir', async ({ page }) => {
    await page.goto(PAGES.products);
    await page.evaluate(() => localStorage.removeItem('kck_cart'));
    await page.reload();
    // Masaustunde yeni sekmede acilir; bu yuzden istek sayfa degil baglam (context) duzeyinde yakalanir
    await page.context().route('https://wa.me/**', (r) => r.fulfill({ body: 'ok' }));
    const a = page.locator('.product-card__cta[data-type="Paket"]').first();
    const b = page.locator('.product-card__cta[data-type="Ürün"]').first();
    const titleA = await a.getAttribute('data-title');
    const titleB = await b.getAttribute('data-title');
    await a.click();
    await b.click();

    await page.click('#cart-open-bar');
    const itemB = page.locator('.cart-item', { hasText: titleB });
    await itemB.locator('[data-act="inc"]').click();
    await itemB.locator('[data-act="inc"]').click();
    await expect(itemB.locator('.cart-qty__value')).toHaveText('3');

    await page.click('#cart-next');
    await expect(page.locator('#order-summary')).toContainText(`${titleB} × 3`);
    // Bos form gonderilmez
    let waOpened = false;
    page.context().on('request', (r) => {
      if (/wa\.me/.test(r.url())) waOpened = true;
    });
    await page.click('.order-dialog__submit');
    expect(await page.locator('#order-form .form-error.visible').count()).toBeGreaterThanOrEqual(3);
    expect(waOpened).toBe(false);

    await page.fill('#order-name', 'Test Musteri');
    await page.fill('#order-phone', '05321234567');
    await page.selectOption('#order-location', 'Ortaca');
    const [req] = await Promise.all([
      page.context().waitForEvent('request', (r) => /wa\.me/.test(r.url())),
      page.click('.order-dialog__submit')
    ]);
    const u = new URL(req.url());
    expect(u.pathname).toMatch(/^\/90\d{10}$/);
    const text = u.searchParams.get('text');
    expect(text).toContain('*Sepetim:*');
    expect(text).toContain(`1. ${titleA} (Paket) × 1`);
    expect(text).toContain(`2. ${titleB} (Ürün) × 3`);
    expect(text).toContain('Test Musteri');
    expect(text).toContain('0532 123 45 67');
    expect(text).toContain('Ortaca');
    // Telefonda ayni sekme WhatsApp'a gider; sayfaya donup sepetin bosaldigini kontrol et
    await page.goto(PAGES.products);
    await expect(page.locator('#cart-bar')).toBeHidden();
    await expect(page.locator('#cart-badge')).toBeHidden();
  });

  test('PRD-05: ?urun= linki urunu sepete ekleyip sepeti acar; adet 1 iken eksi urunu cikarir', async ({ page }) => {
    await page.goto(PAGES.products);
    await page.evaluate(() => localStorage.removeItem('kck_cart'));
    const id = await page.locator('.product-card').first().getAttribute('id');
    await page.goto(`${PAGES.products}?urun=${id}`);
    await expect(page.locator('#order-dialog')).toBeVisible();
    await expect(page.locator(`.cart-item[data-id="${id}"]`)).toHaveCount(1);
    await page.locator(`.cart-item[data-id="${id}"] [data-act="dec"]`).click();
    await expect(page.locator('.cart-item')).toHaveCount(0);
    await expect(page.locator('#cart-empty')).toBeVisible();
    await expect(page.locator('#cart-next')).toBeDisabled();
  });

  test('PRD-09: Sepet tum sayfalarda — ana sayfada cubuk ve sepet penceresi calisir', async ({ page }) => {
    test.setTimeout(40000); // 6 sayfa geziyor; paralel calismada 15 sn sinirina yaklasiyordu
    await page.goto(PAGES.products);
    await page.evaluate(() => localStorage.removeItem('kck_cart'));
    await page.goto(PAGES.home);
    await expect(page.locator('#cart-bar')).toBeHidden();

    await page.goto(PAGES.products);
    const btn = page.locator('.product-card__cta').first();
    const title = await btn.getAttribute('data-title');
    await btn.click();

    for (const url of [PAGES.home, PAGES.contact, PAGES.solar]) {
      await page.goto(url);
      await expect(page.locator('#cart-bar')).toBeVisible();
      await expect(page.locator('#cart-bar-count')).toHaveText('1 ürün');
    }
    await page.click('#cart-open-bar');
    await expect(page.locator('#order-dialog')).toBeVisible();
    await expect(page.locator('#cart-list .cart-item')).toHaveCount(1);
    await expect(page.locator('#cart-list')).toContainText(title);
    await page.click('#cart-next');
    await expect(page.locator('#order-form')).toBeVisible();
    // Iletisim sayfasinin kendi formuyla karismaz
    await page.goto(PAGES.contact);
    await expect(page.locator('#contact-form')).toBeVisible();
  });

  test('PRD-08: Ozel teklif sepetsiz calisir, not zorunlu', async ({ page }) => {
    await page.goto(PAGES.products);
    await page.context().route('https://wa.me/**', (r) => r.fulfill({ body: 'ok' }));
    await page.click('#custom-request');
    await expect(page.locator('#order-form')).toBeVisible();
    await page.fill('#order-name', 'Ozel Musteri');
    await page.fill('#order-phone', '05321234567');
    await page.selectOption('#order-location', 'Dalyan');
    await page.click('.order-dialog__submit');
    await expect(page.locator('#order-note.error')).toHaveCount(1);
    await page.fill('#order-note', 'Bag evime 2 kamera istiyorum');
    const [req] = await Promise.all([
      page.context().waitForEvent('request', (r) => /wa\.me/.test(r.url())),
      page.click('.order-dialog__submit')
    ]);
    const text = new URL(req.url()).searchParams.get('text');
    expect(text).toContain('*Özel talep*');
    expect(text).toContain('Bag evime 2 kamera istiyorum');
  });

  test('PRD-07: Admin Urunler sekmesi — urun ekle, duzenle, taslaga yazilir', async ({ page }) => {
    await page.goto(PAGES.admin);
    await page.evaluate(() => localStorage.removeItem('solarenerji_content_draft'));
    await page.locator('#admin-password').fill(ADMIN_PASSWORD);
    await page.locator('#login-form button[type="submit"]').click();
    await page.click('#tab-products');
    await expect(page.locator('#panel-products')).toBeVisible();
    const before = await page.locator('#products-list .admin-project').count();
    expect(before).toBeGreaterThan(0);

    // Yeni urun
    await page.click('#prod-add');
    await page.fill('#prod-title', 'Balkon Güneş Kiti');
    await page.selectOption('#prod-type', 'urun');
    await page.fill('#prod-price', '12.500 ₺');
    await page.fill('#prod-features', '• 400 W panel\nMikro inverter\n\n');
    await page.click('#product-form button[type="submit"]');
    await expect(page.locator('#products-list .admin-project')).toHaveCount(before + 1);
    await expect(page.locator('#publish-bar')).toBeVisible();
    await expect(page.locator('#publish-summary')).toContainText('Ürünler: 1 yeni');

    const draft = await page.evaluate(() => JSON.parse(localStorage.getItem('solarenerji_content_draft')));
    const p = draft.products.find((x) => x.title === 'Balkon Güneş Kiti');
    expect(p.id).toBe('balkon-gunes-kiti');
    expect(p.type).toBe('urun');
    expect(p.price).toBe('12.500 ₺');
    expect(p.features).toEqual(['400 W panel', 'Mikro inverter']);
    // Projeler ve ayarlar korunur
    expect(draft.projects.length).toBeGreaterThan(0);
    expect(draft.contact.phone1).toMatch(/^\+90/);

    // Bos ad kabul edilmez
    await page.click('#prod-add');
    await page.click('#product-form button[type="submit"]');
    await expect(page.locator('#product-modal .form-error.visible')).toHaveCount(1);
  });

  test('PRD-06: 375px genislikte yatay tasma yok', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(PAGES.products);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw).toBeLessThanOrEqual(375);
  });
});

// ============================================================================
// 17. KVKK VE CEREZ
// ============================================================================
test.describe('17. KVKK ve Cerez', () => {
  const LEGAL = ['/gizlilik.html', '/cerez-politikasi.html'];

  test('LEG-01: Aydinlatma Metni ve Cerez Politikasi aciliyor, basliklari ve tarihleri var', async ({ page }) => {
    for (const url of LEGAL) {
      const res = await page.goto(url);
      expect(res.status(), url).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.legal__meta')).toContainText('Son güncelleme');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(url.slice(1) + '$'));
    }
    await page.goto(LEGAL[0]);
    // KVKK m.11 haklari (9 madde) ve basvuru bolumu
    await expect(page.locator('#haklar + p + ol > li')).toHaveCount(9);
    await expect(page.locator('#basvuru')).toBeVisible();
  });

  test('LEG-02: Tum genel sayfalarin footerinda iki yasal link var', async ({ page }) => {
    for (const url of [...Object.values(PAGES).filter((u) => u !== PAGES.admin), ...LEGAL]) {
      await page.goto(url);
      const links = page.locator('.footer__legal a');
      await expect(links, url).toHaveCount(2);
      await expect(links.nth(0)).toHaveAttribute('href', /gizlilik\.html$/);
      await expect(links.nth(1)).toHaveAttribute('href', /cerez-politikasi\.html$/);
    }
  });

  test('LEG-03: Cerez kutusu ilk ziyarette cikar, Tamam ile kapanir ve bir daha cikmaz', async ({
    browser,
    baseURL
  }) => {
    const ctx = await browser.newContext({ baseURL });
    const page = await ctx.newPage();
    await page.goto(PAGES.home);
    const box = page.locator('.cookie-notice');
    await expect(box).toBeVisible();
    await expect(box.locator('a')).toHaveAttribute('href', 'cerez-politikasi.html');
    await box.locator('.cookie-notice__ok').click();
    await expect(box).toHaveCount(0);
    await page.goto(PAGES.solar);
    await expect(page.locator('.cookie-notice')).toHaveCount(0);
    await ctx.close();
  });

  test('LEG-04: Iletisim formunda ve sepet penceresinde Aydinlatma Metni linki var', async ({ page }) => {
    await page.goto(PAGES.contact);
    await expect(page.locator('.contact-form__privacy a')).toHaveAttribute('href', 'gizlilik.html');
    await page.goto(PAGES.products);
    await page.locator('.product-card__cta').first().click();
    await page.click('#cart-open-bar');
    await page.click('#cart-next');
    await expect(page.locator('.order-dialog__hint a[href$="gizlilik.html"]')).toHaveCount(1);
  });
});
