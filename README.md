# LoomiNook — A Little Space for All Your Books.

Aplikasi perpustakaan digital pribadi berbasis **React 18 + Vite** dengan desain *Whimsical 3D Storybook & Paper-Cut Library*, rak buku kayu 3D, *Flip Book Reading Room* (PDF, EPUB, & pratinjau tautan), mode **Full Screen + Auto-Rotate** (Portrait/Landscape di HP), pencarian kata di dalam buku, tab **My Bookmark**, **Cloud Sync (Firebase Firestore)**, dan penyimpanan file di **Google Drive**.

## Fitur Utama
- **My Books & My Shelves (3D Wooden Bookshelves):** Tambah, edit, pindahkan ke banyak rak tanpa duplikasi, filter, dan cari buku.
- **Reading Room:** Mendukung upload lokal, Google Drive (`drive.file` & `drive.readonly`), serta pratinjau tautan e-book langsung (*iframe*) + tombol **Buka Tautan**.
- **Full Screen & Auto-Rotate:** Menyembunyikan seluruh sidebar/panel saat membaca, otomatis *Landscape* untuk *Double Page* dan *Portrait* untuk *Single Page* di HP, lengkap dengan gestur *swipe*, tombol panah keyboard, dan *Jump to Page*.
- **My Bookmark, Reading Notes, History & Insights:** Grafik *Monthly Reading Rhythm* dinamis dari aktivitas nyata, pencarian & hapus catatan, serta *Clear History*.
- **Cloud Sync & Backup:** Sinkronisasi *real-time* via Firebase Firestore (termasuk tema kertas, zoom, dan mode baca), sesi Google Drive persisten di browser, serta **Export & Import Backup JSON**.

## Cara Update di GitHub & Deploy ke Vercel

1. Ekstrak seluruh isi file ZIP ini.
2. Timpa/unggah seluruh file dan folder ke repository GitHub Anda (pada branch `main`).
3. Vercel akan otomatis mendeteksi *commit* baru dan melakukan *redeploy* (`npm run build` -> `dist`).
4. Pastikan di **Vercel -> Settings -> Environment Variables** sudah terisi:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_GOOGLE_CLIENT_ID` (opsional)
5. Setelah *deploy*, buka menu **Settings** di LoomiNook -> klik **Disconnect** (jika sebelumnya sudah terhubung) lalu **Connect Google Drive** agar izin baca baru aktif.

## Menjalankan di Komputer Lokal
```bash
npm install
npm run dev
```
