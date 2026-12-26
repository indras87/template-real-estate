/* Halaman selain homepage. Tiap blok hanya berjalan bila elemennya ada di halaman itu. */
const simpanLokal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* penyimpanan dimatikan: pilihan tidak diingat */ } };
const bacaLokal = (k) => { try { return JSON.parse(localStorage.getItem(k)) ?? []; } catch { return []; } };
const jika = (s, isiBlok) => { const el = $(s); if (el) isiBlok(el); };
const denganTanda = (teks) => teks.replace(/\[[^\]]+\]/g, (m) => `<span class="isi">${m}</span>`);

/* ---------- tipe.html: rumah di luar kemampuan kembali menjadi gambar kerja ---------- */
jika("#banding", (el) => {
  const form = $("#form-banding"), { uangMuka, tenor, bunga } = PROYEK.kpr;
  const KAMAR = { kirana: 2, nirmala: 3, pradana: 4 }, rumah = $$("[data-rumah]", el);
  const cicil = Object.fromEntries(Object.entries(PROYEK.tipe).map(([k, t]) => [k, hitungCicilan(t.harga, uangMuka, tenor, bunga).cicilan]));
  function saring() {
    const batas = +form.batas.value * 1e6, kamar = +form.kamar.value;
    isi("#label-batas", +form.batas.value >= +form.batas.max ? "Berapa saja" : singkat(batas));
    const masuk = rumah.filter((r) => { const k = r.dataset.rumah, ya = (+form.batas.value >= +form.batas.max || cicil[k] <= batas) && KAMAR[k] >= kamar; r.classList.toggle("luar", !ya); $$(`[data-kolom="${k}"]`).forEach((c) => c.classList.toggle("luar", !ya)); return ya; });
    isi("#hasil-banding", masuk.length === 3 ? "Ketiga tipe cocok" : masuk.length ? `${masuk.map((r) => PROYEK.tipe[r.dataset.rumah].nama).join(" dan ")} cocok` : `Belum ada yang cocok. Cicilan terendah ${singkat(Math.min(...Object.values(cicil)))} per bulan`);
  }
  form.addEventListener("input", saring); form.addEventListener("submit", (e) => e.preventDefault()); saring();
  const sorotKolom = (k) => { $$("[data-kolom], [data-rumah], [data-petak]").forEach((c) => c.classList.toggle("sorot", (c.dataset.kolom ?? c.dataset.rumah ?? c.dataset.petak) === k)); };
  document.addEventListener("pointerover", (e) => { const c = e.target.closest?.("[data-kolom], [data-rumah], [data-petak]"); sorotKolom(c ? c.dataset.kolom ?? c.dataset.rumah ?? c.dataset.petak : ""); });
});

/* ---------- fasilitas.html: denah menempel, rutenya berganti mengikuti foto yang sedang dibaca ---------- */
jika("#jelajah", (el) => {
  const asal = $("#asal"), garis = $("#rute"), jalan = $("#pejalan"), babak = $$("[data-fasilitas]", el);
  const siap = KAVLING.filter((u) => u.status === "tersedia");
  let kini = babak[0].dataset.fasilitas, putar = 0;
  asal.innerHTML = siap.map((u) => `<option value="${u.id}">${u.id}, ${PROYEK.tipe[u.tipe].nama}</option>`).join("");
  $("#rumah-peta").innerHTML = KAVLING.map((u) => `<rect class="${u.status}" data-id="${u.id}" x="${u.x + 0.3}" y="${u.y + 0.3}" width="${u.w - 0.6}" height="${u.h - 0.6}"/>`).join("");
  function tulis() {
    const u = KAVLING.find((k) => k.id === asal.value), { garis: g, meter } = rute(u, kini);
    $$("#rumah-peta rect").forEach((r) => r.classList.toggle("asal", r.dataset.id === u.id));
    babak.forEach((b) => { const m = rute(u, b.dataset.fasilitas).meter; $(".menit", b).textContent = `${menitJalan(m)} menit jalan kaki`; b.classList.toggle("aktif", b.dataset.fasilitas === kini); });
    $$("[data-ke]").forEach((a) => (a.dataset.ke === kini ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    garis.setAttribute("d", "M" + [[u.x + u.w / 2, u.y + u.h / 2], ...g].join("L")); $("#tujuan-rute").setAttribute("transform", `translate(${g.at(-1)})`);
    isi("#hasil-rute", `${FASILITAS.find((f) => f.kode === kini).nama}, sekitar ${Math.max(10, Math.round(meter / 10) * 10)} meter dari ${u.id}`);
    cancelAnimationFrame(putar);
    const total = garis.getTotalLength(), mulai = performance.now(), lama = tenang ? 1 : 500 + total * 9;
    const maju = (n) => { const p = Math.min(1, (n - mulai) / lama), e = 1 - (1 - p) ** 3, q = garis.getPointAtLength(total * e); garis.style.strokeDashoffset = 1 - e; jalan.setAttribute("transform", `translate(${q.x} ${q.y})`); if (p < 1) putar = requestAnimationFrame(maju); };
    putar = requestAnimationFrame(maju);
  }
  asal.addEventListener("change", tulis);
  $("#rumah-peta").addEventListener("click", (e) => { if (e.target.matches(".tersedia")) { asal.value = e.target.dataset.id; tulis(); } });
  const pengamat = new IntersectionObserver((masuk) => { const m = masuk.filter((e) => e.isIntersecting).at(-1); if (m && m.target.dataset.fasilitas !== kini) { kini = m.target.dataset.fasilitas; tulis(); } }, { rootMargin: "-48% 0px -48% 0px" });
  babak.forEach((b) => pengamat.observe(b));
  asal.value = siap.some((u) => u.id === "B-38") ? "B-38" : siap[0].id; tulis();
});

/* ---------- lokasi.html: petunjuk arah sebagai jalan yang digambar ---------- */
jika("#arah", () => {
  const pilih = $("#pilih-arah"), jalur = $("#jalur-arah"), lewat = $("#lewat-arah"), mobil = $("#mobil-arah"), simpul = $("#simpul-arah"), daftar = $("#langkah-arah"), svg = $("#skema-arah");
  let titik = [], panjang = [], kini = -1, di = 0, putar = 0;
  pilih.innerHTML = ARAH_JALAN.map((a, i) => `<button type="button" value="${i}">${a.dari}</button>`).join("");
  function gambar(i) {
    let x = 0, y = 0, a = -90; const P = 34; titik = [[0, 0]];
    for (const [belok] of ARAH_JALAN[i].langkah) { a += { kiri: -90, kanan: 90, lurus: 0 }[belok]; x += Math.round(Math.cos((a * Math.PI) / 180)) * P; y += Math.round(Math.sin((a * Math.PI) / 180)) * P; titik.push([x, y]); }
    const xs = titik.map((p) => p[0]), ys = titik.map((p) => p[1]), m = 16, w = Math.max(100, Math.max(...xs) - Math.min(...xs) + m * 2), h = Math.max(...ys) - Math.min(...ys) + m * 2;
    svg.setAttribute("viewBox", `${(Math.min(...xs) + Math.max(...xs) - w) / 2} ${Math.min(...ys) - m} ${w} ${h}`);
    const d = "M" + titik.join("L"); jalur.setAttribute("d", d); lewat.setAttribute("d", d); $("#tengah-arah").setAttribute("d", d);
    panjang = titik.map((_, k) => titik.slice(1, k + 1).reduce((s, p, j) => s + Math.hypot(p[0] - titik[j][0], p[1] - titik[j][1]), 0));
    simpul.innerHTML = titik.slice(1).map(([px, py], k) => `<g data-k="${k}" transform="translate(${px} ${py})"><circle r="5.4"/><text y="2.4">${k + 1}</text></g>`).join("");
    daftar.innerHTML = ARAH_JALAN[i].langkah.map(([, teks]) => `<li><button type="button"><span>${denganTanda(teks)}</span></button></li>`).join("");
    $$("button", daftar).forEach((b, k) => { b.addEventListener("click", () => ke(k)); b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && ke(k)); });
    $$("button", pilih).forEach((b) => b.setAttribute("aria-pressed", +b.value === i));
    di = 0; kini = -1; ke(tenang ? titik.length - 2 : 0);
  }
  function ke(k) {
    if (k === kini) return; kini = k;
    $$("button", daftar).forEach((b, j) => b.setAttribute("aria-pressed", j === k)); $$("g", simpul).forEach((g, j) => g.classList.toggle("lewat", j <= k));
    const dari = di, sampai = panjang[k + 1], total = panjang.at(-1), mulai = performance.now(), lama = tenang ? 1 : 350 + Math.abs(sampai - dari) * 14;
    cancelAnimationFrame(putar);
    const maju = (n) => {
      const p = Math.min(1, (n - mulai) / lama), e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; di = dari + (sampai - dari) * e;
      const q = lewat.getPointAtLength(di), r = lewat.getPointAtLength(Math.min(total, di + 1)), b = lewat.getPointAtLength(Math.max(0, di - 1));
      lewat.style.strokeDasharray = `${di} ${total + 9}`; mobil.setAttribute("transform", `translate(${q.x} ${q.y}) rotate(${(Math.atan2(r.y - b.y, r.x - b.x) * 180) / Math.PI})`);
      if (p < 1) putar = requestAnimationFrame(maju);
    };
    putar = requestAnimationFrame(maju);
  }
  $$("button", pilih).forEach((b) => b.addEventListener("click", () => gambar(+b.value)));
  $$("[data-arah-langkah]").forEach((b) => b.addEventListener("click", () => ke(Math.min(titik.length - 2, Math.max(0, kini + +b.dataset.arahLangkah)))));
  gambar(0);
});

/* ---------- kpr.html dan artikel: daftar yang bisa dicentang, tersimpan di perangkat pengunjung ---------- */
$$("[data-daftar]").forEach((el) => {
  const kunci = `daftar-${el.dataset.daftar}`, kotak = $$('input[type="checkbox"]', el), map = $(".map-berkas", el);
  const sudah = new Set(bacaLokal(kunci)); kotak.forEach((k) => (k.checked = sudah.has(k.value)));
  function tulis(baru) {
    const tampak = kotak.filter((k) => !k.closest("[hidden]")), siap = tampak.filter((k) => k.checked);
    isi(`[data-hasil="${el.dataset.daftar}"]`, siap.length === tampak.length ? `Semua sudah ${el.dataset.kata}` : `${siap.length} dari ${tampak.length} sudah ${el.dataset.kata}`);
    el.style.setProperty("--maju", siap.length / tampak.length);
    if (map) { const lama = new Set($$(".lembar", map).map((l) => l.dataset.nilai)); $$(".lembar", map).forEach((l) => !siap.some((k) => k.value === l.dataset.nilai) && l.remove());
      siap.forEach((k, i) => { if (lama.has(k.value)) return; const l = $(".tumpukan", map).appendChild(Object.assign(document.createElement("span"), { className: "lembar", textContent: k.value })); l.dataset.nilai = k.value; const sudut = ((k.value.length * 7) % 9) - 4; l.style.rotate = `${sudut}deg`; if (baru && !tenang) l.animate([{ translate: "60% -90%", rotate: "24deg", opacity: 0 }, { translate: "0 0", rotate: `${sudut}deg`, opacity: 1 }], { duration: 520, easing: "cubic-bezier(.23, 1, .32, 1)" }); });
      $$(".lembar", map).forEach((l, i) => l.style.setProperty("--u", i)); }
    const kirim = $("[data-kirim-daftar]", el);
    if (kirim) { const sisa = tampak.filter((k) => !k.checked).map((k) => `- ${k.value}`); kirim.href = linkWa([`Berkas KPR ${PROYEK.nama}`, siap.length && `Sudah siap:\n${siap.map((k) => `- ${k.value}`).join("\n")}`, sisa.length && `Belum:\n${sisa.join("\n")}`].filter(Boolean).join("\n\n")); }
    simpanLokal(kunci, kotak.filter((k) => k.checked).map((k) => k.value));
  }
  el.addEventListener("change", (e) => { if (e.target.name === "pekerjaan") $$("[data-untuk]", el).forEach((b) => (b.hidden = b.dataset.untuk !== e.target.value)); tulis(true); });
  tulis();
});

/* ---------- legalitas.html: empat hal yang dicocokkan di surat pesanan ---------- */
jika("#surat", (surat) => {
  const tombol = $$("#cek-surat button"), bagian = $$("[data-cek]", surat);
  const pilih = (i) => { tombol.forEach((b, k) => b.setAttribute("aria-pressed", k === i)); bagian.forEach((b) => b.classList.toggle("aktif", +b.dataset.cek === i)); surat.dataset.fokus = i; };
  tombol.forEach((b, i) => { b.addEventListener("click", () => pilih(i)); b.addEventListener("focus", () => pilih(i)); b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pilih(i)); });
  bagian.forEach((b) => b.addEventListener("click", () => pilih(+b.dataset.cek)));
  pilih(0);
});
jika("#istilah", (el) => {
  const tombol = $$("button", el), teks = $$("[data-arti]", el);
  const pilih = (i) => { tombol.forEach((b, k) => b.setAttribute("aria-pressed", k === i)); teks.forEach((p, k) => (p.hidden = k !== i)); };
  tombol.forEach((b, i) => { b.addEventListener("click", () => pilih(i)); b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pilih(i)); });
  pilih(0);
});

/* ---------- tentang.html: 136 rumah menurut statusnya ---------- */
jika("#peta-status", (peta) => {
  peta.innerHTML = KAVLING.map((u, i) => `<rect class="${u.status}" style="--i:${i}" x="${u.x + 0.3}" y="${u.y + 0.3}" width="${u.w - 0.6}" height="${u.h - 0.6}"/>`).join("");
  $$("[data-status]").forEach((b) => {
    $("b", b).textContent = KAVLING.filter((u) => u.status === b.dataset.status).length;
    const nyala = (ya) => peta.parentElement.setAttribute("data-hanya", ya ? b.dataset.status : "");
    b.addEventListener("pointerenter", () => nyala(true)); b.addEventListener("pointerleave", () => nyala(false)); b.addEventListener("focus", () => nyala(true)); b.addEventListener("blur", () => nyala(false));
  });
});

/* ---------- kontak.html: jam buka pada garis 24 jam ---------- */
jika("#garis-jam", (el) => {
  const [jam, menit] = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }).split(":").map(Number), kini = jam + menit / 60;
  const s = (n, v) => el.style.setProperty(n, v / 24); s("--buka", bukaKantor); s("--tutup", tutupKantor); s("--kini", kini);
  const buka = kini >= bukaKantor && kini < tutupKantor, sisa = buka ? tutupKantor - kini : (bukaKantor - kini + 24) % 24, j = Math.floor(sisa), m = Math.round((sisa - j) * 60);
  isi("#status-jam", `${buka ? "Sedang buka, tutup" : "Sedang tutup, buka"} ${[j && `${j} jam`, m && `${m} menit`].filter(Boolean).join(" ") || "sebentar"} lagi`);
  isi("#jam-kini", `${jamTeks(kini)} WIB`);
});

/* ---------- galeri.html ---------- */
jika("#galeri-foto", (el) => {
  const gambar = $$("figure", el), saring = $$("[data-kategori]"), kotak = $("#lihat-foto"), besar = $("img", kotak), ket = $("p", kotak);
  let tampak = gambar, kini = 0;
  function pilih(k) {
    saring.forEach((b) => b.setAttribute("aria-pressed", b.dataset.kategori === k));
    const dulu = new Map(gambar.filter((f) => !f.hidden).map((f) => [f, f.getBoundingClientRect()]));
    gambar.forEach((f) => (f.hidden = !!k && f.dataset.jenis !== k)); tampak = gambar.filter((f) => !f.hidden);
    if (tenang) return;
    tampak.forEach((f) => { const a = dulu.get(f), b = f.getBoundingClientRect(); f.animate(a ? [{ transformOrigin: "0 0", transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transformOrigin: "0 0", transform: "none" }] : [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], { duration: 560, easing: "cubic-bezier(.23, 1, .32, 1)" }); });
  }
  saring.forEach((b) => { b.addEventListener("click", () => pilih(b.dataset.kategori)); const n = $("small", b); if (n) n.textContent = gambar.filter((f) => !b.dataset.kategori || f.dataset.jenis === b.dataset.kategori).length; });
  function buka(i, arah = 0) {
    kini = (i + tampak.length) % tampak.length; const f = tampak[kini], g = $("img", f);
    besar.src = g.currentSrc || g.src; besar.alt = g.alt; besar.width = g.width; besar.height = g.height; ket.textContent = $("figcaption", f).textContent;
    if (arah && !tenang) besar.animate([{ clipPath: arah > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { duration: 420, easing: "cubic-bezier(.23, 1, .32, 1)" });
  }
  el.addEventListener("click", (e) => { const f = e.target.closest("figure"); if (f) { buka(tampak.indexOf(f)); kotak.showModal(); } });
  $$("[data-foto]", kotak).forEach((b) => b.addEventListener("click", () => buka(kini + +b.dataset.foto, +b.dataset.foto)));
  kotak.addEventListener("keydown", (e) => { const a = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (a) buka(kini + a, a); });
  kotak.addEventListener("click", (e) => e.target === kotak && kotak.close());
  $("#tutup-foto").addEventListener("click", () => kotak.close());
  pilih("");
});

/* ---------- artikel biaya: BPHTB = tarif x (harga - NPOPTKP) ---------- */
jika("#hitung-bphtb", (form) => {
  const tulis = () => {
    const harga = PROYEK.tipe[form.tipe.value].harga, bebas = +form.bebas.value * 1e6, pajak = Math.max(0, harga - bebas) * 0.05;
    isi("#label-bebas", singkat(bebas)); isi("#hasil-bphtb", rupiah(pajak)); isi("#rumus-bphtb", `5% × (${rupiah(harga)} - ${rupiah(bebas)})`);
    form.style.setProperty("--bebas", bebas / harga);
  };
  form.addEventListener("input", tulis); form.addEventListener("submit", (e) => e.preventDefault()); tulis();
});

/* ---------- 404: rumahnya hanya ada di dalam lensa ---------- */
jika("#lensa-404", (el) => el.addEventListener("pointermove", (e) => { const k = el.getBoundingClientRect(); el.style.setProperty("--lx", `${((e.clientX - k.left) / k.width) * 100}%`); el.style.setProperty("--ly", `${((e.clientY - k.top) / k.height) * 100}%`); }));

/* ---------- Gerak bersama: scroll halus, judul naik per baris, foto terbuka, nama di kaki melebar ---------- */
(() => {
  if (!window.gsap || !window.ScrollTrigger || tenang) return;
  gsap.registerPlugin(ScrollTrigger); document.documentElement.classList.add("gerak");
  if (window.Lenis) { const l = new Lenis({ lerp: 0.115, anchors: { offset: -84 } }); l.on("scroll", ScrollTrigger.update); gsap.ticker.add((w) => l.raf(w * 1000)); gsap.ticker.lagSmoothing(0); }
  if (window.SplitText) { gsap.registerPlugin(SplitText); document.fonts.ready.then(() => $$("main h2:not(.simpan)").filter((h) => !h.closest("[hidden]")).forEach((h) => SplitText.create(h, { type: "lines", mask: "lines", linesClass: "baris", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 115, duration: 0.95, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: h, start: "top 92%", once: true } }) }))); }
  $$("[data-buka]").forEach((f) => gsap.fromTo(f, { clipPath: "inset(14% 10% 14% 10%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: f, start: "top 95%", end: "top 35%", scrub: 0.4 } }));
  $$("[data-buka] img").forEach((g) => gsap.fromTo(g, { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: g, start: "top bottom", end: "bottom top", scrub: true } }));
  const nama = $(".kaki .logo"), lebar = { w: 75 };
  gsap.to(lebar, { w: 125, ease: "none", onUpdate: () => (nama.style.fontStretch = lebar.w + "%"), scrollTrigger: { trigger: ".kaki", start: "top 95%", end: "bottom bottom", scrub: 0.4 } });
  addEventListener("load", () => ScrollTrigger.refresh());
})();
