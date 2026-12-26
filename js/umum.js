/* Dipakai semua halaman: angka dari data.js, menu, CTA, tautan WhatsApp, tanya jawab. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rupiah = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
const singkat = (n) => n >= 1e9
  ? `Rp ${(n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 3 })} miliar`
  : `Rp ${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })} juta`;
const tanggal = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
const linkWa = (pesan) => `https://wa.me/${PROYEK.whatsapp}?text=${encodeURIComponent(pesan)}`;
const KAVLING = buatKavling();
const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isi = (s, teks) => $$(s).forEach((el) => (el.textContent = teks));   // aman bila elemennya tidak ada di halaman ini

/* Angka di halaman mengikuti data.js */
const hitungStatus = (s, tipe) => KAVLING.filter((u) => u.status === s && (!tipe || tipe === "semua" || u.tipe === tipe)).length;
for (const [kode, t] of Object.entries(PROYEK.tipe)) {
  const sisa = hitungStatus("tersedia", kode);
  $$(`[data-harga="${kode}"]`).forEach((el) => (el.textContent = singkat(t.harga)));
  $$(`[data-cicilan="${kode}"]`).forEach((el) => (el.textContent = singkat(hitungCicilan(t.harga, PROYEK.kpr.uangMuka, PROYEK.kpr.tenor, PROYEK.kpr.bunga).cicilan)));
  $$(`[data-jumlah="${kode}"]`).forEach((el) => (el.textContent = sisa));
  $$(`[data-sisa="${kode}"]`).forEach((el) => (el.textContent = sisa ? `Lihat ${sisa} unit tersedia` : "Terjual habis"));
}
isi("#jumlah-sisa", `${hitungStatus("tersedia")} dari ${KAVLING.length}`);
$$("[data-wa]").forEach((a) => { a.href = linkWa(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
isi("#promo-sampai", tanggal(PROYEK.promoSampai));
if ($("#promo")) $("#promo").hidden = new Date() > new Date(PROYEK.promoSampai + "T23:59:59");
const jamTeks = (j) => { const m = Math.round(j * 12) * 5; return `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`; };
const [bukaKantor, tutupKantor] = PROYEK.jamKantor, jamWib = +new Date().toLocaleString("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", hour12: false });
isi("#jam-kantor, [data-jam-kantor]", `${jamTeks(bukaKantor)} sampai ${jamTeks(tutupKantor)}`);
isi("#status-kantor", jamWib < bukaKantor ? `Buka pukul ${jamTeks(bukaKantor)}` : jamWib < tutupKantor ? `Buka sampai ${jamTeks(tutupKantor)}` : `Buka besok ${jamTeks(bukaKantor)}`);
$$("[data-kavling]").forEach((el) => { const b = BARIS.find((x) => x.blok === PROYEK.tipe[el.dataset.kavling].blok); el.textContent = `Kavling ${b.l} × ${b.d} m`; });
isi("#tahun", new Date().getFullYear());

/* CTA menyapa sekali: pintunya terbuka sebentar */
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(() => { $(".ajak").classList.add("sapa"); setTimeout(() => $(".ajak").classList.remove("sapa"), 1300); }, 3200);

/* Menu HP */
const tombolMenu = $("#tombol-menu"), menu = $("#menu");
const aturMenu = (buka) => { menu.classList.toggle("buka", buka); tombolMenu.setAttribute("aria-expanded", buka); tombolMenu.textContent = buka ? "Tutup" : "Menu"; };
tombolMenu.addEventListener("click", () => aturMenu(!menu.classList.contains("buka")));
menu.addEventListener("click", (e) => e.target.closest("a") && aturMenu(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("buka")) { aturMenu(false); tombolMenu.focus(); }
});

/* Skala di bawah denah: garis pendek tiap 10 meter, garis panjang tiap 50 meter */
$$(".skala-peta").forEach((g) => {
  const x0 = 3, y0 = 142, gores = Array.from({ length: 16 }, (_, i) => `M${x0 + i * 10} ${y0}v${i % 5 ? 2 : 4}`).join("");
  g.innerHTML = `<path d="M${x0} ${y0}h150${gores}"/>` + [0, 50, 100, 150].map((n) => `<text x="${x0 + n}" y="${y0}">${n}${n === 150 ? " m" : ""}</text>`).join("");
});

/* Tanya jawab: foto mengikuti pertanyaan yang terakhir dibuka */
const fotoTanya = $$("#foto-tanya img");
let lapisTanya = 1, tampilTanya = fotoTanya[0];
$$(".daftar-tanya details").forEach((d, i) => d.addEventListener("toggle", () => {
  const foto = fotoTanya[i];
  if (!foto || !d.open || foto === tampilTanya) return;
  tampilTanya = foto;
  foto.style.zIndex = ++lapisTanya;
  foto.style.visibility = "visible";
  const rapikan = () => fotoTanya.forEach((f) => (f.style.visibility = f === tampilTanya ? "visible" : "hidden"));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) rapikan();
  else foto.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], { duration: 700, easing: "cubic-bezier(.23, 1, .32, 1)" }).finished.then(rapikan);
}));
