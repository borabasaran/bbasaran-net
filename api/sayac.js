// Alt alan adı sitelerinin ortak istatistik toplayıcısı (olcum.js buraya gönderir).
// Olaylar Supabase'deki site_olaylar tablosuna yazılır. Yalnızca lib/siteler.js'de kayıtlı
// ve kendi alan adından gelen olaylar kabul edilir. 'ziyaretci' sitenin bb_z çerezindeki
// rastgele numaradır; IP adresi, e-posta ya da form içeriği saklanmaz. Gelinen adresin
// yalnızca alan adı tutulur; ülke Vercel'in istek başlığındaki iki harfli koddur.
'use strict';
var SITELER = require('../lib/siteler.js');
var CIHAZLAR = ['masaustu', 'telefon', 'tablet'];

function govde(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  try { return JSON.parse(String(req.body || '{}')); } catch (e) { return {}; }
}

function siteBul(kimlik) {
  for (var i = 0; i < SITELER.length; i++) if (SITELER[i].kimlik === kimlik) return SITELER[i];
  return null;
}

function kimlik(v) {
  var s = String(v == null ? '' : v).replace(/[^a-z0-9]/gi, '').slice(0, 24);
  return s.length >= 6 ? s : null;
}
function kod(v) {
  if (typeof v !== 'string') return null;
  var s = v.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
  return s || null;
}
function etiket(v) {
  if (typeof v !== 'string') return null;
  var s = v.replace(/[^\p{L}\p{N} +.\-:]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  return s || null;
}
function yol(v) {
  if (typeof v !== 'string' || v.charAt(0) !== '/') return null;
  return v.replace(/[^\p{L}\p{N}/._\-~]/gu, '').slice(0, 100) || '/';
}
// Gelinen adresin yalnızca alan adı; sitenin kendisinden gelişler boş sayılır.
function gelis(v, alan) {
  if (typeof v !== 'string' || !v) return null;
  try {
    var h = new URL(v.slice(0, 300)).hostname.replace(/^www\./, '');
    if (!/^[a-z0-9.-]{1,80}$/i.test(h) || h === alan) return null;
    return h;
  } catch (e) { return null; }
}

function satirKur(b, origin, ulke) {
  if (!b) return null;
  var site = siteBul(b.site);
  if (!site || origin !== 'https://' + site.alan) return null;
  var tur = kod(b.tur);
  if (!tur) return null;
  var sayi = Number(b.sayi);
  var et = etiket(b.etiket);
  return {
    site: site.kimlik,
    tur: tur,
    yol: yol(b.yol),
    gelis: tur === 'ziyaret' ? (et && /^[a-z0-9-]{1,30}$/.test(et) ? 'etiket:' + et : gelis(b.gelis, site.alan)) : null,
    ad: kod(b.ad),
    etiket: tur === 'ziyaret' ? null : et,
    sayi: b.sayi != null && Number.isFinite(sayi) && sayi >= 0 ? Math.min(Math.round(sayi), 100000000) : null,
    basari: typeof b.basari === 'boolean' ? b.basari : null,
    ziyaretci: kimlik(b.ziyaretci),
    oturum: kimlik(b.oturum),
    cihaz: CIHAZLAR.indexOf(b.cihaz) >= 0 ? b.cihaz : null,
    ulke: typeof ulke === 'string' && /^[A-Z]{2}$/.test(ulke) ? ulke : null
  };
}

function izinliKaynak(origin) {
  return !!origin && SITELER.some(function (s) { return origin === 'https://' + s.alan; });
}

function bitir(req, res, kodu) {
  var origin = req.headers.origin;
  if (izinliKaynak(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  res.statusCode = kodu;
  res.setHeader('Cache-Control', 'no-store');
  res.end();
}

async function handler(req, res) {
  if (req.method === 'OPTIONS') return bitir(req, res, izinliKaynak(req.headers.origin) ? 204 : 403);
  if (req.method !== 'POST') return bitir(req, res, 405);
  if (!izinliKaynak(req.headers.origin)) return bitir(req, res, 403);

  var url = process.env.SUPABASE_URL || '';
  var anahtar = process.env.SUPABASE_ANAHTAR || '';
  if (!url || !anahtar) return bitir(req, res, 204);

  var satir = satirKur(govde(req), req.headers.origin, req.headers['x-vercel-ip-country']);
  if (!satir) return bitir(req, res, 204);

  try {
    await fetch(url.replace(/\/+$/, '') + '/rest/v1/site_olaylar', {
      method: 'POST',
      headers: {
        'apikey': anahtar, 'Authorization': 'Bearer ' + anahtar,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify(satir),
      signal: AbortSignal.timeout(4000)
    });
  } catch (e) { /* istatistik yazılamazsa site etkilenmez */ }
  return bitir(req, res, 204);
}

module.exports = handler;
module.exports.satirKur = satirKur;
