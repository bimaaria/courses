# Katalog Kursus Interaktif: Go & Flutter

Kumpulan kursus interaktif berbasis HTML statis berbahasa Indonesia untuk engineer web.

Alamat publik setelah GitHub Pages aktif: https://bimaaria.github.io/courses/

## Daftar Kursus

1. `go-for-ts-express-course.html` - Go untuk Engineer TypeScript & Express (10 modul Phase 1, 20 soal checkpoint, perbandingan kode, dan lab simulasi).
2. `flutter-for-nextjs-course.html` - Flutter untuk Engineer Next.js (6 modul praktik dalam 11 slide interaktif, kamus 13 istilah, sandbox layout, dan mini kuis).

Halaman navigasi utama berada di `index.html` dan seluruh tautan memakai path relatif agar berjalan normal di subpath GitHub Pages (`/courses/`).

## Preview Lokal

Jalankan server statis dari root folder ini, lalu buka alamat lokal di browser:

```powershell
npx --yes serve .
```

## Deploy ke GitHub Pages

1. Push seluruh file ke branch `main`.
2. Buka **Settings > Pages** pada repositori `bimaaria/courses`.
3. Pada bagian **Build and deployment**, pilih **Source: GitHub Actions**.
4. Workflow `.github/workflows/deploy-pages.yml` akan otomatis mempublikasikan isi folder ke GitHub Pages.
