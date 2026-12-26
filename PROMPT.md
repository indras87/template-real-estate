# Prompt pembuatan website perumahan

Prompt untuk membuat website seperti https://indras87.github.io/template-real-estate/ dengan AI coding agent (misalnya Claude Code). Hasilnya tidak akan sama persis, tetapi gagasan, isi, dan aturannya sama.

## Cara memakai

1. Isi **Bagian 1** dengan data proyek Anda. Biarkan `[kurung siku]` untuk data yang belum ada.
2. Buka folder kosong di AI agent, lalu tempel **Bagian 1 sampai 7** sekaligus.
3. Agent mengerjakan **Tahap 1** lalu berhenti. Nilai hasilnya di browser, minta perbaikan, baru lanjutkan dengan perintah di **Bagian 8**.

Kerjakan bertahap. Meminta semua halaman sekaligus biasanya menghasilkan halaman yang seragam dan dangkal. Lampirkan juga foto asli bila ada.

---

## Bagian 1. Data proyek (isi dulu)

| Data | Isi |
|---|---|
| Nama proyek | Lembayung Raya |
| Pengembang | [nama PT] |
| Lokasi | Karawang Barat, Jawa Barat |
| Luas dan jumlah unit | 2 hektare, 136 unit |
| Nomor WhatsApp | [nomor, format 6281234567890] |
| Alamat kantor, email, Instagram | [alamat], [email], [nama akun] |
| Jam kantor | 09.00 sampai 17.00, setiap hari |
| Dasar KPR | Uang muka 10%, tenor 15 tahun, bunga tetap 7,5% per tahun |
| Promo | Booking fee Rp 5 juta, biaya AJB ditanggung, sampai 31 Januari 2027 |
| Waktu tempuh mobil | Sekolah 5 menit, gerbang tol 10, rumah sakit 12, pusat belanja 12, stasiun 15 |
| Fasilitas | Kolam renang, taman bermain, jalur jalan kaki, musala, ruang warga, gerbang 24 jam |
| Garansi bangunan | 6 bulan |

| Tipe | Blok | Tanah | Bangunan | Lantai | Kamar tidur | Kamar mandi | Carport | Listrik | Unit | Harga |
|---|---|---|---|---|---|---|---|---|---|---|
| Kirana | A | 72 m² (6 × 12) | 45 m² | 1 | 2 | 1 | 1 mobil | 1.300 VA | 64 | Rp 685.000.000 |
| Nirmala | B | 84 m² (7 × 12) | 78 m² | 2 | 3 | 2 | 1 mobil | 2.200 VA | 48 | Rp 895.000.000 |
| Pradana | C | 120 m² (8 × 15) | 110 m² | 2 | 4, satu di bawah | 3 | 2 mobil | 3.500 VA | 24 | Rp 1.245.000.000 |

---

## Bagian 2. Peran dan tujuan

Kamu desainer dan pengembang website senior. Buat website pemasaran untuk developer perumahan di atas, dalam bahasa Indonesia.

- **Pembaca:** keluarga yang memilih rumah pertama atau kedua, sebagian besar lewat HP.
- **Satu tindakan utama:** menjadwalkan survei.
- **Kesan:** modern, futuristik, terang, dan hidup. Tidak hitam putih, dan tidak terlihat seperti buatan AI.
- **Prinsip:** setiap bagian yang bergerak harus menjawab pertanyaan pembeli, misalnya "berapa menit ke tol", "rumahnya kena matahari jam berapa", atau "kapan lunasnya". Gerakan yang hanya hiasan dibuang.

## Bagian 3. Teknologi

- HTML, CSS, dan JavaScript biasa. Tanpa framework dan tanpa proses build. Harus bisa dibuka dengan klik dua kali `index.html` dan bisa ditayangkan di GitHub Pages dalam subfolder, jadi semua alamat berkas ditulis relatif.
- Skrip klasik dengan `defer`, bukan ES module lokal, karena module lokal tidak jalan dari `file://`.
- Pustaka dari CDN dengan versi dikunci: Three.js (lewat `import()` dinamis), GSAP dengan ScrollTrigger dan SplitText, Lenis. Skrip CDN biasa memakai `integrity`.
- Semua data (harga, unit, status, denah, jarak, KPR) hanya ada di `js/data.js`. Halaman membacanya dari sana, jadi satu angka tidak ditulis di dua tempat.
- `js/cek.js`, dijalankan dengan `node js/cek.js`, memeriksa: rumus cicilan dan sisa pinjaman, kavling tidak bertumpuk, jumlah unit benar, tiap rumah punya jalan ke tiap fasilitas, luas ruang di denah sama dengan luas bangunan.
- Menu dan kaki halaman diubah di satu halaman, lalu disalin ke halaman lain dengan skrip kecil.
- Tidak ada server. Form menyusun pesan dan membuka WhatsApp.

## Bagian 4. Arah desain

**Gagasan:** lembayung adalah cahaya senja. Biru langit mengisi halaman, jingga hanya muncul di tempat yang bisa diambil pembeli.

| Token | Nilai | Pemakaian |
|---|---|---|
| Es | `#E1EBF7` | Latar utama |
| Es tua | `#C9D8EE` | Bidang kedua |
| Terang | `#F4F8FE` | Panel dan teks di atas biru |
| Nila | `#16215B` | Teks, kepala, dan kaki halaman |
| Kobalt | `#2743D6` | Section penuh warna |
| Lembayung | `#FF5C42` | Aksen, hanya untuk unit tersedia, pilihan aktif, dan tombol utama |
| Dipesan, terjual | `#FFC2B3`, `#A9B9DA` | Status unit |

- **Huruf:** Mona Sans saja. Judul dilebarkan (`font-stretch: 125%`), tebal 600.
- **Bentuk:** semua sudut siku, mengikuti bentuk kavling. Bayangan hanya untuk kertas yang memang tergeletak di meja.
- **Motif berulang 1, garis ukur:** seperti meteran arsitek, dengan garis pendek dan panjang. Dipakai di slider, denah, rute, dan menit tempuh. Hanya di tempat yang angkanya nyata.
- **Motif berulang 2, gambar kerja:** foto rumah punya versi garis putih (deteksi tepi dari foto yang sama). Rumah yang belum dipilih tampil sebagai garis, lalu terisi menjadi foto saat disorot atau dipilih.
- **Penggaris halaman:** di layar lebar ada penggaris di tepi kiri yang menandai posisi dan bisa ditarik.

**Gerak**
- Hanya `transform`, `opacity`, dan `clip-path`. Target 60 fps.
- Satu gerak khas per section. Jangan memakai fade-up yang sama di semua tempat.
- Animasi yang berputar sendiri punya tombol Jeda dan berhenti saat pengunjung menyentuhnya.
- Dengan `prefers-reduced-motion` atau tanpa GSAP, semua isi tetap tampil lengkap.
- Kanvas 3D hanya digambar saat ada yang bergerak, dan baru dibuat saat hampir terlihat.

**Hindari**
- Gradasi ungu ke biru, glow, kaca buram, kartu seragam berjajar, sudut membulat di semua elemen.
- Label kecil huruf besar di atas judul, titik status hiasan, ikon kilau, dan tanda panah di tiap tombol.
- Tanda pisah panjang (em dash) dan kata kosong seperti "hunian impian", "eksklusif", "revolusioner".
- Tiga foto rumah berjajar tanpa interaksi, section yang hanya berisi teks, dan peta Google selebar layar.
- Layar warna polos sebagai transisi antar section atau halaman.

**Kejujuran isi**
- Jangan mengarang nama, nomor izin, testimoni, penghargaan, atau statistik. Tulis `[kurung siku]` dengan garis titik di bawahnya.
- Section testimoni dibuat tetapi disembunyikan sampai ada kutipan asli.
- Selama datanya contoh, pasang pita "Contoh template" dan `noindex`, keduanya mudah dihapus.
- Foto dari Unsplash atau foto asli. Catat sumbernya di `foto/SUMBER.txt`, dan jangan menyebut foto contoh sebagai hasil bangunan.

## Bagian 5. Homepage

Urutan section dan bagian khasnya:

1. **Hero, model 3D kawasan (Three.js).** Semua 136 rumah berdiri di denah sebenarnya, warna atap menurut status. Pengunjung bisa memutar, menyaring tipe, dan mengklik rumah untuk melihat harga dan arah hadap. Slider jam 06 sampai 18 menggerakkan matahari dan bayangan sesuai posisi matahari di lokasi proyek, dan panel menyebut jam berapa sisi depan rumah kena matahari. Bila WebGL tidak ada, tampilkan denah 2D.
2. **Cerita satu hari (scroll).** Masih di model yang sama, kamera berjalan mengikuti scroll dari pagi ke senja: gerbang, jalan yang cukup untuk dua mobil, taman di tengah, satu rumah terbuka memperlihatkan isinya, lalu lampu semua rumah menyala.
3. **Tiga tipe rumah.** Tiga rumah berdiri di satu jalan dengan lebar sebanding tanahnya. Langit berubah dari pagi ke malam mengikuti scroll dan kursor, lampu menyala satu per satu. Ada garis ukur lebar kavling.
4. **Isi rumah.** Pintu membuka selebar layar, lalu foto berjalan ke samping.
5. **Fasilitas.** Enam bilah foto, yang dipilih membuka. Di sebelahnya denah dengan rute dan menit jalan kaki dari rumah yang dipilih, dihitung dari jalan di denah.
6. **Lokasi.** Diorama 3D: mobil berjalan ke tujuan yang disorot, angka menit ikut naik, bangunannya bereaksi (palang tol terbuka, kereta datang). Peta Google hanya bingkai kecil.
7. **Simulasi KPR.** Angka cicilan berputar seperti meteran. Gambar kerja terisi menjadi rumah sesuai bagian harga yang terbayar, lampunya menyala saat lunas. Grafik satu kolom per tahun (pokok dan bunga) bisa disorot dan digeser.
8. **Promo.** Pita jingga, hilang sendiri setelah tanggalnya lewat.
9. **Alur pembelian.** Lima langkah sebagai tangga foto, masing-masing menyebut dokumen yang diterima pembeli.
10. **Legalitas.** Berkas di atas foto meja, dengan tautan ke BPN, SIMBG, dan AHU untuk mengecek nomornya.
11. **Tanya jawab.** Foto berganti mengikuti pertanyaan yang dibuka.
12. **Form survei.** Tepat satu layar. Foto berganti sendiri tiap 5 detik dan mengikuti tipe yang dipilih.

Kepala halaman berisi menu dan satu tombol "Jadwalkan survei" bergambar rumah. Pintunya makin terbuka makin dekat ke form. Section yang menjadi tujuan menu harus muat satu layar di laptop 1366 × 768.

## Bagian 6. Halaman lain

| Halaman | Bagian khas |
|---|---|
| `tipe.html` | Slider cicilan paling besar dan jumlah kamar. Rumah yang tidak cocok kembali menjadi gambar kerja. Tabel perbandingan dan tiga kavling pada skala yang sama |
| `tipe-kirana.html`, `tipe-nirmala.html`, `tipe-pradana.html` | Rumah di bawah langit dengan slider jam. Denah 3D dibangun dari data ruang (tembok, pintu, jendela), bisa diputar, dilihat dari atas, dan berganti lantai. Lensa yang membuka foto di titik bahan bangunan. Denah unit tersedia menurut arah hadap. Cicilan tiga tenor |
| `fasilitas.html` | Denah menempel di layar, rutenya berganti mengikuti foto yang sedang dibaca. Jam buka dan aturan pakai |
| `lokasi.html` | Diorama, lalu petunjuk arah sebagai skema jalan dengan mobil yang bergerak tiap langkah |
| `kpr.html` | Kalkulator, daftar berkas yang masuk ke map saat dicentang (tersimpan di perangkat), tanya jawab KPR |
| `legalitas.html` | Surat pesanan contoh dengan empat bagian yang harus dicocokkan, lalu arti PBG, PPJB, AJB, SHGB, SHM |
| `tentang.html` | Denah status semua rumah dan data perusahaan. Foto direksi berupa bingkai kosong |
| `kontak.html` | Form survei, garis 24 jam dengan penanda waktu sekarang, peta |
| `galeri.html` | Foto bisa disaring dan diperbesar, bisa dikendalikan dengan keyboard |
| `berita.html` dan 3 artikel | Biaya selain uang muka (hitungan BPHTB), daftar periksa serah terima, progres jalan |
| `privasi.html`, `404.html` | Isi yang sesuai dengan cara kerja website, dan halaman salah alamat yang tetap jalan di subfolder |

**Perpindahan antar section dan antar halaman** memakai View Transitions: halaman tujuan naik bilah demi bilah di atas halaman lama, mulai dari titik yang diklik, dengan garis jingga tipis di tepi bilah. Browser lama langsung berpindah.

## Bagian 7. Pemeriksaan sebelum menyebut selesai

Jalankan di browser sungguhan, lalu laporkan hasilnya apa adanya, termasuk yang belum diuji.

- Lebar 320, 375, 768, 1024, 1366, 1440, dan 1920 px: tidak ada yang meluber, tertutup, atau terpotong.
- Klik setiap tombol, tautan, slider, dan form. Tidak ada tombol yang tidak berbuat apa-apa.
- Tidak ada error di console, tautan rusak, atau gambar yang gagal dimuat.
- Kecepatan gambar sekitar 60 fps saat scroll dan animasi.
- Semua bisa dipakai dengan keyboard, fokus terlihat, dan kontras teks minimal 4,5:1.
- Tampilan dengan reduced motion tetap lengkap.
- `node js/cek.js` lolos. Cicilan Kirana dengan dasar KPR di atas harus Rp 5.715.031 per bulan.
- Dibuka lewat `file://` dan lewat subfolder.

Tulis `DESIGN.md` berisi tiap keputusan desain dengan alasannya dalam satu kalimat, supaya halaman berikutnya tetap seragam.

**Mulai dari Tahap 1 saja:** buat `js/data.js`, `js/cek.js`, `DESIGN.md`, dan hero dengan model 3D kawasan. Berhenti setelah itu dan minta penilaian saya.

---

## Bagian 8. Perintah tahap berikutnya

Kirim satu per satu setelah tahap sebelumnya disetujui.

**Tahap 2, homepage bagian atas**
> Lanjutkan homepage: cerita satu hari dengan scroll, tiga tipe rumah, isi rumah, dan fasilitas. Ikuti DESIGN.md dan Bagian 5. Uji di desktop dan HP, lalu berhenti.

**Tahap 3, homepage bagian bawah**
> Lanjutkan homepage: lokasi, simulasi KPR, promo, alur, legalitas, tanya jawab, dan form survei. Section tujuan menu harus muat satu layar. Uji semua interaksinya, lalu berhenti.

**Tahap 4, perpindahan dan penggaris**
> Tambahkan perpindahan antar section dengan bilah, penggaris halaman di tepi kiri, dan tombol survei dengan pintu yang membuka. Jangan memakai layar warna polos.

**Tahap 5, halaman tipe**
> Buat tipe.html dan tiga halaman detail tipe sesuai Bagian 6. Denah 3D dibangun dari data ruang di js/data.js, dan jumlah luasnya harus sama dengan luas bangunan.

**Tahap 6, halaman pendukung**
> Buat semua halaman lain di Bagian 6. Setiap halaman punya satu bagian khas, jangan mengulang susunan yang sama. Sambungkan menu, kaki halaman, dan tautan dari homepage.

**Tahap 7, tayang**
> Periksa ulang semuanya sesuai Bagian 7. Pasang pita contoh dan noindex, tulis README dengan screenshot, lalu siapkan untuk GitHub Pages. Tanyakan akun dan nama repo sebelum mengunggah.

## Contoh permintaan perbaikan

Sebutkan bagiannya, masalahnya, dan apa yang diinginkan. Sertakan screenshot.

> Bagian tiga tipe rumah kurang terlihat hidup. Cari dulu cara website lain menampilkannya, lalu buat lebih interaktif.

> Section survei terpotong saat saya klik dari menu. Harus muat satu layar.

> Untuk lokasi, jangan buat petanya selebar layar. Tambahkan motion graphic dan efek hover.
