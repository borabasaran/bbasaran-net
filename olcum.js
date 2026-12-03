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
   İzlenmeme tercihi (Do Not Track) açık tarayıcılardan hiçbir şey gönderilmez. */
(function () {
  'use strict';
  var ADRES = 'https://bbasaran.net/api/sayac';
  var betik = document.currentScript;
  var SITE = betik && betik.getAttribute('data-site');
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

  function yol() { return (location.pathname || '/').slice(0, 100); }

  function gonder(tur, v) {
    v = v || {};
    var g = {
      site: SITE, tur: String(tur || ''), yol: yol(),
      ad: v.ad || null, etiket: v.etiket || null,
      sayi: typeof v.sayi === 'number' ? v.sayi : null,
      basari: typeof v.basari === 'boolean' ? v.basari : null,
      ziyaretci: ziyaretci(), oturum: oturum(), cihaz: cihaz()
    };
    if (tur === 'ziyaret') {
      g.gelis = document.referrer || null;
      try { var k = new URLSearchParams(location.search).get('k'); if (k) g.etiket = k; } catch (e) {}
    }
    var govde = JSON.stringify(g);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ADRES, new Blob([govde], { type: 'text/plain' }))) return;
    } catch (e) { /* aşağıdaki yola düşer */ }
    try { fetch(ADRES, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: govde, keepalive: true }); } catch (e) {}
  }

  window.bbOlcum = function (tur, v) { try { if (tur && tur !== 'ziyaret') gonder(tur, v); } catch (e) {} };

  // Ziyaret: her sayfa yolu için oturumda bir kez.
  try {
    var anahtar = 'bb_olcum_z_' + yol();
    if (!sessionStorage.getItem(anahtar)) { sessionStorage.setItem(anahtar, '1'); gonder('ziyaret'); }
  } catch (e) { gonder('ziyaret'); }

  for (var i = 0; i < kuyruk.length; i++) window.bbOlcum.apply(null, kuyruk[i]);
})();
