# Ruang Tuang

Platform kartu ucapan digital interaktif bergaya Spotify (*Our Soundtrack*) dengan 4 track pesan, lirik tersinkronisasi, 3 voucher kencan interaktif, halaman *Wrapped* otomatis, upload foto & audio MP3 langsung ke **Supabase Storage**, pembayaran **QRIS (Rp 15.000)** dengan upload bukti bayar, **Panel Admin (`#admin`)**, serta generator **Link Pendek (`#k=...`)** dan **QR Code berbentuk Love**.

## Menjalankan Lokal

```bash
npm install
npm run dev
```

Buat file `.env.local` (jangan di-commit):

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

## Deploy ke GitHub Pages

Otomatis di-build dan di-deploy lewat `.github/workflows/deploy.yml` setiap ada push ke branch `main`.
Pastikan Repository Secrets berikut sudah diatur di **Settings → Secrets and variables → Actions**:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Panel Admin

Akses `https://parulmuh10-wq.github.io/ruang-tuang/#admin` menggunakan akun Supabase Auth yang memiliki `app_metadata.role = "admin"`.
