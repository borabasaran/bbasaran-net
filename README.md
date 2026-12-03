# bbasaran.net

Doç. Dr. Bora Başaran'ın kişisel akademik sitesi.

## Yapı

Statik site, derleme adımı yok:

- `index.html` — sayfanın tamamı; içerik blokları `<!-- AD:BASLA -->` ile `<!-- AD:BITTI -->` işaretleri arasındadır
- `data/site.json` — kapak, kapaktaki araç kutuları, hakkımda, araştırma, çalışmalar, yöntem, iletişim metinleri
- `data/yayinlar.json` — makaleler ve kitap bölümleri
- `data/guncel.json` — güncel kitap çağrısı bandı
- `data/aday.json` — OpenAlex'te bulunan, henüz listede olmayan yayın adayları (siteye yansımaz)
- `lib/sayfa.js` — işaretli blokları verilerden üreten ortak modül
- `styles.css`, `cover.css`, `sekme.css`, `kitap.css` — biçim
- `app.js` — kapak, kitap kurgusu, okunabilirlik ölçer, form, ziyaret sayacı
- `araclar.js` — kapaktaki bilgi ve araç satırlarını ikişerli kutulara böler, okları yönetir
- `api/olay.js` — ziyaret istatistiklerini yazan sunucu işlevi
- `atolye/` — Atölye sayfası (`bbasaran.net/atolye/`): araçların akış, yakından ve ızgara görünümleri
- `api/atolye.js` — Atölye'deki ilgi çubukları için son yedi günün araç tıklama toplamları
- `olcum.js` — alt alan adı sitelerinin yüklediği ortak ölçüm betiği
- `api/sayac.js` — `olcum.js`'in gönderdiği olayları yazan sunucu işlevi
- `lib/siteler.js` — istatistiği izlenen alt alan adı siteleri
- `scripts/guncelle.mjs` — aylık güncelleyici
- `scripts/uret.mjs` — sayfayı verilerden elle yeniden üretir
- `robots.txt`, `sitemap.xml` — arama motorları için; panel ve API dizine alınmaz

## İçeriği değiştirmek

Metinler `data/` altındaki JSON dosyalarındadır. İşaretli blokların içini elle düzenlemeyin; bir sonraki üretimde verilerden yeniden yazılır.

```
node scripts/uret.mjs   # index.html'i verilerden yeniden üretir
npm test                # index.html ile verilerin uyumunu denetler
```

Kapağın en üst satırında Retro Artikel Avcısı sola yaslı durur; altında Okunabilirlik ölçer solda, yanında tek ve geniş Atölye kutusu durur (ölçer ve oyun sabittir, veriden gelmez). Tanıtım cümlesinin altında numaralı bir kısayol satırı (`kapak.kisayollar`: `etiket`, `baglanti`, en fazla 6) durur; dış bağlantılar yeni sekmede açılır ve ↗ ile işaretlenir, telefonda satır yana kaydırılır. Eski bilgi kutuları (`kapak.bilgiler`) veride ve panelde durur, kapakta gösterilmez. Kaç kutu eklenirse eklensin kapağın yüksekliği değişmez. Kutu başlıkları kapakta tek satırdır.

Yöntem maddelerinde `[[terim]]` yazımı vurgulu terim olarak gösterilir. Çalışma kartına `baglanti` eklenirse kartta bir bağlantı görünür; `renk` alanı `yesil` ya da `sari` olabilir.

## Atölye

Atölye, ana sayfada kapaktan sonraki ilk sayfadır; aynı içerik `bbasaran.net/atolye/` adresinde tek başına da açılır. Araçlar panelin **Atölye** sekmesindeki "Atölye araçları" listesinden (`kapak.araclar`) okunur; sayı sınırı yoktur, bağlantısı boş olan araç gösterilmez. Kapakta araçlar tek tek sıralanmaz; okunabilirlik ölçerin yanındaki tek Atölye kutusu araç sayısını ve adlarını kendiliğinden gösterir. Kapaktaki sözcük alanında bir sözcüğe tıklamak, sözcüğün geldiği bölümü açar (Atölye aracından gelen sözcük o aracı yakından açar). Her araç kaydında şu alanlar da vardır:

- `kategori`: `ogrenci`, `arastirma` ya da `etkinlik`
- `aciklama`: Atölye'deki künyede görünen bir iki cümle (boşsa başlık kullanılır)
- `cizim`: kartın üstündeki küçük hareketli çizim (`tez`, `arsi`, `daf`, `yontem`, `biblio`, `ilan`, `takvim`, `kitap`, `halka`)
- `durum`: `yapim` ise "yapım aşamasında" olarak gösterilir
- `deney`: `daf` (düzeye göre örnek diyalog) ya da `arsi2209` (örnek sokratik akış); boşsa tanıtım gösterilir

Bir araca doğrudan bağlantı `bbasaran.net/atolye/#tez-atlasi` biçimindedir. İlgi çubukları, kapaktan ve Atölye'den o araca yapılan tıklamaların son yedi günlük toplamıdır; hiç tıklama yoksa çubuk gösterilmez.

## İçerik paneli

`bbasaran.net/panel` adresindeki panelden tüm metinler tarayıcıdan düzenlenebilir. Panel kaydettiğinde `data/` altındaki dosyaları ve `index.html`'i tek bir commit olarak `main` dalına yazar; Vercel siteyi bir iki dakika içinde günceller. Yayın adayları Yayınlar sekmesinde görünür: "ekle" ile listeye alınır, "Yok say" ile bir daha önerilmez. Her yayına `doi` ya da `baglanti` girilebilir; girilen yayının başlığı tıklanabilir olur, DOI varsa doi.org adresine gider. Adaydan eklenen yayının DOI'si kendiliğinden gelir. Yayınlar sekmesindeki "DOI önerileri" kartı, OpenAlex'teki kayıtları DOI'si boş yayınlarla başlıktan eşleştirir; öneriler onaylanınca eklenir. **İstatistik** sekmesi ziyaret sayılarını gösterir.

- `panel/index.html` — panel arayüzü
- `api/panel.js` — şifreyi denetleyen, GitHub'a yazan ve istatistik özetini okuyan sunucu işlevi

Vercel ortam değişkenleri (Settings → Environment Variables):

- `PANEL_SIFRESI` — panelin giriş şifresi
- `GITHUB_TOKEN` — yalnızca bu depoya, yalnızca Contents okuma/yazma izni olan ince ayarlı (fine-grained) token
- `GITHUB_REPO` (isteğe bağlı, varsayılan `borabasaran/bbasaran-net`), `GITHUB_BRANCH` (isteğe bağlı, varsayılan `main`)
- `SUPABASE_URL` ve `SUPABASE_ANAHTAR` — istatistik için (aşağıya bakın)

Aynı anda iki yerden düzenleme yapılırsa ikinci kayıt reddedilir ve panel yeniden yüklemeyi önerir; böylece kimse ötekinin değişikliğini ezmez.

## Yayın

Vercel `main` dalını izler. Her commit siteyi otomatik günceller.

## Aylık güncelleme

`.github/workflows/guncelle.yml` her ayın 1'inde çalışır. Actions sekmesinden elle de tetiklenebilir.

Görev iki iş yapar:

1. **Tam otomatik:** `kitap.bbasaran.net` sayfasından güncel kitap başlığını alır, menünün altındaki şeride yazar.
2. **Onaya bırakır:** OpenAlex'te bulunup `data/yayinlar.json` içinde görünmeyen kayıtları `data/aday.json` dosyasına yazar. **Siteye yansımaz.** `yoksayilanlar` listesindeki başlıklar aday olarak yeniden önerilmez.

OpenAlex aynı çalışmanın çeviri başlıklı kaydını ayrı bir yayın gibi döndürebildiği için otomatik ekleme kapatılmıştır. Gerçekten yeni olanları doğru künyesiyle `data/yayinlar.json` içine taşıyın.

## Ziyaret istatistikleri

Sayfa, Supabase'deki `bb_olaylar` tablosuna dört tür olay yazar: `ziyaret`, `bolum` (açılan bölüm), `tiklama` (kapak araçları, kitap bandı, çalışma kartları, dış bağlantılar) ve `olcer` (okunabilirlik ölçerin kullanılması). Panelin **İstatistik** sekmesi bu sayıları gösterir.

- Çerez, IP adresi ve kalıcı ziyaretçi kimliği tutulmaz. `oturum` alanı sekme kapanınca silinen rastgele bir sayıdır.
- Tarayıcısında izlenmeme tercihi (Do Not Track) açık olan ziyaretçiden hiçbir olay gönderilmez.
- Ülke bilgisi yalnızca Vercel'in istek başlığındaki iki harfli koddur.
- Tabloda RLS açık ve politika yoktur: yazma ve okuma yalnızca sunucudaki gizli anahtarla olur.
- `api/olay.js` olayları yazar; panel özetleri Supabase'deki `bb_ozet(p_gun)` fonksiyonundan tek çağrıda okur. Ham satırlar panele gitmez.

Gereken Vercel ortam değişkenleri: `SUPABASE_URL` ve `SUPABASE_ANAHTAR` (Supabase gizli anahtarı). Bunlar tanımlı değilse sayaç sessizce devre dışı kalır, site normal çalışır.

## Alt alan adı sitelerinin istatistikleri

Alt alan adı siteleri ortak `olcum.js` betiğini yükler; betik olayları `api/sayac.js` üzerinden Supabase'deki `site_olaylar` tablosuna yazar. Panelin **İstatistik > Sitelerim** sekmesi her siteyi bir satırda gösterir: kişi, ziyaret, olay ve son hareket. Panele bu tarayıcıdan son bakıştan beri hareket gelen sitelerin yanında turuncu bir nokta ve "yeni" sayısı çıkar; üst menüdeki İstatistik sekmesinde de kaç sitede yeni hareket olduğu görünür. Bir siteye tıklayınca ayrıntısı açılır (özet, günlük kişi, olaylar, etiketler, nereden gelindi, sayfalar, son hareketler) ve işaret silinir. Son bakışlar paneli açan tarayıcının `localStorage`'ında tutulur.

Bir site eklemek:

1. `lib/siteler.js` listesine kayıt ekleyin (`kimlik`, `ad`, `alan`).
2. Sitenin sayfalarına şu satırı ekleyin:

```html
<script src="https://bbasaran.net/olcum.js" data-site="KIMLIK" defer></script>
```

Ziyaretler kendiliğinden sayılır (her sayfa yolu için oturumda bir kez). Siteye özel olaylar için `window.bbOlcum('tur', { ad, etiket, sayi, basari })` çağrılır; betikten önce çağrılabilmesi için sayfaya şu satır eklenebilir:

```html
<script>window.bbOlcum=window.bbOlcum||function(){(window.bbOlcumKuyruk=window.bbOlcumKuyruk||[]).push(arguments);};</script>
```

Gizlilik metni çerez kullanılmadığını söyleyen sitelerde betik `data-cerez="yok"` ile yüklenir ve `lib/siteler.js`'de `cerezsiz: true` yazılır: tarayıcıya hiçbir şey yazılmaz, cihaz türü ve oturum tutulmaz; sunucu kişiyi IP adresi, tarayıcı kimliği, gün ve gizli değerden üretilen, geri çevrilemeyen ve ertesi gün değişen bir değerle yalnızca gün içinde ayırt eder (gizli değer: `SAYAC_SIRRI`, yoksa `SUPABASE_ANAHTAR`). İlan Radarı ve Kongre böyle sayılır. Editörlü Kitap kendi çerezsiz sayacını aynı projedeki `page_views` tablosuna yazar; panel onu doğrudan okur (`kaynak: 'page_views'`). `data-haric="/verwaltung"` verilen yollar sayılmaz; tek sayfalık uygulamalarda adres değiştikçe yeni yol da sayılır. Sayfa yolundaki kimlik, kod ve erişim anahtarı gibi uzun parçalar `:id` olarak gönderilir. Robotlar sayılmaz.

Sitenin bir içerik güvenlik politikası (CSP) varsa `script-src` için `https://bbasaran.net`, `connect-src` için `https://bbasaran.net` eklenmelidir.

- Alanlar: `site`, `tur` (`ziyaret` ya da siteye özel), `yol` (sorgusuz sayfa yolu), `gelis` (gelinen alan adı ya da `etiket:x`), `ad`, `etiket`, `sayi`, `basari`, `ziyaretci`, `oturum`, `cihaz`, `ulke`.
- `ziyaretci`, her sitenin kendi alan adındaki `bb_z` çerezinde tutulan rastgele numaradır (1 yıl). Siteler arasında paylaşılmaz. bbasaran.net'in kendi sayacı çerezsiz kalır.
- `api/sayac.js` yalnızca `lib/siteler.js`'de kayıtlı ve kendi alan adından gelen olayı kabul eder. Tablo yoksa ya da ayar eksikse sessizce geçer.

Tablo, aynı Supabase projesinde bir kez şu SQL ile kurulur:

```sql
create table if not exists public.site_olaylar (
  id bigint generated always as identity primary key,
  olusturuldu timestamptz not null default now(),
  gun date not null default (now() at time zone 'Europe/Istanbul')::date,
  site text not null,
  tur text not null,
  yol text, gelis text, ad text, etiket text,
  sayi integer check (sayi >= 0),
  basari boolean, ziyaretci text, oturum text, cihaz text, ulke text
);
create index if not exists site_olaylar_site_gun_idx on public.site_olaylar (site, gun);
create index if not exists site_olaylar_gun_idx on public.site_olaylar (gun);
alter table public.site_olaylar enable row level security;
```

RLS açık ve politika yoktur: yazma ve okuma yalnızca sunucudaki gizli anahtarla olur.

## İletişim formu

Form, Supabase'deki `iletisim_mesajlari` tablosuna yazar (yalnızca ekleme izni vardır). Gönderilen alanlar: `ad`, `eposta`, `konu`, `mesaj`.
