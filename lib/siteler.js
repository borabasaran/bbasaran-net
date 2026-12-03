// İstatistiği panelde izlenen siteler. Bir site eklemek için:
//   1) buraya bir kayıt ekleyin (kimlik, ad, adresin alan adı),
//   2) o sitenin sayfalarına şu satırı ekleyin:
//      <script src="https://bbasaran.net/olcum.js" data-site="KIMLIK" defer></script>
// api/sayac.js yalnızca burada kayıtlı ve kendi alan adından gelen olayları kabul eder.
//   cerezsiz: true  gizlilik metni çerez kullanılmadığını söyleyen siteler. Betik bu sitelerde
//                   data-cerez="yok" ile yüklenir; sunucu da bu sitelerden gelen her olayı çerezsiz
//                   kaydeder (kişi yalnızca gün içinde ayırt edilir, cihaz türü tutulmaz).
//   kaynak: 'page_views'  site kendi çerezsiz sayacını aynı Supabase projesindeki page_views
//                   tablosuna yazıyor (Editörlü Kitap); panel oradan okur, betik eklenmez.
'use strict';

module.exports = [
  { kimlik: 'ilan', ad: 'İlan Radarı', alan: 'ilan.bbasaran.net', cerezsiz: true },
  { kimlik: 'kitap', ad: 'Editörlü Kitap', alan: 'kitap.bbasaran.net', cerezsiz: true, kaynak: 'page_views' },
  // Kongre'nin gizlilik metni ülkeyi saymadığı için ülke de tutulmaz.
  { kimlik: 'kongre', ad: 'Kongre', alan: 'kongre.bbasaran.net', cerezsiz: true, ulkesiz: true },
  { kimlik: 'arsi2209', ad: 'ArSi 2209', alan: 'arsi2209.bbasaran.net' },
  { kimlik: 'arsi', ad: 'Araştırma Sihirbazı', alan: 'arsi.bbasaran.net' },
  { kimlik: 'daf-asistan', ad: 'DaF Asistan', alan: 'daf-asistan.bbasaran.net' },
  { kimlik: 'puanlama', ad: 'Puanlama', alan: 'puanlama.bbasaran.net' },
  { kimlik: 'kapsayici', ad: 'Kapsayıcı Almanca 2026', alan: '4008.bbasaran.net' },
  { kimlik: 'bibliolab', ad: 'BiblioLab TR', alan: 'bibliolab.bbasaran.net' }
];
