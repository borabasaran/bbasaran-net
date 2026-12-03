// bbasaran.net sayfa üreticisi
// index.html içindeki <!-- AD:BASLA --> ... <!-- AD:BITTI --> işaretli blokları
// data/site.json, data/yayinlar.json ve data/guncel.json içeriğinden yeniden üretir.
// Aylık güncelleyici (scripts/guncelle.mjs), elle üretim (scripts/uret.mjs)
// ve içerik paneli aynı modülü kullanır; sayfa hep aynı biçimde üretilir.

var KITAP_URL = 'https://kitap.bbasaran.net';

// HTML kaçışı: var olan varlıklara (&amp; gibi) dokunmaz.
function kacis(s) {
  return String(s == null ? '' : s)
    .replace(/&(?![a-zA-Z#0-9]+;)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function nitelik(s) {
  return kacis(s).replace(/"/g, '&quot;');
}

// Nitelik içine hazır HTML yazmak için tam kaçış (var olan varlıklar da kaçırılır;
// tarayıcı niteliği okurken aynen geri çözer).
function nitelikTam(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function iki(n) { return ('0' + n).slice(-2); }

// Metindeki [yazı](https://adres) biçimini bağlantıya çevirir; metnin geri kalanı kaçırılır.
// Yalnızca http ve https adresleri bağlantı olur.
function baglantili(s) {
  return kacis(s).replace(/\[([^\[\]]+)\]\((https?:\/\/[^\s()"<>]+)\)/g, function (m, yazi, adres) {
    return '<a href="' + adres + '" target="_blank" rel="noopener">' + yazi + '</a>';
  });
}

/* ---------- kapak ---------- */
// Kapakta tanıtım cümlesinin altında numaralı tek bir kısayol satırı durur.
// Dış adresler yeni sekmede açılır ve ↗ ile işaretlenir; site içi adresler (/...) aynı sekmede.
// Eski bilgi kutuları (k.bilgiler) veride ve panelde durur, kapakta gösterilmez.
function kisayollar(k) {
  var l = (k.kisayollar || []).filter(function (x) {
    return String(x.etiket || '').trim() && /^(https:\/\/[^\s"'<>]+|\/[^\s"'<>]*)$/i.test(String(x.baglanti || '').trim());
  });
  if (!l.length) return '';
  var ogeler = l.map(function (x, i) {
    var adres = String(x.baglanti).trim();
    var dis = adres.charAt(0) !== '/';
    return '        <li><a href="' + nitelik(adres) + '"' + (dis ? ' target="_blank" rel="noopener"' : '') + '>'
      + '<span class="no">' + iki(i + 1) + '</span> ' + kacis(String(x.etiket).trim())
      + (dis ? '\u00a0<span class="ok" aria-hidden="true">↗</span>' : '') + '</a></li>';
  });
  return '\n\n    <nav class="kisayol" aria-label="Kısayollar">\n'
    + '      <p class="kisayol-k">Kısayollar</p>\n'
    + '      <ol>\n' + ogeler.join('\n') + '\n      </ol>\n'
    + '    </nav>';
}

function kapak(k) {
  return '    <p class="tagline" style="max-width:48ch"><b>' + kacis(k.unvan) + '</b><br>' + kacis(k.tanitim) + '</p>'
    + kisayollar(k);
}

/* ---------- kapaktaki araç kutuları ---------- */
// Okunabilirlik ölçer sayfada sabittir. Bağlantılı en az bir araç varsa yanında
// tek bir Atölye kutusu çıkar; araçların kendisi Atölye sayfasında sıralanır.
function bagliAraclar(k) {
  return (k.araclar || []).filter(function (x) { return String(x.baglanti || '').trim(); });
}

function araclar(k) {
  /* Kapakta araçlar tek tek sıralanmaz: tek ve geniş bir Atölye kutusu bütün
     araçlara açılır. Araç sayısı arttıkça kapak büyümez. */
  var hepsi = bagliAraclar(k);
  if (!hepsi.length) return '';
  var adlar = hepsi.map(function (x) { return kacis(x.etiket); }).join(' · ');
  return '      <a class="probe arac-link arac-atolye" href="#atolye">\n'
    + '        <p class="probe-top">Atölye · ' + iki(hepsi.length) + ' araç</p>\n'
    + '        <p class="arac-baslik">Bütün araçlar, tanıtımlar ve canlı deneyler</p>\n'
    + '        <p class="arac-adlar">' + adlar + '</p>\n'
    + '        <span class="arac-git">Atölyeye gir <span class="ok" aria-hidden="true">→</span></span>\n'
    + '      </a>';
}

/* ---------- hakkımda ---------- */
function hakkinda(h) {
  var p = (h.paragraflar || []).map(function (m, i) {
    return '    <p class="lede' + (i ? ' muted' : '') + ' reveal" style="--i:' + (i + 1) + '">' + kacis(m) + '</p>';
  });
  return ['    <h2 class="mask">' + kacis(h.baslik) + '</h2>'].concat(p).join('\n');
}

/* ---------- araştırma ---------- */
function arastirma(a) {
  var alanlar = (a.alanlar || []).map(function (x, i) {
    return '      <div class="field reveal" style="--i:' + i + '">\n'
      + '        <h3>' + kacis(x.baslik) + '</h3>\n'
      + '        <p>' + kacis(x.metin) + '</p>\n'
      + '      </div>';
  });
  return '    <h2 class="mask">' + kacis(a.baslik) + '</h2>\n'
    + '    <div class="grid two">\n'
    + alanlar.join('\n') + '\n'
    + '    </div>';
}

/* ---------- çalışmalar ---------- */
// Çalışmalar, Atölye'yle aynı kart yığınıyla gösterilir (atolye/atolye.js).
// Kartlar tarayıcıda çizilir; sayfadaki <noscript> listesi JavaScript'siz
// okuyucular ve arama motorları için aynı içeriği taşır.
var CALISMA_KATEGORI = [['tubitak', 'TÜBİTAK'], ['bap', 'BAP'], ['diger', 'Diğer projeler']];

function calismaKategorisi(k) {
  return CALISMA_KATEGORI.some(function (x) { return x[0] === k.kategori; }) ? k.kategori : 'diger';
}

function calismalar(c) {
  var kartlar = (c.kartlar || []).filter(function (k) { return String(k.baslik || '').trim(); });
  var liste = kartlar.map(function (k, i) {
    var bag = k.baglanti
      ? '\n          <a class="card-git" href="' + nitelik(k.baglanti) + '">' + kacis(k.baglantiMetni || 'Aç') + ' <span aria-hidden="true">→</span></a>'
      : '';
    var etiket = k.etiket ? '\n          <span class="chip">' + kacis(k.etiket) + '</span>' : '';
    return '        <article class="card">\n'
      + '          <p class="no">' + iki(i + 1) + '</p>\n'
      + '          <h3>' + kacis(k.baslik) + '</h3>\n'
      + '          <p>' + kacis(k.metin) + '</p>' + bag + etiket + '\n'
      + '        </article>';
  });
  var kullanilan = {};
  kartlar.forEach(function (k) { kullanilan[calismaKategorisi(k)] = true; });
  var sekmeler = ['          <button type="button" role="tab" data-kategori="hepsi" aria-selected="true">Tümü</button>'].concat(
    CALISMA_KATEGORI.filter(function (x) { return kullanilan[x[0]]; }).map(function (x) {
      return '          <button type="button" role="tab" data-kategori="' + x[0] + '" aria-selected="false">' + x[1] + '</button>';
    }));
  return '    <h2 class="mask">' + kacis(c.baslik) + '</h2>\n'
    + '    <div class="at-ana" id="calismalarKok">\n'
    + '      <div class="at-arac-cubugu">\n'
    + '        <span class="at-rozet">Çalışmalar <b id="clRozet">' + iki(kartlar.length) + '</b></span>\n'
    + '        <label class="at-ara">\n'
    + '          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="7" r="5"></circle><path d="M11 11l3.5 3.5"></path></svg>\n'
    + '          <span class="sr-only">Çalışma ara</span>\n'
    + '          <input id="clAra" type="search" placeholder="Bir proje ya da sistem ara…" autocomplete="off">\n'
    + '        </label>\n'
    + '        <div class="at-sekme" role="tablist" aria-label="Görünüm">\n'
    + '          <button type="button" role="tab" data-gorunum="akis" aria-selected="true">Akış</button>\n'
    + '          <button type="button" role="tab" data-gorunum="yakin" aria-selected="false">Yakından</button>\n'
    + '          <button type="button" role="tab" data-gorunum="izgara" aria-selected="false">Izgara</button>\n'
    + '        </div>\n'
    + '      </div>\n'
    + '      <div class="at-sahne" id="clSahne" aria-live="polite">\n'
    + '        <p class="at-yukleniyor">Çalışmalar hazırlanıyor…</p>\n'
    + '        <noscript>\n'
    + '      <div class="cl-yedek">\n'
    + liste.join('\n') + '\n'
    + '      </div>\n'
    + '        </noscript>\n'
    + '      </div>\n'
    + '      <div class="at-alt-cubuk">\n'
    + '        <div class="at-sekme" role="tablist" aria-label="Destek türü">\n'
    + sekmeler.join('\n') + '\n'
    + '        </div>\n'
    + '        <div class="at-gezinme">\n'
    + '          <button type="button" class="at-ok" id="clOnceki" aria-label="Önceki çalışma">←</button>\n'
    + '          <span class="at-sayac" id="clSayac">00 / ' + iki(kartlar.length) + '</span>\n'
    + '          <button type="button" class="at-ok" id="clSonraki" aria-label="Sonraki çalışma">→</button>\n'
    + '        </div>\n'
    + '      </div>\n'
    + '    </div>';
}

/* ---------- yöntem ---------- */
// Madde metninde [[terim]] yazımı vurgulu terim (sk-kod) olarak gösterilir.
function vurgula(s) {
  return kacis(s).replace(/\[\[([\s\S]+?)\]\]/g, '<span class="sk-kod">$1</span>');
}

function yontem(y) {
  var sekmeler = (y.sekmeler || []).slice(0, 4);
  var radyo = sekmeler.map(function (s, i) {
    return '      <input type="radio" name="sekme" id="sk' + (i + 1) + '"' + (i ? '' : ' checked') + '>';
  });
  var etiketler = sekmeler.map(function (s, i) {
    return '        <label for="sk' + (i + 1) + '">' + kacis(s.ad) + '</label>';
  });
  var paneller = sekmeler.map(function (s, i) {
    var maddeler = (s.maddeler || []).map(function (m) {
      return '          <li>\n'
        + '            <span class="sk-t">' + kacis(m.baslik) + '</span>\n'
        + '            <span class="sk-d">' + vurgula(m.metin) + '</span>\n'
        + '          </li>';
    });
    return '      <div class="sk-panel" data-p="' + (i + 1) + '">\n'
      + '        <ul>\n'
      + maddeler.join('\n') + '\n'
      + '        </ul>\n'
      + '      </div>';
  });
  return '    <h2 class="mask">' + kacis(y.baslik) + '</h2>\n'
    + '\n'
    + '    <div class="sekmeler reveal" style="--i:1">\n'
    + radyo.join('\n') + '\n'
    + '\n'
    + '      <div class="sk-liste">\n'
    + etiketler.join('\n') + '\n'
    + '      </div>\n'
    + '\n'
    + paneller.join('\n\n') + '\n'
    + '    </div>';
}

/* ---------- yayınlar ---------- */
// DOI varsa başlık doi.org adresine, yoksa girilen bağlantıya gider.
function yayinAdresi(k) {
  var doi = String(k.doi || '').trim();
  if (doi) return 'https://doi.org/' + doi.split('/').map(function (p, i) { return i ? encodeURIComponent(p).replace(/%2F/g, '/') : p; }).join('/');
  var b = String(k.baglanti || '').trim();
  return /^https:\/\//i.test(b) ? b : '';
}

function yayinSatiri(k) {
  var adres = yayinAdresi(k);
  var doi = String(k.doi || '').trim();
  var yazar = k.yazarlar ? kacis(k.yazarlar) + ' · ' : '';
  var kaynak = k.kaynak ? '<em>' + kacis(k.kaynak) + '</em>' : '';
  var ayrinti = k.ayrinti ? ', ' + kacis(k.ayrinti) : '';
  var dizin = k.dizin
    ? '<span class="idx' + (k.dizin === 'SSCI' ? ' ssci' : '') + '">' + kacis(k.dizin) + '</span>'
    : '';
  var git = '';
  var baslik = kacis(k.baslik);
  if (adres) {
    var ac = ' href="' + nitelik(adres) + '" target="_blank" rel="noopener"';
    baslik = '<a class="pub-git"' + ac + '>' + baslik + '</a>';
    git = '<a class="pub-adres"' + ac + ' aria-label="' + (doi ? 'DOI: ' + nitelik(doi) : 'Yayının bağlantısı') + ' (yeni sekmede açılır)">'
      + (doi ? 'DOI <span class="pub-doi">' + kacis(doi) + '</span>' : 'Bağlantı') + ' <span aria-hidden="true">↗</span></a>';
  }
  return '        <li class="reveal">\n'
    + '          <span class="yr">' + k.yil + '</span>\n'
    + '          <div>\n'
    + '            <p class="pub-t">' + baslik + '</p>\n'
    + '            <p class="pub-m">' + yazar + kaynak + ayrinti + dizin + git + '</p>\n'
    + '          </div>\n'
    + '        </li>';
}

function yayinGrubu(baslik, liste) {
  var sirali = (liste || []).slice().sort(function (a, b) { return b.yil - a.yil; });
  return '    <div class="pubgroup">\n'
    + '      <h3>' + baslik + ' <span class="count">' + sirali.length + '</span></h3>\n'
    + '      <ol class="pubs">\n'
    + sirali.map(yayinSatiri).join('\n') + '\n'
    + '      </ol>\n'
    + '    </div>';
}

function yayinlar(y) {
  return yayinGrubu('Makaleler', y.makaleler) + '\n\n' + yayinGrubu('Kitap bölümleri', y.bolumler);
}

/* ---------- güncel çağrı bandı ---------- */
function bant(guncel) {
  var kitap = guncel && guncel.kitap;
  if (!kitap) return '';
  var metin = '<b>' + kacis(kitap) + '</b> · Kitap bölümü çağrısı · '
    + 'Ayrıntılar ve başvuru için tıklayın <span class="ok">→</span> &nbsp;&nbsp;·&nbsp;&nbsp; ';
  return '  <a class="bant" href="' + KITAP_URL + '">\n'
    + '    <span class="bant-et">Güncel çağrı</span>\n'
    + '    <span class="bant-akis">\n'
    + '      <span>' + metin + '</span>\n'
    + '      <span aria-hidden="true">' + metin + '</span>\n'
    + '    </span>\n'
    + '  </a>';
}

/* ---------- iletişim ---------- */
function iletisim(i) {
  return '    <h2 class="mask">' + kacis(i.baslik) + '</h2>\n'
    + '    <p class="lede muted reveal" style="--i:1">' + kacis(i.aciklama) + '</p>';
}

function konular(i) {
  return (i.konular || []).map(function (k) { return '          <option>' + kacis(k) + '</option>'; }).join('\n');
}

function bilgiler(i) {
  return (i.bilgiler || []).map(function (b) {
    return '      <div><dt>' + kacis(b.baslik) + '</dt><dd>' + baglantili(b.deger) + '</dd></div>';
  }).join('\n');
}

/* ---------- blok değiştirme ---------- */
function blokDegistir(html, ad, icerik) {
  var bas = '<!-- ' + ad + ':BASLA -->';
  var son = '<!-- ' + ad + ':BITTI -->';
  var i = html.indexOf(bas);
  var j = html.indexOf(son);
  if (i < 0 || j < 0 || j < i) throw new Error('İşaret bulunamadı: ' + ad);
  return html.slice(0, i + bas.length) + '\n' + icerik + '\n' + html.slice(j);
}

// Tüm blokları verilerden yeniden üretir. Eksik veri olan blok olduğu gibi kalır.
function sayfayiUret(html, veri) {
  var s = veri.site;
  if (s) {
    html = blokDegistir(html, 'KAPAK', kapak(s.kapak || {}));
    html = blokDegistir(html, 'ARACLAR', araclar(s.kapak || {}));
    html = blokDegistir(html, 'HAKKINDA', hakkinda(s.hakkinda || {}));
    html = blokDegistir(html, 'ARASTIRMA', arastirma(s.arastirma || {}));
    html = blokDegistir(html, 'CALISMALAR', calismalar(s.calismalar || {}));
    html = blokDegistir(html, 'YONTEM', yontem(s.yontem || {}));
    html = blokDegistir(html, 'YAYINNOTU', '    <p class="pubnote reveal">' + kacis((s.yayinlar || {}).not) + '</p>');
    html = blokDegistir(html, 'ILETISIM', iletisim(s.iletisim || {}));
    html = blokDegistir(html, 'KONULAR', konular(s.iletisim || {}));
    html = blokDegistir(html, 'BILGILER', bilgiler(s.iletisim || {}));
  }
  if (veri.yayinlar) html = blokDegistir(html, 'YAYINLAR', yayinlar(veri.yayinlar));
  if (veri.guncel) html = blokDegistir(html, 'GUNCEL', bant(veri.guncel));
  return html;
}

/* ---------- DOI önerileri (panel) ---------- */
// OpenAlex kayıtlarını listedeki DOI'si boş yayınlarla eşleştirir. Hiçbir şeyi
// kendisi değiştirmez; panel öneriyi gösterir, onay kullanıcıdadır.
function doiYalin(d) {
  return String(d || '').trim().replace(/^doi:\s*/i, '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
}

// Büyük/küçük harf, Türkçe I/ı/İ ve şapka, çengel gibi işaretler karşılaştırmayı bozmasın diye sadeleştirir
function sade(s) {
  return String(s || '').replace(/&[a-z]+;/gi, ' ').replace(/[İIı]/g, 'i').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
}

function baslikAnahtari(s) {
  return sade(s).replace(/[^0-9a-z]+/g, '');
}

function sozcukKumesi(s) {
  var k = {};
  sade(s).split(/[^0-9a-z]+/).forEach(function (w) { if (w.length >= 4) k[w] = true; });
  return k;
}

// 1: başlık aynı; 0,6 ile 0,99 arası: sözcüklerin çoğu ortak ve yıl en çok bir farklı; 0: eşleşme yok
function benzerlik(yayin, kayit) {
  if (baslikAnahtari(yayin.baslik) && baslikAnahtari(yayin.baslik) === baslikAnahtari(kayit.baslik)) return 1;
  if (Math.abs((Number(yayin.yil) || 0) - (Number(kayit.yil) || 0)) > 1) return 0;
  var a = sozcukKumesi(yayin.baslik), b = sozcukKumesi(kayit.baslik);
  var ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length < 3 || kb.length < 3) return 0;
  var ortak = ka.filter(function (w) { return b[w]; }).length;
  var oran = ortak / (ka.length + kb.length - ortak);
  return oran >= 0.6 ? Math.min(oran, 0.99) : 0;
}

function doiOnerileri(yayin, kayitlar) {
  var kullanilan = {};
  var gruplar = ['makaleler', 'bolumler'];
  gruplar.forEach(function (g) { (yayin[g] || []).forEach(function (k) { var d = doiYalin(k.doi); if (d) kullanilan[d.toLowerCase()] = true; }); });
  var adaylar = [];
  gruplar.forEach(function (g) {
    (yayin[g] || []).forEach(function (k) {
      if (doiYalin(k.doi)) return;
      (kayitlar || []).forEach(function (r) {
        var d = doiYalin(r.doi);
        if (!d || kullanilan[d.toLowerCase()]) return;
        var p = benzerlik(k, r);
        if (p) adaylar.push({ grup: g, oge: k, baslik: k.baslik, yil: k.yil, doi: d, kaynakBaslik: r.baslik, kaynak: r.kaynak || '', puan: p, kesin: p === 1 });
      });
    });
  });
  // en güçlü eşleşmeden başlayarak her yayına ve her DOI'ye en çok bir öneri
  adaylar.sort(function (x, y) { return y.puan - x.puan; });
  var yayinVar = [], doiVar = {}, sonuc = [];
  adaylar.forEach(function (o) {
    if (yayinVar.indexOf(o.oge) >= 0 || doiVar[o.doi.toLowerCase()]) return;
    yayinVar.push(o.oge); doiVar[o.doi.toLowerCase()] = true; sonuc.push(o);
  });
  return sonuc;
}

var api = {
  kacis: kacis,
  doiOnerileri: doiOnerileri,
  doiYalin: doiYalin,
  baglantili: baglantili,
  blokDegistir: blokDegistir,
  sayfayiUret: sayfayiUret,
  yayinlar: yayinlar,
  bant: bant,
  KITAP_URL: KITAP_URL
};

// Node'da modül olarak, tarayıcıda (panel önizlemesi) window.Sayfa olarak kullanılır.
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else if (typeof window !== 'undefined') window.Sayfa = api;
