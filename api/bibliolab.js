// BiblioLab (bibliolab.bbasaran.net) kullanım istatistiği toplayıcı.
// Tarayıcıdan gelen olayları Supabase'deki bl_olaylar tablosuna yazar.
// 'ziyaretci' BiblioLab'ın bl_z çerezindeki rastgele numaradır (aynı tarayıcının tekrar
// gelişini sayar); IP adresi, e-posta, sorgu metni ya da yayın verisi saklanmaz.
// Ülke bilgisi Vercel'in istek başlığındaki iki harfli koddur.

var IZINLI = ['https://bibliolab.bbasaran.net', 'https://borabasaran.github.io'];
var TURLER = ['ziyaret', 'analiz', 'yz'];
var SAYFALAR = ['rehberli', 'uzman'];
var CIHAZLAR = ['masaustu', 'telefon', 'tablet'];

function govde(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  try { return JSON.parse(String(req.body || '{}')); } catch (e) { return {}; }
}

function kaynakIzinli(req) {
  var origin = req.headers.origin;
  if (!origin) return true;
  return IZINLI.indexOf(origin) >= 0;
}

function kimlik(v, en) {
  var s = String(v == null ? '' : v).replace(/[^a-z0-9]/gi, '').slice(0, en);
  return s.length >= 6 ? s : null;
}

// Kaynak adı: "OpenAlex", "TR Dizin + Scopus CSV" gibi kısa adlar.
function kaynakAdi(v) {
  if (typeof v !== 'string') return null;
  var s = v.replace(/[^\p{L}\p{N} +.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  return s || null;
}

function altTur(v) {
  if (typeof v !== 'string') return null;
  var s = v.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
  return s || null;
}

function satirKur(b, ulke) {
  if (!b || TURLER.indexOf(b.tur) < 0) return null;
  var kayit = Number(b.kayit);
  return {
    tur: b.tur,
    sayfa: SAYFALAR.indexOf(b.sayfa) >= 0 ? b.sayfa : null,
    kaynak: kaynakAdi(b.kaynak),
    alt: altTur(b.alt),
    kayit: Number.isFinite(kayit) && kayit >= 0 ? Math.min(Math.round(kayit), 1000000) : null,
    basari: typeof b.basari === 'boolean' ? b.basari : null,
    ziyaretci: kimlik(b.ziyaretci, 24),
    oturum: kimlik(b.oturum, 24),
    cihaz: CIHAZLAR.indexOf(b.cihaz) >= 0 ? b.cihaz : null,
    ulke: typeof ulke === 'string' && /^[A-Z]{2}$/.test(ulke) ? ulke : null
  };
}

function bitir(req, res, kod) {
  var origin = req.headers.origin;
  if (origin && IZINLI.indexOf(origin) >= 0) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  res.statusCode = kod;
  res.setHeader('Cache-Control', 'no-store');
  res.end();
}

async function handler(req, res) {
  if (req.method === 'OPTIONS') return bitir(req, res, kaynakIzinli(req) ? 204 : 403);
  if (req.method !== 'POST') return bitir(req, res, 405);
  if (!kaynakIzinli(req)) return bitir(req, res, 403);

  var url = process.env.SUPABASE_URL || '';
  var anahtar = process.env.SUPABASE_ANAHTAR || '';
  // Ayarlar yoksa sessizce geçilir; BiblioLab çalışmaya devam eder.
  if (!url || !anahtar) return bitir(req, res, 204);

  var satir = satirKur(govde(req), req.headers['x-vercel-ip-country']);
  if (!satir) return bitir(req, res, 204);

  try {
    await fetch(url.replace(/\/+$/, '') + '/rest/v1/bl_olaylar', {
      method: 'POST',
      headers: {
        'apikey': anahtar,
        'Authorization': 'Bearer ' + anahtar,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(satir),
      signal: AbortSignal.timeout(4000)
    });
  } catch (e) { /* istatistik yazılamazsa BiblioLab etkilenmez */ }

  return bitir(req, res, 204);
}

module.exports = handler;
module.exports.satirKur = satirKur;
