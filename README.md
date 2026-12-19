# KSPM Creative Studio · GI UNIDAYAN

[Portal KSPM](https://arfinstar22.github.io/desain-kspm/) · [Masuk ke studio](https://arfinstar22.github.io/desain-kspm/#settings)

Aplikasi statis untuk satu kepengurusan aktif. GitHub Pages menggunakan cabang `main` dan folder `/ (root)`. Semua aset bawaan dan skrip disertakan di repositori. Tidak ada proses build.

## Portal 2026

Pengunjung dan anggota dapat membuka [Struktur](https://arfinstar22.github.io/desain-kspm/#structure), [Daftar anggota](https://arfinstar22.github.io/desain-kspm/#directory) dan verifikasi QR tanpa login. Daftar dapat dicari berdasarkan nama, jabatan, divisi, atau program studi.

Untuk menerbitkan profil, masuk sebagai admin atau pemilik. Pilih **Pengurus → Tambah** atau **Impor Excel**. Centang **Tampilkan di portal publik 2026** hanya untuk data yang boleh dibagikan. Saat impor, pilihan berlaku untuk seluruh berkas. Untuk menarik profil, buka **Edit**, hapus centang dan simpan. Profil baru bersifat privat secara bawaan.

Gunakan jabatan **Ketua Umum** agar nama muncul di bagian teratas struktur. Gunakan divisi **Pengurus inti** atau **BPH** untuk pengurus harian. Samakan penulisan nama divisi agar orang yang satu tim tampil bersama. Portal membaca nama, jabatan, divisi, dan program studi yang disetujui lewat `studio_profiles()`. NPM dan berkas foto asli tetap privat.

Untuk menerbitkan foto, buka **Pengurus → Edit**. Pastikan izin foto sudah diberikan. Centang **Tampilkan foto profil dengan izin anggota**, lalu simpan. Pengunjung melihat salinan JPEG 360 × 480 piksel. Cabut centangnya untuk kembali ke inisial. Foto lama tidak otomatis dipublikasikan. Izin di formulir baru bersifat opsional dan masih memerlukan pemeriksaan admin.

## Pengumpulan data ID Card

Masuk ke **Pengurus → Bagikan formulir**. Salin tautan aktif atau tunjukkan QR kepada pengurus. Tautan bersama memberi izin mengirim data tanpa akun. Tautan tidak dibagikan di menu publik. Pemegang tautan tidak dapat melihat kiriman orang lain. Tutup setelah selesai atau ganti tautan bila tersebar. Mengganti tautan langsung membatalkan tautan lama dan memulai kuota baru sebanyak 50 kiriman. Data yang sudah masuk tetap tersimpan.

Nama lengkap, jabatan, divisi, NPM, program studi, persetujuan dan pasfoto wajib. NPM dan program studi tidak dicetak di ID Card. Foto dipotong sesuai pratinjau 3 × 4 dan dikompresi menjadi JPEG 900 × 1200 piksel. Foto disimpan bersama data privat di Supabase dalam satu transaksi. Berkas asli tidak dikirim. Admin dapat menekan **Muat ulang** di halaman Pengurus untuk melihat kiriman saat studio sudah terbuka. Pilih **Periksa** untuk mengoreksi atau menyetujui data. Publikasi profil memerlukan persetujuan terpisah. Cek identitas pengirim sebelum mencetak atau menerbitkan profil karena formulir tidak memverifikasi identitas mahasiswa.

## Galeri

Pilih salah satu dari enam tata letak per kategori di [Template](https://arfinstar22.github.io/desain-kspm/#templates). Di editor, tekan gambar template untuk mengganti tata letak tanpa menghapus data isian. Pilihan baru mengembalikan warna dan posisi judul ke pengaturan awal.

| Kategori | Biru | Merah | Hijau | Jingga | Bara | Madu |
|---|---|---|---|---|---|---|
| Sertifikat | Nila Klasik | Merah Editorial | Tenun Zamrud | Pijar | Lipat Jingga | Prada |
| Spanduk | Gelombang Nila | Orbit Merah | Forum Zamrud | Lintas | Bursa Malam | Sumbu |
| Media sosial | Jurnal Nila | Ruang Merah | Lembar Zamrud | Spektrum | Sinyal | Kolom |

## Cara pakai

- **ID Card** — Isi nama dan jabatan, lalu masukkan foto JPG, PNG atau WebP. Geser foto dan atur zoom. Unduh PNG 2.000 × 3.400 piksel atau cetak pada skala 100% tanpa header dan footer untuk kartu 50 × 85 mm. Bingkai asli memuat Instagram @kspm_gi_unidayan dan TikTok @kspm_unidayan.
- **Pengurus** — Tambahkan satu orang atau impor XLSX/CSV. Unduh contoh CSV dari dialog impor. Gunakan kolom Nama, Jabatan, Divisi, NPM, Prodi, Foto. Nama, NPM, dan Prodi wajib untuk impor pengurus. Pilih foto bersama-sama dan cocokkan lewat nama berkas. Untuk kartu satuan, klik ID Card di samping nama pengurus. Untuk satu tim, pilih ID Card massal lalu ZIP per PNG atau cetak 9 kartu per A4.
- **Kegiatan** — Simpan judul, tema, tempat, tanggal, pemateri dan tautan pendaftaran. Klik Buat desain pada kegiatan untuk menggunakan isian yang sama di beberapa desain. Periksa kembali jika data kegiatan berubah karena draf menyimpan salinan.
- **Sertifikat** — Atur nomor awal, peran, nama penandatangan dan tema. Untuk cetak massal, unggah XLSX/CSV dengan kolom Nama dan Peran. Periksa daftar, lalu unduh ZIP berisi PDF terpisah atau satu PDF gabungan. Gunakan lembar pertama, header pada baris pertama dan maksimal 300 baris data per proses. Pecah menjadi beberapa berkas untuk perangkat dengan memori kecil.
- **Spanduk** — Pilih ukuran atau isi ukuran sendiri dalam cm. Utamakan SVG untuk cetak besar. Teks dan ornamen berbentuk vektor, sedangkan foto dan logo mengikuti resolusi sumber. PDF berisi gambar. Periksa ukuran dan font bersama percetakan.
- **Media sosial** — Pilih 4:5, 9:16, 1:1 atau 16:9. Foto pemateri dan QR pendaftaran opsional.
- **Pusat aset** — Simpan logo dan gambar untuk dipilih di editor. Gunakan hanya aset yang boleh dibagikan ke semua pengurus. Jangan masukkan tanda tangan pribadi ke aset atau template bersama.
- **Proyek saya** — Simpan draf dari editor sertifikat, spanduk, atau media sosial sebelum berpindah halaman. Simpan template untuk dipakai ulang. Di editor kartu satuan, unduh hasil sebelum keluar.

## Penyimpanan

Data studio disimpan di Supabase. Jika **Tetap masuk di perangkat ini** dicentang, browser menyimpan token sesi Supabase dan memperbaruinya otomatis. Kata sandi, peran, dan data tim tidak disimpan oleh fitur ini. Saat dimuat ulang, situs memeriksa akun dan izin di server. Lepas centang di perangkat bersama atau pilih **Keluar** untuk menghapus sesi di browser tersebut. Jangan gunakan fitur ini jika ada aplikasi lain yang tidak dipercaya pada origin GitHub Pages yang sama. Sesi yang dicabut, data situs yang dihapus, atau penutupan jendela privat bisa mengharuskan login ulang. Simpan perubahan desain sebelum memuat ulang halaman. Mode lokal lama dinonaktifkan. Isi IndexedDB lama tidak dihapus atau dipublikasikan.

Kode dan aset bawaan GitHub Pages bersifat publik. Hanya admin dan pemilik dapat membuka editor melalui situs. Supabase memeriksa hak akses untuk setiap operasi pada tabel dan berkas privat. Jangan menaruh data pribadi atau kunci rahasia di repositori.

## Masuk ruang tim

1. Buka [Pengaturan](https://arfinstar22.github.io/desain-kspm/#settings). Masukkan email yang disetujui, kosongkan kata sandi, lalu pilih **Kirim tautan masuk**.
2. Buka tautan dari Supabase di kotak masuk atau spam. Jangan bagikan tautan atau URL sesudah masuk. Akses hanya diberikan setelah email terverifikasi.
3. Buat kata sandi khusus studio di Pengaturan lalu pilih **Buka studio**. Untuk sesi berikutnya, gunakan email dan kata sandi tersebut. Jika lupa, gunakan tautan masuk lagi.

## Administrasi Supabase

Proyek produksi sudah memiliki skema. Jangan jalankan ulang skrip di proyek tersebut. Untuk instalasi terpisah, gunakan proyek kosong, jalankan [supabase.sql](supabase.sql) sekali, arahkan Site URL di Authentication ke alamat situs, dan isi `CLOUD.url` serta `CLOUD.key` di [cloud.js](cloud.js) dengan URL proyek dan publishable key. Jangan menaruh secret key, service role, kata sandi, atau data pribadi di GitHub.

Untuk akun baru, tambahkan email tepercaya ke daftar izin dari SQL Editor terlebih dahulu. Pilih hak minimum. Contoh berikut memakai alamat fiktif.

```sql
insert into studio_private.allowed_emails(email, role)
values ('pengurus@example.invalid', 'member');
```

Pengiriman email bawaan Supabase terbatas untuk anggota tim proyek. Untuk pengurus lain, siapkan [SMTP sendiri](https://supabase.com/docs/guides/auth/auth-smtp) atau buat akun dengan kata sandi melalui Authentication setelah memverifikasi identitas dan email secara terpisah. Jangan memberi akses dashboard kepada pengurus hanya untuk menerima email. Daftar pengurus di studio tidak membuat akun login.

Untuk mencabut akses, hapus izin email dan peran dalam satu transaksi. Ganti alamat contoh dengan alamat yang benar.

```sql
begin;
delete from studio_private.allowed_emails where email='pengurus@example.invalid';
delete from public.studio_roles where user_id in
 (select id from auth.users where lower(email)='pengurus@example.invalid');
commit;
```

Akun `member` hanya melihat portal dan dapat mengelola kata sandi sendiri. Akses `admin` dan `owner` mencakup penyuntingan, daftar anggota, draf tim, penerbitan dan pencabutan sertifikat. Pengelolaan akses dilakukan dari dashboard Supabase.

### Penerbitan dengan QR

Pratinjau memuat [QR contoh](https://arfinstar22.github.io/desain-kspm/#check/demo) yang ditandai tidak berlaku. Ekspor biasa menghasilkan draf tanpa QR. QR pendaftaran acara pada spanduk dan media sosial mengikuti tautan yang diberikan pengguna.

1. Masuk sebagai pemilik atau admin. Isi data penerima, peran, nama kegiatan, tanggal, nomor dan nama penandatangan. Periksa persetujuan penerima karena pemegang QR dapat melihat nama, nomor, peran, kegiatan, tanggal, penerbit dan status.
2. Untuk satu penerima, pilih **Terbitkan dengan QR** dan konfirmasi untuk mengunduh PDF. PNG tersedia di dialog hasil.
3. Untuk beberapa penerima, pilih **Sertifikat massal**, periksa daftar, centang **Terbitkan dengan QR unik per peserta**, lalu pilih ZIP atau PDF gabungan. Daftar diproses sekaligus oleh database. Nomor harus unik. Jika nomor sudah dipakai, pengunduhan ulang hanya berhasil jika semua nomor dan data terdaftar cocok serta belum dicabut.
4. Pindai kode untuk melihat catatan penerbit tanpa login. Cocokkan isinya dengan dokumen. QR ini memeriksa catatan terbit dan status pencabutan, bukan tanda tangan digital atas seluruh isi PDF. Jika ada kesalahan, cabut lewat menu Verifikasi lalu terbitkan dengan nomor baru.

## Pengembangan lokal

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Buka [localhost](http://127.0.0.1:8000/). Gunakan HTTPS saat hosting. Pertahankan berkas [card.js](card.js), [style.css](style.css), font dan bingkai [kartu.webp](assets/kartu.webp) untuk menjaga tampilan ID Card. Lisensi [huruf desain](art/OFL.txt), [Montserrat](assets/OFL.txt) dan [generator QR](vendor/LICENSE.txt) disertakan.
