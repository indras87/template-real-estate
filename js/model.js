/* Model 3D kawasan. Bentuknya dibuat dari KAVLING di data.js, jadi denah dan model selalu sama.
   Dua mode kamera: bebas (memilih unit) dan cerita (digerakkan scroll dari gerak.js). `cerita.c` mencampur keduanya. */
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.min.js";

async function buatModel(wadah, { saatPilih, saatArahkan }) {
  const T = await import(THREE_URL);
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const W = Object.fromEntries(["nila", "kobalt", "lembayung", "dipesan", "terjual", "dinding", "tanah", "jalan", "taman", "pohon", "air", "terang", "es-tua", "lampu"].map((n) => [n, css("--" + n)]));
  const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lebar = matchMedia("(min-width: 1001px)");
  const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), campur = (a, b, t) => a + (b - a) * t;
  const halus = (x) => { x = jepit(x); return x * x * (3 - 2 * x); };
  const pantul = (x) => { x = jepit(x) - 1; return 1 + 2.2 * x ** 3 + 1.2 * x ** 2; };

  const gl = new T.WebGLRenderer({ antialias: true, alpha: true });
  gl.setPixelRatio(Math.min(devicePixelRatio, lebar.matches ? 2 : 1.5));
  gl.shadowMap.enabled = true;
  gl.shadowMap.autoUpdate = false;
  wadah.append(gl.domElement);

  const adegan = new T.Scene(), kamera = new T.PerspectiveCamera(24, 1, 5, 2500);
  const langit = new T.HemisphereLight("#ffffff", "#b9cdf0", 2), matahari = new T.DirectionalLight("#ffffff", 3);
  matahari.castShadow = true;
  matahari.shadow.mapSize.setScalar(lebar.matches ? 2048 : 1024);
  Object.assign(matahari.shadow.camera, { left: -112, right: 112, top: 112, bottom: -112, near: 1, far: 520 });
  matahari.shadow.normalBias = 0.25;
  adegan.add(langit, matahari);

  const bahan = (color, x = {}) => new T.MeshLambertMaterial({ color, ...x });
  const CX = 83, CY = 69.5;                                     // titik tengah denah (166 x 139 m)
  const tambah = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x - CX, y, z - CY); m.receiveShadow = m.castShadow = true; adegan.add(m); return m; };
  const kotak = (x, z, w, d, h, mat, y = 0) => tambah(new T.BoxGeometry(w, h, d), mat, x + w / 2, y + h / 2, z + d / 2);
  const kubus = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), prisma = new T.BufferGeometry();
  const [a, b, c, e, f, g] = [[-0.5, 0, 0.5], [0.5, 0, 0.5], [0, 1, 0.5], [-0.5, 0, -0.5], [0.5, 0, -0.5], [0, 1, -0.5]];
  prisma.setAttribute("position", new T.Float32BufferAttribute([a, b, c, f, e, g, b, f, g, b, g, c, e, a, c, e, c, g].flat(), 3));
  prisma.computeVertexNormals();
  const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), warna = new T.Color(), sumbuY = new T.Vector3(0, 1, 0);

  /* Tapak dan jalan */
  const M = { tanah: bahan(W.tanah), jalan: bahan(W.jalan), taman: bahan(W.taman), putih: bahan(W.dinding), kobalt: bahan(W.kobalt), nila: bahan(W.nila), peach: bahan(W.dipesan), es: bahan(W["es-tua"]), aksen: bahan(W.lembayung), air: bahan(W.air, { flatShading: true }) };
  kotak(0, 0, 166, 139, 3, M.tanah, -3);
  [[3, 16, 144, 8], [3, 48, 144, 8], [3, 80, 144, 8], [3, 112, 144, 8], [3, 24, 8, 88], [139, 24, 8, 88], [65, 120, 10, 19]]
    .forEach(([x, z, w, d]) => kotak(x, z, w, d, 0.12, M.jalan));
  const garis = [];                                             // marka tengah jalan
  for (let x = 14; x < 138; x += 6) for (const z of [20, 52, 84, 116]) garis.push([x, z, 2.4, 0.22]);
  for (let z = 27; z < 112; z += 6) garis.push([7, z, 0.22, 2.4], [143, z, 0.22, 2.4]);
  const marka = new T.InstancedMesh(kubus, new T.MeshBasicMaterial({ color: W.terang }), garis.length);
  garis.forEach(([x, z, w, d], i) => marka.setMatrixAt(i, m4.compose(v.set(x - CX, 0.12, z - CY), q.identity(), s.set(w, 0.02, d))));
  adegan.add(marka);

  /* Taman: jalur jalan kaki, kolam, tempat bermain, musala, ruang warga */
  kotak(35, 57, 80, 22, 0.2, M.taman);
  const bulat = (P, x, y, w, h, r) => { P.moveTo(x + r, y); P.lineTo(x + w - r, y); P.quadraticCurveTo(x + w, y, x + w, y + r); P.lineTo(x + w, y + h - r); P.quadraticCurveTo(x + w, y + h, x + w - r, y + h); P.lineTo(x + r, y + h); P.quadraticCurveTo(x, y + h, x, y + h - r); P.lineTo(x, y + r); P.quadraticCurveTo(x, y, x + r, y); return P; };
  const pita = bulat(new T.Shape(), -37, -9, 74, 18, 6); pita.holes.push(bulat(new T.Path(), -35.2, -7.2, 70.4, 14.4, 4.6));
  const jalurKaki = tambah(new T.ShapeGeometry(pita, 6).rotateX(-Math.PI / 2), M.tanah, 75, 0.23, 68); jalurKaki.castShadow = false;
  const kolam = [[47, 63, 20, 9], [70, 64.5, 8, 6]].map(([x, z, w, d]) => {
    kotak(x - 0.7, z - 0.7, w + 1.4, d + 1.4, 0.34, M.putih);
    const m = tambah(new T.PlaneGeometry(w, d, Math.round(w / 1.1), Math.round(d / 1.1)).rotateX(-Math.PI / 2), M.air, x + w / 2, 0.5, z + d / 2);
    m.castShadow = false;
    return m;
  });
  for (let i = 0; i < 6; i++) { const k = kotak(49 + i * 3, 60.6, 0.8, 1.9, 0.3, i % 2 ? M.putih : M.peach, 0.35); k.rotation.x = -0.12; }
  kotak(95, 62.5, 9, 9, 4, M.putih);
  tambah(new T.SphereGeometry(3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.putih, 99.5, 4, 67);
  kotak(105, 62.5, 5, 9, 3.2, M.putih); kotak(104.7, 62.2, 5.6, 9.6, 0.4, M.kobalt, 3.2);   // ruang warga
  kotak(83, 66, 2, 2, 2, M.kobalt, 0.2);
  tambah(prisma.clone().scale(2.6, 1.2, 2.6), M.peach, 84, 3.6, 67);
  kotak(83.1, 66.1, 0.2, 1.8, 1.5, M.nila, 2.2); kotak(84.7, 66.1, 0.2, 1.8, 1.5, M.nila, 2.2);
  const seluncur = kotak(84.9, 66.5, 4, 1, 0.16, M.peach, 1.1); seluncur.rotation.z = -0.52;
  kotak(89.6, 65, 0.16, 0.16, 2.4, M.nila, 0.2); kotak(89.6, 69, 0.16, 0.16, 2.4, M.nila, 0.2); kotak(89.6, 65, 0.16, 4.16, 0.16, M.nila, 2.6);
  const ayun = [66.2, 67.8].map((z) => { const p = new T.Group(); p.position.set(89.68 - CX, 2.6, z - CY); const k = new T.Mesh(new T.BoxGeometry(0.4, 0.08, 0.7), M.kobalt); k.position.y = -1.7; const t = new T.Mesh(new T.BoxGeometry(0.04, 1.7, 0.5), M.es); t.position.y = -0.85; p.add(k, t); adegan.add(p); return p; });

  /* Gerbang dan kantor pemasaran */
  kotak(78, 124, 10, 9, 4.5, M.putih); kotak(78, 132.9, 10, 0.2, 2, M.nila, 1);
  kotak(63.4, 133, 1.4, 4, 5, M.putih); kotak(75.2, 133, 1.4, 4, 5, M.putih); kotak(63.4, 133, 13.2, 4, 0.9, M.putih, 5);
  kotak(69.2, 134, 1.6, 2, 2.4, M.kobalt);                      // pos jaga
  const palang = [[69, -1], [71, 1]].map(([x, arah]) => { const p = new T.Group(); p.position.set(x - CX, 1.2, 136.4 - CY); const k = new T.Mesh(new T.BoxGeometry(4, 0.18, 0.18), M.aksen); k.position.x = arah * 2; p.add(k); adegan.add(p); return { p, arah }; });

  /* Pohon di halaman depan dan taman, jadi badan jalan tetap 8 meter */
  const titik = [];
  for (let x = 18; x < 142; x += 12) titik.push([x, 13.6]);
  for (let x = 18; x < 138; x += 12) titik.push([x, 46.6], [x, 25.4]);
  for (let x = 19; x < 138; x += 14) { titik.push([x, 89.4]); if (Math.abs(x - 64.5) > 9) titik.push([x, 110.6]); }   // depan rumah contoh dibiarkan terbuka
  for (const x of [20, 36, 52, 98, 114, 130]) titik.push([x, 122.2]);
  for (let x = 37.5; x < 114; x += 8.5) titik.push([x, 58], [x + 3, 78]);
  for (let z = 30; z < 112; z += 9) titik.push([1.5, z]);
  for (let z = 21; z < 112; z += 16) titik.push([149.4, z]);
  const pohon = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), bahan(W.pohon, { flatShading: true }), titik.length);
  const batang = new T.InstancedMesh(kubus, M.nila, titik.length);
  pohon.castShadow = true; pohon.frustumCulled = batang.frustumCulled = false;
  adegan.add(pohon, batang);
  function susunPohon() {
    titik.forEach(([x, z], i) => {
      const n = pantul((tumbuh * 1.9 - 0.7 - ((i * 53) % 40) / 100) / 0.5), r = (1.05 + ((i * 37) % 10) / 16) * Math.max(n, 0.001);
      pohon.setMatrixAt(i, m4.compose(v.set(x - CX, r * 2.1, z - CY), q.identity(), s.set(r, r * 1.35, r)));
      batang.setMatrixAt(i, m4.compose(v.set(x - CX, 0, z - CY), q, s.set(0.22, r * 1.2, 0.22)));
    });
    pohon.instanceMatrix.needsUpdate = batang.instanceMatrix.needsUpdate = true;
  }

  /* Rumah: badan, atap, dan jendela sebagai instance. Depan rumah menghadap +z sebelum diputar. */
  const bagian = { badan: [], atap: [], jendela: [] };
  const PUTAR = { selatan: 0, utara: Math.PI, barat: -Math.PI / 2, timur: Math.PI / 2 };
  const rumah = KAVLING.map((u) => ({ u, skala: 1, tuju: 1, putar: PUTAR[u.arah], x: u.x + u.w / 2 - CX, z: u.y + u.h / 2 - CY }));
  const jauh = rumah.map((r) => Math.hypot(r.x + 13, r.z - 69.5)), terjauh = Math.max(...jauh);
  const tersedia = rumah.filter((r) => r.u.status === "tersedia").sort((p, r) => p.x - r.x);
  tersedia.forEach((r, i) => (r.urut = i / tersedia.length));
  rumah.forEach((r, i) => {
    const samping = r.u.arah === "barat" || r.u.arah === "timur";
    const w = (samping ? r.u.h : r.u.w) - 0.5, d = samping ? r.u.w : r.u.h, dalam = d - 4.8, z = -d / 2 + 1 + dalam / 2, muka = z + dalam / 2;
    const isi = (jenis, ...p) => bagian[jenis].push({ i, p });
    if (r.u.tipe === "pradana") {                               // massa utama ditambah sayap rendah
      const a = w * 0.62, xa = -w / 2 + a / 2, xb = w / 2 - (w - a) / 2;
      isi("badan", xa, 0, z, a, 6, dalam); isi("atap", xa, 6, z, a + 0.3, 2.3, dalam + 0.5);
      isi("badan", xb, 0, z - 1, w - a, 3.4, dalam - 2); isi("jendela", xa, 0.7, muka, a * 0.62, 1.9, 0.14); isi("jendela", xa, 3.7, muka, a * 0.62, 1.6, 0.14);
    } else {
      const h = r.u.tipe === "kirana" ? 3.1 : 5.9;
      isi("badan", 0, 0, z, w, h, dalam); isi("atap", 0, h, z, w + 0.2, 2, dalam + 0.5);
      isi("jendela", -w * 0.16, 0.7, muka, w * 0.46, 1.8, 0.14); isi("jendela", w * 0.3, 0, muka, w * 0.2, 2.3, 0.14);
      if (h > 4) isi("jendela", 0, 3.6, muka, w * 0.66, 1.5, 0.14);
    }
  });
  const mesh = Object.fromEntries(Object.entries(bagian).map(([n, l]) => {
    const m = new T.InstancedMesh(n === "atap" ? prisma : kubus, n === "jendela" ? new T.MeshBasicMaterial() : bahan("#ffffff"), l.length);
    m.castShadow = n !== "jendela"; m.receiveShadow = true; m.frustumCulled = false; adegan.add(m);
    return [n, m];
  }));

  const dasar = new T.Color(W.tanah);
  const cerita = { c: 0, sudut: 0, el: 0.5, jarak: 200, tx: 0, ty: 0, tz: 0, gx: 0, gy: 0, tenggelam: 0, buka: 0, lompat: 0, papasan: 0 };
  let saring = "semua", terpilih = null, disorot = null, tumbuh = 1, akhir = false;
  const contoh = rumah.find((r) => r.u.id === "B-38");          // rumah Nirmala yang dibuka dalam cerita
  function susun() {
    for (const [n, l] of Object.entries(bagian)) {
      l.forEach(({ i, p: [x, y, z, w, h, d] }, k) => {
        const r = rumah[i];
        let t = r.skala * (tumbuh < 1 ? Math.max(0, pantul((tumbuh * 1.6 - (jauh[i] / terjauh)) / 0.6)) : 1) * (1 - 0.92 * cerita.tenggelam);
        if (r.urut !== undefined && cerita.lompat > 0 && cerita.lompat < 1) t *= 1 + 0.45 * Math.sin(Math.PI * jepit((cerita.lompat * 1.25 - r.urut) / 0.25));
        const ada = (r === contoh && cerita.tenggelam > 0.001) || t < 0.002 ? 0 : 1;
        q.setFromAxisAngle(sumbuY, r.putar);
        v.set(x, y * t, z).applyQuaternion(q).add(s.set(r.x, 0.02, r.z));
        mesh[n].setMatrixAt(k, m4.compose(v, q, s.set(w * ada, h * t * ada, d * ada)));
        if (n === "jendela") return;
        const aktif = r.u.id === terpilih || r.u.id === disorot;
        warna.set(aktif ? W.nila : n === "badan" ? W.dinding : r.u.status === "tersedia" ? W.lembayung : W[r.u.status]);
        if (saring !== "semua" && r.u.tipe !== saring) warna.lerp(dasar, 0.75);
        if (r.u.id === terpilih && n === "badan") warna.set(W.lembayung);
        mesh[n].setColorAt(k, warna);
      });
      mesh[n].instanceMatrix.needsUpdate = true;
      if (n !== "jendela") mesh[n].instanceColor.needsUpdate = true;
      mesh[n].computeBoundingSphere();
    }
    gl.shadowMap.needsUpdate = true;
  }

  /* Lampu jendela menyala satu per satu setelah pukul 17 */
  const nila = new T.Color(W.nila), lampu = new T.Color(W.lampu);
  let lampuMati = false;
  function aturLampu(jam) {
    if (jam < 16.9 && lampuMati) return;
    bagian.jendela.forEach((_, k) => mesh.jendela.setColorAt(k, warna.lerpColors(nila, lampu, (k * 31) % 9 === 0 ? 0 : jepit((jam - 17 - ((k * 73) % 97) / 150) / 0.1))));
    mesh.jendela.instanceColor.needsUpdate = true;
    lampuMati = jam < 16.9;
  }

  /* Rumah contoh yang terbuka per lantai */
  const buka = (() => {
    const inti = new T.Group(), lt1 = new T.Group(), lt2 = new T.Group(), atap = new T.Group(), dindingTurun = [];
    const L = 6.5, D = 7.2, t = 0.18;
    const blok = (p, w, h, d, x, y, z, mat) => { const m = new T.Mesh(kubus, mat); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
    const kaca = new T.MeshBasicMaterial({ color: W.nila });
    [lt1, lt2].forEach((p, i) => {
      blok(p, L, 0.18, D, 0, 0, 0, i ? M.es : M.tanah);
      blok(p, L, 2.75, t, 0, 0.18, -D / 2 + t / 2, M.putih); blok(p, t, 2.75, D, L / 2 - t / 2, 0.18, 0, M.putih);
      const turun = new T.Group(); turun.position.y = 0.18; p.add(turun); dindingTurun.push(turun);
      blok(turun, L, 2.75, t, 0, 0, D / 2 - t / 2, M.putih); blok(turun, t, 2.75, D, -L / 2 + t / 2, 0, 0, M.putih);
      if (i) blok(turun, L * 0.66, 1.5, 0.14, 0, 0.5, D / 2, kaca);
      else { blok(turun, L * 0.46, 1.8, 0.14, -L * 0.16, 0.5, D / 2, kaca); blok(turun, L * 0.2, 2.2, 0.14, L * 0.3, 0, D / 2, kaca); }
    });
    /* Lantai 1: ruang keluarga, makan, dapur, kamar mandi, tangga */
    const y = 0.18;
    blok(lt1, 2.9, 0.04, 2.4, -1.5, y, 1.7, M.peach);
    blok(lt1, 2.3, 0.45, 0.85, -1.6, y, 2.75, M.kobalt); blok(lt1, 2.3, 0.85, 0.25, -1.6, y, 3.1, M.kobalt);
    blok(lt1, 0.85, 0.45, 1.5, -2.6, y, 1.35, M.kobalt); blok(lt1, 1.1, 0.35, 0.6, -1.2, y, 1.6, M.nila);
    blok(lt1, 1.5, 0.75, 0.9, 0.5, y, -0.5, M.nila);
    [[-0.1, -1.25], [1.1, -1.25], [-0.1, 0.25], [1.1, 0.25]].forEach(([x, z]) => blok(lt1, 0.45, 0.5, 0.45, x, y, z, M.peach));
    blok(lt1, 3.2, 0.9, 0.6, 1.4, y, -3.1, M.kobalt); blok(lt1, 3.2, 0.06, 0.64, 1.4, y + 0.9, -3.1, M.putih); blok(lt1, 0.7, 1.9, 0.65, -0.55, y, -3.05, M.es);
    blok(lt1, 0.12, 1.6, 2, -1.15, y, -2.5, M.putih); blok(lt1, 2, 1.6, 0.12, -2.15, y, -1.5, M.putih);
    blok(lt1, 0.5, 0.45, 0.6, -2.6, y, -2.9, M.air); blok(lt1, 0.7, 0.8, 0.45, -1.6, y, -3.15, M.es);
    for (let i = 0; i < 9; i++) blok(lt1, 0.95, 0.28 * (i + 1), 0.36, 2.55, y, 2.6 - i * 0.36, M.es);
    /* Lantai 2: tiga kamar tidur dan satu kamar mandi */
    blok(lt2, 0.12, 1.3, 3.8, 0.35, y, 1.6, M.putih); blok(lt2, L - 0.3, 1.3, 0.12, 0, y, -0.35, M.putih); blok(lt2, 0.12, 1.3, 3.1, 0.9, y, -1.95, M.putih);
    const ranjang = (x, z, w, mat) => { blok(lt2, w, 0.35, 2, x, y, z, M.putih); blok(lt2, w + 0.02, 0.14, 1.35, x, y + 0.32, z + 0.33, mat); blok(lt2, w * 0.7, 0.16, 0.4, x, y + 0.34, z - 0.72, M.es); };
    ranjang(-1.6, 1.4, 1.8, M.kobalt); blok(lt2, 0.6, 1.3, 1.4, -0.1, y, 2.7, M.peach);
    ranjang(1.9, 1.4, 1.2, M.taman); blok(lt2, 0.5, 0.75, 1.1, 2.85, y, 2.7, M.peach);
    ranjang(-1.5, -2.2, 1.4, M.air); blok(lt2, 0.6, 1.3, 1, -2.8, y, -1, M.peach);
    blok(lt2, 0.5, 0.45, 0.6, 1.5, y, -3, M.air); blok(lt2, 1, 0.5, 1.7, 2.6, y, -2.5, M.air);
    blok(lt2, L, 0.18, 1, 0, 0, D / 2 + 0.5, M.es); blok(lt2, L, 0.5, 0.08, 0, 0.18, D / 2 + 0.96, M.kobalt);
    const genteng = new T.Mesh(prisma, M.aksen); genteng.scale.set(L + 0.2, 2, D + 0.5); genteng.castShadow = true;
    blok(atap, L, 0.16, D, 0, -0.16, 0, M.putih); atap.add(genteng);
    inti.position.set(contoh.x, 0.03, contoh.z - 1.4); inti.add(lt1, lt2, atap);
    blok(inti, L, 0.12, 1.2, 0, 0, -4.2, M.taman); blok(inti, 3.1, 0.08, 3.7, 1.6, 0, 5.5, M.es); blok(inti, 3.2, 0.1, 3.7, -1.65, 0, 5.5, M.taman);
    blok(inti, 1.7, 0.75, 3.4, 1.6, 0.25, 5.4, M.kobalt); blok(inti, 1.5, 0.6, 1.8, 1.6, 1, 5.2, M.nila);
    inti.visible = false; adegan.add(inti);
    const ruang = [["Ruang keluarga", lt1, -1.9, 1.3, 1.9], ["Ruang makan", lt1, 0.5, 1.3, -0.5], ["Dapur", lt1, 1.8, 1.7, -3], ["Kamar utama", lt2, -1.6, 0.9, 1.4], ["Kamar 2", lt2, 1.9, 0.9, 1.4], ["Kamar 3", lt2, -1.5, 0.9, -2.2]].map(([teks, lantai, x, yy, z]) => {
      const el = document.createElement("span"); el.className = "label-ruang" + (/makan|\d/.test(teks) ? " rinci" : ""); el.textContent = teks; el.ariaHidden = "true"; wadah.append(el);
      return { el, lantai, p: new T.Vector3(x, yy, z) };
    });
    let b = -1;
    return {
      ruang,
      atur(nilai) {
        inti.visible = cerita.tenggelam > 0.001;
        if (nilai === b) return;
        b = nilai;
        const naik = halus(b / 0.75), rebah = 1 - 0.8 * halus((b - 0.3) / 0.6);
        lt2.position.y = 2.95 + 5.4 * naik; atap.position.y = 5.9 + 10.4 * naik; atap.rotation.y = 0.1 * naik;
        dindingTurun.forEach((d) => (d.scale.y = rebah));
        gl.shadowMap.needsUpdate = true;
      },
      label(w, h) {
        const tampak = cerita.c > 0.9 ? jepit((b - 0.8) / 0.15) : 0;
        for (const { el, lantai, p } of ruang) {
          el.style.opacity = tampak;
          if (!tampak) continue;
          lantai.localToWorld(v.copy(p)).project(kamera);
          el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(0.5 - v.y * 0.5) * h}px) translate(-50%, -100%)`;
        }
      },
    };
  })();

  /* Kehidupan: mobil berjalan di lajur kiri, warga mengelilingi taman, air kolam, ayunan */
  const lintasan = (titik, r) => {                              // garis lurus dengan belokan membulat
    const P = new T.CurvePath(), V = titik.map(([x, z]) => new T.Vector3(x - CX, 0, z - CY)), tutup = titik.tutup;
    const n = V.length, awal = [], ujung = [];
    V.forEach((p, i) => {
      if (!tutup && (i === 0 || i === n - 1)) { awal[i] = ujung[i] = p; return; }
      const a = V[(i - 1 + n) % n], b = V[(i + 1) % n];
      awal[i] = p.clone().addScaledVector(a.clone().sub(p).normalize(), r); ujung[i] = p.clone().addScaledVector(b.clone().sub(p).normalize(), r);
    });
    for (let i = 0; i < (tutup ? n : n - 1); i++) {
      const j = (i + 1) % n;
      P.add(new T.LineCurve3(ujung[i], awal[j]));
      if (tutup || j < n - 1) P.add(new T.QuadraticBezierCurve3(awal[j], V[j], ujung[j]));
    }
    return { P, panjang: P.getLength(), tutup };
  };
  const putaran = (...t) => Object.assign(t, { tutup: true });
  const L1 = lintasan(putaran([9, 114], [141, 114], [141, 22], [9, 22]), 5), L2 = lintasan(putaran([145, 118], [5, 118], [5, 18], [145, 18]), 7);
  const masuk = lintasan([[67, 139], [67, 118], [5, 118], [5, 50], [90, 50]], 5), keluar = lintasan([[40, 86], [9, 86], [9, 114], [73, 114], [73, 139]], 5);
  const kaki = lintasan(putaran([38.9, 76.1], [111.1, 76.1], [111.1, 59.9], [38.9, 59.9]), 5);
  const mobil = [...[0.02, 0.27, 0.52, 0.77].map((m) => ({ j: L1, m })), ...[0.12, 0.4, 0.62, 0.9].map((m) => ({ j: L2, m })), { j: masuk, m: 0 }, { j: masuk, m: 0.5 }, { j: keluar, m: 0.2 }, { j: keluar, m: 0.7 },
    // khusus bab jalan: dua mobil berpapasan mengikuti scroll, satu mobil tamu parkir
    { dari: 34, ke: 128, z: 115.7 }, { dari: 138, ke: 40, z: 118.6 }, { dari: 92, ke: 92, z: 113.1 }];
  const cat = [W.kobalt, W.terang, W.nila, W.air, W["es-tua"]];
  const bodi = new T.InstancedMesh(kubus, bahan("#ffffff"), mobil.length), kabin = new T.InstancedMesh(kubus, M.nila, mobil.length), kolong = new T.InstancedMesh(kubus, M.nila, mobil.length), sorot = new T.InstancedMesh(kubus, new T.MeshBasicMaterial({ color: W.lampu }), mobil.length);
  mobil.forEach((_, i) => bodi.setColorAt(i, warna.set(i === mobil.length - 3 ? W.lembayung : i === mobil.length - 2 ? W.kobalt : cat[i % cat.length])));
  const warga = Array.from({ length: 18 }, (_, i) => ({ m: (i * 0.618) % 1, arah: i % 3 ? 1 : -1, laju: 1.1 + (i % 5) * 0.12, geser: ((i * 7) % 5) / 5 - 0.4 }));
  const orang = new T.InstancedMesh(new T.CapsuleGeometry(0.3, 0.85, 4, 8).translate(0, 0.72, 0), bahan("#ffffff"), warga.length);
  warga.forEach((_, i) => orang.setColorAt(i, warna.set([W.nila, W.kobalt, W.lembayung, W.terang][i % 4])));
  for (const m of [bodi, kabin, kolong, sorot, orang]) { m.frustumCulled = false; m.receiveShadow = m !== sorot; adegan.add(m); }
  const arahV = new T.Vector3();
  let jamKini = 8;
  function hidupkan(w) {
    const papasan = cerita.papasan, aktif = halus(Math.min(papasan, 1 - papasan) / 0.12);
    mobil.forEach(({ j, m, dari, ke, z }, i) => {
      let n = (tumbuh < 1 ? 0 : 1) * (1 - halus(cerita.tenggelam * 2));
      if (j) {
        const t = (m + (w * 7.5) / j.panjang) % 1;
        j.P.getPoint(t, v); j.P.getTangent(t, arahV);
        if (!j.tutup) n *= halus(Math.min(t, 1 - t) / 0.03);
        if (v.z + CY > 107) n *= 1 - aktif;                     // jalan dikosongkan untuk mobil cerita
      } else { v.set(campur(dari, ke, papasan) - CX, 0, z - CY); arahV.set(ke < dari ? -1 : 1, 0, 0); n *= aktif; }
      q.setFromAxisAngle(sumbuY, Math.atan2(arahV.x, arahV.z));
      const px = v.x, pz = v.z, taruh = (im, w0, h, d, y, maju = 0) => im.setMatrixAt(i, m4.compose(v.set(px + arahV.x * maju * n, y * n, pz + arahV.z * maju * n), q, s.set(w0 * n, h * n, d * n)));
      taruh(kolong, 1.55, 0.4, 3.5, 0.12); taruh(bodi, 1.8, 0.62, 4.2, 0.42); taruh(kabin, 1.55, 0.58, 2.1, 1.04, -0.25); taruh(sorot, jamKini > 17 ? 1.5 : 0, 0.18, 0.1, 0.68, 2.1);
    });
    warga.forEach((o, i) => {
      const t = (((o.m + (o.arah * w * o.laju) / kaki.panjang) % 1) + 1) % 1;
      kaki.P.getPoint(t, v); kaki.P.getTangent(t, arahV);
      orang.setMatrixAt(i, m4.compose(v.set(v.x - arahV.z * o.geser, 0.23 + Math.abs(Math.sin(w * 5 + i)) * 0.07, v.z + arahV.x * o.geser), q.setFromAxisAngle(sumbuY, Math.atan2(arahV.x, arahV.z)), s.setScalar(tumbuh < 1 ? 0 : 1)));
    });
    for (const m of [bodi, kabin, kolong, sorot, orang]) m.instanceMatrix.needsUpdate = true;
    for (const m of kolam) {
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 1.7 + w * 1.7) * 0.05 + Math.cos(p.getZ(i) * 2.1 - w * 1.3) * 0.05);
      p.needsUpdate = true;
    }
    ayun.forEach((p, i) => (p.rotation.z = Math.sin(w * 1.9 + i * 1.4) * 0.5));
    // palang terangkat saat ada mobil lewat
    const dekat = [0, 0];
    mobil.forEach(({ j, m }) => { if (!j || j.tutup) return; const t = (m + (w * 7.5) / j.panjang) % 1; j.P.getPoint(t, v); dekat[j === masuk ? 0 : 1] = Math.max(dekat[j === masuk ? 0 : 1], halus((13 - Math.abs(v.z + CY - 135)) / 7)); });
    palang.forEach(({ p, arah }, i) => (p.rotation.z = arah * -1.35 * dekat[i] * -1));
  }

  /* Matahari dan langit */
  const PALET = [[6, "--langit-06"], [8, "--langit-08"], [12, "--langit-12"], [16, "--langit-16"], [17.25, "--langit-17"], [18, "--langit-18"]].map(([j, n]) => [j, new T.Color(css(n))]);
  const senja = new T.Color("#cfc2ff"), putih = new T.Color("#ffffff"), rendah = new T.Color("#ff9468"), tinggi = new T.Color("#fff6ea"), hero = wadah.closest(".hero");
  function aturJam(jam) {
    jamKini = jam;
    const [x, y, z] = arahMatahari(jam), naik = Math.max(y, 0.03), kuat = Math.min(1, naik / 0.45);
    matahari.position.set(x * 240, naik * 240, z * 240);
    matahari.color.lerpColors(rendah, tinggi, kuat);
    langit.color.lerpColors(senja, putih, kuat);
    matahari.intensity = 0.6 + 2.0 * Math.min(1, naik / 0.2);
    langit.intensity = 1.5 + 0.15 * kuat;
    aturLampu(jam);
    let k = 1; while (k < PALET.length - 1 && jam > PALET[k][0]) k++;
    const [j0, w0] = PALET[k - 1], [j1, w1] = PALET[k];
    hero.style.setProperty("--langit", "#" + warna.lerpColors(w0, w1, jepit((jam - j0) / (j1 - j0))).getHexString());
    gl.shadowMap.needsUpdate = true;
    minta();
  }

  /* Garis ukur kavling terpilih: lebar di depan rumah, panjang di sampingnya. Selalu digambar di atas bangunan supaya terbaca. */
  const bahanUkur = new T.MeshBasicMaterial({ color: W.nila, depthTest: false, transparent: true });
  const garisUkur = [0, 1].map(() => {
    const g = new T.Group(), batangUkur = new T.Mesh(kubus, bahanUkur), ujung = [0, 1].map(() => new T.Mesh(kubus, bahanUkur));
    g.add(batangUkur, ...ujung); g.visible = false; adegan.add(g);
    [batangUkur, ...ujung].forEach((o) => (o.renderOrder = 9));
    ujung.forEach((o) => { o.scale.set(0.35, 0.1, 2); o.rotation.y = -Math.PI / 4; });
    const el = document.createElement("span"); el.className = "label-ruang label-ukur"; el.ariaHidden = "true"; wadah.append(el);
    return { g, batangUkur, ujung, el, panjang: 0, label: new T.Vector3() };   // label: titik angka, di luar garisnya
  });
  let adaUkur = false;
  function pasangUkur(r) {
    adaUkur = !!r && !r.u.hoek;                                  // tanah hoek lebih luas dari yang digambar, jadi tidak diberi ukuran
    if (!adaUkur) return;
    const { u } = r, [t, s] = SISI_DEPAN[u.arah], mendatar = u.arah === "utara" || u.arah === "selatan";
    const muka = mendatar ? u.w : u.h, dalam = mendatar ? u.h : u.w;
    const [a, b] = garisUkur;
    a.panjang = muka; a.g.position.set(r.x + t * (dalam / 2 + 1.6), 0.6, r.z + s * (dalam / 2 + 1.6)); a.g.rotation.y = mendatar ? 0 : Math.PI / 2;
    a.label.set(r.x + t * (dalam / 2 + 5), 0.6, r.z + s * (dalam / 2 + 5));
    b.panjang = dalam; b.g.position.set(r.x + (mendatar ? muka / 2 + 0.9 : 0), 0.6, r.z + (mendatar ? 0 : muka / 2 + 0.9)); b.g.rotation.y = mendatar ? Math.PI / 2 : 0;
    b.label.set(r.x + (mendatar ? muka / 2 + 4.5 : 0), 0.6, r.z + (mendatar ? 0 : muka / 2 + 4.5));
  }
  function gambarUkur(w, h) {
    const k = kini.ukur, tampak = adaUkur && k > 0.02 && cerita.c < 0.05;
    for (const o of garisUkur) {
      o.g.visible = tampak; o.el.style.opacity = tampak ? jepit((k - 0.5) * 2.5) : 0;
      if (!tampak) continue;
      o.batangUkur.scale.set(o.panjang * k, 0.1, 0.35);
      o.ujung.forEach((x, i) => (x.position.x = (i - 0.5) * o.panjang * k));
      o.el.textContent = `${Math.round(o.panjang * k)} m`;
      v.copy(o.label).project(kamera);
      o.el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -50%)`;
    }
  }

  /* Kamera bebas: memutar, dan mendekat ke unit terpilih */
  const AWAL = { sudut: -0.52, dekat: 0, tx: 0, tz: 0, ukur: 0 }, EL = 0.62;
  const kini = { ...AWAL }, tuju = { ...AWAL }, goyang = { x: 0, y: 0, tx: 0, ty: 0 };
  let jarak = 500, ox = 0, oy = 0;
  const teks = document.querySelector(".hero-teks"), jam = document.querySelector("#jam"), panel = document.querySelector(".panel");
  const sudutTapak = [-83, 83].flatMap((x) => [-69.5, 69.5].flatMap((z) => [-3, 9].map((y) => new T.Vector3(x, y, z))));
  function letakkan(sudut, el, d, tx, ty, tz) {
    kamera.position.set(tx + d * Math.sin(sudut) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(sudut) * Math.cos(el));
    kamera.lookAt(tx, ty, tz);
    kamera.updateMatrixWorld();
  }
  function ruangKosong(w, h) {                                  // bagian layar yang tidak tertutup teks, panel, atau pengatur jam
    const aktif = document.documentElement.classList.contains("cerita-aktif"), bawahTeks = teks.offsetTop + teks.offsetHeight;
    if (lebar.matches) return { l: w * 0.03, r: w - 392, t: akhir ? 32 : bawahTeks + 24, b: h - jam.offsetHeight - 8 };
    if (!aktif) return { l: 4, r: w - 4, t: 4, b: h - 4 };
    return { l: 4, r: w - 4, t: akhir ? 12 : bawahTeks + 12, b: akhir ? Math.max(h * 0.32, h - panel.offsetHeight - 12) : h - jam.offsetHeight - 8 };
  }
  /* Cari jarak dan geseran supaya seluruh tapak muat di ruang kosong, untuk sudut putar saat ini */
  function bingkai() {
    const w = wadah.clientWidth, h = wadah.clientHeight, r = ruangKosong(w, h);
    kamera.clearViewOffset(); kamera.updateProjectionMatrix();
    let kecil = 120, besar = 2200, xs, ys;
    for (let i = 0; i < 24; i++) {
      jarak = (kecil + besar) / 2; letakkan(kini.sudut, EL, jarak, 0, 0, 0);
      const p = sudutTapak.map((t) => t.clone().project(kamera));
      xs = p.map((t) => t.x * w / 2); ys = p.map((t) => t.y * h / 2);
      const muat = Math.max(...xs) - Math.min(...xs) < r.r - r.l && Math.max(...ys) - Math.min(...ys) < r.b - r.t;
      if (muat) besar = jarak; else kecil = jarak;
    }
    const tengah = (a) => (Math.min(...a) + Math.max(...a)) / 2;
    ox = w / 2 + tengah(xs) - (r.l + r.r) / 2; oy = h / 2 - tengah(ys) - (r.t + r.b) / 2;
  }
  function ukur() {
    const w = wadah.clientWidth, h = wadah.clientHeight;
    if (!w || !h) return;
    gl.setSize(w, h);
    kamera.aspect = w / h;
    bingkai(); minta();
  }

  /* Menggambar terus hanya selama model terlihat dan gerakan tidak dijeda */
  let antre = false, lalu = 0, waktu = 0, hidup = !tenang, terlihat = true;
  function minta() { if (!antre) { antre = true; requestAnimationFrame(gambar); } }
  function gambar(sekarang) {
    antre = false;
    const dt = Math.min(0.05, (sekarang - lalu) / 1000), jalan = hidup && terlihat;
    lalu = sekarang;
    if (jalan) { waktu += dt; hidupkan(waktu); }
    let gerak = false;
    const sudutLama = kini.sudut, laju = tenang ? 1 : 1 - Math.exp(-dt * 9);
    for (const k in tuju) { const beda = tuju[k] - kini[k]; if (Math.abs(beda) > 0.002) { kini[k] += beda * laju; gerak = true; } else kini[k] = tuju[k]; }
    goyang.x += (goyang.tx - goyang.x) * laju * 0.4; goyang.y += (goyang.ty - goyang.y) * laju * 0.4;
    if (kini.sudut !== sudutLama) bingkai();
    let berubah = false;
    for (const r of rumah) { const beda = r.tuju - r.skala; if (Math.abs(beda) > 0.004) { r.skala += beda * laju; berubah = true; } else r.skala = r.tuju; }
    if (berubah) susun();
    const w = wadah.clientWidth, h = wadah.clientHeight, m = cerita.c, S = cerita;
    const dS = S.jarak * Math.max(1, (1.35 / kamera.aspect) ** 0.7), dB = jarak * (1 - 0.72 * kini.dekat);
    letakkan(campur(kini.sudut, S.sudut, m) + goyang.x * m, campur(EL, S.el, m) + goyang.y * m, Math.exp(campur(Math.log(dB), Math.log(dS), m)),
      campur(kini.tx, S.tx, m), S.ty * m, campur(kini.tz, S.tz, m));
    kamera.setViewOffset(w, h, campur(ox, -S.gx * w, m), campur(oy, S.gy * h, m), w, h);
    buka.label(w, h); gambarUkur(w, h);
    gl.render(adegan, kamera);
    if (gerak || berubah || jalan) minta();
  }
  new IntersectionObserver(([x]) => { terlihat = x.isIntersecting; if (terlihat) minta(); }).observe(wadah);

  /* Klik, sorot, dan seret: hanya dalam mode bebas */
  const sinar = new T.Raycaster(), tunjuk = new T.Vector2(), kanvas = gl.domElement, bebas = () => cerita.c < 0.05;
  function kena(ev) {
    const k = kanvas.getBoundingClientRect();
    tunjuk.set(((ev.clientX - k.left) / k.width) * 2 - 1, 1 - ((ev.clientY - k.top) / k.height) * 2);
    sinar.setFromCamera(tunjuk, kamera);
    const h = sinar.intersectObjects([mesh.badan, mesh.atap])[0];
    return h ? rumah[bagian[h.object === mesh.atap ? "atap" : "badan"][h.instanceId].i].u : null;
  }
  let seret = null;
  kanvas.addEventListener("pointerdown", (ev) => { if (bebas()) seret = { x: ev.clientX, sudut: tuju.sudut, jauh: 0 }; });
  addEventListener("pointermove", (ev) => {
    if (ev.pointerType === "mouse" && hidup) { goyang.tx = (ev.clientX / innerWidth - 0.5) * -0.12; goyang.ty = (ev.clientY / innerHeight - 0.5) * 0.06; }
    if (seret) {
      const dx = ev.clientX - seret.x;
      seret.jauh = Math.max(seret.jauh, Math.abs(dx));
      if (seret.jauh > 6) { tuju.sudut = seret.sudut - dx * 0.006; minta(); }
    } else if (ev.target === kanvas && ev.pointerType === "mouse" && bebas()) {
      const u = kena(ev), id = u?.id ?? null;
      if (id !== disorot) { disorot = id; susun(); minta(); }
      kanvas.style.cursor = u ? "pointer" : "grab";
      saatArahkan(u, ev);
    } else if (disorot) lepasSorot();
  });
  function lepasSorot() { disorot = null; susun(); minta(); saatArahkan(null); }
  addEventListener("pointerup", (ev) => {
    if (seret && seret.jauh <= 6 && ev.target === kanvas) { const u = kena(ev); if (u) saatPilih(u.id); }
    seret = null;
  });
  addEventListener("pointercancel", () => (seret = null));

  const pengamat = new ResizeObserver(ukur);                     // juga saat teks membungkus ulang atau font selesai dimuat
  pengamat.observe(wadah); pengamat.observe(teks); pengamat.observe(panel);
  susunPohon(); susun(); buka.atur(0); hidupkan(0); ukur();

  let dulu = { tenggelam: 0, lompat: 0, c: 0 };
  return {
    aturJam,
    putar(arah) { tuju.sudut += arah * Math.PI / 4; minta(); },
    pilih(id) {
      terpilih = id;
      const r = rumah.find((x) => x.u.id === id);
      Object.assign(tuju, r ? { dekat: 1, tx: r.x, tz: r.z, ukur: 1 } : { dekat: 0, tx: 0, tz: 0, ukur: 0 });
      if (r) { kini.ukur = 0; pasangUkur(r); }
      susun(); minta();
    },
    saring(tipe) {
      saring = tipe;
      rumah.forEach((r) => (r.tuju = tipe === "semua" || r.u.tipe === tipe ? 1 : 0.12));
      susun(); minta();
    },
    tumbuhkan(p) { tumbuh = p; susunPohon(); susun(); if (!hidup) hidupkan(waktu); minta(); },
    jeda(ya) { hidup = !ya; goyang.tx = goyang.ty = 0; minta(); },
    aturAkhir(ya) { if (ya !== akhir) { akhir = ya; bingkai(); } },
    /* Dipanggil setiap scroll menggerakkan cerita */
    ceritakan(nilai) {
      Object.assign(cerita, nilai);
      if (cerita.c > 0 && !dulu.c) { const n = Math.round(kini.sudut / (2 * Math.PI)) * 2 * Math.PI; kini.sudut -= n; tuju.sudut -= n; if (disorot) lepasSorot(); kanvas.style.cursor = "default"; }
      if (!cerita.c && dulu.c) kanvas.style.cursor = "";
      if (cerita.tenggelam !== dulu.tenggelam || cerita.lompat !== dulu.lompat) susun();
      buka.atur(cerita.buka);
      dulu = { tenggelam: cerita.tenggelam, lompat: cerita.lompat, c: cerita.c };
      minta();
    },
  };
}
