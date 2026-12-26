# Template website perumahan

Contoh template website developer perumahan: HTML, CSS, dan JavaScript biasa, tanpa build. Proyek "Lembayung Raya", harga, dan unitnya tidak nyata.

**Lihat langsung: https://indras87.github.io/template-real-estate/**

![Homepage dengan model 3D kawasan, pilihan kavling, dan pengatur jam matahari](tangkapan/beranda.webp)

## Tampilan

| Tiga tipe rumah, dari pagi sampai malam | Denah 3D dengan ukuran ruang |
|---|---|
| ![Tiga rumah di satu jalan pada malam hari](tangkapan/tipe.webp) | ![Denah tiga dimensi tipe Pradana dan daftar ukuran ruangnya](tangkapan/denah.webp) |

| Simulasi KPR | Waktu tempuh dari rumah |
|---|---|
| ![Rumah terisi dari gambar kerja sesuai bagian harga yang terbayar](tangkapan/kpr.webp) | ![Diorama rute dari rumah ke pusat belanja](tangkapan/lokasi.webp) |

| Rute jalan kaki ke fasilitas |
|---|
| ![Denah kawasan dengan rute ke taman bermain](tangkapan/fasilitas.webp) |

Di HP:

<p>
  <img src="tangkapan/hp-beranda.webp" width="31%" alt="Homepage di HP">
  <img src="tangkapan/hp-kpr.webp" width="31%" alt="Simulasi KPR di HP">
  <img src="tangkapan/hp-tipe.webp" width="31%" alt="Halaman tipe Nirmala di HP">
</p>

## Memakai template

- Buka `index.html` di browser, tidak perlu server.
- Data proyek ada di `js/data.js`. Setelah mengubahnya, jalankan `node js/cek.js`.
- Teks dalam `[kurung siku]` wajib diisi. Daftarnya ada di `KONTEN.md`.
- Menu dan kaki halaman diubah di `tipe.html`, lalu `node js/samakan.js`.
- Arah desain ada di `DESIGN.md`, sumber foto di `foto/SUMBER.txt`.

Sebelum dipakai untuk proyek sungguhan, hapus semua baris yang memuat `data-contoh` di berkas `.html`.
