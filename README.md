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
- `api/bibliolab.js` — BiblioLab'ın (`bibliolab.bbasaran.net`) kullanım olaylarını yazan sunucu işlevi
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

## BiblioLab istatistikleri

BiblioLab (`bibliolab.bbasaran.net`, ayrı depo `bibliolab-tr`) olaylarını `api/bibliolab.js` üzerinden Supabase'deki `bl_olaylar` tablosuna yazar. Panelin **İstatistik > BiblioLab** sekmesi kişi, tekrar gelen kişi, analiz, işlenen kayıt, veri kaynağı ve yapay zekâ isteklerini gösterir (`api/panel.js`, `eylem: 'bibliolab'`).

- Olay türleri: `ziyaret`, `analiz`, `yz`. Alanlar: `sayfa` (rehberli/uzman), `kaynak`, `alt`, `kayit`, `basari`, `ziyaretci`, `oturum`, `cihaz`, `ulke`.
- `ziyaretci`, BiblioLab'ın `bl_z` çerezindeki rastgele numaradır (1 yıl). bbasaran.net'in kendi sayacı çerezsiz kalır.
- Uç nokta yalnızca `https://bibliolab.bbasaran.net` ve `https://borabasaran.github.io` kaynaklarından gelen isteği kabul eder. Tablo yoksa ya da ayar eksikse sessizce geçer.

Tablo, aynı Supabase projesinde bir kez şu SQL ile kurulur:

```sql
create table if not exists public.bl_olaylar (
  id bigint generated always as identity primary key,
  olusturuldu timestamptz not null default now(),
  gun date not null default (now() at time zone 'Europe/Istanbul')::date,
  tur text not null check (tur in ('ziyaret','analiz','yz')),
  sayfa text check (sayfa in ('rehberli','uzman')),
  kaynak text,
  alt text,
  kayit integer check (kayit >= 0),
  basari boolean,
  ziyaretci text,
  oturum text,
  cihaz text,
  ulke text
);
create index if not exists bl_olaylar_gun_idx on public.bl_olaylar (gun);
alter table public.bl_olaylar enable row level security;
```

RLS açık ve politika yoktur: yazma ve okuma yalnızca sunucudaki gizli anahtarla olur.

## İletişim formu

Form, Supabase'deki `iletisim_mesajlari` tablosuna yazar (yalnızca ekleme izni vardır). Gönderilen alanlar: `ad`, `eposta`, `konu`, `mesaj`.
