/* Semua data proyek ada di file ini. Harga, cicilan, sisa unit, dan site plan di halaman mengikuti isinya.
   Data di bawah adalah CONTOH. Ganti sebelum website tayang. */
const PROYEK = {
  nama: "Lembayung Raya",
  whatsapp: "",                 // contoh: "6281234567890". Kosong = WhatsApp terbuka tanpa nomor tujuan.
  kpr: { uangMuka: 10, tenor: 15, bunga: 7.5 },   // persen, tahun, persen per tahun
  jamKantor: [9, 17],           // kantor pemasaran buka setiap hari, WIB
  promoSampai: "2027-01-31",    // section promo hilang sendiri setelah tanggal ini
  tipe: {
    kirana:  { nama: "Kirana",  blok: "A", harga: 685000000,  tanah: 72,  bangunan: 45 },
    nirmala: { nama: "Nirmala", blok: "B", harga: 895000000,  tanah: 84,  bangunan: 78 },
    pradana: { nama: "Pradana", blok: "C", harga: 1245000000, tanah: 120, bangunan: 110 },
  },
  // Nomor kavling yang tidak tersedia. Nomor lain otomatis berstatus tersedia.
  terjual: {
    A: [1, 2, 3, 4, 7, 8, 11, 12, 23, 24, 25, 28, 29, 33, 44, 45, 46, 50, 51, 64],
    B: [1, 2, 3, 6, 7, 13, 14, 15, 19, 30, 31, 32, 33, 48],
    C: [1, 2, 3, 4, 5, 6, 8, 9, 13, 14, 15, 18, 19, 20],
  },
  dipesan: { A: [5, 26, 47, 52], B: [8, 16, 34], C: [7, 16, 21] },
};

/* Susunan kavling pada denah, satuan meter. arah: ke mana rumah menghadap. */
const BARIS = [
  { blok: "A", mulai: 1,  jumlah: 22, x: 12,  y: 3,   l: 6, d: 12, arah: "selatan", hoek: [] },
  { blok: "A", mulai: 23, jumlah: 21, x: 12,  y: 24,  l: 6, d: 12, arah: "utara",   hoek: [23, 43] },
  { blok: "A", mulai: 44, jumlah: 21, x: 12,  y: 36,  l: 6, d: 12, arah: "selatan", hoek: [44, 64] },
  { blok: "B", mulai: 1,  jumlah: 3,  x: 12,  y: 56,  l: 7, d: 12, arah: "utara",   hoek: [1] },
  { blok: "B", mulai: 4,  jumlah: 3,  x: 12,  y: 68,  l: 7, d: 12, arah: "selatan", hoek: [4] },
  { blok: "B", mulai: 7,  jumlah: 3,  x: 117, y: 56,  l: 7, d: 12, arah: "utara",   hoek: [9] },
  { blok: "B", mulai: 10, jumlah: 3,  x: 117, y: 68,  l: 7, d: 12, arah: "selatan", hoek: [12] },
  { blok: "B", mulai: 13, jumlah: 18, x: 12,  y: 88,  l: 7, d: 12, arah: "utara",   hoek: [13, 30] },
  { blok: "B", mulai: 31, jumlah: 18, x: 12,  y: 100, l: 7, d: 12, arah: "selatan", hoek: [31, 48] },
  { blok: "C", mulai: 1,  jumlah: 6,  x: 12,  y: 121, l: 8, d: 15, arah: "utara",   hoek: [6] },
  { blok: "C", mulai: 7,  jumlah: 6,  x: 90,  y: 121, l: 8, d: 15, arah: "utara",   hoek: [] },
  { blok: "C", mulai: 13, jumlah: 12, x: 148, y: 17,  l: 8, d: 15, arah: "barat",   hoek: [], tegak: true },
];

function buatKavling() {
  return BARIS.flatMap((b) => Array.from({ length: b.jumlah }, (_, i) => {
    const no = b.mulai + i;
    const kode = Object.keys(PROYEK.tipe).find((k) => PROYEK.tipe[k].blok === b.blok);
    return {
      id: `${b.blok}-${no}`, blok: b.blok, no, tipe: kode, arah: b.arah, hoek: b.hoek.includes(no),
      status: PROYEK.terjual[b.blok].includes(no) ? "terjual" : PROYEK.dipesan[b.blok].includes(no) ? "dipesan" : "tersedia",
      x: b.tegak ? b.x : b.x + i * b.l, y: b.tegak ? b.y + i * b.l : b.y,
      w: b.tegak ? b.d : b.l, h: b.tegak ? b.l : b.d,
    };
  }));
}

/* Cicilan anuitas: bunga tetap selama tenor. */
function hitungCicilan(harga, uangMukaPersen, tenorTahun, bungaPersen) {
  const pinjaman = harga * (1 - uangMukaPersen / 100);
  const n = tenorTahun * 12, i = bungaPersen / 1200;
  return { uangMuka: harga - pinjaman, pinjaman, cicilan: i === 0 ? pinjaman / n : (pinjaman * i) / (1 - (1 + i) ** -n) };
}

/* Sisa pinjaman setelah sekian bulan mencicil. */
function sisaPinjaman(pinjaman, cicilan, bungaPersen, bulan) {
  const i = bungaPersen / 1200, f = (1 + i) ** bulan;
  return Math.max(0, i === 0 ? pinjaman - cicilan * bulan : pinjaman * f - (cicilan * (f - 1)) / i);
}

/* Posisi matahari di Karawang (6,3° LS, 107,3° BT). Hasil: vektor [timur, atas, selatan]. Jam dalam WIB.
   ponytail: tanpa persamaan waktu, meleset paling banyak sekitar 16 menit. */
function arahMatahari(jam, tanggal = new Date()) {
  const rad = Math.PI / 180, lintang = -6.3 * rad;
  const hariKe = Math.floor((tanggal - new Date(tanggal.getFullYear(), 0, 0)) / 864e5);
  const deklinasi = -23.44 * rad * Math.cos((2 * Math.PI * (hariKe + 10)) / 365);
  const sudut = (jam + (107.3 - 105) / 15 - 12) * 15 * rad;
  return [
    -Math.cos(deklinasi) * Math.sin(sudut),
    Math.sin(lintang) * Math.sin(deklinasi) + Math.cos(lintang) * Math.cos(deklinasi) * Math.cos(sudut),
    Math.sin(lintang) * Math.cos(deklinasi) * Math.cos(sudut) - Math.cos(lintang) * Math.sin(deklinasi),
  ];
}
const SISI_DEPAN = { utara: [0, -1], selatan: [0, 1], barat: [-1, 0], timur: [1, 0] };   // [timur, selatan]

/* Rentang jam saat sisi depan rumah kena matahari langsung, atau null. Bayangan rumah lain tidak dihitung. */
function jamMatahari(arah, tanggal) {
  const [t, s] = SISI_DEPAN[arah], kena = [];
  for (let j = 5; j <= 19; j += 0.25) {
    const [x, y, z] = arahMatahari(j, tanggal);
    if (y > 0.03 && x * t + z * s > 0.05) kena.push(j);
  }
  return kena.length ? [kena[0], kena.at(-1)] : null;
}

/* Fasilitas. `titik` adalah pintu masuknya pada denah, [x, y] dalam meter. Foto dan teksnya ada di index.html. */
const FASILITAS = [
  { kode: "kolam", nama: "Kolam renang", titik: [[57, 61], [57, 74]] },
  { kode: "bermain", nama: "Taman bermain", titik: [[86, 63], [86, 71]] },
  { kode: "jalur", nama: "Jalur jalan kaki", titik: [[39, 64], [39, 72], [50, 60], [70, 60], [90, 60], [108, 60], [50, 76], [70, 76], [90, 76], [108, 76], [111, 68]] },
  { kode: "musala", nama: "Musala", titik: [[99, 61], [99, 73]] },
  { kode: "warga", nama: "Ruang warga", titik: [[107, 61], [107, 73]] },
  { kode: "gerbang", nama: "Gerbang", titik: [[67, 133]] },
];

/* Jarak jalan kaki dihitung di atas denah: hanya lewat jalan, taman, dan gerbang, memutar bila ada kolam atau bangunan. */
const LEWAT = [[3, 16, 147, 23], [3, 49, 147, 55], [3, 81, 147, 87], [3, 113, 147, 120], [3, 16, 10, 120], [140, 16, 147, 120], [65, 112, 75, 139], [35, 54, 115, 82]];   // satu meter dari pagar rumah
const HALANG = [[46, 62, 79, 73], [95, 62, 110, 72]];
const LEBAR = 166, TINGGI = 139;
const didalam = (x, y) => ([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1;
const bisaLewat = (x, y) => LEWAT.some(didalam(x, y)) && !HALANG.some(didalam(x, y));
const TETANGGA = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];

function sebarJarak(titik) {                                    // jarak (x10) dari setiap petak 1 m ke fasilitas
  const jarak = new Int32Array(LEBAR * TINGGI).fill(1e9), ember = [[]];
  for (const [x, y] of titik) { jarak[y * LEBAR + x] = 0; ember[0].push(y * LEBAR + x); }
  for (let d = 0; d < ember.length; d++) for (const i of ember[d] ?? []) {
    if (jarak[i] !== d) continue;
    const x = i % LEBAR, y = (i - x) / LEBAR;
    for (const [dx, dy, b] of TETANGGA) {
      const j = (y + dy) * LEBAR + x + dx;
      if (d + b < jarak[j] && bisaLewat(x + dx, y + dy)) { jarak[j] = d + b; (ember[d + b] ??= []).push(j); }
    }
  }
  return jarak;
}
const SEBARAN = Object.fromEntries(FASILITAS.map((f) => [f.kode, sebarJarak(f.titik)]));
const depanRumah = (u) => {                                     // titik di jalan tepat di depan rumah
  const [t, s] = SISI_DEPAN[u.arah];
  return [Math.round(u.x + u.w / 2 + t * (u.w / 2 + 2)), Math.round(u.y + u.h / 2 + s * (u.h / 2 + 2))];
};
const jarakKasar = (u, kode) => { const [x, y] = depanRumah(u); return SEBARAN[kode][y * LEBAR + x] / 10; };
const menitJalan = (meter) => Math.max(1, Math.ceil(meter / 75));   // 4,5 km per jam

function rute(u, kode) {                                        // garis patah terpendek dan panjangnya dalam meter
  const J = SEBARAN[kode];
  let [x, y] = depanRumah(u);
  const petak = [[x, y]];
  while (J[y * LEBAR + x] > 0) {
    const [dx, dy] = TETANGGA.reduce((a, t) => (J[(y + t[1]) * LEBAR + x + t[0]] + t[2] < J[(y + a[1]) * LEBAR + x + a[0]] + a[2] ? t : a));
    x += dx; y += dy; petak.push([x, y]);
  }
  const lurus = ([ax, ay], [bx, by]) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2); for (let i = 1; i < n; i++) if (!bisaLewat(Math.round(ax + ((bx - ax) * i) / n), Math.round(ay + ((by - ay) * i) / n))) return false; return true; };
  const garis = [petak[0]];
  for (let i = 0; i < petak.length - 1;) { let j = petak.length - 1; while (j > i + 1 && !lurus(petak[i], petak[j])) j--; garis.push(petak[j]); i = j; }
  return { garis, meter: garis.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - garis[i][0], p[1] - garis[i][1]), 0) };
}

/* Denah tiap tipe, CONTOH. Satuan meter, [x, y, lebar, dalam]: x dari kiri, y dari jalan ke belakang.
   jenis: kamar, ruang, basah, dapur, tangga, lorong dihitung sebagai bangunan. carport, taman, balkon tidak dihitung.
   pintu dan jendela: [x, y, panjang, "x" atau "y"], garis di tembok yang dibuka. Jumlah luasnya dicek oleh js/cek.js. */
const DENAH = {
  kirana: {
    lahan: [6, 12],
    lantai: [{
      ruang: [
        { nama: "Kamar utama", jenis: "kamar", r: [[0, 1.5, 3, 3]] },
        { nama: "Kamar mandi", jenis: "basah", r: [[0, 4.5, 2, 1.5]] },
        { nama: "Ruang tamu dan makan", jenis: "ruang", r: [[3, 4.5, 3, 4.5], [2, 4.5, 1, 1.5]] },
        { nama: "Kamar kedua", jenis: "kamar", r: [[0, 6, 3, 3]] },
        { nama: "Dapur", jenis: "dapur", r: [[0, 9, 6, 1.5]] },
        { nama: "Carport dan teras", jenis: "carport", r: [[3, 0, 3, 4.5]] },
        { nama: "Taman depan", jenis: "taman", r: [[0, 0, 3, 1.5]] },
        { nama: "Taman belakang", jenis: "taman", r: [[0, 10.5, 6, 1.5]] },
      ],
      pintu: [[4, 4.5, 1, "x"], [2.1, 4.5, 0.8, "x"], [2, 5, 0.8, "y"], [3, 6.3, 0.8, "y"], [3.4, 9, 2.2, "x"], [4.5, 10.5, 0.9, "x"]],
      jendela: [[0.6, 1.5, 1.8, "x"], [5.2, 4.5, 0.6, "x"], [0.6, 10.5, 2.4, "x"]],
    }],
  },
  nirmala: {
    lahan: [7, 12],
    lantai: [{
      ruang: [
        { nama: "Ruang tamu", jenis: "ruang", r: [[0, 2, 4, 2.75]] },
        { nama: "Ruang keluarga dan makan", jenis: "ruang", r: [[0, 4.75, 4.5, 4]] },
        { nama: "Tangga", jenis: "tangga", r: [[4.5, 4.75, 2.5, 1]] },
        { nama: "Kamar mandi", jenis: "basah", r: [[4.5, 5.75, 2.5, 1.2]] },
        { nama: "Dapur", jenis: "dapur", r: [[4.5, 6.95, 2.5, 1.8]] },
        { nama: "Carport", jenis: "carport", r: [[4, 0, 3, 4.75]] },
        { nama: "Taman depan", jenis: "taman", r: [[0, 0, 4, 2]] },
        { nama: "Taman belakang", jenis: "taman", r: [[0, 8.75, 7, 3.25]] },
      ],
      pintu: [[4, 3.2, 1, "y"], [1, 4.75, 2, "x"], [4.5, 4.9, 0.8, "y"], [4.5, 6, 0.8, "y"], [4.5, 7.2, 1.3, "y"], [5.2, 8.75, 0.9, "x"]],
      jendela: [[0.7, 2, 2.6, "x"], [0.8, 8.75, 2.8, "x"]],
    }, {
      ruang: [
        { nama: "Kamar utama", jenis: "kamar", r: [[0, 2, 4, 3.25]] },
        { nama: "Tangga", jenis: "tangga", r: [[4.5, 4.75, 2.5, 1]] },
        { nama: "Lorong", jenis: "lorong", r: [[0, 5.25, 4.5, 0.9], [4, 4.75, 0.5, 0.5], [4.5, 5.75, 2.5, 0.4]] },
        { nama: "Kamar kedua", jenis: "kamar", r: [[0, 6.15, 2.9, 2.6]] },
        { nama: "Kamar mandi", jenis: "basah", r: [[2.9, 6.15, 1.2, 2.6]] },
        { nama: "Kamar ketiga", jenis: "kamar", r: [[4.1, 6.15, 2.9, 2.6]] },
        { nama: "Balkon", jenis: "balkon", r: [[4, 3.25, 3, 1.5]] },
      ],
      pintu: [[2.9, 5.25, 0.8, "x"], [1.9, 6.15, 0.8, "x"], [3.1, 6.15, 0.7, "x"], [4.3, 6.15, 0.8, "x"], [4, 3.7, 0.8, "y"], [4.5, 4.9, 0.7, "y"]],
      jendela: [[0.8, 2, 2.4, "x"], [0.6, 8.75, 1.7, "x"], [4.8, 8.75, 1.7, "x"]],
    }],
  },
  pradana: {
    lahan: [8, 15],
    lantai: [{
      ruang: [
        { nama: "Ruang tamu", jenis: "ruang", r: [[0, 5, 4, 3]] },
        { nama: "Tangga", jenis: "tangga", r: [[4, 5, 1, 3]] },
        { nama: "Kamar bawah", jenis: "kamar", r: [[5, 5, 3, 3]] },
        { nama: "Ruang keluarga dan makan", jenis: "ruang", r: [[0, 8, 4.5, 3.875], [4.5, 8, 1.8, 1.7]] },
        { nama: "Kamar mandi", jenis: "basah", r: [[6.3, 8, 1.7, 1.7]] },
        { nama: "Dapur", jenis: "dapur", r: [[4.5, 9.7, 3.5, 2.175]] },
        { nama: "Carport 2 mobil", jenis: "carport", r: [[2.5, 0, 5.5, 5]] },
        { nama: "Taman depan", jenis: "taman", r: [[0, 0, 2.5, 5]] },
        { nama: "Taman belakang", jenis: "taman", r: [[0, 11.875, 8, 3.125]] },
      ],
      pintu: [[2.7, 5, 1, "x"], [0.8, 8, 2.2, "x"], [4.1, 8, 0.8, "x"], [5.2, 8, 0.8, "x"], [6.3, 8.4, 0.8, "y"], [4.5, 10, 1.5, "y"], [1.2, 11.875, 1.8, "x"]],
      jendela: [[0.4, 5, 1.9, "x"], [5.6, 5, 1.8, "x"], [5.4, 11.875, 1.8, "x"]],
    }, {
      ruang: [
        { nama: "Kamar utama", jenis: "kamar", r: [[0, 5, 4, 3.5]] },
        { nama: "Kamar mandi dan lemari utama", jenis: "basah", r: [[0, 8.5, 2.6, 3.375]] },
        { nama: "Tangga", jenis: "tangga", r: [[4, 5, 1, 3]] },
        { nama: "Kamar kedua", jenis: "kamar", r: [[5, 5, 3, 3]] },
        { nama: "Lorong", jenis: "lorong", r: [[4, 8, 4, 0.5], [2.6, 8.5, 5.4, 0.5], [2.6, 9, 1.8, 1]] },
        { nama: "Kamar mandi", jenis: "basah", r: [[2.6, 10, 1.8, 1.875]] },
        { nama: "Kamar ketiga", jenis: "kamar", r: [[4.4, 9, 3.6, 2.875]] },
        { nama: "Balkon", jenis: "balkon", r: [[0, 3.8, 4, 1.2]] },
      ],
      pintu: [[2.9, 8.5, 0.8, "x"], [1, 8.5, 0.8, "x"], [4.1, 8, 0.8, "x"], [5.4, 8, 0.8, "x"], [3.1, 10, 0.7, "x"], [4.8, 9, 0.8, "x"], [2.6, 5, 0.9, "x"]],
      jendela: [[0.4, 5, 1.8, "x"], [5.6, 5, 1.8, "x"], [5.2, 11.875, 2, "x"]],
    }],
  },
};
const LUAR = ["carport", "taman", "balkon"];                    // tidak masuk luas bangunan
const luasRuang = (r) => r.r.reduce((n, [, , w, d]) => n + w * d, 0);

/* Petunjuk arah di lokasi.html. `belok`: lurus, kiri, atau kanan. Gambarnya hanya skema. CONTOH, isi sesuai jalan sebenarnya. */
const ARAH_JALAN = [
  { dari: "Gerbang tol", langkah: [["lurus", "Keluar di gerbang tol [nama]."], ["kanan", "Belok [arah] ke Jalan [nama], ikuti sampai lampu merah [nama]."], ["kiri", "Belok [arah] setelah [patokan]."], ["lurus", "Gerbang kawasan ada di sebelah [kiri/kanan] jalan."]] },
  { dari: "Stasiun kereta", langkah: [["lurus", "Keluar dari pintu [nama] Stasiun [nama]."], ["kiri", "Ambil Jalan [nama] ke arah [tujuan]."], ["kanan", "Belok [arah] di simpang [nama]."], ["kanan", "Belok [arah] setelah [patokan]."], ["lurus", "Gerbang kawasan ada di sebelah [kiri/kanan] jalan."]] },
  { dari: "Pusat kota", langkah: [["lurus", "Mulai dari [patokan] di pusat kota."], ["kanan", "Belok [arah] ke Jalan [nama]."], ["lurus", "Lurus melewati [patokan]."], ["kiri", "Gerbang kawasan ada di sebelah [kiri/kanan] jalan."]] },
];
