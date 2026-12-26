/* Halaman satu tipe rumah. Tipenya dibaca dari <body data-tipe="...">, angkanya dari data.js. */
(() => {
  const kode = document.body.dataset.tipe, t = PROYEK.tipe[kode], denah = DENAH[kode];
  const jepit = (x) => Math.min(1, Math.max(0, x)), antara = (x, a, b) => jepit((x - a) / (b - a));

  /* ---------- Langit di atas rumah mengikuti jam ---------- */
  const langit = $("#langit-unit"), geser = $("#jam-unit");
  function aturLangit(j) {
    const s = (n, v) => langit.style.setProperty(n, v.toFixed(3));
    s("--senja", antara(j, 15.5, 17.6)); s("--malam", antara(j, 17.8, 19)); s("--redup", 0.55 * antara(j, 16, 17.8) + 0.45 * antara(j, 17.8, 19)); s("--nyala", antara(j, 17, 18.2));
    s("--busur", (j - 6) / 12); isi("#nilai-jam-unit", jamTeks(j)); geser.setAttribute("aria-valuetext", `pukul ${jamTeks(j)}`);
  }
  let putar = 0;
  geser.addEventListener("input", () => { cancelAnimationFrame(putar); aturLangit(+geser.value); });
  if (tenang) aturLangit(+geser.value);
  else {                                                         // pembuka: siang berjalan sampai lampu rumah menyala
    const mulai = performance.now() + 700;
    const maju = (n) => { const p = jepit((n - mulai) / 4200), j = 9 + (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2) * 9.5; geser.value = j; aturLangit(j); if (p < 1) putar = requestAnimationFrame(maju); };
    aturLangit(9); putar = requestAnimationFrame(maju);
  }

  /* ---------- Denah ---------- */
  const daftar = $("#daftar-ruang"), wadah = $("#denah-3d"), tombolLantai = $$("[data-lantai]");
  let d3 = null, lantai = 0, atas = false;
  const angka = (n) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });
  const ukuranRuang = (r) => (r.r.length === 1 ? `${angka(r.r[0][2])} × ${angka(r.r[0][3])} m` : `${angka(luasRuang(r))} m²`);
  function sorot(r) { d3?.sorot(r); $$("button", daftar).forEach((b) => b.setAttribute("aria-pressed", b.ruang === r)); isi("#ukuran-ruang", r ? `${r.nama}, ${ukuranRuang(r)}${r.r.length === 1 ? `, luas ${angka(luasRuang(r))} m²` : ""}` : `Luas bangunan ${t.bangunan} m², tanah ${t.tanah} m²`); }
  function isiDaftar() {
    daftar.replaceChildren(...denah.lantai[lantai].ruang.map((r) => {
      const li = document.createElement("li"), b = li.appendChild(document.createElement("button"));
      b.type = "button"; b.ruang = r; b.innerHTML = `<b>${r.nama}</b><span>${ukuranRuang(r)}</span>`;
      b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && sorot(r)); b.addEventListener("focus", () => sorot(r)); b.addEventListener("click", () => sorot(r));
      return li;
    }));
    tombolLantai.forEach((b) => b.setAttribute("aria-pressed", +b.dataset.lantai === lantai)); sorot(null);
  }
  daftar.addEventListener("pointerleave", () => sorot(null));
  tombolLantai.forEach((b) => b.addEventListener("click", () => { lantai = +b.dataset.lantai; isiDaftar(); d3?.lantai(lantai); }));
  isiDaftar();
  $("#denah-atas").addEventListener("click", (e) => { atas = !atas; e.target.textContent = atas ? "Lihat miring" : "Lihat dari atas"; d3?.atas(atas); $$("[data-putar]").forEach((b) => (b.hidden = atas)); });
  $$("[data-putar]").forEach((b) => b.addEventListener("click", () => d3?.putar(+b.dataset.putar)));
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    buatDenah(wadah, denah, { saatSorot: sorot }).then((x) => { d3 = x; d3.lantai(lantai); }).catch((g) => { console.warn("Denah 3D tidak bisa dimuat.", g); $("#denah").classList.add("tanpa-3d"); });
  }, { rootMargin: "900px" }).observe(wadah);

  /* ---------- Material: lensa membuka foto di titik yang disorot ---------- */
  const lensa = $("#lensa"), titik = $$("[data-titik]");
  const buka = (nama) => titik.forEach((b) => {
    const ya = b.dataset.titik === nama; b.setAttribute("aria-pressed", ya);
    if (ya && b.style.getPropertyValue("--x")) { lensa.style.setProperty("--lx", b.style.getPropertyValue("--x")); lensa.style.setProperty("--ly", b.style.getPropertyValue("--y")); }
  });
  titik.forEach((b) => { b.addEventListener("click", () => buka(b.dataset.titik)); b.addEventListener("focus", () => buka(b.dataset.titik)); b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && buka(b.dataset.titik)); });
  buka("dinding");

  /* ---------- Unit yang masih ada, disaring arah hadap ---------- */
  const punya = KAVLING.filter((u) => u.tipe === kode), peta = $("#kavling-tipe"), info = $("#info-unit"), arahAda = [...new Set(punya.map((u) => u.arah))];
  peta.innerHTML = KAVLING.map((u) => `<rect class="${u.tipe === kode ? u.status : "lain"}" data-id="${u.id}" x="${u.x + 0.3}" y="${u.y + 0.3}" width="${u.w - 0.6}" height="${u.h - 0.6}"/>`).join("");
  let arah = "", unit = null;
  $("#saring-arah").innerHTML = ["", ...arahAda].map((a) => `<button type="button" value="${a}">${a ? `Hadap ${a}` : "Semua arah"}</button>`).join("");
  const cocok = () => punya.filter((u) => u.status === "tersedia" && (!arah || u.arah === arah));
  function tulis() {
    $$("rect", peta).forEach((r) => { const u = KAVLING.find((k) => k.id === r.dataset.id); r.classList.toggle("redup", u.tipe === kode && !!arah && u.arah !== arah); r.classList.toggle("dipilih", u === unit); });
    $$("#saring-arah button").forEach((b) => b.setAttribute("aria-pressed", b.value === arah));
    const j = jamMatahari(unit?.arah ?? (arah || arahAda[0])), sinar = j ? `Hari ini sisi depannya kena matahari langsung sekitar pukul ${jamTeks(j[0])} sampai ${jamTeks(j[1])}.` : "Hari ini sisi depannya tidak kena matahari langsung.";
    info.innerHTML = unit
      ? `<p class="angka-unit">${unit.id}</p><p>Menghadap ${unit.arah}${unit.hoek ? ", unit hoek dengan tanah lebih lebar" : ""}. ${sinar}</p><a class="tombol" target="_blank" rel="noopener">Tanya unit ${unit.id}</a>`
      : `<p class="angka-unit">${cocok().length} unit</p><p>${arah ? `Menghadap ${arah}. ${sinar}` : "masih tersedia. Klik kotak jingga di denah untuk melihat arah hadap dan jam mataharinya."}</p>`;
    if (unit) $("a", info).href = linkWa(`Halo, saya tertarik dengan Blok ${unit.id} tipe ${t.nama} di ${PROYEK.nama}. Apakah unitnya masih ada?`);
  }
  $("#saring-arah").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; arah = b.value; unit = null; tulis(); });
  peta.addEventListener("click", (e) => { const u = KAVLING.find((k) => k.id === e.target.dataset.id); if (u?.tipe === kode && u.status === "tersedia") { unit = unit === u ? null : u; tulis(); } });
  const pilih = $("#pilih-unit");
  pilih.innerHTML = `<option value="">Pilih nomor unit</option>` + cocok().map((u) => `<option value="${u.id}">${u.id}, hadap ${u.arah}</option>`).join("");
  pilih.addEventListener("change", () => { unit = KAVLING.find((u) => u.id === pilih.value) ?? null; tulis(); });
  tulis();

  /* ---------- Cicilan tiga tenor ---------- */
  const { uangMuka, bunga } = PROYEK.kpr, hasil = $$("[data-cicil]").map((el) => ({ el, c: hitungCicilan(t.harga, uangMuka, +el.dataset.cicil, bunga).cicilan })), maks = Math.max(...hasil.map((h) => h.c));
  hasil.forEach(({ el, c }) => { $("b", el).textContent = singkat(c); el.style.setProperty("--t", (c / maks).toFixed(3)); });
  isi("#dasar-cicil", `Uang muka ${uangMuka}%, bunga tetap ${bunga.toLocaleString("id-ID")}% per tahun.`);

  /* ---------- Brosur ---------- */
  const brosur = $("#form-brosur");
  brosur.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = brosur.nama.value.trim(), galat = $("#galat-brosur");
    galat.textContent = nama ? "" : "Isi nama Anda."; brosur.nama.setAttribute("aria-invalid", !nama);
    if (!nama) return brosur.nama.focus();
    window.open(linkWa(`Halo, saya ${nama}. Saya minta brosur tipe ${t.nama} di ${PROYEK.nama}.`), "_blank", "noopener");
  });
})();
