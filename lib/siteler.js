// İstatistiği panelde izlenen siteler. Bir site eklemek için:
//   1) buraya bir kayıt ekleyin (kimlik, ad, adresin alan adı),
//   2) o sitenin sayfalarına şu satırı ekleyin:
//      <script src="https://bbasaran.net/olcum.js" data-site="KIMLIK" defer></script>
// api/sayac.js yalnızca burada kayıtlı ve kendi alan adından gelen olayları kabul eder.
// İlan Radarı, Editörlü Kitap ve Kongre bilerek listede yok: üçünün de gizlilik metni
// çerez ya da izleme aracı kullanılmadığını söylüyor.
'use strict';

module.exports = [
  { kimlik: 'arsi2209', ad: 'ArSi 2209', alan: 'arsi2209.bbasaran.net' },
  { kimlik: 'arsi', ad: 'Araştırma Sihirbazı', alan: 'arsi.bbasaran.net' },
  { kimlik: 'daf-asistan', ad: 'DaF Asistan', alan: 'daf-asistan.bbasaran.net' },
  { kimlik: 'puanlama', ad: 'Puanlama', alan: 'puanlama.bbasaran.net' },
  { kimlik: 'kapsayici', ad: 'Kapsayıcı Almanca 2026', alan: '4008.bbasaran.net' },
  { kimlik: 'bibliolab', ad: 'BiblioLab TR', alan: 'bibliolab.bbasaran.net' }
];
