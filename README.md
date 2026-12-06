# LoomiNook — A Little Space for All Your Books.

Aplikasi perpustakaan digital pribadi berbasis **React + Vite** dengan desain *Whimsical 3D Storybook & Paper-Cut Library*, rak buku kayu 3D, *Flip Book Reading Room* (PDF & EPUB), pencarian kata di dalam buku, tab **My Bookmark**, **Cloud Sync (Firebase Firestore)**, dan penyimpanan file di **Google Drive**.

## Cara Upload ke GitHub & Deploy ke Vercel / Netlify

1. Ekstrak file ZIP ini.
2. Buat repository baru di GitHub (misalnya `loominook`).
3. Upload seluruh isi folder `loominook-react` ke repository GitHub tersebut (atau via Git):
   ```bash
   git init
   git add .
   git commit -m "Initial commit LoomiNook React"
   git branch -M main
   git remote add origin https://github.com/USERNAME/loominook.git
   git push -u origin main
   ```
4. Hubungkan repository GitHub Anda ke **Vercel** atau **Netlify**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Setelah mendapatkan alamat domain (contoh: `https://loominook.vercel.app`), buka **Google Cloud Console → Clients → LoomiNook Web → Authorized JavaScript origins**, lalu tambahkan alamat domain tersebut agar tombol **Connect Google Drive** di menu *Settings* berjalan lancar tanpa error `origin_mismatch`.

## Menjalankan di Komputer Lokal
```bash
npm install
npm run dev
```

## Mengaktifkan Cloud Sync Lintas Perangkat (Opsional)
1. Salin `.env.example` menjadi `.env`.
2. Isi variabel `VITE_FIREBASE_*` dengan konfigurasi dari Firebase Console (Firestore Database).
3. Jika deploy di Vercel/Netlify, tambahkan variabel `VITE_FIREBASE_*` yang sama pada menu **Environment Variables**.
