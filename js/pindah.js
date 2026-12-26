/* Pindah section dan pindah halaman: tujuan naik bilah demi bilah di atas yang lama, mulai dari titik yang diklik.
   File ini dimuat di <head> tanpa defer, karena pagereveal terjadi sebelum halaman pertama kali digambar.
   Browser tanpa View Transitions langsung berpindah. */
const Pindah = (() => {
  const akar = document.documentElement, jepit = (x) => Math.min(1, Math.max(0, x));
  const halus = (n) => (p) => (p < 0.5 ? 2 ** (n - 1) * p ** n : 1 - (2 - 2 * p) ** n / 2);
  const kuat = halus(4), sedang = halus(3), persen = (v) => `${(v * 100).toFixed(2)}%`;
  let terakhir = null, garis = [];

  function siapkan() {
    if (!garis.length && document.body) garis = Array.from({ length: 6 }, (_, i) => { const g = document.body.appendChild(Object.assign(document.createElement("i"), { className: "garis-bilah" })); g.style.setProperty("--i", i); return g; });
    const n = innerWidth > 700 ? 6 : 3;
    garis.forEach((g, i) => { g.style.setProperty("--n", n); g.style.viewTransitionName = i < n ? `bilah-${i}` : "none"; });
    akar.classList.add("pindah");
    return n;
  }
  function buka(t, turun, x, n) {
    const asal = Math.min(n - 1, Math.max(0, Math.floor((x / innerWidth) * n))), LAMA = 0.62, JEDA = 0.05, FRAME = 40;
    const total = LAMA + JEDA * Math.max(asal, n - 1 - asal), ujung = turun ? "100%" : "0%";
    const geser = (f) => (turun ? 0.1 : -0.1) * (1 - sedang(f / FRAME));   // isi ikut bergerak sedikit
    const tepi = (f, i) => { const p = kuat(jepit(((f / FRAME) * total - JEDA * Math.abs(i - asal)) / LAMA)); return turun ? 1 - p : p; };
    const frame = (isi) => Array.from({ length: FRAME + 1 }, (_, f) => isi(f)), kolom = Array.from({ length: n }, (_, i) => i), jalan = [];
    const gerakkan = (lapis, kf, easing = "linear") => jalan.push(akar.animate(kf, { duration: total * 1000, easing, fill: "both", pseudoElement: `::view-transition-${lapis}` }));
    t.ready.then(() => {
      const tinggi = parseFloat(getComputedStyle(akar, "::view-transition-group(root)").height) || innerHeight;
      gerakkan("new(root)", frame((f) => ({ translate: `0 ${persen(geser(f))}`, clipPath: `polygon(${kolom.map((i) => `${persen(i / n)} ${persen(tepi(f, i))}, ${persen((i + 1) / n)} ${persen(tepi(f, i))}`).join(", ")}, 100% ${ujung}, 0% ${ujung})` })));
      const m = getComputedStyle(akar, "::view-transition-group(bilah-0)").transform, atas = m && m !== "none" ? new DOMMatrix(m).m42 : 0;
      if (garis.length) for (const i of kolom) gerakkan(`group(bilah-${i})`, frame((f) => ({ translate: `0 ${((tepi(f, i) + geser(f)) * tinggi - atas).toFixed(1)}px` })));
      const poros = turun ? "50% 100%" : "50% 0";
      gerakkan("old(root)", [{ scale: 1, transformOrigin: poros }, { scale: 1.1, transformOrigin: poros }], "cubic-bezier(.65, 0, .35, 1)");
    }).catch(() => {});                                          // klik kedua yang cepat membatalkan transisi pertama
    t.finished.finally(() => { jalan.forEach((g) => g.cancel()); if (terakhir === t) akar.classList.remove("pindah"); });
    terakhir = t;
  }

  /* ---------- Antar halaman ---------- */
  const simpan = (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* penyimpanan dimatikan: mulai dari tengah */ } };
  const baca = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
  addEventListener("click", (e) => simpan("x-klik", e.clientX || innerWidth / 2), { capture: true, passive: true });
  addEventListener("pageswap", (e) => e.viewTransition && siapkan());
  addEventListener("pagereveal", (e) => {
    if (!e.viewTransition) return;
    const a = globalThis.navigation?.activation, mundur = a?.navigationType === "traverse" && a.from && a.entry.index < a.from.index;
    buka(e.viewTransition, !mundur, +(baca("x-klik") ?? innerWidth / 2), siapkan());
  });

  return {
    /* Di dalam satu halaman */
    section(ganti, turun, x) {
      if (!document.startViewTransition) return ganti();
      const n = siapkan();
      buka(document.startViewTransition(ganti), turun, x, n);
    },
  };
})();
