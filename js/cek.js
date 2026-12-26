// Jalankan: node js/cek.js
const fs = require("fs"), path = require("path"), assert = require("assert");
const { PROYEK, buatKavling, hitungCicilan, sisaPinjaman, arahMatahari, jamMatahari, FASILITAS, jarakKasar, rute, bisaLewat, DENAH, LUAR, luasRuang } = new Function(
  fs.readFileSync(path.join(__dirname, "data.js"), "utf8") + ";return { PROYEK, buatKavling, hitungCicilan, sisaPinjaman, arahMatahari, jamMatahari, FASILITAS, jarakKasar, rute, bisaLewat, DENAH, LUAR, luasRuang };")();
const k = buatKavling();
assert.equal(Math.round(hitungCicilan(685e6, 10, 15, 7.5).cicilan), 5715031);
assert.equal(hitungCicilan(120e6, 0, 10, 0).cicilan, 1e6);
for (const bunga of [0, 0.1, 7.5, 15]) for (const tenor of [10, 15, 20]) {
  const { pinjaman, cicilan } = hitungCicilan(685e6, 10, tenor, bunga), sisa = (b) => sisaPinjaman(pinjaman, cicilan, bunga, b);
  assert.equal(sisa(0), pinjaman);
  assert(sisa(tenor * 12) < 1, `KPR ${tenor} tahun bunga ${bunga}% tidak lunas`);
  let manual = pinjaman; for (let b = 1; b <= 60; b++) manual -= cicilan - (manual * bunga) / 1200;   // tabel angsuran bulan demi bulan
  assert(Math.abs(manual - sisa(60)) < 1, "sisa pinjaman bulan ke-60");
}
assert.equal(k.length, 136);
assert.equal(new Set(k.map((u) => u.id)).size, 136, "nomor kavling ganda");
for (const s of ["terjual", "dipesan"]) for (const b in PROYEK[s]) for (const n of PROYEK[s][b])
  assert(k.some((u) => u.id === `${b}-${n}`), `${s} ${b}-${n} tidak ada di denah`);
for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) {
  const a = k[i], b = k[j];
  assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.id} menimpa ${b.id}`);
}
const des = new Date(2026, 11, 21), jun = new Date(2026, 5, 21);
assert(arahMatahari(7, des)[0] > 0 && arahMatahari(17, des)[0] < 0, "pagi di timur, sore di barat");
assert(arahMatahari(12, des)[2] > 0 && arahMatahari(12, jun)[2] < 0, "Desember di selatan, Juni di utara");
assert.equal(jamMatahari("utara", des), null);
assert(jamMatahari("barat", des)[0] >= 12);
for (const u of k) for (const f of FASILITAS) {
  const kasar = jarakKasar(u, f.kode), { garis, meter } = rute(u, f.kode);
  assert(kasar < 400, `${u.id} tidak punya jalan ke ${f.nama}`);
  assert(meter <= kasar + 1 && meter + 0.01 >= Math.hypot(garis[0][0] - garis.at(-1)[0], garis[0][1] - garis.at(-1)[1]), `rute ${u.id} ke ${f.nama}`);
}
assert(!bisaLewat(57, 67) && bisaLewat(57, 61));
/* Denah: luas ruang = luas bangunan di PROYEK, tidak ada ruang yang bertumpuk atau keluar dari kavling */
for (const [kode, d] of Object.entries(DENAH)) {
  const luas = d.lantai.flatMap((l) => l.ruang).filter((r) => !LUAR.includes(r.jenis)).reduce((n, r) => n + luasRuang(r), 0);
  assert(Math.abs(luas - PROYEK.tipe[kode].bangunan) < 0.01, `denah ${kode}: ${luas} m2, seharusnya ${PROYEK.tipe[kode].bangunan}`);
  assert.equal(d.lahan[0] * d.lahan[1], PROYEK.tipe[kode].tanah);
  for (const l of d.lantai) {
    const semua = l.ruang.flatMap((r) => r.r.map((q) => [r.nama, ...q]));
    semua.forEach(([n, x, y, w, h], i) => {
      assert(x >= 0 && y >= 0 && x + w <= d.lahan[0] + 1e-6 && y + h <= d.lahan[1] + 1e-6, `${kode} ${n} keluar kavling`);
      for (const [n2, x2, y2, w2, h2] of semua.slice(i + 1)) assert(x + w <= x2 + 1e-6 || x2 + w2 <= x + 1e-6 || y + h <= y2 + 1e-6 || y2 + h2 <= y + 1e-6, `${kode}: ${n} menimpa ${n2}`);
    });
  }
}
console.log("Semua cek lolos.");
