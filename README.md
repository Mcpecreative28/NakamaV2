# Nakama

Nonton anime & donghua, baca manga/manhwa/manhua, dan ngobrol bareng kru — satu tempat.

Build ini adalah irisan produk yang langsung bisa di-deploy ke Vercel:

- Katalog 20 judul dengan cover/backdrop/halaman komik yang di-generate sebagai SVG (tanpa aset eksternal, tanpa masalah hak cipta).
- Home (spotlight, lanjut nonton, populer per tipe, update terbaru, rating tertinggi, genre).
- Browse dengan filter URL-state (tipe, genre, status, tahun, urutan) + infinite load.
- Halaman judul: metadata, rating, tab Episode/Chapter, Ulasan (lokal), Diskusi (chat), Info.
- Player hls.js: kualitas, kecepatan, PiP, fullscreen, skip, keyboard, resume, autoplay episode berikutnya. Stream demo: `test-streams.mux.dev`.
- Reader 4 mode (webtoon, single, double, double RTL), zoom, fit, kecerahan, preload 3 halaman, mode marathon, progress per halaman.
- Community chat dengan BroadcastChannel + localStorage: reaksi, reply, edit/delete 15 menit, rate limit, mention.
- i18n `id` (root) dan `en` (`/en`), CSP nonce di middleware, security headers.
- Source layer: `safeFetch` (allowlist host, blokir IP privat, redirect cap, timeout, body cap, token bucket, semaphore, circuit breaker, retry), adapter `anichin` berbasis config + extractor m3u8, unit test parser.
- Schema Drizzle lengkap untuk Phase 1+ (auth, sosial, admin, audit).

## Jalan lokal

```bash
pnpm install
pnpm dev

[![Architecture diagram of mcpecreative28/nakamav2](https://gitdiagram.com/mcpecreative28/nakamav2/diagram.png)](https://gitdiagram.com/mcpecreative28/nakamav2?utm_source=readme&utm_medium=picture)
