/* Simulasi KPR: gambar kerja terisi menjadi rumah seiring tahun cicilan. Hitungannya ada di data.js.
   Geraknya transisi CSS, jadi bagian ini tidak memerlukan GSAP. */
(() => {
  const bagian = $("#kpr"), form = $("#form-kpr"), geser = $("#tahun-kpr"), rumah = $("#rumah-kpr"), tombol = $("#putar-kpr"), MAKS = +geser.max;
  const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const awal = PROYEK.kpr, foto = (kode, lapis) => `foto/${lapis === "garis" ? "garis-" + kode : `tipe-${kode}-${lapis}`}.webp`;
  const UKURAN = { kirana: [1100, 515], nirmala: [1300, 589], pradana: [1560, 633] };   // ukuran berkas foto, piksel
  const gambar = (kode, lapis, kelas = lapis) => `<img class="${kelas}" src="${foto(kode, lapis)}" width="${UKURAN[kode][0]}" height="${UKURAN[kode][1]}" loading="lazy" decoding="async" alt="">`;

  const ringkas = (n) => (n < 1 ? "Rp 0" : singkat(n));

  /* ---------- Isi form dan kolom grafik ---------- */
  $("#tipe-kpr").innerHTML = Object.entries(PROYEK.tipe).map(([k, t]) => `<label style="--lebar:${UKURAN[k][0]}"><input type="radio" name="tipe" value="${k}">
    <span class="foto-tipe">${gambar(k, "garis")}${gambar(k, "siang", "jadi")}</span><span class="nama-tipe">${t.nama} <small>${singkat(t.harga)}</small></span></label>`).join("");
  const diminta = /* kpr.html?tipe=nirmala */ new URLSearchParams(location.search).get("tipe"); form.tipe.value = PROYEK.tipe[diminta] ? diminta : Object.keys(PROYEK.tipe)[0]; form.uangMuka.value = awal.uangMuka; form.tenor.value = awal.tenor; form.bunga.value = awal.bunga;
  const kolom = Array.from({ length: MAKS }, (_, i) => { const el = document.createElement("i"); el.style.setProperty("--n", i); $("#kolom-kpr").append(el); return el; });

  let h, t, tenor, tipeKini = "", acuan = 0, tahun = 5, tumbuh = diam, giliran = 0;

  /* Angka berputar seperti meteran: tiap digit satu pita 0 sampai 9. <b> tak terlihat, hanya menentukan lebarnya */
  function tulisAngka(el, teks) {
    const pola = teks.replace(/\d/g, "0");
    if (el.dataset.pola !== pola) {
      el.dataset.pola = pola;
      el.innerHTML = [...teks].map((c) => (/\d/.test(c) ? `<span class="digit"><b>0</b><span>${"0123456789".split("").map((d) => `<i>${d}</i>`).join("")}</span></span>` : `<span>${c}</span>`)).join("");
      el.offsetWidth;                                             // mulai dari nol, lalu berputar
    }
    const angka = teks.replace(/\D/g, "");
    $$(".digit > span", el).forEach((d, i) => { d.style.transitionDelay = `${i * 25}ms`; d.style.transform = `translateY(${-10 * angka[i]}%)`; d.previousSibling.textContent = angka[i]; });
  }

  /* ---------- Hitungan ---------- */
  function hitung() {
    const kode = form.tipe.value, dp = +form.uangMuka.value, bunga = +form.bunga.value, persen = bunga.toLocaleString("id-ID");
    t = PROYEK.tipe[kode]; tenor = +form.tenor.value; h = hitungCicilan(t.harga, dp, tenor, bunga);
    const total = h.cicilan * tenor * 12 - h.pinjaman, tertinggi = hitungCicilan(t.harga, 0, 10, +form.bunga.max).cicilan;
    h.sisa = Array.from({ length: MAKS + 1 }, (_, k) => (k >= tenor ? 0 : sisaPinjaman(h.pinjaman, h.cicilan, bunga, k * 12)));

    tulisAngka($("#hasil-cicilan"), rupiah(tumbuh ? h.cicilan : 0).replace(/^Rp 0$/, rupiah(h.cicilan).replace(/\d/g, "0")));
    $("#hasil-suara").textContent = `Cicilan ${rupiah(h.cicilan)} per bulan`;
    const beda = Math.round(h.cicilan) - Math.round(acuan || h.cicilan), chip = $("#beda-cicilan");
    if (beda) chip.textContent = `${beda < 0 ? "Turun" : "Naik"} ${rupiah(Math.abs(beda))}`;
    chip.classList.toggle("tampil", !!beda);
    $("#hasil-pinjaman").textContent = rupiah(h.pinjaman); $("#hasil-bunga").textContent = rupiah(total); $("#hasil-tenor").textContent = `${tenor} tahun`;
    $("#label-dp").textContent = `${dp}%, ${ringkas(h.uangMuka)}`; $("#label-bunga").textContent = `${persen}%`;
    $$("[data-tenor]", form).forEach((el) => (el.textContent = singkat(hitungCicilan(t.harga, dp, +el.dataset.tenor, bunga).cicilan)));

    /* tinggi kolom = cicilan setahun, jadi luas seluruh kolom = total yang dibayar */
    kolom.forEach((el, i) => {
      const ada = tumbuh && i < tenor, tinggi = h.cicilan / tertinggi, pokok = ada ? ((h.sisa[i] - h.sisa[i + 1]) / (h.cicilan * 12)) * tinggi : 0;
      el.style.setProperty("--pokok", pokok.toFixed(4)); el.style.setProperty("--jasa", ada ? Math.max(0, tinggi - pokok).toFixed(4) : 0);
    });
    $("#bebas-kpr").hidden = tenor === MAKS; $("#bebas-kpr").style.left = `${(tenor / MAKS) * 100}%`; $("#bebas-kpr").textContent = `${MAKS - tenor} tahun tanpa cicilan`;

    if (kode !== tipeKini) {
      tipeKini = kode;
      rumah.style.setProperty("--rasio", UKURAN[kode][0] / UKURAN[kode][1]);
      for (const lapis of ["garis", "siang", "gelap", "lampu"]) $(`.${lapis}`, rumah).src = foto(kode, lapis);
      if (!diam) $(".lapis", rumah).animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], { duration: 700, easing: "cubic-bezier(.23, 1, .32, 1)" });
    }
    $("#kirim-kpr").href = linkWa(`Halo, saya menghitung KPR tipe ${t.nama} di ${PROYEK.nama} dengan uang muka ${dp}%, tenor ${tenor} tahun, dan bunga ${persen}%. Estimasi cicilannya ${rupiah(h.cicilan)} per bulan. Mohon dibantu rinciannya.`);
    keTahun(tahun);
  }

  /* ---------- Tahun yang sedang dilihat ---------- */
  function keTahun(k) {
    tahun = k; geser.value = k;
    const kini = new Date(), lunas = k >= tenor, terbayar = 1 - h.sisa[k] / t.harga, persen = Math.floor(terbayar * 100 + 1e-6);
    const pokok = k && k <= tenor ? h.sisa[k - 1] - h.sisa[k] : 0, jasa = k && k <= tenor ? h.cicilan * 12 - pokok : 0;
    rumah.style.setProperty("--isi", terbayar.toFixed(4)); rumah.classList.toggle("lunas", lunas);
    bagian.style.setProperty("--tahun", k / MAKS);
    $("#label-isi").textContent = lunas ? `Lunas ${new Date(kini.getFullYear() + tenor, kini.getMonth()).toLocaleDateString("id-ID", { month: "long", year: "numeric" })}` : k ? `${persen}% harga rumah terbayar` : `Uang muka ${persen}%`;
    $("#tahun-ke").textContent = k === 0 ? "Akad kredit" : k > tenor ? "Sudah lunas" : `Tahun ke-${k}`;
    $("#tahun-kalender").textContent = kini.getFullYear() + k;
    $("#sisa-kpr").textContent = ringkas(h.sisa[k]); $("#pokok-kpr").textContent = ringkas(pokok); $("#jasa-kpr").textContent = ringkas(jasa);
    geser.setAttribute("aria-valuetext", `${$("#tahun-ke").textContent}, sisa pinjaman ${ringkas(h.sisa[k])}, pokok ${ringkas(pokok)}, bunga ${ringkas(jasa)}`);
    kolom.forEach((el, i) => { el.classList.toggle("lewat", i < k); el.classList.toggle("kini", i === k - 1); });
  }

  /* ---------- Putar dari akad sampai lunas ---------- */
  const berhenti = () => { clearTimeout(giliran); giliran = 0; tombol.textContent = "Putar"; };
  function putar() {
    berhenti(); tombol.textContent = "Jeda";
    if (tahun >= tenor) keTahun(0);
    const maju = () => { if (tahun >= tenor) return berhenti(); keTahun(tahun + 1); giliran = setTimeout(maju, 260); };
    giliran = setTimeout(maju, 700);
  }
  tombol.addEventListener("click", () => (giliran ? berhenti() : putar()));

  geser.addEventListener("input", () => { berhenti(); keTahun(+geser.value); });
  geser.addEventListener("pointermove", (e) => {                 // sorotan mouse memilih kolom, tanpa perlu klik
    if (e.pointerType !== "mouse" || e.buttons) return;
    const k = Math.min(MAKS, Math.max(0, Math.ceil(((e.offsetX - 8) / (geser.clientWidth - 16)) * MAKS)));
    if (k !== tahun) { berhenti(); keTahun(k); }
  });
  form.addEventListener("input", (e) => {
    berhenti();
    if (e.target.name === "uangMuka") tahun = 0;                 // uang muka terlihat di rumah sebagai bagian yang sudah terbayar
    if (e.target.name === "tenor") tahun = +form.tenor.value;    // tenor terlihat sebagai tanggal lunas
    hitung();
  });
  form.addEventListener("change", () => (acuan = h.cicilan));
  form.addEventListener("submit", (e) => e.preventDefault());
  $$("[data-hitung]").forEach((a) => a.addEventListener("click", () => { form.tipe.value = a.dataset.hitung; hitung(); acuan = h.cicilan; }));

  hitung(); acuan = h.cicilan;
  if (!diam) new IntersectionObserver((masuk, pengamat) => {
    if (!masuk.at(-1).isIntersecting) return;
    pengamat.disconnect(); tumbuh = true; tahun = 0; hitung();
    Promise.allSettled($$(".garis, .siang", rumah).map((g) => g.decode())).then(() => tahun === 0 && !giliran && putar());
  }, { rootMargin: "-35% 0px" }).observe(bagian);
})();
