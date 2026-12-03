/* bbasaran.net ortak ölçüm betiği: alt alan adı sitelerinin kullanım istatistiği.
   Kullanım (sitenin sayfalarına bir satır):
     <script src="https://bbasaran.net/olcum.js" data-site="KIMLIK" defer></script>
   Siteye özel olaylar için:
     window.bbOlcum('analiz', { ad: 'konu', etiket: 'OpenAlex', sayi: 120, basari: true })
   Betik yüklenmeden önce çağrılabilmesi için sayfa şu satırı da içerebilir:
     window.bbOlcum = window.bbOlcum || function () { (window.bbOlcumKuyruk = window.bbOlcumKuyruk || []).push(arguments); };
   Gönderilenler: sitenin kimliği, sayfa yolu (sorgusuz), gelinen alan adı, olay adı ve
   etiketi, bir sayı, cihaz türü ve bu sitede tarayıcıyı tanıyan rastgele bir numara
   (bb_z çerezi, 1 yıl, yalnızca o alan adında). IP, e-posta ya da form içeriği gönderilmez.
   İzlenmeme tercihi (Do Not Track) açık tarayıcılardan hiçbir şey gönderilmez.
   Çerezsiz kip (gizlilik metni çerez kullanılmadığını söyleyen siteler için):
     <script src="https://bbasaran.net/olcum.js" data-site="KIMLIK" data-cerez="yok" defer></script>
   Bu kipte tarayıcıya hiçbir şey yazılmaz (çerez, localStorage, sessionStorage yok), cihaz türü
   gönderilmez; sunucu kişiyi yalnızca o gün içinde ayırt eden, geri çevrilemeyen bir değer üretir.
   data-haric="/verwaltung,/admin": bu yollarla başlayan sayfalar sayılmaz.
   Sayfa yolundaki kimlik ve erişim kodu gibi uzun parçalar ":id" olarak gönderilir. */
(function () {
  'use strict';
  var ADRES = 'https://bbasaran.net/api/sayac';
  var betik = document.currentScript;
  var SITE = betik && betik.getAttribute('data-site');
  var CEREZSIZ = !!betik && betik.getAttribute('data-cerez') === 'yok';
  var HARIC = ((betik && betik.getAttribute('data-haric')) || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  var kuyruk = window.bbOlcumKuyruk || [];
  window.bbOlcum = function () {};
  if (!SITE) return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

  function rastgele(n) {
    var s = '';
    try {
      var b = new Uint8Array(n);
      crypto.getRandomValues(b);
      for (var i = 0; i < n; i++) s += (b[i] % 36).toString(36);
    } catch (e) {
      while (s.length < n) s += Math.random().toString(36).slice(2);
    }
    return s.slice(0, n);
  }

  var ziyaretciNo = '';
  function ziyaretci() {
    if (CEREZSIZ) return null;
    if (ziyaretciNo) return ziyaretciNo;
    var m = document.cookie.match(/(?:^|;\s*)(?:bb_z|bl_z)=([a-z0-9]{8,24})/);
    ziyaretciNo = m ? m[1] : rastgele(16);
    try {
      document.cookie = 'bb_z=' + ziyaretciNo + '; Max-Age=31536000; Path=/; SameSite=Lax' +
        (location.protocol === 'https:' ? '; Secure' : '');
    } catch (e) { /* çerez yazılamazsa numara bu sayfa için geçerli kalır */ }
    return ziyaretciNo;
  }

  var oturumNo = '';
  function oturum() {
    if (CEREZSIZ) return null;
    if (oturumNo) return oturumNo;
    try {
      oturumNo = sessionStorage.getItem('bb_olcum_oturum') || '';
      if (!oturumNo) { oturumNo = rastgele(10); sessionStorage.setItem('bb_olcum_oturum', oturumNo); }
    } catch (e) { oturumNo = rastgele(10); }
    return oturumNo;
  }

  function cihaz() {
    var w = Math.min(window.screen ? screen.width : 9999, window.innerWidth || 9999);
    if (/iPad|Tablet/i.test(navigator.userAgent) || (w >= 600 && w < 1024 && 'ontouchstart' in window)) return 'tablet';
    return w < 600 ? 'telefon' : 'masaustu';
  }

  // Kimlik, kod ve erişim anahtarı gibi uzun ya da sayısal parçalar gizlenir.
  function yol() {
    return (location.pathname || '/').split('/').map(function (p) {
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p)) return ':id';
      if (/^\d{3,}$/.test(p)) return ':id';
      if (p.length >= 16 && /\d/.test(p) && /^[A-Za-z0-9_\-.=]+$/.test(p)) return ':id';
      return p;
    }).join('/').slice(0, 100);
  }
  function haric() {
    var p = location.pathname || '/';
    return HARIC.some(function (h) { return p === h || p.indexOf(h.replace(/\/$/, '') + '/') === 0; });
  }

  function gonder(tur, v) {
    v = v || {};
    var g = {
      site: SITE, tur: String(tur || ''), yol: yol(),
      ad: v.ad || null, etiket: v.etiket || null,
      sayi: typeof v.sayi === 'number' ? v.sayi : null,
      basari: typeof v.basari === 'boolean' ? v.basari : null,
      ziyaretci: ziyaretci(), oturum: oturum(), cihaz: CEREZSIZ ? null : cihaz(),
      cerezsiz: CEREZSIZ || undefined
    };
    if (tur === 'ziyaret') {
      if (v.ilk) g.gelis = document.referrer || null; else g.ic = true;
      try { var k = new URLSearchParams(location.search).get('k'); if (k) g.etiket = k; } catch (e) {}
    }
    var govde = JSON.stringify(g);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ADRES, new Blob([govde], { type: 'text/plain' }))) return;
    } catch (e) { /* aşağıdaki yola düşer */ }
    try { fetch(ADRES, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: govde, keepalive: true }); } catch (e) {}
  }

  window.bbOlcum = function (tur, v) { try { if (tur && tur !== 'ziyaret' && !haric()) gonder(tur, v); } catch (e) {} };

  // Ziyaret: her sayfa yolu için bir kez (çerezli kipte oturum boyunca, çerezsiz kipte sayfa açık kaldıkça).
  // Tek sayfalık uygulamalarda adres değiştikçe yeni yol da sayılır; gelinen site yalnızca ilk girişte gönderilir.
  var sayilan = {};
  var ilkGiris = true;
  function ziyaret() {
    if (haric()) return;
    var y = yol();
    if (sayilan[y]) return;
    sayilan[y] = 1;
    if (!CEREZSIZ) {
      try {
        var anahtar = 'bb_olcum_z_' + y;
        if (sessionStorage.getItem(anahtar)) return;
        sessionStorage.setItem(anahtar, '1');
      } catch (e) { /* depolama yoksa yalnızca bu sayfa için sayılır */ }
    }
    gonder('ziyaret', { ilk: ilkGiris });
    ilkGiris = false;
  }
  ziyaret();
  ['pushState', 'replaceState'].forEach(function (ad) {
    var asil = history[ad];
    if (typeof asil !== 'function') return;
    history[ad] = function () { var r = asil.apply(this, arguments); setTimeout(ziyaret, 0); return r; };
  });
  window.addEventListener('popstate', function () { setTimeout(ziyaret, 0); });

  for (var i = 0; i < kuyruk.length; i++) window.bbOlcum.apply(null, kuyruk[i]);
})();
