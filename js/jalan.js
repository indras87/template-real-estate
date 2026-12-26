/* Diorama rute di section Lokasi. Jalannya berskala waktu: tiap garis di jalan = satu menit berkendara dari rumah.
   Letak dan bentuk bangunan hanya skema. Menitnya dibaca dari data-menit di index.html.
   Menggambar hanya saat ada yang bergerak, jadi diam = tidak memakai GPU. */
async function buatRute(wadah, { menit, saatPilih, saatJalan }) {
  const T = await import(THREE_URL);
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches, lebar = matchMedia("(min-width: 1001px)");
  const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), campur = (a, b, t) => a + (b - a) * t;
  const halus = (x) => { x = jepit(x); return x * x * (3 - 2 * x); };

  const gl = new T.WebGLRenderer({ antialias: true, alpha: true });
  gl.setPixelRatio(Math.min(devicePixelRatio, lebar.matches ? 2 : 1.5));
  gl.shadowMap.enabled = true;
  wadah.prepend(gl.domElement);
  const adegan = new T.Scene(), kamera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 600);
  const matahari = new T.DirectionalLight("#fff4e6", 2.15);
  matahari.position.set(-70, 95, 60); matahari.castShadow = true; matahari.shadow.mapSize.setScalar(2048); matahari.shadow.normalBias = 0.2;
  Object.assign(matahari.shadow.camera, { left: -80, right: 80, top: 70, bottom: -70, near: 1, far: 300 });
  adegan.add(new T.HemisphereLight("#ffffff", "#b9cdf0", 1.55), matahari);

  /* ---------- Bahan dan bentuk dasar ---------- */
  const M = Object.fromEntries(Object.entries({ nila: "--nila", kobalt: "--kobalt", jingga: "--lembayung", peach: "--dipesan", biru: "--terjual", putih: "--dinding", tanah: "--tanah", jalan: "--jalan", taman: "--taman", pohon: "--pohon", terang: "--terang", lampu: "--lampu" })
    .map(([n, v]) => [n, new T.MeshLambertMaterial({ color: css(v), flatShading: n === "pohon" })]));
  const kubus = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const segitiga = new T.Shape([new T.Vector2(-0.5, 0), new T.Vector2(0.5, 0), new T.Vector2(0, 1)]);
  const prisma = new T.ExtrudeGeometry(segitiga, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
  const pasang = (induk, geo, m, x, y, z, w, h, d) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(w, h, d); o.castShadow = o.receiveShadow = true; induk.add(o); return o; };
  const kotak = (induk, x, z, w, d, h, m, y = 0) => pasang(induk, kubus, m, x, y, z, w, h, d);          // x, z = titik tengah
  const atap = (induk, x, z, w, d, h, m, y) => pasang(induk, prisma, m, x, y, z, w, h, d);
  const grup = (x, z, putar = 0) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = putar; adegan.add(g); return g; };
  const jendela = (g, x, z, w, h, y, kolom, baris, jarak = 0.8) => { const lw = (w - jarak * (kolom + 1)) / kolom, th = (h - jarak * (baris + 1)) / baris; for (let i = 0; i < kolom; i++) for (let j = 0; j < baris; j++) kotak(g, x - w / 2 + jarak + lw / 2 + i * (lw + jarak), z, lw, 0.2, th, M.nila, y + jarak + j * (th + jarak)); };

  /* ---------- Tanah dan jalan ---------- */
  const PX = 66, PZ = 42;
  kotak(adegan, 0, 0, PX * 2, PZ * 2, 3, M.tanah, -3);
  for (const [x, z, w, d] of [[-33, 24, 50, 26], [10, -26, 40, 20], [54, 24, 20, 26], [2, 7, 10, 12]]) kotak(adegan, x, z, w, d, 0.15, M.taman).castShadow = false;
  const garis = new T.CatmullRomCurve3([[-50, -22], [-30, -27], [-10, -20], [-8, 2], [6, 20], [27, 17], [33, -4], [50, -10]].map(([x, z]) => new T.Vector3(x, 0, z)), false, "centripetal");
  const N = 360, titik = garis.getSpacedPoints(N), arah = titik.map((_, i) => garis.getTangentAt(i / N)), MAKS = Math.max(...menit);
  const di = (m, geser = 0, v = new T.Vector3()) => { const u = jepit(m / MAKS) * N, i = Math.min(N - 1, Math.floor(u)), t = arah[i]; return v.copy(titik[i]).lerp(titik[i + 1], u - i).add(new T.Vector3(-t.z * geser, 0, t.x * geser)); };
  const sudutDi = (m) => { const t = garis.getTangentAt(jepit(m / MAKS)); return Math.atan2(-t.z, t.x); };
  function pita(l, y, m) {
    const p = new Float32Array((N + 1) * 6), idx = [];
    titik.forEach((q, i) => { const t = arah[i]; for (const s of [0, 1]) { const g = (s - 0.5) * l; p.set([q.x - t.z * g, y, q.z + t.x * g], i * 6 + s * 3); } if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(p, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const o = new T.Mesh(geo, m); o.receiveShadow = true; adegan.add(o); return o;
  }
  const dua = (m) => { const b = m.clone(); b.side = T.DoubleSide; return b; };
  pita(8, 0.2, dua(M.jalan));
  const jejak = pita(1.5, 0.3, new T.MeshBasicMaterial({ color: css("--lembayung"), side: T.DoubleSide }));   // rute yang sudah dilalui
  for (let m = 0; m <= MAKS; m++) { const besar = m % 5 === 0, p = di(m, besar ? 0 : 2.9); const g = kotak(adegan, p.x, p.z, 0.5, besar ? 8 : 2.2, 0.1, M.terang, 0.24); g.rotation.y = sudutDi(m); g.castShadow = false; }

  /* ---------- Rumah: titik berangkat ---------- */
  const rumah = grup(-53, -24);
  for (const [x, z, h] of [[-6, -9, 5], [2, -11, 5], [-7, 9, 5], [1, 11, 5]]) { kotak(rumah, x, z, 6, 7, h, M.putih); atap(rumah, x, z, 6.6, 7.4, 3, M.jingga, h); jendela(rumah, x, z + 3.55, 5, 3, 0.6, 2, 1); }
  kotak(rumah, 6, -5.5, 1.4, 1.4, 7, M.putih); kotak(rumah, 6, 9.5, 1.4, 1.4, 7, M.putih); kotak(rumah, 6, 2, 1.4, 16.4, 1.2, M.kobalt, 7);

  /* ---------- Tujuan. Tiap `gerak(k, t)` dipanggil dengan k = 0..1 (terpilih) dan t = detik sejak mobil tiba ---------- */
  const TEMPAT = [];
  const tempat = (x, z, putar, w, d, tinggi, isi) => { const g = grup(x, z, putar), tapak = kotak(g, 0, 0, w, d, 0.5, M.jingga); tapak.castShadow = false; TEMPAT.push({ g, tapak, w, d, tinggi, k: 0, t: 0, gerak: isi(g) }); };

  tempat(-27, -6, 0.12, 24, 17, 13, (g) => {                    // sekolah: bendera naik
    kotak(g, -1, -3.5, 19, 7, 7, M.putih, 0.4); 
    const at = pasang(g, prisma, M.kobalt, -1, 7.4, -3.5, 8.4, 3, 20.4); at.rotation.y = Math.PI / 2;
    jendela(g, -1, 0.1, 18, 6.4, 0.6, 6, 2);
    kotak(g, 8.6, 5, 0.35, 0.35, 12, M.nila, 0.4); kotak(g, 8.6, 5, 2, 2, 0.6, M.biru, 0.4);
    const b = new T.Group(); b.position.set(8.8, 3, 5); g.add(b);
    kotak(b, 2, 0, 4, 0.15, 1.3, M.putih); kotak(b, 2, 0, 4, 0.15, 1.3, M.jingga, 1.3);
    return (k, t) => { b.position.y = campur(2.5, 9.4, halus(k)); b.rotation.y = Math.sin(t * 4) * 0.35 * k; };
  });
  tempat(21, 31, -0.08, 34, 15, 11, (g) => {                    // gerbang tol: palang terbuka, mobil lewat
    kotak(g, 0, 0, 40, 11, 0.3, M.jalan, 0.3);
    for (const z of [-5.2, 0, 5.2]) kotak(g, 0, z, 6, 1, 1, M.putih, 0.5);
    for (const z of [-5.2, 0, 5.2]) kotak(g, 0, z, 0.8, 0.8, 7, M.putih, 0.5);
    kotak(g, 0, 0, 9, 14, 1.3, M.kobalt, 7.5); for (const z of [-2.6, 2.6]) kotak(g, -4.6, z, 0.3, 3, 0.8, M.lampu, 7.75);
    const palang = [-2.6, 2.6].map((z) => { const p = new T.Group(); p.position.set(3, 2.4, z - 2); const o = kotak(p, 0, 2, 0.3, 4, 0.3, M.jingga); o.position.y = 0; g.add(p); return p; });
    const lewat = [-2.6, 2.6].map((z, i) => { const c = new T.Group(); kotak(c, 0, 0, 4, 1.9, 1.2, i ? M.putih : M.nila, 0.3); kotak(c, -0.2, 0, 2.2, 1.7, 0.9, i ? M.nila : M.biru, 1.5); c.position.set(-13, 0.6, z); g.add(c); return c; });
    return (k, t) => { palang.forEach((p) => (p.rotation.x = -1.35 * halus(k))); lewat.forEach((c, i) => { const p = jepit((t - 0.35 - i * 0.5) / 1.7); c.position.x = campur(-13, 15, halus(p)) * (k > 0.02 ? 1 : 0) + (k > 0.02 ? 0 : -13); }); };
  });
  tempat(14, -4, 0, 17, 15, 16, (g) => {                        // rumah sakit: tanda tambah berputar
    kotak(g, 0, -1, 13, 10, 11, M.putih, 0.4); kotak(g, 4.5, 4, 5, 3.4, 3.4, M.kobalt, 0.4); jendela(g, -1.4, 4.1, 9.6, 10.6, 0.6, 4, 4);
    const t0 = new T.Group(); t0.position.set(0, 11.6, -1); g.add(t0); kotak(t0, 0, 0, 1.5, 1.5, 5, M.kobalt); kotak(t0, 0, 0, 5, 1.5, 1.5, M.kobalt, 1.75);
    return (k, t) => { t0.rotation.y = k ? halus(t / 2.4) * Math.PI * 2 : 0; t0.scale.setScalar(1 + 0.25 * halus(k)); };
  });
  tempat(52, 7, 0, 20, 19, 13, (g) => {                         // pusat belanja: papan nama naik bergantian
    kotak(g, 0, -1.5, 17, 13, 8, M.peach, 0.4); kotak(g, 0, 5.2, 12, 1, 4, M.nila, 0.4); kotak(g, 0, 6, 14, 3, 0.5, M.jingga, 4.6);
    const papan = [-5.4, -1.8, 1.8, 5.4].map((x, i) => kotak(g, x, 5.2, 2.6, 0.5, 3, [M.kobalt, M.lampu, M.jingga, M.taman][i], 5.2));
    const balon = new T.Group(); balon.position.set(0, 8.4, -2); g.add(balon); kotak(balon, 0, 0, 4, 4, 4, M.kobalt).position.y = 0;
    return (k, t) => { papan.forEach((p, i) => (p.scale.y = 0.6 + 3 * halus(k * 1.6 - i * 0.2) + 0.5 * k * Math.sin(t * 5 + i))); balon.rotation.y = 0.6 + halus(t / 3) * Math.PI * (k ? 1 : 0); balon.position.y = 8.4 + 1.2 * halus(k); };
  });
  tempat(47, -27, 0, 30, 18, 11, (g) => {                       // stasiun: kereta datang
    kotak(g, 1, 3.4, 26, 6, 1.4, M.putih, 0.4);
    for (const x of [-10, -3.5, 3.5, 11]) kotak(g, x, 3.4, 0.6, 0.6, 5.4, M.nila, 1.8); const kn = kotak(g, 0.6, 2.6, 28, 9, 0.7, M.kobalt, 7.2); kn.rotation.x = 0.05;
    for (const z of [-4.4, -1.8]) kotak(g, -10, z, 58, 0.35, 0.35, M.nila, 0.5);
    for (let x = -38; x < 19; x += 2.4) kotak(g, x, -3.1, 0.7, 4.4, 0.2, M.biru, 0.35);
    const kereta = new T.Group(); kereta.position.set(0, 0.8, -3.1); g.add(kereta);
    for (let i = 0; i < 3; i++) { const x = i * 9.4 - 9.4; kotak(kereta, x, 0, 9, 3.4, 4, M.putih, 0.4); kotak(kereta, x, 0, 9.06, 3.5, 0.8, M.jingga, 0.9); kotak(kereta, x, 0, 7.8, 3.5, 1.3, M.nila, 2.3); }
    return (k, t) => { kereta.position.x = campur(-34, 0, 1 - (1 - jepit(k)) ** 3); kereta.scale.setScalar(k < 0.02 ? 0.001 : 1); };
  });

  /* ---------- Pohon ---------- */
  const kebun = [[-60, 6], [-52, 14], [-58, 30], [-44, 30], [-36, 16], [-30, 34], [-20, 22], [-14, 34], [-46, 4], [-20, -36], [-6, -34], [4, -30], [6, -20], [14, -34], [20, -22], [-1, 9], [4, 4], [60, 32], [50, 24], [46, 34], [60, 20], [40, 26], [-36, -38], [-14, 12]];
  const daun = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), M.pohon, kebun.length), batang = new T.InstancedMesh(kubus, M.nila, kebun.length), m4 = new T.Matrix4(), q = new T.Quaternion();
  kebun.forEach(([x, z], i) => { const r = 1.7 + ((i * 37) % 10) / 11; daun.setMatrixAt(i, m4.compose(new T.Vector3(x, r * 2.1, z), q, new T.Vector3(r, r * 1.35, r))); batang.setMatrixAt(i, m4.compose(new T.Vector3(x, 0, z), q, new T.Vector3(0.35, r * 1.2, 0.35))); });
  daun.castShadow = batang.castShadow = true; adegan.add(daun, batang);

  /* ---------- Mobil ---------- */
  const mobil = new T.Group(); adegan.add(mobil);
  kotak(mobil, 0, 0, 5.6, 2.8, 1.5, M.jingga, 0.6); kotak(mobil, -0.3, 0, 3.2, 2.5, 1.3, M.nila, 2.1); kotak(mobil, -0.3, 0, 3.3, 2.6, 0.2, M.putih, 3.4);
  for (const x of [-1.8, 1.8]) kotak(mobil, x, 0, 1.2, 3, 1.1, M.nila, 0.2);
  for (const z of [-0.9, 0.9]) kotak(mobil, 2.8, z, 0.15, 0.6, 0.4, M.lampu, 1.3);

  /* ---------- Label menit di atas tiap tujuan ---------- */
  const v = new T.Vector3();
  const label = TEMPAT.map((t, i) => { const el = document.createElement("span"); el.className = "label-tujuan"; el.textContent = `${menit[i]} menit`; el.addEventListener("click", () => saatPilih(i, true)); el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && saatPilih(i, false)); wadah.append(el); return el; });

  /* ---------- Kamera ---------- */
  const EL = 0.66, SUDUT = -0.42, pusat = new T.Vector3(), POJOK = [-PX, PX].flatMap((x) => [-PZ, PZ].flatMap((z) => [-3, 12].map((y) => new T.Vector3(x, y, z))));
  const layar = { sudut: 0, el: 0, tx: 0, ty: 0, dekat: 0, x: 0, z: 0 }, tuju = { dekat: 0, x: 0, z: 0 };
  let setengah = 60, geserY = 0;
  function arahkan() {
    const s = SUDUT + layar.sudut, e = EL + layar.el;
    pusat.set(layar.x, 0, layar.z);
    kamera.position.set(pusat.x + 260 * Math.sin(s) * Math.cos(e), 260 * Math.sin(e), pusat.z + 260 * Math.cos(s) * Math.cos(e));
    kamera.lookAt(pusat); kamera.zoom = 1 + 0.1 * layar.dekat; kamera.updateProjectionMatrix(); kamera.updateMatrixWorld();
  }
  function ukur() {
    const w = wadah.clientWidth, h = wadah.clientHeight;
    if (!w || !h) return;
    gl.setSize(w, h);
    const simpan = { ...layar }; Object.assign(layar, { sudut: 0, el: 0, dekat: 0, x: 0, z: 0 });
    Object.assign(kamera, { left: -100, right: 100, top: 100, bottom: -100 }); arahkan();
    const p = POJOK.map((o) => o.clone().project(kamera)), X = p.map((o) => o.x * 100), Y = p.map((o) => o.y * 100);
    const lb = Math.max(...X) - Math.min(...X), tg = Math.max(...Y) - Math.min(...Y);
    const sisi = lebar.matches ? 0.86 : 0.97;                     // sisa ruang untuk kamera mendekat dan panggung miring
    setengah = Math.max(lb / 2 / sisi, (tg / 2 / 0.92) * (w / h)); geserY = (Math.max(...Y) + Math.min(...Y)) / 2;
    if (!lebar.matches) geserY += 0.1 * ((setengah * h) / w);     // panggung turun sedikit, tulisan menit ada di atasnya
    const geserX = lebar.matches ? -setengah * 0.02 : 0;          // penggaris halaman ada di tepi kiri
    Object.assign(kamera, { left: -setengah + geserX, right: setengah + geserX, top: (setengah * h) / w + geserY, bottom: (-setengah * h) / w + geserY });
    Object.assign(layar, simpan); arahkan(); minta();
  }

  /* ---------- Jalan ---------- */
  const kini = { m: 0, laju: 0 };
  let sasaran = 0, dipilih = -1, antre = false, lalu = 0;
  function minta() { if (!antre) { antre = true; requestAnimationFrame(gambar); } }
  function gambar(sekarang) {
    antre = false;
    const dt = Math.min(0.05, (sekarang - lalu) / 1000) || 0.016; lalu = sekarang;
    let gerak = false;
    /* pegas teredam: mobil berangkat pelan, melaju, lalu mengerem */
    if (tenang) { kini.m = sasaran; kini.laju = 0; }
    else { const w = 3.1, x = kini.m - sasaran, tmp = (kini.laju + w * x) * dt, e = Math.exp(-w * dt); kini.laju = (kini.laju - w * tmp) * e; kini.m = sasaran + (x + tmp) * e; }
    if (Math.abs(kini.m - sasaran) > 0.004 || Math.abs(kini.laju) > 0.01) gerak = true;
    di(kini.m, 0, mobil.position); mobil.position.y = 0.2;
    mobil.rotation.y = sudutDi(kini.m) + (kini.laju < -0.4 ? Math.PI : 0);
    jejak.geometry.setDrawRange(0, Math.max(0, Math.round((kini.m / MAKS) * N)) * 6);
    TEMPAT.forEach((t, i) => {
      const nyala = i === dipilih && Math.abs(kini.m - menit[i]) < 0.7 ? 1 : 0, beda = nyala - t.k;
      t.k = tenang || Math.abs(beda) < 0.004 ? nyala : t.k + beda * (1 - Math.exp(-dt * (nyala ? 3.4 : 6)));
      t.t = nyala ? t.t + dt : t.k ? t.t : 0;
      if (t.k !== nyala || (nyala && t.t < 4.5 && !tenang)) gerak = true;   // gerakan tujuan berhenti sendiri setelah 4,5 detik
      const s = halus(t.k);
      t.tapak.scale.set(t.w * campur(0.86, 1, s), 0.5, t.d * campur(0.86, 1, s)); t.tapak.material = t.k > 0.02 ? M.jingga : M.biru;
      t.gerak(t.k, tenang ? 9 : t.t);
    });
    const l = tenang ? 1 : 1 - Math.exp(-dt * 3.2);
    for (const k in tuju) { const b = tuju[k] - layar[k]; if (Math.abs(b) > 0.01) { layar[k] += b * l; gerak = true; } else layar[k] = tuju[k]; }
    for (const [k, t] of [["sudut", "tx"], ["el", "ty"]]) { const b = layar[t] - layar[k]; if (Math.abs(b) > 0.0008) { layar[k] += b * l; gerak = true; } }
    arahkan();
    const w = wadah.clientWidth, h = wadah.clientHeight;
    TEMPAT.forEach((t, i) => { v.set(t.g.position.x, t.tinggi + 3, t.g.position.z).project(kamera); label[i].style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -100%)`; });
    gl.render(adegan, kamera);
    saatJalan(kini.m);
    if (gerak) minta();
  }

  /* ---------- Penunjuk: bangunan bisa disorot dan diklik, panggung ikut miring sedikit ---------- */
  const sinar = new T.Raycaster(), tunjuk = new T.Vector2(), bangunan = TEMPAT.map((t) => t.g);
  const kena = (e) => { const k = gl.domElement.getBoundingClientRect(); tunjuk.set(((e.clientX - k.left) / k.width) * 2 - 1, 1 - ((e.clientY - k.top) / k.height) * 2); sinar.setFromCamera(tunjuk, kamera); let o = sinar.intersectObjects(bangunan, true)[0]?.object; while (o && !bangunan.includes(o)) o = o.parent; return bangunan.indexOf(o); };
  let sorot = -1;
  wadah.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const k = wadah.getBoundingClientRect();
    if (!tenang) { layar.tx = ((e.clientX - k.left) / k.width - 0.5) * -0.22; layar.ty = ((e.clientY - k.top) / k.height - 0.5) * 0.12; }
    if (e.target === gl.domElement) { const i = kena(e); gl.domElement.style.cursor = i < 0 ? "" : "pointer"; if (i !== sorot) { sorot = i; if (i >= 0) saatPilih(i, false); } }
    minta();
  });
  wadah.addEventListener("pointerleave", () => { layar.tx = layar.ty = 0; sorot = -1; minta(); });
  gl.domElement.addEventListener("click", (e) => { const i = kena(e); if (i >= 0) saatPilih(i, true); });

  new ResizeObserver(ukur).observe(wadah);
  ukur();
  return {
    pilih(i) {
      dipilih = i; sasaran = i < 0 ? 0 : menit[i];
      label.forEach((el, k) => el.classList.toggle("aktif", k === i));
      const t = TEMPAT[i];
      Object.assign(tuju, t && lebar.matches ? { dekat: 1, x: t.g.position.x * 0.1, z: t.g.position.z * 0.1 } : { dekat: 0, x: 0, z: 0 });
      minta();
    },
  };
}
