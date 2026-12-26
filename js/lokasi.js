/* Lokasi: menyorot tujuan menjalankan mobil ke sana. Tanpa sentuhan, tujuannya bergantian sendiri. */
const lokasi = $("#lokasi"), rute3d = $("#rute-3d"), tombolTujuan = $$("#tujuan button"), jedaRute = $("#jeda-rute");
let diorama = null, tujuanKini = -1, putarRute = !tenang, ruteTerlihat = false, ruteDisentuh = false, giliranRute = 0;
function keTujuan(i) {
  if (i === tujuanKini) return;
  tujuanKini = i;
  tombolTujuan.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  $("#nama-rute").textContent = `Dari rumah ke ${$("span", tombolTujuan[i]).firstChild.textContent.trim().toLowerCase()}`;
  diorama?.pilih(i);
}
function jadwalRute() {
  clearTimeout(giliranRute);
  jedaRute.textContent = putarRute ? "Jeda" : "Putar";
  if (diorama && putarRute && ruteTerlihat && !ruteDisentuh && !document.hidden) giliranRute = setTimeout(() => { keTujuan((tujuanKini + 1) % tombolTujuan.length); jadwalRute(); }, tujuanKini < 0 ? 500 : 4800);
}
const sentuhRute = (i, klik) => { if (klik) putarRute = false; else ruteDisentuh = true; keTujuan(i); jadwalRute(); };
tombolTujuan.forEach((b, i) => {
  b.setAttribute("aria-pressed", "false");
  b.addEventListener("click", () => sentuhRute(i, true));
  b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && sentuhRute(i, false));
});
for (const el of [rute3d, $("#tujuan")]) el.addEventListener("pointerleave", () => { ruteDisentuh = false; jadwalRute(); });
jedaRute.hidden = tenang;
jedaRute.addEventListener("click", () => { putarRute = !putarRute; jadwalRute(); });
document.addEventListener("visibilitychange", jadwalRute);
new IntersectionObserver(([e]) => { ruteTerlihat = e.isIntersecting; jadwalRute(); }, { threshold: 0.35 }).observe(rute3d);
new IntersectionObserver(([e], pengawas) => {                   // diorama baru dibuat saat section hampir terlihat
  if (!e.isIntersecting) return;
  pengawas.disconnect();
  buatRute(rute3d, { menit: tombolTujuan.map((b) => +b.dataset.menit), saatPilih: sentuhRute, saatJalan: (m) => ($("#menit-rute").textContent = `${Math.round(m)} menit`) })
    .then((d) => { diorama = d; if (tujuanKini >= 0) d.pilih(tujuanKini); else if (tenang) keTujuan(tombolTujuan.length - 1); jadwalRute(); })
    .catch((g) => { console.warn("Diorama rute tidak bisa dimuat.", g); lokasi.classList.add("tanpa-3d"); });
}, { rootMargin: "1400px" }).observe(rute3d);
