/* Jalankan: node js/samakan.js
   Menyalin menu (<header>) dan kaki halaman (<footer>) dari tipe.html ke semua halaman lain, jadi cukup mengubahnya di satu berkas.
   Homepage hanya menerima kaki halaman, karena menunya melompat antar section. */
const fs = require("fs"), path = require("path"), akar = path.join(__dirname, "..");
const HEADER = /<header class="kepala">[\s\S]*?<\/header>/, FOOTER = /<footer class="kaki">[\s\S]*?<\/footer>/;
const induk = fs.readFileSync(path.join(akar, "tipe.html"), "utf8"), kepala = induk.match(HEADER)[0].replace(' aria-current="page"', ""), kaki = induk.match(FOOTER)[0];
for (const f of fs.readdirSync(akar).filter((n) => n.endsWith(".html") && n !== "tipe.html")) {
  const lama = fs.readFileSync(path.join(akar, f), "utf8"), menu = f.startsWith("tipe-") ? "tipe.html" : f;
  const pesan = lama.match(/<footer[\s\S]*?data-wa="([^"]*)"/)?.[1];   // pesan WhatsApp tiap halaman dipertahankan
  let baru = lama.replace(FOOTER, () => (pesan ? kaki.replace(/data-wa="[^"]*"/, () => `data-wa="${pesan}"`) : kaki));
  if (f !== "index.html") baru = baru.replace(HEADER, () => kepala.replace(`<a href="${menu}">`, `<a href="${menu}" aria-current="page">`));
  if (baru !== lama) { fs.writeFileSync(path.join(akar, f), baru); console.log("diperbarui:", f); }
}
