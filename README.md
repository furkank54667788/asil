# ASİL Alüminyum Cephe Sistemleri

ASİL Alüminyum için hazırlanmış kurumsal web sitesi ve ayrı yönetim paneli.
Proje; referans galerileri, teklif talep sistemi, admin mesaj kutusu, Cloudflare
D1 veritabanı ve R2 medya desteği içerir.

## Prerequisites

- Node.js `>=22.13.0`

## Quick Start

```bash
npm install
npm run dev
```

Ardından terminalde gösterilen yerel adresi açın. Ana sayfa `/`, yönetim paneli
ise `/admin` yolundadır.

## Arka Plan Medyası

Sitenin hareketli arka planı depoya dahil edilmiştir:

- `public/asil-tanitim.mp4`: tüm sayfada oynatılan arka plan videosu
- `public/project-finished-angle.jpeg`: video yüklenirken gösterilen poster
- `public/`: projelerde kullanılan diğer görseller

Bu dosyalar uzak bağlantıdan değil, doğrudan projenin `public` klasöründen
sunulduğu için projeyi GitHub'dan indiren herkes aynı arka planı görür.

## Veritabanı

Veritabanı yapısı ve migration dosyaları GitHub deposundadır:

- `db/schema.ts`: Drizzle tablo tanımları
- `db/index.ts`: D1 bağlantısı ve güvenli tablo başlangıçları
- `drizzle/`: SQL migration geçmişi
- `.openai/hosting.json`: `DB` ve `MEDIA` binding tanımları

Canlı müşteri mesajları ve yönetim panelinden yüklenen medya dosyaları Git
deposuna yazılmaz; bunlar güvenli biçimde Cloudflare D1 ve R2 üzerinde tutulur.
Projeyi yeni bir Cloudflare ortamında yayınlarken migration dosyaları kullanılarak
boş veritabanı yapısı oluşturulur.

## Useful Commands

- `npm run dev`: start local development
- `npm run build`: verify the vinext build output
- `npm test`: build and run rendered HTML checks
- `npm run db:generate`: generate Drizzle migrations after schema changes
