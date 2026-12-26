/* Section survei: foto yang berganti sendiri dan form yang dikirim lewat WhatsApp. */
/* Foto survei berganti sendiri. Garis kemajuan di tombolnya adalah jamnya: selesai berarti foto berikutnya. */
const tayang = $("#tayang"), fotoTayang = $$("img", tayang), ketTayang = $$(".ket-tayang p"), tombolTayang = $$(".kendali-tayang button:not(#jeda-tayang)"), jedaTayang = $("#jeda-tayang");
let keTayang = -1, jamTayang = null, lapisTayang = 0, putarTayang = !tenang, tayangTerlihat = false;
const aturTayang = () => { if (jamTayang) putarTayang && tayangTerlihat && !document.hidden ? jamTayang.play() : jamTayang.pause(); jedaTayang.textContent = putarTayang ? "Jeda" : "Putar"; };
function tampilTayang(i) {
  if (i === keTayang) return;
  const lama = keTayang, foto = fotoTayang[i];
  keTayang = i;
  jamTayang?.cancel(); jamTayang = null;
  ketTayang.forEach((p, k) => p.classList.toggle("tampil", k === i));
  tombolTayang.forEach((b, k) => (k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
  foto.style.zIndex = ++lapisTayang; $(".ket-tayang").style.zIndex = lapisTayang + 1;
  foto.style.visibility = "visible";
  const rapikan = () => fotoTayang.forEach((f, k) => (f.style.visibility = k === keTayang ? "visible" : "hidden"));
  if (tenang) return rapikan();
  foto.animate([{ scale: 1.14 }, { scale: 1 }], { duration: 6500, easing: "cubic-bezier(.23, 1, .32, 1)" });
  if (lama >= 0) foto.animate([{ clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0)" }], { duration: 900, easing: "cubic-bezier(.77, 0, .175, 1)" }).finished.then(rapikan);
  jamTayang = $("i", tombolTayang[i]).animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 5000, pseudoElement: "::before" });
  jamTayang.onfinish = () => tampilTayang((keTayang + 1) % fotoTayang.length);
  aturTayang();
}
tombolTayang.forEach((b, i) => b.addEventListener("click", () => tampilTayang(i)));
jedaTayang.hidden = tenang;
jedaTayang.addEventListener("click", () => { putarTayang = !putarTayang; aturTayang(); });
document.addEventListener("visibilitychange", aturTayang);
new IntersectionObserver(([e]) => { tayangTerlihat = e.isIntersecting; $(".ajak").classList.toggle("sampai", tayangTerlihat); if (tayangTerlihat) fotoTayang.forEach((f) => (f.loading = "eager")); aturTayang(); }, { threshold: 0.3 }).observe(tayang);
tampilTayang(0);
addEventListener("load", () => (fotoTayang[0].loading = "eager"));   // siap sebelum pengunjung melompat dari menu

/* Form survei: pesan dikirim lewat WhatsApp pengunjung, tidak ada server */
const survei = $("#form-survei"), hariIni = new Date();
survei.tanggal.min = new Date(hariIni - hariIni.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
/* Lima hari berikutnya sebagai tombol cepat, tanggal lain lewat kalender */
const isoHari = (n) => { const d = new Date(hariIni.getFullYear(), hariIni.getMonth(), hariIni.getDate() + n, 12); return [d.toISOString().slice(0, 10), d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric" }), d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })]; };
$("#pilih-hari").innerHTML = [1, 2, 3, 4, 5].map(isoHari).map(([iso, pendek, panjang]) => `<button type="button" value="${iso}" aria-label="${panjang}" aria-pressed="false">${pendek.replace(",", "")}</button>`).join("");
const tandaiHari = () => $$("#pilih-hari button").forEach((b) => b.setAttribute("aria-pressed", b.value === survei.tanggal.value));
$$("#pilih-hari button").forEach((b) => b.addEventListener("click", () => { survei.tanggal.value = survei.tanggal.value === b.value ? "" : b.value; tandaiHari(); if (survei.tanggal.getAttribute("aria-invalid") === "true") cekKolom("tanggal"); }));
survei.tanggal.addEventListener("input", tandaiHari);
/* Memilih tipe menampilkan rumahnya, lalu foto berhenti di situ */
survei.addEventListener("change", (e) => { if (e.target.name !== "minat") return; const i = tombolTayang.findIndex((b) => b.dataset.tipe === e.target.value); putarTayang = i < 0 && !tenang; tampilTayang(Math.max(0, i)); aturTayang(); if (i >= 0 && jamTayang) jamTayang.currentTime = 4990; });
const periksa = {
  nama: (v) => (v.trim() ? "" : "Isi nama Anda."),
  nomor: (v) => (/^(\+?62|0)8\d{7,11}$/.test(v.replace(/[\s-]/g, "")) ? "" : "Isi nomor WhatsApp yang aktif, contoh 081234567890."),
  tanggal: (v) => (v && v < survei.tanggal.min ? "Pilih hari ini atau sesudahnya." : ""),
};
function cekKolom(n) {
  const pesan = periksa[n](survei[n].value);
  $(`#galat-${n}`).textContent = pesan;
  survei[n].setAttribute("aria-invalid", !!pesan);
  return !pesan;
}
Object.keys(periksa).forEach((n) => survei[n].addEventListener("input", () => survei[n].getAttribute("aria-invalid") === "true" && cekKolom(n)));
survei.addEventListener("submit", (e) => {
  e.preventDefault();
  const salah = Object.keys(periksa).filter((n) => !cekKolom(n));
  if (salah.length) return survei[salah[0]].focus();
  const url = linkWa([
    `Halo, saya ingin survei ${PROYEK.nama}.`, `Nama: ${survei.nama.value.trim()}`, `WhatsApp: ${survei.nomor.value.trim()}`,
    `Tipe: ${survei.minat.value}`, survei.tanggal.value && `Tanggal: ${tanggal(survei.tanggal.value)}`,
    survei.catatan.value.trim() && `Catatan: ${survei.catatan.value.trim()}`,
  ].filter(Boolean).join("\n"));
  window.open(url, "_blank", "noopener");
  const hasil = $("#hasil-survei");
  hasil.innerHTML = `Pesan sudah disiapkan. Tekan kirim di WhatsApp supaya marketing menerimanya. <a target="_blank" rel="noopener">Buka WhatsApp lagi</a>`;
  $("a", hasil).href = url;
});

/* kontak.html?tipe=Nirmala: tipe yang tadi dibuka langsung terpilih */
const tipeDiminta = $$('[name="minat"]', survei).find((r) => r.value === new URLSearchParams(location.search).get("tipe"));
if (tipeDiminta) { tipeDiminta.checked = true; tipeDiminta.dispatchEvent(new Event("change", { bubbles: true })); }
