# LoomiNook — A Little Space for All Your Books.

Aplikasi perpustakaan digital pribadi berbasis **React 18 + Vite** dengan desain *Whimsical 3D Storybook & Paper-Cut Library*, rak buku kayu 3D, *Flip Book Reading Room* (PDF, EPUB, & pratinjau tautan), mode **Full Screen + Auto-Rotate** (Portrait/Landscape di HP), **Book Details & 5-Star Rating**, **Reading Focus Timer & Streak**, pencarian kata di dalam buku, **My Bookmark**, **Reading Notes (Export Markdown)**, **Cloud Sync (Firebase Firestore)**, dan penyimpanan file di **Google Drive**.

## Fitur Utama
- **My Books & My Shelves (3D Wooden Bookshelves):** Tambah (termasuk *Drag & Drop* PDF/EPUB dengan ekstraksi otomatis judul, penulis, jumlah halaman & sampul halaman 1 PDF), edit, pindahkan ke banyak rak tanpa duplikasi, filter + tombol *Reset Filters*, dan cari buku.
- **Book Details, Rating & Review:** Klik judul buku atau menu **Details** untuk melihat sinopsis, penerbit, tahun terbit, rak, tag klik-filter, rating 1–5 bintang, ulasan pribadi, serta pembaruan cepat status & progres halaman.
- **Reading Room & Focus Timer:** Mendukung upload lokal, Google Drive (`drive.file` & `drive.readonly`), serta pratinjau tautan e-book (*iframe*) + tombol **Buka Tautan**. Lengkap dengan *Reading Focus Timer*, tema kertas (Light/Sepia/Dark) yang diterapkan penuh pada PDF/EPUB/Sample, *Full Screen + Auto-Rotate*, gestur *swipe*, pintasan keyboard (`←/→`, `F`, `B`), dan *Jump to Page*.
- **My Bookmark, Reading Notes, History & Insights:** Label kustom bookmark, edit catatan langsung & **Export Notes (.md)**, *Reading Streak*, total waktu baca fokus, grafik *Monthly Reading Rhythm*, serta distribusi koleksi per kategori.
- **Cloud Sync, Profile & Backup:** Sinkronisasi *real-time* aman via Firebase Firestore (menunggu hidrasi awal sebelum menulis + *debounce*), profil nama pembaca, sesi Google Drive persisten, indikator & pembersihan cache lokal, serta **Export & Import Backup JSON**.

## Cara Update di GitHub & Deploy ke Vercel

1. Push/unggah seluruh file dan folder ke repository GitHub Anda (pada branch `main`).
2. Vercel akan otomatis mendeteksi *commit* baru dan melakukan *redeploy* (`npm run build` -> `dist`).
3. Pastikan di **Vercel -> Settings -> Environment Variables** sudah terisi:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_GOOGLE_CLIENT_ID` (opsional)
4. Setelah *deploy*, buka menu **Settings** di LoomiNook -> klik **Disconnect** (jika sebelumnya sudah terhubung) lalu **Connect Google Drive** agar izin baca baru aktif.

## Menjalankan di Komputer Lokal
```bash
npm install
npm run dev
```
