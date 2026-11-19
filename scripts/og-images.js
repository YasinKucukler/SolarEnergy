#!/usr/bin/env node
/**
 * Sosyal medya önizleme görselleri (og:image) — img/og/*.jpg, 1200×630
 * =====================================================================
 *
 * WhatsApp, Facebook, Instagram, LinkedIn, X'te site linki paylaşılınca görünen görsel.
 * Her sayfa için logolu, marka renklerinde, sayfa başlığını yazan bir görsel üretir.
 *
 * KULLANIM:
 *   npm run serve          (başka bir pencerede; site http://localhost:3000'de açık olmalı)
 *   npm run og             (görselleri img/og/ altına yeniden üretir)
 *
 * DEĞİŞTİRMEK İÇİN: Aşağıdaki PAGES listesinde başlık, alt yazı, ikon ve renk.
 * Yeni bir sayfa eklerseniz buraya da bir satır ekleyip sayfanın <head>'ine
 * og:image ve twitter:image olarak img/og/<dosya>.jpg yazın.
 */
'use strict';

const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'img', 'og');
const BASE = process.env.OG_BASE || 'http://localhost:3000';
const AREAS = 'Ortaca · Dalyan · Köyceğiz · Dalaman · Fethiye';

/* [dosya, üst etiket, başlık (| = satır sonu), alt yazı, Font Awesome ikonu, vurgu rengi] */
const PAGES = [
  [
    'home',
    'Ortaca · Muğla',
    'Güneş Enerjisi,|Güvenlik ve Mühendislik',
    'Solar panel, kamera, elektrikli çit, 3D baskı ve web tasarım',
    'fa-solar-panel',
    '#f59e0b'
  ],
  [
    'gunes-enerjisi',
    'Güneş Enerjisi',
    'Güneş Paneli ve|Solar Sistem Kurulumu',
    'Ev, bağ evi, karavan ve bahçe için — ücretsiz keşif',
    'fa-sun',
    '#f59e0b'
  ],
  [
    'guvenlik-sistemleri',
    'Güvenlik Sistemleri',
    'Güvenlik Kamerası ve|Elektrikli Çit',
    'Telefondan izleme, gece görüşü, domuz teli',
    'fa-video',
    '#3b82f6'
  ],
  [
    'muhendislik',
    'Mühendislik',
    '3D Printer, Web Tasarım|ve Mühendislik',
    '3D modelleme, baskı, web sitesi ve teknik destek',
    'fa-cube',
    '#a855f7'
  ],
  [
    'urunler',
    'Ürünler',
    'Hazır Paketler|ve Ürünler',
    "Sepete ekleyin, WhatsApp'tan fiyat alın",
    'fa-box-open',
    '#f59e0b'
  ],
  [
    'hizmet-bolgeleri',
    'Hizmet Bölgeleri',
    'Ortaca ve Muğla|Genelinde Hizmet',
    'Yerinize gelerek keşif, kurulum ve teknik destek',
    'fa-map-location-dot',
    '#14b8a6'
  ],
  [
    'about',
    'Hakkımızda',
    'Küçükler Mühendislik|KCK Tech',
    'Ortaca merkezli enerji, güvenlik ve mühendislik',
    'fa-users',
    '#14b8a6'
  ],
  [
    'contact',
    'İletişim',
    'Ücretsiz Keşif|ve Teklif',
    'WhatsApp, telefon veya form ile bize ulaşın',
    'fa-paper-plane',
    '#f59e0b'
  ]
];

function html([, label, title, sub, icon, accent]) {
  const t = title
    .split('|')
    .map((s) => `<span>${s}</span>`)
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800&display=block" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1200px;height:630px;overflow:hidden;font-family:Inter,sans-serif;color:#fff;
    background:radial-gradient(ellipse 70% 90% at 88% 50%, ${accent}33 0%, transparent 60%),
      linear-gradient(135deg,#0b1a2e 0%,#0f2440 45%,#0d3b3a 100%)}
  .wrap{position:absolute;inset:0;padding:64px 72px;display:flex;flex-direction:column}
  .brand{display:flex;align-items:center;gap:18px}
  .brand img{height:76px}
  .brand b{display:block;font-size:30px;font-weight:800;letter-spacing:.06em;line-height:1.1}
  .brand small{display:block;font-size:16px;font-weight:700;letter-spacing:.24em;color:#cbd5e1}
  .label{margin-top:auto;display:inline-flex;align-self:flex-start;padding:8px 18px;border-radius:999px;
    background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);color:${accent};font-size:22px;font-weight:700}
  h1{margin-top:20px;font-size:64px;line-height:1.08;font-weight:800;letter-spacing:-.01em;max-width:780px}
  h1 span{display:block}
  p{margin-top:18px;font-size:26px;color:#cbd5e1;font-weight:500;max-width:760px}
  .areas{margin-top:26px;font-size:20px;color:#94a3b8;font-weight:500;display:flex;align-items:center;gap:10px}
  .areas i{color:${accent}}
  .icon{position:absolute;right:70px;top:50%;transform:translateY(-38%);width:290px;height:290px;border-radius:50%;
    display:flex;align-items:center;justify-content:center;font-size:130px;color:${accent};
    background:radial-gradient(circle, ${accent}26 0%, ${accent}0d 60%, transparent 70%);
    border:2px solid ${accent}40}
  .bar{position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(90deg,${accent},#14b8a6)}
</style></head><body>
<div class="wrap">
  <div class="brand"><img src="${BASE}/img/logo.png" alt=""><div><b>KÜÇÜKLER</b><small>MÜHENDİSLİK</small></div></div>
  <span class="label">${label}</span>
  <h1>${t}</h1>
  <p>${sub}</p>
  <div class="areas"><i class="fas fa-location-dot"></i> ${AREAS}</div>
</div>
<div class="icon"><i class="fas ${icon}"></i></div>
<div class="bar"></div>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const p of PAGES) {
    await page.setContent(html(p), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const ok = await page.evaluate(() => document.querySelector('.brand img').naturalWidth > 0);
    if (!ok) throw new Error(`Logo yüklenemedi (${BASE}/img/logo.png). Önce "npm run serve" çalıştırın.`);
    const file = path.join(OUT, p[0] + '.jpg');
    await page.screenshot({ path: file, type: 'jpeg', quality: 86 });
    console.log(`  img/og/${p[0]}.jpg`.padEnd(32), Math.round(fs.statSync(file).size / 1024) + ' KB');
  }
  await browser.close();
})().catch((e) => {
  console.error('\n✖ ' + e.message + '\n');
  process.exit(1);
});
