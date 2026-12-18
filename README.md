# Studio Desain KSPM GI UNIDAYAN

Editor kartu pengurus Galeri Investasi UNIDAYAN. Semua aset tersedia di repositori ini. Situs berjalan di browser tanpa backend, API key, atau instalasi paket.

## Membuat kartu

1. Isi nama lengkap dan jabatan. Teks panjang akan menyesuaikan ruang di kartu.
2. Pilih atau seret foto JPG, PNG, atau WebP. Geser foto di pratinjau dan atur zoom. Gunakan PNG transparan agar warna latar pilihan terlihat di belakang orang.
3. Unduh PNG berukuran 2.000 × 3.400 piksel atau cetak satu kartu. Untuk ukuran 50 × 85 mm, gunakan skala 100% dan matikan header serta footer browser.
4. Tekan **Anggota baru** setelah menyimpan kartu sebelumnya.

Foto, nama, dan jabatan diproses di perangkat. Halaman tidak menyimpan data anggota setelah dimuat ulang. File PNG yang diunduh perlu disimpan sendiri.

## Menjalankan di komputer

Dari direktori repositori, jalankan perintah berikut.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Buka [localhost](http://127.0.0.1:8000/). Semua jalur aset relatif sehingga aplikasi juga bisa disajikan dari subdirektori.

## Hosting statis

- **GitHub Pages** — Buka Settings → Pages → Deploy from a branch. Pilih cabang main dengan folder /(root), lalu Save.
- **Vercel** — Impor repositori, pilih preset Other, gunakan direktori utama dan kosongkan Build Command.

## Pemeliharaan

- `index.html` dan `style.css` mengatur antarmuka desktop dan seluler.
- `app.js` menangani foto, pergeseran, zoom, pencetakan, dan ekspor.
- `card.js` menggambar nama, jabatan, dan foto di kanvas.
- `assets/kartu.webp` memuat bingkai dengan area transparan untuk foto 3:4. Akun yang tercetak adalah Instagram @kspm_gi_unidayan dan TikTok @kspm_unidayan.
- Font Montserrat disertakan dengan lisensi [SIL Open Font License](assets/OFL.txt).

Jangan masukkan foto maupun data pribadi anggota ke repositori publik.
