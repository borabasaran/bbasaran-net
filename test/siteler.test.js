const test = require('node:test');
const assert = require('node:assert');
const { siteDerle, sitelerOzet } = require('../api/panel.js');
const { satirKur } = require('../api/sayac.js');

const o = [
  { site: 'bibliolab', olusturuldu: '2026-12-01T08:00:00Z', gun: '2026-12-01', tur: 'ziyaret', yol: '/', gelis: 'google.com', ziyaretci: 'aaaaaaaa' },
  { site: 'bibliolab', olusturuldu: '2026-12-01T08:05:00Z', gun: '2026-12-01', tur: 'analiz', ad: 'konu', etiket: 'OpenAlex', sayi: 120, ziyaretci: 'aaaaaaaa' },
  { site: 'bibliolab', olusturuldu: '2026-12-01T08:06:00Z', gun: '2026-12-01', tur: 'yz', ad: 'yorum', etiket: 'Kendi anahtarı', basari: false, ziyaretci: 'aaaaaaaa' },
  { site: 'bibliolab', olusturuldu: '2026-12-02T09:00:00Z', gun: '2026-12-02', tur: 'ziyaret', yol: '/uzman.html', ziyaretci: 'bbbbbbbb' },
  { site: 'bibliolab', olusturuldu: '2026-12-03T10:00:00Z', gun: '2026-12-03', tur: 'analiz', ad: 'openalex', etiket: 'OpenAlex', sayi: 30, ziyaretci: 'aaaaaaaa' },
  { site: 'puanlama', olusturuldu: '2026-12-03T11:00:00Z', gun: '2026-12-03', tur: 'ziyaret', yol: '/', ziyaretci: 'cccccccc' }
];

test('site ayrıntısı kişi, tekrar gelen, olay ve etiket olarak özetlenir', () => {
  const d = siteDerle(o.filter(x => x.site === 'bibliolab'), '2026-12-01', 3);
  assert.deepStrictEqual(d.toplam, { kisi: 2, tekrar_gelen: 1, ziyaret: 2, olay: 3, olay_yapan: 1, sayi: 150, hata: 1 });
  assert.strictEqual(d.gunluk.length, 3);
  assert.deepStrictEqual(d.olaylar.map(x => [x.tur, x.ad, x.n]), [['analiz', 'konu', 1], ['yz', 'yorum', 1], ['analiz', 'openalex', 1]]);
  assert.deepStrictEqual(d.etiketler[0], { tur: 'analiz', etiket: 'OpenAlex', n: 2, sayi: 150, kisi: 1 });
  assert.deepStrictEqual(d.gelisler.map(x => x.ad).sort(), ['doğrudan', 'google.com']);
  assert.strictEqual(d.hareketler[0].kisi, 'K1');
  assert.strictEqual(d.hareketler[0].tekrar, true);
});

test('site listesi son bakıştan sonraki hareketleri sayar', () => {
  const s = sitelerOzet(o, { bibliolab: '2026-12-02T00:00:00Z', puanlama: '2026-12-03T12:00:00Z' });
  const b = s.find(x => x.kimlik === 'bibliolab');
  const i = s.find(x => x.kimlik === 'puanlama');
  assert.deepStrictEqual([b.kisi, b.ziyaret, b.olay, b.yeni, b.yeniOlay], [2, 2, 3, 2, 1]);
  assert.deepStrictEqual([i.kisi, i.yeni], [1, 0]);
  assert.strictEqual(s.find(x => x.kimlik === 'arsi').son, null);
});

test('toplayıcı yalnızca kayıtlı siteyi kendi alan adından kabul eder', () => {
  assert.strictEqual(satirKur({ site: 'puanlama', tur: 'ziyaret' }, 'https://arsi.bbasaran.net'), null);
  assert.strictEqual(satirKur({ site: 'yok', tur: 'ziyaret' }, 'https://yok.bbasaran.net'), null);
  const z = satirKur({ site: 'puanlama', tur: 'ziyaret', yol: '/yonetim.html?x=1', gelis: 'https://www.google.com/search?q=a', ziyaretci: 'ab12cd34ef56', cihaz: 'telefon' }, 'https://puanlama.bbasaran.net', 'TR');
  assert.deepStrictEqual(z, { site: 'puanlama', tur: 'ziyaret', yol: '/yonetim.htmlx1', gelis: 'google.com', ad: null, etiket: null, sayi: null,
    basari: null, ziyaretci: 'ab12cd34ef56', oturum: null, cihaz: 'telefon', ulke: 'TR' });
  const k = satirKur({ site: 'puanlama', tur: 'ziyaret', gelis: 'https://puanlama.bbasaran.net/x', etiket: 'whatsapp' }, 'https://puanlama.bbasaran.net');
  assert.strictEqual(k.gelis, 'etiket:whatsapp');
  const a = satirKur({ site: 'bibliolab', tur: 'Analiz', ad: 'Konu!', etiket: 'TR Dizin + Scopus CSV<b>', sayi: -1, basari: 'evet' }, 'https://bibliolab.bbasaran.net');
  assert.deepStrictEqual([a.tur, a.ad, a.etiket, a.sayi, a.basari], ['analiz', 'konu', 'TR Dizin + Scopus CSVb', null, null]);
});

test('çerezsiz sitede kişi günlük değerle ayrılır; cihaz, oturum ve çerez numarası tutulmaz', () => {
  const istek = { ip: '1.2.3.4', tarayici: 'Mozilla/5.0', sir: 'gizli', simdi: Date.parse('2026-12-03T10:00:00Z') };
  const a = satirKur({ site: 'kongre', tur: 'ziyaret', yol: '/', ziyaretci: 'ab12cd34ef56', oturum: 'qwerty12', cihaz: 'telefon' }, 'https://kongre.bbasaran.net', 'DE', istek);
  assert.match(a.ziyaretci, /^g[0-9a-f]{20}$/);
  assert.deepStrictEqual([a.oturum, a.cihaz, a.ulke], [null, null, null]);
  const ayniGun = satirKur({ site: 'kongre', tur: 'ziyaret' }, 'https://kongre.bbasaran.net', 'DE', { ...istek, simdi: istek.simdi + 3600000 });
  const ertesiGun = satirKur({ site: 'kongre', tur: 'ziyaret' }, 'https://kongre.bbasaran.net', 'DE', { ...istek, simdi: istek.simdi + 86400000 });
  assert.strictEqual(ayniGun.ziyaretci, a.ziyaretci);
  assert.notStrictEqual(ertesiGun.ziyaretci, a.ziyaretci);
  assert.strictEqual(satirKur({ site: 'kongre', tur: 'ziyaret', ic: true }, 'https://kongre.bbasaran.net').gelis, 'site içi');
  // kendi sayacı olan site betikten olay kabul etmez
  assert.strictEqual(satirKur({ site: 'kitap', tur: 'ziyaret' }, 'https://kitap.bbasaran.net'), null);
});
