# KSPM Creative Studio · GI UNIDAYAN

[Buka studio](https://arfinstar22.github.io/desain-kspm/) · [Editor ID Card](https://arfinstar22.github.io/desain-kspm/id-card.html)

Aplikasi statis untuk satu kepengurusan aktif. GitHub Pages menggunakan cabang `main` dan folder `/ (root)`. Semua aset bawaan dan skrip disertakan di repositori. Tidak ada proses build.

## Cara pakai

- **ID Card** — Isi nama dan jabatan, lalu masukkan foto JPG, PNG atau WebP. Geser foto dan atur zoom. Unduh PNG 2.000 × 3.400 piksel atau cetak pada skala 100% tanpa header dan footer untuk kartu 50 × 85 mm. Bingkai asli memuat Instagram @kspm_gi_unidayan dan TikTok @kspm_unidayan.
- **Pengurus** — Tambahkan satu orang atau impor XLSX/CSV. Unduh contoh CSV dari dialog impor. Gunakan kolom Nama, Jabatan, Divisi, NPM, Prodi, Foto. Pilih foto bersama-sama dan cocokkan lewat nama berkas. Untuk kartu satuan, klik ID Card di samping nama pengurus. Untuk satu tim, pilih ID Card massal lalu ZIP per PNG atau cetak 9 kartu per A4.
- **Kegiatan** — Simpan judul, tema, tempat, tanggal, pemateri dan tautan pendaftaran. Klik Buat desain pada kegiatan untuk menggunakan isian yang sama di beberapa desain. Periksa kembali jika data kegiatan berubah karena draf menyimpan salinan.
- **Sertifikat** — Atur nomor awal, peran, nama penandatangan dan tema. Untuk cetak massal, unggah XLSX/CSV dengan kolom Nama dan Peran. Periksa daftar, lalu unduh ZIP berisi PDF terpisah atau satu PDF gabungan. Gunakan lembar pertama, header pada baris pertama dan maksimal 300 baris data per proses. Pecah menjadi beberapa berkas untuk perangkat dengan memori kecil.
- **Spanduk** — Pilih ukuran atau isi ukuran sendiri dalam cm. Utamakan SVG untuk cetak besar. Teks dan ornamen berbentuk vektor, sedangkan foto dan logo mengikuti resolusi sumber. PDF berisi gambar. Periksa ukuran dan font bersama percetakan.
- **Media sosial** — Pilih 4:5, 9:16, 1:1 atau 16:9. Foto pemateri dan QR pendaftaran opsional.
- **Pusat aset** — Simpan logo dan gambar untuk dipilih di editor. Gunakan hanya aset yang boleh dibagikan ke semua pengurus. Jangan masukkan tanda tangan pribadi ke aset atau template bersama.
- **Proyek saya** — Simpan draf dari editor sertifikat, spanduk, atau media sosial sebelum berpindah halaman. Simpan template untuk dipakai ulang. Di editor kartu satuan, unduh hasil sebelum keluar.

## Penyimpanan

Ruang lokal memakai IndexedDB per browser dan alamat situs. Menghapus data situs akan menghapus data lokal. Unduh hasil dan simpan berkas sumber secara terpisah. Editor kartu menerima data pengurus satu kali melalui sessionStorage di tab yang sama. Tidak ada impor otomatis dari Drive atau sinkronisasi otomatis data lokal ke tim.

Ruang tim memerlukan konfigurasi Supabase. Data tim terpisah dari ruang lokal. Sesi hanya disimpan di memori halaman. Masuk lagi setelah memuat ulang atau kembali dari editor kartu. Saat masuk, aplikasi mengambil salinan data yang dapat diakses akun. Masuk ulang untuk melihat perubahan pengurus lain. Hindari menyunting draf yang sama bersamaan.

## Mengaktifkan ruang tim

1. Gunakan proyek Supabase khusus yang kosong. Jalankan [supabase.sql](supabase.sql) satu kali melalui SQL Editor. Skrip membuat tiga tabel, aturan akses per baris, fungsi simpan dan verifikasi, serta bucket privat `studio-private`.
2. Nonaktifkan pendaftaran publik dan buat akun pengurus yang dibutuhkan melalui Authentication. Gunakan alamat email milik pengurus dan mekanisme pengaturan kata sandi yang aman. Tambahkan izin sesuai UUID akun yang sudah diverifikasi di SQL Editor. Ganti nilai contoh di bawah dengan UUID sebenarnya.

```sql
insert into public.studio_roles(user_id, role)
values ('UUID-AKUN-PENGURUS', 'owner');
```

3. Isi `CLOUD.url` dengan URL proyek HTTPS tanpa garis miring terakhir dan `CLOUD.key` dengan publishable key `sb_publishable_…` di [cloud.js](cloud.js). Jangan pernah menyimpan secret key, service role, password, data pengurus atau file pribadi di GitHub.
4. Setelah deploy, masuk dari Pengaturan. Uji dengan akun pengurus dan admin memakai data contoh sebelum memakai data nyata.

Akun `member` dapat membaca kegiatan, template dan aset bersama. Akses `admin` dan `owner` mencakup penyuntingan, daftar anggota, draf tim, penerbitan dan pencabutan sertifikat. Pengelolaan akses dilakukan dari dashboard Supabase. Hapus baris peran saat akses sudah tidak diperlukan.

Penerbitan resmi dilakukan satu sertifikat per proses melalui tombol Terbitkan dengan QR resmi. Nomor harus unik. Siapa pun yang memiliki kode QR dapat melihat nama, nomor, peran, kegiatan, tanggal, dan status pencabutan. Pastikan peserta setuju sebelum menerbitkan. Ekspor biasa dan massal tidak mendaftarkan sertifikat. QR pendaftaran acara diarahkan ke tautan yang diisi pembuat desain.

## Pengembangan lokal

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Buka [localhost](http://127.0.0.1:8000/). Gunakan HTTPS saat hosting. Pertahankan berkas [card.js](card.js), [style.css](style.css), font dan bingkai [kartu.webp](assets/kartu.webp) untuk menjaga tampilan ID Card. Lisensi [Montserrat](assets/OFL.txt) dan [generator QR](vendor/LICENSE.txt) disertakan.
