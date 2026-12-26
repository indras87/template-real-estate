# Arah desain Lembayung Raya

Halaman pemasaran perumahan untuk keluarga yang memilih rumah pertama atau kedua. Modern dan futuristik, terang, tidak hitam putih.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

| Keputusan | Alasan |
|---|---|
| Hero berupa model 3D kawasan | Pembeli memilih kavling. Model memperlihatkan posisi, tipe, dan status sekaligus. |
| Pengatur jam matahari | Arah hadap menentukan panas dan cahaya rumah. Bayangan dihitung dari posisi matahari di Karawang. |
| Palet es, kobalt, nila, dan satu aksen jingga | Lembayung berarti cahaya senja: langit biru dengan jingga di ujungnya. |
| Jingga hanya untuk unit tersedia, pilihan aktif, dan tombol utama | Warna aksen selalu berarti "ini yang bisa Anda ambil". |
| Mona Sans, judul dilebarkan 125% | Satu keluarga huruf. Judul lebar terasa teknis dan modern, isi tetap mudah dibaca. |
| Semua sudut siku | Mengikuti bentuk kavling dan massa bangunan. |
| Tiga tipe rumah berdiri di satu jalan, lebarnya sebanding luas tanah | Perbandingan ukuran terlihat tanpa membaca angka, dan rumahnya terlihat utuh. |
| Fasilitas berupa enam bilah foto dan denah rute | Pembeli menilai fasilitas dari jaraknya ke rumah. Situs perumahan lain hanya menampilkan foto dan nama. |
| Alur pembelian berbentuk tangga foto | Lima langkah memang berurutan dan berakhir di serah terima. Tiap langkah menyebut dokumen yang diterima pembeli. |
| Legalitas berupa berkas di atas meja | Pembeli memang memeriksa berkas. Bayangan dan kemiringan hanya dipakai di sini karena kertasnya tergeletak. |
| Form survei tepat satu layar, foto mengikuti tipe yang dipilih | Pengunjung dari menu melihat seluruh form sekaligus, dan tahu rumah mana yang akan dikunjungi. |
| Lokasi berupa diorama rute, peta Google hanya bingkai kecil | Pembeli bertanya "berapa menit ke sana". Peta penuh layar tidak menjawabnya. Letak bangunan di diorama hanya skema, jarak di jalannya berskala menit. |
| Simulasi KPR berupa gambar kerja yang terisi menjadi rumah | Cicilan terasa jauh dan abstrak. Tinggi rumah yang sudah jadi = bagian harga yang sudah terbayar, jadi uang muka, tenor, dan bunga langsung terlihat akibatnya. |
| Grafik KPR: satu kolom satu tahun, luas seluruh kolom = total yang dibayar | Tenor pendek terlihat tinggi tetapi sempit, tenor panjang rendah tetapi lebar. Warna bunga (`--bunga`) dibedakan dari jingga aksen. |
| Garis ukur hanya di tempat yang angkanya nyata | Kavling di model 3D (meter), kavling tiap tipe, rute fasilitas (10 meter), skala denah, menit tempuh, jam matahari, dan uang muka. Foto dan ruangan tidak diberi ukuran karena angkanya tidak ada. |
| Penggaris di tepi kiri layar lebar | Menyambung kepala halaman menjadi satu siku. Menandai posisi, menampilkan nama section, dan bisa ditarik. |
| CTA kepala halaman bergambar rumah dengan pintu | Pintu makin terbuka makin dekat ke form survei. Saat disorot, tamu masuk dan tulisan berganti jam buka kantor. |
| Foto tanya jawab mengikuti pertanyaan | Gambar menjelaskan jawaban, bukan hiasan. |

## Halaman lain

Bagian khas tiap halaman. Satu halaman satu gagasan, dan bagian yang sama tidak diulang dengan bentuk yang sama.

| Halaman | Bagian khas | Alasan |
|---|---|---|
| `tipe.html` | Batas cicilan digeser, rumah di luar batas kembali menjadi gambar kerja | Pembeli mulai dari kemampuan bayar |
| `tipe-*.html` | Rumah dengan jam yang bisa digeser, denah 3D dari angka ruang, lensa material, unit menurut arah hadap | Menjawab ukuran, bahan, dan cahaya di satu halaman |
| `fasilitas.html` | Denah menempel, rutenya berganti mengikuti foto yang dibaca | Jarak selalu terlihat bersama fasilitasnya |
| `lokasi.html` | Diorama waktu tempuh dan skema belokan | Berapa menit, lalu bagaimana caranya |
| `kpr.html` | Kalkulator, lalu berkas yang masuk ke map saat dicentang | Hitung dulu, siapkan berkas kemudian |
| `legalitas.html` | Surat pesanan contoh dengan bagian yang harus dicocokkan | Pembeli tahu persis apa yang dilihat |
| `tentang.html` | Denah status 136 rumah, bingkai kosong untuk foto direksi | Hanya angka yang bisa dibuktikan |
| `kontak.html` | Form satu layar dan garis 24 jam dengan penanda waktu sekarang | Langsung terlihat apakah kantor sedang buka |
| `galeri.html` | Foto rapat dengan saringan dan tampilan penuh | Foto adalah isinya |
| `artikel-*.html` | Hitungan BPHTB dan daftar periksa yang bisa dicentang | Panduan yang bisa langsung dipakai |

Perpindahan antar halaman memakai bilah yang sama dengan perpindahan antar section (`js/pindah.js`).

Hindari: gradasi ungu biru, glow, eyebrow di atas judul, kartu seragam, garis tipis di tiap baris, latar selang-seling, fade-up yang sama di tiap section.

## Gerak

Scroll adalah waktu: hero berjalan dari pagi sampai senja, lalu kembali ke pemilih unit. Semua animasi ada di `js/gerak.js`, model 3D di `js/model.js`.

| Bagian | Gerak | Alasan |
|---|---|---|
| Pembuka | Rumah tumbuh mulai dari gerbang, matahari terbit | Memperkenalkan model dan pengatur jam |
| Cerita hero | Kamera ke gerbang, jalan, taman, rumah terbuka, senja | Menjawab: seperti apa tinggal di sini |
| Tipe | Rumah naik dari tanah, lalu langit berjalan dari pagi ke malam dan lampu menyala satu per satu. Kursor memutar jamnya | Memperlihatkan rumah saat ditinggali, siang dan malam |
| Isi rumah | Pintu melebar, lalu berjalan ke samping | Pengunjung masuk ke rumah |
| Fasilitas | Enam bilah foto sama lebar, lalu yang dipilih membuka dan rutenya digambar di denah | Menjawab: seberapa jauh dari rumah saya |
| Lokasi | Mobil berjalan ke tujuan yang disorot, angka menit ikut naik, bangunannya bereaksi (bendera naik, palang tol terbuka, kereta datang) | Waktu tempuh terasa sebagai perjalanan, bukan daftar |
| KPR | Digit berputar seperti meteran. Rumah terisi dari akad sampai lunas, lalu lampunya menyala. Kolom tahun bisa disorot atau digeser. Transisi CSS di `js/kpr.js`, tanpa GSAP | Memperlihatkan akibat tiap pilihan, dan kapan rumahnya lunas |
| Legalitas | Berkas diletakkan satu per satu di meja | Dokumen dibuka untuk diperiksa |
| Tanya jawab | Foto baru naik menutup foto lama | Menandai pertanyaan yang sedang dibaca |
| Alur | Anak tangga naik, blok jingga melompat | Lima langkah berurutan |
| Garis ukur | Memanjang dari satu sisi atau dari tengah, angka ikut naik | Seperti meteran ditarik |
| Survei | Foto berganti tiap 5 detik dengan tombol Jeda | Memperlihatkan apa yang dilihat saat survei |
| Klik menu | Section tujuan naik bilah demi bilah di atas section lama, mulai dari titik yang diklik, arahnya mengikuti letak tujuan | Pengunjung melihat asal dan tujuannya sekaligus. Tirai warna polos tidak dipakai |
| Kaki | Nama melebar | Sumbu lebar huruf Mona Sans |

Aturan: satu gerak khas per section, hanya transform, opacity, dan clip-path (pengecualian: lebar huruf di kaki halaman). Dengan reduced motion atau tanpa GSAP, semua konten tampil tanpa animasi. Gerakan terus-menerus di model punya tombol Jeda.
