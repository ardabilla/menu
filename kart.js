/* Masa kartı: ortak çizim kodu (galeri ve baskı sayfası birlikte kullanır).
   Ölçüler mm. Her yüz "taşma kutusu" olarak çizilir: kesim ölçüsü + her kenarda 3 mm.
   Renk, yazı tipi ve QR yöntemi dijital menüyle (site-yayin/index.html) aynıdır. */
(function () {
'use strict';

var MENU_TEMEL = 'https://ardabilla.github.io/menu/';
var TASMA = 3;

/* en/boy: tek yüzün kesim ölçüsü. parca: baskıya giden parçanın kesim ölçüsü (çadırda açık şerit). */
var FORMATLAR = {
  cadir: {
    ad: 'Çadır kart', kisa: 'Çadır', en: 148, boy: 105, parcaEn: 148, parcaBoy: 272, arka: true, tekSayfa: true,
    olcu: 'Yüz 148 × 105 mm (A6 yatay), taban 50 mm',
    malzeme: '350 gr kuşe, mat selefon, iki pilyaj',
    cumle: 'Masada kendi durur, iki yandan da okunur.',
    a4: { yon: 'dik', sutun: 1, satir: 1 }
  },
  stand: {
    ad: 'Pleksi stand kartı', kisa: 'Stand', en: 100, boy: 150, parcaEn: 100, parcaBoy: 150, arka: true,
    olcu: '100 × 150 mm dik, standart L ya da T stand',
    malzeme: '300 gr kuşe; selefon gerekmez, pleksi korur',
    cumle: 'Fiyat ya da adres değişince yalnız içindeki kâğıt değişir.',
    a4: { yon: 'yatay', sutun: 2, satir: 1 }
  },
  sticker: {
    ad: 'Masa sticker\'ı', kisa: 'Sticker', en: 80, boy: 80, parcaEn: 80, parcaBoy: 80, arka: false, daire: true,
    olcu: 'Çap 80 mm, daire kesim',
    malzeme: 'Opak PVC, mat laminasyon; su ve bez geçirmez',
    cumle: 'Masaya yapışır; devrilmez, kaybolmaz, bezle silinir.',
    a4: { yon: 'dik', sutun: 2, satir: 3 }
  },
  cep: {
    ad: 'Cep kartı', kisa: 'Cep kartı', en: 85, boy: 55, parcaEn: 85, parcaBoy: 55, arka: true,
    olcu: '85 × 55 mm, kartvizit boyu',
    malzeme: '350 gr kuşe, mat selefon',
    cumle: 'Peçeteliğe, kasaya, paket poşetine girer; arkasında adres ve yorum kodu.',
    a4: { yon: 'dik', sutun: 2, satir: 4 }
  }
};

/* ---------- yardımcı ---------- */
function h(tag, attrs) {
  var el = document.createElement(tag), k;
  attrs = attrs || {};
  for (k in attrs) {
    if (k === 'text') el.textContent = attrs[k];
    else if (k === 'html') el.innerHTML = attrs[k];
    else if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, attrs[k]);
  }
  for (var i = 2; i < arguments.length; i++) {
    var c = arguments[i];
    if (c === null || c === undefined || c === false) continue;
    el.append(c);
  }
  return el;
}
function menuUrl(slug) { return MENU_TEMEL + '#' + slug; }
function menuAdres(slug) { return MENU_TEMEL.replace(/^https:\/\//, '') + '#' + slug; }
function mapsUrl(i) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(i.adres ? i.ad + ', ' + i.adres : i.ad); }

/* ---------- renk (dijital menüdeki hesapla aynı) ---------- */
function rgb(c) {
  var m = typeof c === 'string' && c.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  var s = m[1];
  if (s.length === 3) s = s.replace(/./g, '$&$&');
  return [0, 2, 4].map(function (i) { return parseInt(s.substr(i, 2), 16); });
}
function lum(c) {
  var f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
  return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]);
}
function oran(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
function hex(c) { return '#' + c.map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join(''); }
function enIyi(bg) { return oran([255, 255, 255], bg) >= oran([17, 17, 17], bg) ? [255, 255, 255] : [17, 17, 17]; }
function karistir(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
function okunur(fg, bgs, min) {
  var ok = function (c) { return bgs.every(function (b) { return oran(c, b) >= min; }); };
  if (ok(fg)) return fg;
  var hedef = enIyi(bgs[0]);
  for (var t = .1; t <= 1.001; t += .1) {
    var c = karistir(fg, hedef, t);
    if (ok(c)) return c;
  }
  return hedef;
}
function temaHesapla(t) {
  t = t || {};
  var v = { ana: '#1f3a5f', vurgu: '#c8963e', zemin: '#faf8f4', yazi: '#1c1b19', soluk: '#6b665e' };
  var c = {};
  Object.keys(v).forEach(function (k) { c[k] = rgb(t[k]) || rgb(v[k]); });
  var anaYazi = enIyi(c.ana);
  return {
    ana: hex(c.ana), vurgu: hex(c.vurgu), zemin: hex(c.zemin),
    yazi: hex(okunur(c.yazi, [c.zemin], 7)),       // baskıda küçük punto: ekrandan yüksek kontrast
    soluk: hex(okunur(c.soluk, [c.zemin], 4.5)),
    anaYazi: hex(anaYazi),
    anaSoluk: hex(karistir(anaYazi, c.ana, .22)),
    vurguUst: hex(enIyi(c.vurgu)),
    halka: hex(karistir(c.ana, anaYazi, .55))
  };
}

/* ---------- yazı tipi ---------- */
var SERIF = /(serif|playfair|lora|merriweather|cormorant|baskerville|abril|bodoni|crimson|garamond|fraunces|spectral|cinzel|gelasio|alegreya|marcellus)/i;
var yuklenen = {};
function fontAdi(a) { return typeof a === 'string' && /^[\w ]{2,40}$/.test(a.trim()) ? a.trim() : ''; }
function fontYukle(ad) {
  if (!ad || yuklenen[ad]) return;
  yuklenen[ad] = true;
  var fam = ad.replace(/ +/g, '+');
  var link = h('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=' + fam + ':wght@400;600;700&display=swap' });
  link.addEventListener('error', function () {
    link.remove(); // bu ailede 600/700 yoksa yalın istek
    document.head.append(h('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=' + fam + '&display=swap' }));
  }, { once: true });
  document.head.append(link);
}
function yigin(ad, baslik) {
  var yedek = baslik ? (SERIF.test(ad) && !/sans/i.test(ad) ? 'Georgia,"Times New Roman",serif' : 'system-ui,"Segoe UI",Roboto,sans-serif')
                     : 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  return ad ? '"' + ad + '",' + yedek : yedek;
}
/* İşletmenin iki ailesi yüklenince (ya da 3 sn sonra) çözülür. */
function fontHazir(i) {
  var t = i.tema || {}, adlar = [fontAdi(t.baslik_font), fontAdi(t.govde_font)].filter(Boolean);
  adlar.forEach(fontYukle);
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  var bekle = new Promise(function (r) { setTimeout(r, 3000); });
  var yuk = new Promise(function (r) {
    // stil dosyası gelmeden load() boş döner; kısa aralıkla yeniden dene
    var n = 0;
    (function dene() {
      Promise.all(adlar.map(function (a) { return document.fonts.load('700 20px "' + a + '"', 'Menü ığüşöç').catch(function () { return []; }); }))
        .then(function (s) {
          var tamam = s.every(function (x) { return x && x.length; });
          if (tamam || ++n > 12) r(); else setTimeout(dene, 200);
        });
    })();
  });
  return Promise.race([bekle, yuk]);
}

/* ---------- QR (qrcode-generator 1.4.4; 4 modül sessiz alan çizime dahil) ---------- */
function qrSvg(url, duzey) {
  try {
    if (typeof qrcode !== 'function') return '';
    var q = qrcode(0, duzey || 'M'); q.addData(url); q.make();
    var n = q.getModuleCount(), d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z';
    var w = n + 8;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + w + '" role="img" aria-label="QR kod" shape-rendering="crispEdges" data-modul="' + n + '"><rect width="' + w + '" height="' + w + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  } catch (e) { return ''; }
}
function qrKutu(url, duzey) {
  var k = h('div', { class: 'qr' }), svg = qrSvg(url, duzey);
  if (svg) k.innerHTML = svg; else { k.classList.add('bos'); k.textContent = 'QR çizilemedi'; }
  return k;
}

/* ---------- parçalar ---------- */
function harfler(ad) {
  var atla = /^(cafe|kafe|lounge|bistro|bar|restaurant|restoran|by|the|ve|de|&)$/i;
  var tum = String(ad || '').split(/\s+/).filter(Boolean);
  var k = tum.filter(function (w) { return !atla.test(w); });
  if (!k.length) k = tum;
  var up = function (s) { return s.toLocaleUpperCase('tr'); };
  if (k.length >= 2) return up(k[0].charAt(0)) + up(k[1].charAt(0));
  var w = k[0] || '?';
  return up(w.charAt(0)) + (w.length > 2 ? w.charAt(1).toLocaleLowerCase('tr') : '');
}
function sig(sinif, max, min, metin, tek) {
  return h('div', { class: sinif + (tek ? ' tek' : ''), 'data-sig': max + ',' + min }, h('span', { text: metin }));
}
function ustBolum(i, adMax, adMin, turMax) {
  var alt = [i.tur, i.semt].filter(Boolean).join(' · ');
  return [
    h('div', { class: 'panel' }),
    h('div', { class: 'mono', 'aria-hidden': 'true', text: harfler(i.ad) }),
    sig('ad pa', adMax, adMin, i.ad),
    alt ? sig('tur pa', turMax, 4.5, alt, true) : null
  ];
}
var IMZA = 'Post Atölyesi';
var CAGRI = 'Menü için okutun';
var YORUM = 'Memnun kaldıysanız Google\'da yorum bırakabilirsiniz.';
function bilgi(etiket, deger, ltr) {
  return h('div', { class: 'b' }, h('span', { class: 'bl', text: etiket }), h('span', ltr ? { class: 'bd', dir: 'ltr', text: deger } : { class: 'bd', text: deger }));
}
function ekBilgi(i, s, adresli) {
  var k = h('div', { class: 'bilgi' });
  if (s.wifiAd) k.append(bilgi('Wi-Fi', s.wifiAd, true));
  if (s.wifiAd && s.wifiSifre) k.append(bilgi('Şifre', s.wifiSifre, true));
  if (i.telefon) k.append(bilgi('Telefon', i.telefon, true));
  if (adresli && i.adres) k.append(bilgi('Adres', i.adres));
  return k;
}

/* ---------- yüzler ---------- */
function yuz(fid, taraf, i, s) {
  s = s || {};
  var F = FORMATLAR[fid], t = temaHesapla(i.tema);
  var el = h('div', { class: 'yz f-' + fid + ' ' + (taraf === 'arka' ? 'arka' : 'on') });
  var bf = fontAdi(i.tema && i.tema.baslik_font), gf = fontAdi(i.tema && i.tema.govde_font);
  var v = { ana: t.ana, vurgu: t.vurgu, zemin: t.zemin, yazi: t.yazi, soluk: t.soluk, 'ana-yazi': t.anaYazi, 'ana-soluk': t.anaSoluk, 'vurgu-ust': t.vurguUst, halka: t.halka, fb: yigin(bf, true), fg: yigin(gf, false) };
  Object.keys(v).forEach(function (k) { el.style.setProperty('--' + k, v[k]); });
  var on = taraf !== 'arka';
  var menuQr = function () { return qrKutu(menuUrl(i.slug), 'M'); };
  var yorumQr = function () { return qrKutu(mapsUrl(i), 'L'); };
  var adres = function (max) { return sig('adres', max, 3.6, menuAdres(i.slug), true); };
  var imza = h('div', { class: 'imza', text: IMZA });
  var ekle = function (a) { a.forEach(function (x) { if (x) el.append(x); }); };

  if (fid === 'stand') {
    ekle(ustBolum(i, 27, 11, 8.5));
    if (on) ekle([
      sig('cagri', 20, 12, CAGRI, true), menuQr(),
      h('div', { class: 'ipucu', text: 'Telefonunuzun kamerasını koda tutun; menü tarayıcıda açılır.' }),
      adres(6.8),
      h('div', { class: 'guven', text: 'Bu kod yalnızca menüyü açar · Açılmazsa basılı menü isteyin' }), imza
    ]);
    else ekle([
      h('div', { class: 'yorum', text: YORUM }), yorumQr(),
      h('div', { class: 'ipucu', text: 'Kodu okutun; Google Haritalar\'da işletme sayfası açılır.' }),
      ekBilgi(i, s, true), imza
    ]);
  } else if (fid === 'cadir') {
    ekle(ustBolum(i, 30, 11, 7.5));
    if (on) ekle([
      sig('cagri', 16, 10, CAGRI, true), menuQr(), adres(6),
      h('div', { class: 'guven', html: 'Bu kod yalnızca menüyü açar<br>Açılmazsa basılı menü isteyin' }), imza
    ]);
    else ekle([h('div', { class: 'yorum', text: YORUM }), yorumQr(), ekBilgi(i, s, false), imza]);
  } else if (fid === 'sticker') {
    ekle([
      sig('ad pa', 14, 6.5, i.ad), menuQr(), sig('cagri pa', 9.5, 7, CAGRI, true),
      h('div', { class: 'guven pa', text: 'Bu kod yalnızca menüyü açar' }), adres(5), imza
    ]);
    el.querySelector('.adres').classList.add('pa');
  } else if (fid === 'cep') {
    if (on) {
      ekle(ustBolum(i, 14, 6.5, 5.2));
      var a = h('div', { class: 'adres iki' });
      a.append(MENU_TEMEL.replace(/^https:\/\//, ''), h('br'), '#' + i.slug);
      ekle([menuQr(), sig('cagri', 8.5, 6, CAGRI, true), a, h('div', { class: 'guven', text: 'Bu kod yalnızca menüyü açar' })]);
    } else {
      ekle([
        h('div', { class: 'panel' }), sig('ad pa', 8, 5, i.ad, true), imza,
        yorumQr(), h('div', { class: 'ipucu', text: 'Kodu okutun; Google Haritalar açılır.' }),
        h('div', { class: 'yorum', text: YORUM }), ekBilgi(i, s, true)
      ]);
    }
  }
  el.dataset.en = F.en; el.dataset.boy = F.boy;
  return el;
}

/* Baskıya giden parça. Çadırda açık şerit: yapıştırma payı 12 + arka 105 (baş aşağı) + ön 105 + taban 50 = 272 mm. */
function parca(fid, taraf, i, s) {
  var F = FORMATLAR[fid];
  if (fid !== 'cadir') return { el: yuz(fid, taraf, i, s), en: F.parcaEn, boy: F.parcaBoy, katlar: [], daire: !!F.daire };
  var t = temaHesapla(i.tema);
  var serit = h('div', { class: 'serit' });
  serit.style.setProperty('--zemin', t.zemin); serit.style.setProperty('--soluk', t.soluk);
  var arka = h('div', { class: 'kesit k-arka' }, yuz('cadir', 'arka', i, s));
  var on = h('div', { class: 'kesit k-on' }, yuz('cadir', 'on', i, s));
  serit.append(
    h('div', { class: 'dil', text: 'Yapıştırma payı: tabanın altına' }), arka, on,
    h('div', { class: 'taban' }, h('span', { text: 'Taban · çizgilerden katlayın, payı buraya yapıştırın' }))
  );
  return { el: serit, en: F.parcaEn, boy: F.parcaBoy, katlar: [12, 117, 222], daire: false };
}

/* ---------- metni kutuya sığdır ---------- */
function sigdir(kok) {
  var liste = (kok || document).querySelectorAll('[data-sig]');
  for (var n = 0; n < liste.length; n++) {
    var el = liste[n], sp = el.firstElementChild, p = el.getAttribute('data-sig').split(',');
    var max = parseFloat(p[0]), min = parseFloat(p[1]), tek = el.classList.contains('tek');
    if (!sp || !el.clientWidth) continue;
    var b = max, tasar;
    do {
      el.style.fontSize = b + 'pt';
      tasar = tek ? sp.offsetWidth > el.clientWidth + .5
                  : (sp.offsetHeight > el.clientHeight + .5 || sp.scrollWidth > sp.clientWidth + .5);
      b -= .5;
    } while (tasar && b >= min);
  }
}

window.MasaKart = {
  FORMATLAR: FORMATLAR, TASMA: TASMA, h: h, yuz: yuz, parca: parca, sigdir: sigdir, fontHazir: fontHazir,
  temaHesapla: temaHesapla, menuUrl: menuUrl, mapsUrl: mapsUrl
};
})();
