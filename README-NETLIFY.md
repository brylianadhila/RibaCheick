# RibaCheck — Paket deployment Netlify

Paket ini mengubah tampilan Flask/Jinja2 yang ada di folder `templates/` menjadi halaman statis saat proses build Netlify. Pemeriksaan transaksi dijalankan di browser menggunakan JavaScript; tidak memerlukan server Flask yang berjalan.

## Isi dan hal yang dipertahankan
- Halaman Beranda, Cek Transaksi, Landasan Syariah, Edukasi, Panduan, dan Tentang.
- Struktur konten dan teks dari source ZIP yang diberikan.
- CSS, warna, tipografi, layout responsif, kartu, navigasi, dan footer dari `static/style.css`.
- Formulir pemeriksaan dan halaman hasil dengan indikator rule-based yang dipindahkan ke `static/app.js`.
- Data formulir diproses di browser dan disimpan sementara di sessionStorage; tidak dikirim ke server.

## Deploy ke Netlify melalui GitHub
1. Ekstrak ZIP ini.
2. Buat repository GitHub baru.
3. Unggah **isi folder `RibaCheck-Netlify`** ke root repository (pastikan `netlify.toml`, `build_static.py`, `requirements-netlify.txt`, dan folder `templates/` berada di root).
4. Di Netlify pilih **Add new project** → **Import an existing project** → GitHub → pilih repository.
5. Build settings akan dibaca dari `netlify.toml`:
   - Build command: `pip install -r requirements-netlify.txt && python build_static.py`
   - Publish directory: `dist`
6. Klik Deploy.

## Uji setelah deploy
- Buka halaman utama.
- Buka setiap tautan navigasi.
- Isi formulir dengan data uji dan pastikan halaman hasil muncul.
- Uji tombol “Periksa transaksi lain”.
- Coba juga tampilan di ponsel.

## Catatan penting
- Paket ini dibuat berdasarkan source ZIP `RibaCheck-diselaraskan-dengan-proposal.zip`, bukan hasil pengunduhan live dari PythonAnywhere. Akses langsung ke alamat live tidak berhasil diverifikasi saat penyusunan. Karena itu, kesamaan dengan versi live yang mungkin telah berubah tidak dapat dijamin.
- Backend Flask diganti dengan pemrosesan JavaScript di browser agar dapat berjalan pada hosting statis Netlify. Logika pemeriksaan dipindahkan dari `analyzer.py`; uji kembali skenario transaksi sebelum digunakan.
- Data pemeriksaan disimpan hanya sementara di sessionStorage browser dan tidak disimpan ke database/server. Menghapus data sesi browser dapat menghapus hasil.
- Ini merupakan alat edukasi dan identifikasi awal, bukan fatwa atau penetapan hukum. Verifikasi isi syariah dan aturan dengan pihak yang kompeten sebelum penggunaan publik.
- File `app.py`, `analyzer.py`, `Procfile`, dan `render.yaml` dari proyek asal disertakan sebagai referensi, tetapi tidak dijalankan oleh Netlify dalam konfigurasi ini.
