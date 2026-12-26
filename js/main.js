/* Homepage: pilih unit di model 3D dan denah, rute fasilitas, geser foto. */
/* Pilih unit: model 3D, denah, dan daftar memakai pilihan yang sama */
const STATUS = { tersedia: "Tersedia", dipesan: "Sudah dipesan", terjual: "Terjual" };
$("#kavling").innerHTML = KAVLING.map((u) => `
  <g class="kav ${u.status}" data-id="${u.id}" data-tipe="${u.tipe}">
    <rect x="${u.x + 0.2}" y="${u.y + 0.2}" width="${u.w - 0.4}" height="${u.h - 0.4}"/>
    <text x="${u.x + u.w / 2}" y="${u.y + u.h / 2 + 0.8}">${u.no}</text>
  </g>`).join("");
const pilihKav = $("#pilih-kavling"), info = $("#info-kavling");
let saring = "semua", model = null;

function isiPilihan() {
  const ada = KAVLING.filter((u) => u.status === "tersedia" && (saring === "semua" || u.tipe === saring));
  pilihKav.innerHTML = `<option value="">${ada.length} unit tersedia</option>` +
    ada.map((u) => `<option value="${u.id}">${u.id}, ${PROYEK.tipe[u.tipe].nama}, hadap ${u.arah}${u.hoek ? ", hoek" : ""}</option>`).join("");
}
function kalimatMatahari(arah) {
  const j = jamMatahari(arah);
  const hari = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long" });
  return j ? `Hari ini, ${hari}, sisi depan kena matahari langsung sekitar pukul ${jamTeks(j[0])} sampai ${jamTeks(j[1])}.`
    : `Hari ini, ${hari}, sisi depan tidak kena matahari langsung.`;
}
function tampilkan(id) {
  const u = KAVLING.find((k) => k.id === id);
  $$(".kav.dipilih").forEach((g) => g.classList.remove("dipilih"));
  pilihKav.value = u?.status === "tersedia" ? id : "";
  model?.pilih(u ? id : null);
  $(".hero").classList.toggle("fokus", !!u);
  $("#ke-survei").hidden = !!u;
  if (!u) {
    info.innerHTML = `<ol class="legenda">${Object.entries(STATUS).map(([s, n]) => `<li class="${s}"><b>${hitungStatus(s, saring)}</b>${n}</li>`).join("")}</ol>`;
    return;
  }
  if (u.status === "tersedia") aturAsal(id);
  const t = PROYEK.tipe[u.tipe];
  $(`.kav[data-id="${id}"]`).classList.add("dipilih");
  info.innerHTML = `
    <h2>${u.id}</h2>
    <p class="status ${u.status}">${STATUS[u.status]}</p>
    <p class="harga">${u.hoek ? "Harga hoek, tanya marketing" : singkat(t.harga)}</p>
    <p>${t.nama}, tanah ${u.hoek ? "lebih dari " : ""}${t.tanah} m², bangunan ${t.bangunan} m², menghadap ${u.arah}.</p>
    <p>${kalimatMatahari(u.arah)}</p>
    ${u.status === "tersedia"
      ? `<a class="tombol" target="_blank" rel="noopener" href="${linkWa(`Halo, saya tertarik dengan Blok ${u.id} tipe ${t.nama} di ${PROYEK.nama}. Apakah unitnya masih ada?`)}">Tanya unit ${u.id}</a>` : ""}
    <div class="kendali"><button type="button" id="semua-unit">Kembali ke semua unit</button></div>`;
  $("#semua-unit").addEventListener("click", () => tampilkan(null));
  if (matchMedia("(max-width: 1000px)").matches) info.scrollIntoView({ block: "nearest" });
}
function aturSaring(nilai) {
  saring = nilai;
  $$("[data-saring]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.saring === nilai));
  $$(".kav").forEach((g) => g.classList.toggle("redup", nilai !== "semua" && g.dataset.tipe !== nilai));
  model?.saring(nilai);
  isiPilihan(); tampilkan(null);
}
$$("[data-saring]").forEach((b) => b.addEventListener("click", () => aturSaring(b.dataset.saring)));
$("#kavling").addEventListener("click", (e) => { const g = e.target.closest(".kav"); if (g) tampilkan(g.dataset.id); });
pilihKav.addEventListener("change", () => tampilkan(pilihKav.value));
$$("[data-lihat-unit]").forEach((a) => a.addEventListener("click", () => aturSaring(a.dataset.lihatUnit)));
aturSaring("semua");

const panggung = $("#panggung"), denah = $("#denah"), geserJam = $("#geser-jam"), labelUnit = $("#label-unit"), gantiTampilan = $("#ganti-tampilan");
const heroTeks = $(".hero-teks");
new ResizeObserver(() => $(".hero").style.setProperty("--bawah-teks", `${heroTeks.offsetTop + heroTeks.offsetHeight}px`)).observe(heroTeks);
function lihatDenah(ya) {
  denah.hidden = !ya; panggung.hidden = ya; $("#jam").hidden = ya; labelUnit.hidden = true;
  $("#putar-kiri").hidden = $("#putar-kanan").hidden = ya;
  gantiTampilan.textContent = ya ? "Lihat model 3D" : "Lihat denah";
}
gantiTampilan.addEventListener("click", () => lihatDenah(denah.hidden));
function aturJam(j) { $("#nilai-jam").textContent = jamTeks(j); geserJam.setAttribute("aria-valuetext", `pukul ${jamTeks(j)}`); model?.aturJam(j); }
geserJam.addEventListener("input", () => { if (!saatGeserJam?.(+geserJam.value)) aturJam(+geserJam.value); });
$("#putar-kiri").addEventListener("click", () => model?.putar(-1));
$("#putar-kanan").addEventListener("click", () => model?.putar(1));

let bergerak = !matchMedia("(prefers-reduced-motion: reduce)").matches, saatGeserJam = null, saatPilihUnit = null;
const tombolJeda = $("#jeda");
tombolJeda.hidden = !bergerak;
tombolJeda.addEventListener("click", () => { bergerak = !bergerak; tombolJeda.textContent = bergerak ? "Jeda" : "Lanjut"; tombolJeda.setAttribute("aria-label", bergerak ? "Jeda gerakan model" : "Lanjutkan gerakan model"); model?.jeda(!bergerak); });

const modelSiap = buatModel(panggung, {
  saatPilih: (id) => (saatPilihUnit ? saatPilihUnit(id) : tampilkan(id)),
  saatArahkan(u, ev) {
    labelUnit.hidden = !u;
    if (!u) return;
    const k = $(".panggung-tetap").getBoundingClientRect();
    labelUnit.textContent = `${u.id}, ${STATUS[u.status].toLowerCase()}`;
    labelUnit.style.transform = `translate(${ev.clientX - k.left + 14}px, ${ev.clientY - k.top - 40}px)`;
  },
}).then((m) => {
  model = m;
  $("#memuat").remove();
  if (saring !== "semua") m.saring(saring);
  if (pilihKav.value) m.pilih(pilihKav.value);
  aturJam(+geserJam.value);
  return m;
}).catch((e) => {
  console.warn("Model 3D tidak bisa dimuat, denah ditampilkan.", e);
  lihatDenah(true); gantiTampilan.hidden = tombolJeda.hidden = true;
  return null;
});

/* Fasilitas: rute jalan kaki dari rumah yang dipilih */
const asal = $("#asal"), bilah = $("#bilah"), garisRute = $("#rute");
const siapHuni = KAVLING.filter((u) => u.status === "tersedia");
let tujuan = FASILITAS[0].kode;
$("#menit-terjauh").textContent = Math.max(...KAVLING.flatMap((u) => FASILITAS.map((f) => menitJalan(jarakKasar(u, f.kode)))));
asal.innerHTML = siapHuni.map((u) => `<option value="${u.id}">${u.id}, ${PROYEK.tipe[u.tipe].nama}</option>`).join("");
$("#rumah-peta").innerHTML = KAVLING.map((u) => `<rect class="${u.status}" data-id="${u.id}" x="${u.x + 0.3}" y="${u.y + 0.3}" width="${u.w - 0.6}" height="${u.h - 0.6}"/>`).join("");
function gambarRute() {
  const u = KAVLING.find((k) => k.id === asal.value);
  $$("#rumah-peta rect").forEach((r) => r.classList.toggle("asal", r.dataset.id === u.id));
  $$("li", bilah).forEach((li, i) => {
    const kode = li.dataset.fasilitas, aktif = kode === tujuan, { garis, meter } = rute(u, kode), menit = menitJalan(meter);
    $(".menit", li).textContent = `${menit} menit`;
    $("button", li).setAttribute("aria-pressed", aktif);
    if (!aktif) return;
    bilah.style.setProperty("--a", i);
    garisRute.setAttribute("d", "M" + [[u.x + u.w / 2, u.y + u.h / 2], ...garis].join("L"));
    $("#ukur-rute").setAttribute("d", "M" + garis.join("L"));
    $("#tujuan-rute").setAttribute("transform", `translate(${garis.at(-1)})`);
    $("#hasil-rute").innerHTML = `<b>${menit} menit</b> ke ${FASILITAS.find((f) => f.kode === kode).nama.toLowerCase()}, sekitar ${Math.max(10, Math.round(meter / 10) * 10)} meter`;
  });
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    garisRute.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, easing: "cubic-bezier(.77, 0, .175, 1)" });
    $("#ukur-rute").animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 1200 });
  }
}
function aturAsal(id) { asal.value = id; gambarRute(); }
$$("li", bilah).forEach((li, i) => { li.style.setProperty("--i", i); $("button", li).addEventListener("click", () => { tujuan = li.dataset.fasilitas; gambarRute(); }); });
bilah.classList.add("hidup");
asal.addEventListener("change", gambarRute);
$("#rumah-peta").addEventListener("click", (e) => e.target.matches(".tersedia") && aturAsal(e.target.dataset.id));
aturAsal(siapHuni.some((u) => u.id === "B-38") ? "B-38" : siapHuni[0].id);   // B-38 adalah rumah contoh di cerita hero

/* Geser foto */
const jalur = $("#jalur-foto");
const geserFoto = (arah) => jalur.scrollBy({ left: arah * jalur.clientWidth * 0.6, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
$("#foto-mundur").addEventListener("click", () => geserFoto(-1));
$("#foto-maju").addEventListener("click", () => geserFoto(1));
