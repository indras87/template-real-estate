/* Semua animasi scroll. File ini hanya menambah: tanpa GSAP atau dengan reduced motion, halaman tetap lengkap.
   Satuan garis waktu cerita = satu tinggi layar yang di-scroll. */
(() => {
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const akar = document.documentElement, hero = $(".hero"), panel = $(".panel"), KEPALA = 68;
  akar.classList.add("gerak", "cerita-aktif");
  const campur = gsap.utils.interpolate, jepit = gsap.utils.clamp(0, 1);
  let putusTipe = null;

  /* ---------- Scroll halus ---------- */
  const lenis = window.Lenis ? new Lenis({ lerp: 0.115, wheelMultiplier: 1 }) : null;
  if (lenis) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // panel hanya menahan scroll bila isinya memang lebih tinggi dari layar
  panel.addEventListener("wheel", () => panel.toggleAttribute("data-lenis-prevent", panel.scrollHeight > panel.clientHeight + 1), { capture: true, passive: true });
  const keY = (y, langsung) => (lenis ? lenis.scrollTo(y, langsung ? { immediate: true, force: true } : { duration: 1.1 }) : scrollTo(0, y));
  const tujuanY = (el) => el.id === "pilih" ? hero.offsetTop + hero.offsetHeight - innerHeight
    : el.getBoundingClientRect().top + scrollY - KEPALA - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) + (el.id === "beranda" ? 0 : 1);
  const tuntaskan = () => { ScrollTrigger.update(); ScrollTrigger.getAll().forEach((t) => { const s = t.getTween?.(); if (typeof s?.progress === "function") s.progress(1); }); };
  let xKlik = 0;
  function pergiKe(el, selesai) {
    const y = el.id === "beranda" ? 0 : tujuanY(el);
    const akhiri = () => { if (!el.matches("a, button, input")) el.tabIndex = -1; el.focus({ preventScroll: true }); selesai?.(); };
    if (Math.abs(y - scrollY) < innerHeight * 2.2) { keY(y); akhiri(); return; }
    Pindah.section(() => { keY(el.id === "beranda" ? 0 : tujuanY(el), true); tuntaskan(); akhiri(); }, y > scrollY, xKlik);
  }
  /* gambar section tujuan mulai diunduh sejak tautannya disorot, jadi sudah ada saat bilahnya terbuka */
  const siapkan = (e) => { const a = e.target.closest?.('a[href^="#"]'), el = a && document.getElementById(a.getAttribute("href").slice(1)); if (el) $$('img[loading="lazy"]', el).forEach((g) => (g.loading = "eager")); };
  for (const jenis of ["pointerover", "pointerdown", "focusin"]) document.addEventListener(jenis, siapkan, { passive: true });
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'), el = a && document.getElementById(a.getAttribute("href").slice(1));
    if (!el || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    history.pushState(null, "", a.getAttribute("href"));
    xKlik = jepit(e.clientX / innerWidth) * (innerWidth - 1);
    pergiKe(el);
  });

  /* ---------- Cerita satu hari di hero ---------- */
  // Adegan kamera: sudut (radian), el (kemiringan), jarak dan titik tuju (meter), g = geser fokus supaya kartu teks tidak menutupi
  const ADEGAN = {
    gerbang: { sudut: -0.42, el: 0.3, jarak: 78, tx: -11, ty: 3, tz: 58, gx: 0.15, gy: -0.14 },
    gerbang2: { sudut: -0.12, el: 0.26, jarak: 66, tx: -11, ty: 3, tz: 57, gx: 0.15, gy: -0.14 },
    jalan: { sudut: -1.53, el: 0.17, jarak: 74, tx: 6, ty: 2.5, tz: 46.2, gx: -0.13, gy: -0.12 },
    jalan2: { sudut: -1.6, el: 0.12, jarak: 62, tx: 20, ty: 2.5, tz: 46.4, gx: -0.13, gy: -0.12 },
    taman: { sudut: -0.55, el: 0.62, jarak: 118, tx: -10, ty: 0, tz: -1, gx: 0.15, gy: -0.13 },
    taman2: { sudut: 0.12, el: 0.5, jarak: 100, tx: -6, ty: 0, tz: -1, gx: 0.15, gy: -0.13 },
    rumah: { sudut: -0.72, el: 0.55, jarak: 62, tx: -18.5, ty: 6.6, tz: 35, gx: -0.13, gy: -0.12 },
    rumah2: { sudut: -0.38, el: 0.5, jarak: 56, tx: -18.5, ty: 6.6, tz: 35, gx: -0.13, gy: -0.12 },
    senja: { sudut: -0.3, el: 0.42, jarak: 300, tx: 4, ty: 0, tz: 6, gx: 0.13, gy: -0.08 },
  };
  const S = { c: 0, jam: 8, tenggelam: 0, buka: 0, lompat: 0, papasan: 0, ...ADEGAN.gerbang };
  const JAM = [[0, 8], [1.1, 9], [2.3, 10.5], [3.5, 12.5], [5.05, 15.5], [6.6, 17.6], [7.3, 17.75]];
  let model = null, garis = null, jamPengguna = 8, digeser = false, dalam = false, diAkhir = false, tinggi = 1, panjang = 7.7;
  const layarLebar = matchMedia("(min-width: 1001px)");

  function terapkan() {
    if (!model) return;
    const u = (garis?.time() ?? 0);
    model.aturAkhir(u > 3);
    hero.classList.toggle("akhir", u > 3);
    hero.classList.toggle("bercerita", S.c > 0.3);
    if (layarLebar.matches) panel.inert = S.c > 0.4; else panel.inert = false;
    const masuk = S.c > 0.001;
    if (masuk && !dalam) { if (!denah.hidden) lihatDenah(false); if (saring !== "semua" || info.querySelector("h2")) aturSaring("semua"); geserJam.step = "any"; }
    if (!masuk && (dalam || u > 3 !== diAkhir)) {                // sampai di salah satu ujung cerita: pagi di awal, senja di akhir
      geserJam.step = "0.25";
      jamPengguna = u > 3 ? 17.75 : 8;
      geserJam.value = jamPengguna; aturJam(jamPengguna);
    }
    diAkhir = u > 3;
    if (masuk) {
      jamPengguna = u > 3 ? 17.75 : 8;
      const j = campur(jamPengguna, S.jam, S.c);
      if (!digeser) geserJam.value = j;
      aturJam(j);
    }
    model.ceritakan({ c: S.c, sudut: S.sudut, el: S.el, jarak: S.jarak, tx: S.tx, ty: S.ty, tz: S.tz, gx: layarLebar.matches ? S.gx : 0, gy: layarLebar.matches ? 0 : -S.gy, tenggelam: S.tenggelam, buka: S.buka, lompat: S.lompat, papasan: S.papasan });
    dalam = masuk;
  }

  const hitungSisa = $("#hitung-sisa"), jumlahSisa = hitungStatus("tersedia");
  function susunCerita() {
    garis?.scrollTrigger?.kill(); garis?.kill();
    gsap.set([".hero-teks", panel], { clearProps: "all" });
    const lebarkah = layarLebar.matches, bab = $$(".bab").map((b) => +getComputedStyle(b).getPropertyValue("--layar"));
    const jumlah = bab.reduce((x, y) => x + y, 0);
    tinggi = $(".panggung-tetap").offsetHeight + KEPALA;
    panjang = lebarkah ? jumlah + 1 : jumlah + 0.95;
    const tl = gsap.timeline({ defaults: { ease: "sine.inOut" }, onUpdate: terapkan, scrollTrigger: { trigger: hero, start: `top ${KEPALA}px`, end: () => `+=${panjang * tinggi}`, scrub: 0.7 } });
    const kam = (nama, dur, pada, ease = "power2.inOut") => tl.to(S, { ...ADEGAN[nama], ...(!lebarkah && nama.startsWith("rumah") ? { jarak: ADEGAN[nama].jarak * 0.74, gy: -0.1 } : {}), duration: dur, ease }, pada);
    JAM.slice(1).forEach(([u, j], i) => tl.to(S, { jam: j, duration: u - JAM[i][0], ease: "none" }, JAM[i][0]));
    tl.fromTo(S, { c: 0 }, { c: 1, duration: 0.85, ease: "power2.inOut" }, 0.02)
      .to(".hero-teks", { autoAlpha: 0, y: -50, duration: 0.28 }, 0.03);
    if (lebarkah) tl.to(panel, { xPercent: 102, duration: 0.45, ease: "power2.in" }, 0.05);
    kam("gerbang2", 0.75, 0.87, "none"); kam("jalan", 0.6, 1.62);
    tl.fromTo(S, { papasan: 0 }, { papasan: 1, duration: 1.5, ease: "none" }, 1.62);
    kam("jalan2", 0.65, 2.22, "none"); kam("taman", 0.55, 2.87);
    kam("taman2", 0.65, 3.42, "none"); kam("rumah", 0.6, 4.07);
    tl.to(S, { tenggelam: 1, duration: 0.45 }, 4.1).to(S, { buka: 1, duration: 0.65, ease: "power1.inOut" }, 4.5);
    kam("rumah2", 0.9, 4.67, "none");
    tl.to(S, { buka: 0, duration: 0.4 }, 5.5).to(S, { tenggelam: 0, duration: 0.35 }, 5.8);
    kam("senja", 0.75, 5.72);
    tl.fromTo(S, { lompat: 0 }, { lompat: 1, duration: 0.75, ease: "none" }, 6.15);
    tl.fromTo({ n: 0 }, { n: 0 }, { n: jumlahSisa, duration: 0.6, ease: "none", onUpdate() { hitungSisa.textContent = Math.round(this.targets()[0].n); } }, 6.15);
    const pulang = panjang - 0.75;
    tl.to(S, { c: 0, duration: 0.6, ease: "power2.inOut" }, pulang);
    if (lebarkah) tl.to(panel, { xPercent: 0, duration: 0.45, ease: "power2.out" }, pulang + 0.18);
    tl.set({}, {}, panjang);
    garis = tl;
  }

  /* Menggeser jam saat cerita berjalan = menggeser halaman ke jam itu */
  geserJam.addEventListener("pointerdown", () => (digeser = true));
  addEventListener("pointerup", () => (digeser = false));
  saatGeserJam = (j) => {
    if (S.c < 0.5) return false;
    let k = 1; while (k < JAM.length - 1 && j > JAM[k][1]) k++;
    const [u0, j0] = JAM[k - 1], [u1, j1] = JAM[k];
    keY(jepitAntara(u0 + ((j - j0) / (j1 - j0)) * (u1 - u0), 0.9, panjang - 0.8) * tinggi, true);
    return true;
  };
  const jepitAntara = (x, a, b) => Math.min(b, Math.max(a, x));
  /* Di HP panel ada di bawah cerita: ketuk rumah di awal langsung membawa ke sana */
  saatPilihUnit = (id) => { if (!layarLebar.matches && scrollY < tinggi) pergiKe($("#pilih"), () => tampilkan(id)); else tampilkan(id); };

  /* ---------- Section lain ---------- */
  function animasiSection(lebarkah) {
    /* Judul: baris naik dari balik garis dasarnya */
    $$("main h2").filter((h) => !h.closest("[hidden], #info-kavling")).forEach((h) => SplitText.create(h, {
      type: "lines", mask: "lines", linesClass: "baris", autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, { yPercent: 115, duration: 0.95, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: h, start: "top 92%", once: true } }),
    }));

    /* Tipe: rumah naik dari tanah, lalu satu hari berjalan di langitnya. Di desktop, kursor di atas langit memutar jamnya. */
    const jalanan = $(".jalanan"), hari = gsap.timeline({ paused: true, defaults: { ease: "none" } }), gelap = $$(".badan .gelap"), lampu = $$(".badan .lampu");
    hari.fromTo(".lintasan", { rotation: -48 }, { rotation: 132, duration: 1 }, 0).fromTo(".awan", { xPercent: -3 }, { xPercent: 3, duration: 1 }, 0)
      .to(".senja", { opacity: 1, duration: 0.22 }, 0.32).to(".awan", { opacity: 0.2, duration: 0.4 }, 0.4)
      .to(".matahari-senja", { opacity: 1, duration: 0.2 }, 0.32)
      .to(gelap, { opacity: 0.4, duration: 0.2 }, 0.36).to(gelap, { opacity: 1, duration: 0.2 }, 0.58)
      .to([".matahari", ".matahari-senja"], { opacity: 0, duration: 0.1 }, 0.62).to(".malam", { opacity: 1, duration: 0.22 }, 0.6).to(".aspal i", { opacity: 1, duration: 0.24 }, 0.56)
      .to(lampu, { opacity: 1, duration: 0.035, stagger: 0.09 }, 0.46);
    const jam = { scroll: 0, kursor: 0, c: 0 }, putarHari = () => hari.progress(campur(jam.scroll, jam.kursor, jam.c));
    let gerakKursor = 0;
    const lepas = () => jam.c && gsap.to(jam, { c: 0, duration: 0.7, ease: "power2.inOut", overwrite: "auto", onUpdate: putarHari });
    gsap.to(jam, { scroll: 1, ease: "none", onUpdate: putarHari, scrollTrigger: { trigger: jalanan, start: lebarkah ? "top 66%" : "top 55%", end: lebarkah ? "top 6%" : "bottom 80%", scrub: 0.8, onUpdate: () => performance.now() - gerakKursor > 250 && lepas() } });
    putusTipe = new AbortController();
    if (lebarkah) {
      jalanan.addEventListener("pointermove", (e) => {
        const k = $(".langit-tipe").getBoundingClientRect();
        if (e.pointerType !== "mouse") return;
        if (e.clientY > k.bottom) return lepas();
        gerakKursor = performance.now();
        if (jam.c < 0.01) jam.kursor = hari.progress();
        gsap.to(jam, { c: 1, kursor: jepit((e.clientX / k.width - 0.06) / 0.88), duration: 0.7, ease: "power2.out", overwrite: "auto", onUpdate: putarHari });
      }, { signal: putusTipe.signal });
      jalanan.addEventListener("pointerleave", lepas, { signal: putusTipe.signal });
    }
    $$(".badan").forEach((b, i) => gsap.from(b, { yPercent: 104, duration: 1.3, ease: "expo.out", delay: lebarkah ? i * 0.14 : 0, scrollTrigger: { trigger: lebarkah ? jalanan : b.closest("article"), start: lebarkah ? "top 78%" : "top 72%", once: true } }));

    $$(".garis-ukur").forEach((g, i) => gsap.from(g, { clipPath: "inset(0% 50% 0% 50%)", duration: 0.9, ease: "expo.inOut", delay: lebarkah ? 0.5 + i * 0.14 : 0.2, scrollTrigger: { trigger: lebarkah ? jalanan : g, start: lebarkah ? "top 60%" : "top 88%", once: true } }));

    /* Isi rumah: pintu membuka selebar layar, lalu berjalan ke samping */
    if (lebarkah) {
      const geser = $(".geser"), strip = $(".jalur-foto"), jauh = () => strip.scrollWidth - geser.clientWidth;
      strip.tabIndex = -1;
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: geser, start: "top 78%", end: `top ${KEPALA}px`, scrub: true } })
        .fromTo(".pintu .foto", { clipPath: "inset(10% 34% 0% 34%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0).fromTo(".pintu img", { scale: 1.35 }, { scale: 1 }, 0);
      const jalan = gsap.to(strip, { x: () => -jauh(), ease: "none", scrollTrigger: { trigger: geser, start: `top ${KEPALA}px`, end: () => `+=${jauh()}`, pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1 } });
      $$(".jalur-foto figure:not(.pintu)").forEach((f) => {
        gsap.fromTo($("img", f), { xPercent: -9, scale: 1.2 }, { xPercent: 9, scale: 1.2, ease: "none", scrollTrigger: { trigger: f, containerAnimation: jalan, start: "left right", end: "right left", scrub: true } });
        gsap.from($("figcaption", f), { clipPath: "inset(0% 100% 0% 0%)", x: 40, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: f, containerAnimation: jalan, start: "left 62%", toggleActions: "play none none reverse" } });
      });
    }

    /* Fasilitas: enam bilah mulai sama lebar, lalu yang terpilih membuka dan rutenya digambar */
    bilah.classList.add("tutup");
    ScrollTrigger.create({ trigger: bilah, start: "top 60%", once: true, onEnter: () => { bilah.classList.remove("tutup"); gambarRute(); } });

    /* Lokasi: garis menit memanjang seperti meteran. Dioramanya bergerak sendiri (js/jalan.js) */
    gsap.from(".tujuan button", { clipPath: "inset(0% 100% 0% 0%)", duration: 0.9, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".tujuan", start: "top 82%", once: true }, clearProps: "clipPath" });

    /* Promo: pita jingga menyapu masuk */
    gsap.fromTo("#promo", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", scrollTrigger: { trigger: "#promo", start: "top 98%", end: "top 62%", scrub: 0.5 } });

    /* Alur: anak tangga naik satu per satu, penanda melompat sampai serah terima */
    const langkah = $$(".alur li"), penanda = $(".penanda");
    const tlTangga = gsap.timeline({ scrollTrigger: { trigger: ".tangga", start: "top 78%", end: lebarkah ? "top 24%" : "bottom 70%", scrub: 0.6, invalidateOnRefresh: true } });
    const pos = (i) => ({ x: langkah[i].offsetLeft + langkah[i].offsetWidth - 46, y: langkah[i].offsetTop + $(".foto", langkah[i]).offsetTop - 36 });
    if (lebarkah) tlTangga.from(langkah, { yPercent: 104, duration: 1, ease: "power3.out", stagger: 0.85 }, 0);
    else langkah.forEach((l) => gsap.from($(".foto", l), { clipPath: "inset(0% 100% 0% 0%)", duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: l, start: "top 80%", once: true } }));
    if (lebarkah) tlTangga.fromTo(penanda, { x: () => pos(0).x, y: () => pos(0).y - 60, autoAlpha: 0 }, { y: () => pos(0).y, autoAlpha: 1, duration: 0.4, ease: "bounce.out" }, 0.6);
    if (lebarkah) langkah.slice(1).forEach((_, k) => {
      const i = k + 1, t = 0.6 + i * 0.85;
      tlTangga.to(penanda, { x: () => pos(i).x, duration: 0.5, ease: "none" }, t)
        .to(penanda, { y: () => Math.min(pos(i).y, pos(i - 1).y) - 46, rotation: 90 * i - 45, duration: 0.27, ease: "power2.out" }, t)
        .to(penanda, { y: () => pos(i).y, rotation: 90 * i, duration: 0.23, ease: "power2.in" }, t + 0.27);
    });

    /* Legalitas: berkas diletakkan satu per satu di atas meja */
    gsap.fromTo(".kayu", { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: ".meja", start: "top bottom", end: "bottom top", scrub: true } });
    if (lebarkah) gsap.from(".berkas li", { x: (i) => [-260, 420, 460, 420][i], y: (i) => [420, -260, 80, 380][i], rotation: (i) => [-14, 12, -10, 13][i], autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.13, scrollTrigger: { trigger: ".meja", start: "top 55%", once: true } });
    else $$(".berkas li").forEach((l, i) => gsap.from(l, { x: i % 2 ? 160 : -160, rotation: i % 2 ? 8 : -8, autoAlpha: 0, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: l, start: "top 88%", once: true } }));

    /* Kaki halaman: nama melebar mengikuti scroll, memakai sumbu lebar huruf Mona Sans */
    const nama = $(".kaki .logo"), l = { w: 75 };
    gsap.to(l, { w: 125, ease: "none", onUpdate: () => (nama.style.fontStretch = l.w + "%"), scrollTrigger: { trigger: ".kaki", start: "top 95%", end: "bottom bottom", scrub: 0.4 } });
  }

  /* ---------- Penggaris halaman dan pintu di CTA ---------- */
  const penggaris = $("#penggaris"), jarum = $("i", penggaris), ajak = $(".ajak"), maks = () => ScrollTrigger.maxScroll(window);
  const TANDA = [["beranda", "Beranda"], ["tipe", "Tipe rumah"], ["galeri", "Isi rumah"], ["fasilitas", "Fasilitas"], ["lokasi", "Lokasi"], ["kpr", "Simulasi KPR"], ["alur", "Alur beli"], ["legalitas", "Legalitas"], ["faq", "Tanya jawab"], ["kontak", "Survei"]]
    .map(([id, nama]) => { const a = penggaris.appendChild(Object.assign(document.createElement("a"), { href: "#" + id, tabIndex: -1 })); a.innerHTML = `<span>${nama}</span>`; return { el: document.getElementById(id), a }; });
  const tinggiGaris = () => penggaris.clientHeight - jarum.offsetHeight;
  const letakTanda = () => TANDA.forEach(({ el, a }) => (a.style.transform = `translateY(${Math.min(1, (el.id === "beranda" ? 0 : tujuanY(el)) / maks()) * tinggiGaris()}px)`));
  const letakJarum = () => {
    const p = jepit(scrollY / maks());
    jarum.style.transform = `translateY(${p * tinggiGaris()}px)`;
    ajak.style.setProperty("--dekat", (p * 0.8).toFixed(3));
  };
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: letakJarum });
  ScrollTrigger.addEventListener("refresh", () => { letakTanda(); letakJarum(); });
  /* Tarik penggaris untuk menggeser halaman */
  let ditarik = false;
  const tarik = (e) => keY(jepit((e.clientY - penggaris.getBoundingClientRect().top - jarum.offsetHeight / 2) / tinggiGaris()) * maks(), true);
  penggaris.addEventListener("pointerdown", (e) => { if (e.target.closest("a span")) return; ditarik = true; penggaris.setPointerCapture(e.pointerId); tarik(e); });
  penggaris.addEventListener("pointermove", (e) => ditarik && tarik(e));
  for (const n of ["pointerup", "pointercancel"]) penggaris.addEventListener(n, () => (ditarik = false));

  /* ---------- Mulai ---------- */
  gsap.matchMedia().add({ lebar: "(min-width: 1001px)", sempit: "(max-width: 1000px)" }, (ctx) => {
    susunCerita();
    animasiSection(ctx.conditions.lebar);
    return () => { putusTipe?.abort(); $(".kaki .logo").style.fontStretch = ""; };
  });
  let tunda;
  const ukuran = { w: innerWidth, h: hero.offsetHeight };
  new ResizeObserver(() => {                                     // panel HP bertambah tinggi, atau jendela berubah tinggi
    if (hero.offsetHeight === ukuran.h && innerWidth === ukuran.w) return;
    Object.assign(ukuran, { w: innerWidth, h: hero.offsetHeight });
    clearTimeout(tunda); tunda = setTimeout(() => { if ($(".panggung-tetap").offsetHeight + KEPALA !== tinggi) susunCerita(); ScrollTrigger.refresh(); }, 180);
  }).observe(hero);
  addEventListener("load", () => {
    ScrollTrigger.refresh();
    /* Dibuka lewat tautan ke satu section: di perangkat lambat, browser melompat sebelum tinggi cerita selesai dihitung */
    const el = document.getElementById(location.hash.slice(1));
    if (el && performance.getEntriesByType("navigation")[0]?.type === "navigate") requestAnimationFrame(() => { const y = tujuanY(el); if (Math.abs(y - scrollY) > 4) { keY(el.id === "beranda" ? 0 : y, true); tuntaskan(); } });
  });

  modelSiap.then((m) => {
    if (!m) { akar.classList.remove("cerita-aktif"); garis?.scrollTrigger?.kill(); garis?.kill(); gsap.set([".hero-teks", panel], { clearProps: "all" }); panel.inert = false; ScrollTrigger.refresh(); return; }
    model = m;
    if (scrollY > 40) return terapkan();
    /* Pembuka: matahari terbit, rumah tumbuh mulai dari gerbang */
    const awal = { p: 0, jam: 6 };
    const buka = gsap.timeline({ onUpdate: () => { if (S.c > 0.001 || digeser) return buka.progress(1); m.tumbuhkan(awal.p); geserJam.value = awal.jam; aturJam(awal.jam); }, onComplete: () => m.tumbuhkan(1) });
    m.tumbuhkan(0);
    buka.to(awal, { p: 1, duration: 2.6, ease: "power1.inOut" }, 0.15).to(awal, { jam: 8, duration: 2.8, ease: "power2.out" }, 0);
    geserJam.addEventListener("input", () => buka.progress(1), { once: true });
  });
})();
