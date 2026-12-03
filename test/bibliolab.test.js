const test = require('node:test');
const assert = require('node:assert');
const { biblioDerle } = require('../api/panel.js');
const { satirKur } = require('../api/bibliolab.js');

test('BiblioLab olayları kişi, tekrar gelen, kaynak ve YZ olarak özetlenir', () => {
  const o = [
    { olusturuldu: '2026-12-01T08:00:00Z', gun: '2026-12-01', tur: 'ziyaret', sayfa: 'rehberli', ziyaretci: 'aaaaaaaa' },
    { olusturuldu: '2026-12-01T08:05:00Z', gun: '2026-12-01', tur: 'analiz', sayfa: 'rehberli', alt: 'konu', kaynak: 'OpenAlex', kayit: 120, ziyaretci: 'aaaaaaaa' },
    { olusturuldu: '2026-12-01T08:06:00Z', gun: '2026-12-01', tur: 'yz', sayfa: 'rehberli', alt: 'yorum', kaynak: 'Kendi anahtarı', basari: false, ziyaretci: 'aaaaaaaa' },
    { olusturuldu: '2026-12-02T09:00:00Z', gun: '2026-12-02', tur: 'ziyaret', sayfa: 'rehberli', ziyaretci: 'bbbbbbbb' },
    { olusturuldu: '2026-12-02T09:10:00Z', gun: '2026-12-02', tur: 'analiz', sayfa: 'rehberli', alt: 'dosya', kaynak: 'TR Dizin', kayit: 40, ziyaretci: 'bbbbbbbb' },
    { olusturuldu: '2026-12-03T10:00:00Z', gun: '2026-12-03', tur: 'analiz', sayfa: 'uzman', alt: 'openalex', kaynak: 'OpenAlex', kayit: 30, ziyaretci: 'aaaaaaaa' }
  ];
  const d = biblioDerle(o, '2026-12-01', 3);
  assert.deepStrictEqual(d.toplam, { kisi: 2, tekrar_gelen: 1, ziyaret: 2, analiz: 3, analiz_yapan: 2, kayit: 190, yz: 1, yz_hata: 1, yz_isteyen: 1 });
  assert.strictEqual(d.gunluk.length, 3);
  assert.deepStrictEqual(d.kaynaklar.map(x => [x.ad, x.analiz, x.kisi, x.kayit]), [['OpenAlex', 2, 1, 150], ['TR Dizin', 1, 1, 40]]);
  assert.strictEqual(d.analizler[0].kisi, 'K1');
  assert.strictEqual(d.analizler[0].tekrar, true);
  assert.strictEqual(d.analizler[1].kisi, 'K2');
  assert.strictEqual(d.yz[0].hata, 1);
});

test('toplayıcı yalnızca tanınan alanları ve biçimleri kabul eder', () => {
  assert.strictEqual(satirKur({ tur: 'bilinmeyen' }), null);
  const s = satirKur({ tur: 'analiz', sayfa: 'rehberli', kaynak: 'TR Dizin + Scopus CSV<script>', alt: 'Konu!', kayit: -5,
    ziyaretci: 'ab12cd34ef56', oturum: 'x', cihaz: 'buzdolabi', basari: 'evet' }, 'TR');
  assert.deepStrictEqual(s, { tur: 'analiz', sayfa: 'rehberli', kaynak: 'TR Dizin + Scopus CSVscript', alt: 'konu', kayit: null,
    basari: null, ziyaretci: 'ab12cd34ef56', oturum: null, cihaz: null, ulke: 'TR' });
});
