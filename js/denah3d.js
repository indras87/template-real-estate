/* Denah tiga dimensi di halaman tipe. Tembok, pintu, dan jendelanya dibangun dari DENAH di data.js, jadi mengubah angka di sana mengubah gambarnya.
   Menggambar hanya saat ada yang bergerak. Perabot dan tanaman hanya contoh letak. */
async function buatDenah(wadah, denah, { saatSorot }) {
  const T = await import(THREE_URL);
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const [LX, LY] = denah.lahan, TEBAL = 0.14, TINGGI = 1.35, LANTAI = 0.12;
  const X = (x) => x - LX / 2, Z = (y) => LY / 2 - y;                // y = 0 adalah jalan, menghadap kamera

  const gl = new T.WebGLRenderer({ antialias: true, alpha: true });
  gl.setPixelRatio(Math.min(devicePixelRatio, innerWidth > 1000 ? 2 : 1.5));
  gl.shadowMap.enabled = true;
  wadah.prepend(gl.domElement);
  const adegan = new T.Scene(), kamera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const matahari = new T.DirectionalLight("#fff4e6", 2.1);
  matahari.position.set(-9, 16, 8); matahari.castShadow = true; matahari.shadow.mapSize.setScalar(2048); matahari.shadow.normalBias = 0.03;
  Object.assign(matahari.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
  adegan.add(new T.HemisphereLight("#ffffff", "#b9cdf0", 1.6), matahari);

  const bahan = (w, o) => new T.MeshLambertMaterial({ color: w.startsWith("--") ? css(w) : w, ...o });
  const M = { dinding: bahan("--dinding"), nila: bahan("--nila"), kobalt: bahan("--kobalt"), jingga: bahan("--lembayung"), taman: bahan("--taman"), pohon: bahan("--pohon", { flatShading: true }), jalan: bahan("--jalan"), biru: bahan("--terjual"), kain: bahan("--es-tua"), terang: bahan("--terang"), kaca: bahan("--air", { transparent: true, opacity: 0.45 }) };
  const WARNA = { kamar: "--terang", ruang: "--dinding", basah: "--es-tua", dapur: "--dinding", tangga: "--es-tua", lorong: "--dinding", carport: "--jalan", taman: "--taman", balkon: "--es-tua" };
  const kubus = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  /* balok dengan sudut kiri-depan di (x, y) denah */
  const balok = (induk, x, y, w, d, h, m, alas = 0) => { const o = new T.Mesh(kubus, m); o.position.set(X(x + w / 2), alas, Z(y + d / 2)); o.scale.set(w, h, d); o.castShadow = o.receiveShadow = true; induk.add(o); return o; };

  const dasar = new T.Group(); adegan.add(dasar);
  balok(dasar, -0.6, -0.4, LX + 1.2, LY + 1, 0.3, bahan("--tanah"), -0.42);
  balok(dasar, -0.6, -2.4, LX + 1.2, 2, 0.26, M.jalan, -0.42).castShadow = false;

  /* ---------- Tiap lantai ---------- */
  const LEBIH = 0.01, lantai = denah.lantai.map((l, tingkat) => {
    const g = new T.Group(); adegan.add(g);
    const dalam = l.ruang.filter((r) => !LUAR.includes(r.jenis));
    const di = (x, y) => dalam.find((r) => r.r.some(([a, b, w, d]) => x > a && x < a + w && y > b && y < b + d));
    const ruang = l.ruang.map((r) => {
      const m = bahan(WARNA[r.jenis]), rendah = LUAR.includes(r.jenis) && r.jenis !== "balkon";
      const petak = r.r.map(([x, y, w, d]) => { const o = balok(g, x, y, w, d, rendah ? 0.05 : LANTAI, m, rendah ? -0.12 : 0); o.castShadow = !rendah; o.userData.ruang = r; return o; });
      const [x, y, w, d] = r.r[0];
      return { r, petak, m, asli: m.color.clone(), k: 0, pusat: new T.Vector3(X(x + w / 2), 0.4, Z(y + d / 2)) };
    });

    /* tembok: di setiap garis yang memisahkan dua ruang berbeda, dipotong di pintu dan jendela */
    for (const sumbu of ["x", "y"]) {                              // "x" = tembok sejajar jalan
      const [iT, iS] = sumbu === "x" ? [1, 0] : [0, 1], tetap = new Set(), sepanjang = new Set();
      for (const r of dalam) for (const q of r.r) { tetap.add(+q[iT].toFixed(3)); tetap.add(+(q[iT] + q[iT + 2]).toFixed(3)); sepanjang.add(q[iS]); sepanjang.add(q[iS] + q[iS + 2]); }
      const bukaan = [...l.pintu.map((p) => [...p, "pintu"]), ...l.jendela.map((p) => [...p, "jendela"])].filter((p) => p[3] === sumbu);
      for (const p of bukaan) { sepanjang.add(p[iS]); sepanjang.add(p[iS] + p[2]); }
      const potong = [...sepanjang].sort((a, b) => a - b);
      for (const t of tetap) {
        let awal = null, jenis = "", akhir = 0;
        const tutup = () => {
          if (awal === null) return;
          const p = akhir - awal, luar = TEBAL, h = jenis === "jendela" ? 0.5 : TINGGI, bat = (tinggi, m, alas) => sumbu === "x" ? balok(g, awal - luar / 2, t - luar / 2, p + luar, luar, tinggi, m, alas) : balok(g, t - luar / 2, awal - luar / 2, luar, p + luar, tinggi, m, alas);
          bat(h, M.dinding, LANTAI);
          if (jenis === "jendela") bat(TINGGI - 0.5, M.kaca, LANTAI + 0.5).castShadow = false;
          awal = null;
        };
        for (let i = 0; i < potong.length - 1; i++) {
          const a = potong[i], b = potong[i + 1], c = (a + b) / 2;
          if (b - a < 0.001) continue;
          const [s1, s2] = sumbu === "x" ? [di(c, t - LEBIH), di(c, t + LEBIH)] : [di(t - LEBIH, c), di(t + LEBIH, c)];
          const lega = s1 && s2 && [s1.jenis, s2.jenis].includes("tangga") && [s1.jenis, s2.jenis].includes("lorong");
          const lubang = bukaan.find((q) => Math.abs(q[iT] - t) < 0.02 && c > q[iS] && c < q[iS] + q[2])?.[4];
          const j = s1 === s2 || lega || lubang === "pintu" ? "" : lubang ?? "tembok";
          if (awal !== null && (j !== jenis || Math.abs(a - akhir) > 0.001)) tutup();
          if (j) { if (awal === null) { awal = a; jenis = j; } akhir = b; }
        }
        tutup();
      }
    }

    /* perabot: di sisi ruang yang tidak ada pintunya */
    const adaPintu = (sisi, [x, y, w, d]) => l.pintu.some(([px, py, , s]) => (sisi === "belakang" ? s === "x" && Math.abs(py - y - d) < 0.02 && px >= x - 0.01 && px < x + w : sisi === "depan" ? s === "x" && Math.abs(py - y) < 0.02 && px >= x - 0.01 && px < x + w : sisi === "kiri" ? s === "y" && Math.abs(px - x) < 0.02 && py >= y - 0.01 && py < y + d : s === "y" && Math.abs(px - x - w) < 0.02 && py >= y - 0.01 && py < y + d));
    const A = LANTAI, J = TEBAL / 2 + 0.04;
    const rapat = (q, sisi, p, l2, h, m, alas = A) => { const [x, y, w, d] = q; return sisi === "belakang" ? balok(g, x + (w - p) / 2, y + d - J - l2, p, l2, h, m, alas) : sisi === "depan" ? balok(g, x + (w - p) / 2, y + J, p, l2, h, m, alas) : sisi === "kiri" ? balok(g, x + J, y + (d - p) / 2, l2, p, h, m, alas) : balok(g, x + w - J - l2, y + (d - p) / 2, l2, p, h, m, alas); };
    for (const { jenis, r } of l.ruang) {
      const q = r[0], [x, y, w, d] = q, sisi = ["belakang", "kiri", "kanan", "depan"].find((s) => !adaPintu(s, q)) ?? "kiri";
      if (jenis === "kamar") { const lb = Math.min(w, d) > 2.7 ? 1.6 : 1.3; rapat(q, sisi, lb, 1.95, 0.32, M.kain); rapat(q, sisi, lb, 1.3, 0.38, M.kobalt).position[sisi === "kiri" || sisi === "kanan" ? "x" : "z"] += { belakang: 0.65, depan: -0.65, kiri: 0.65, kanan: -0.65 }[sisi]; }
      if (jenis === "ruang") {
        rapat(q, sisi, Math.min(1.9, (sisi === "kiri" || sisi === "kanan" ? d : w) - 0.8), 0.75, 0.42, M.kobalt);
        const mx = x + w / 2, my = y + d * (d > 3.5 ? 0.62 : 0.5);
        if (d > 3.5) { balok(g, mx - 0.35, my - 0.6, 0.8, 1.3, 0.5, M.terang, A); for (const [a, b] of [[-0.8, -0.35], [-0.8, 0.3], [0.62, -0.35], [0.62, 0.3]]) balok(g, mx + a, my + b, 0.32, 0.34, 0.34, M.nila, A); }
        else balok(g, mx - 0.1, my - 0.35, 0.6, 0.7, 0.28, M.terang, A);
      }
      if (jenis === "dapur") { const p = sisi === "kiri" || sisi === "kanan" ? d : w; rapat(q, sisi, Math.max(1, p - 0.3), 0.55, 0.62, M.nila); }
      if (jenis === "basah") { rapat(q, sisi, 0.42, 0.62, 0.34, M.terang); balok(g, x + J, y + J, Math.min(0.9, w * 0.4), Math.min(0.9, d * 0.45), 0.05, M.kaca, A); }
      if (jenis === "tangga") { const m = w > d, n = 8; for (let i = 0; i < n; i++) m ? balok(g, x + w - ((i + 1) * w) / n, y + 0.08, w / n, d - 0.16, 0.12 + i * 0.13, M.biru, A) : balok(g, x + 0.08, y + (i * d) / n, w - 0.16, d / n, 0.12 + i * 0.13, M.biru, A); }
      if (jenis === "carport") for (let i = 0; i < Math.round(w / 2.75); i++) { const cx = x + (w / Math.round(w / 2.75)) * (i + 0.5); balok(g, cx - 0.85, y + 0.45, 1.7, 3.7, 0.5, i ? M.terang : M.jingga, 0.02); balok(g, cx - 0.75, y + 1.2, 1.5, 2, 0.42, M.nila, 0.5); }
      if (jenis === "taman") for (let i = 0; i < Math.max(1, Math.round((w * d) / 7)); i++) { const o = new T.Mesh(new T.IcosahedronGeometry(0.34 + (i % 2) * 0.12, 0), M.pohon); o.position.set(X(x + 0.6 + ((i * 1.9) % Math.max(0.6, w - 1))), 0.35, Z(y + d * (0.35 + (i % 3) * 0.2))); o.castShadow = true; g.add(o); }
      if (jenis === "balkon") { balok(g, x, y, w, 0.06, 0.8, M.kaca, A); balok(g, x, y, 0.06, d, 0.8, M.kaca, A); balok(g, x + w - 0.06, y, 0.06, d, 0.8, M.kaca, A); }
    }
    const label = ruang.map(({ r }) => { const el = wadah.appendChild(Object.assign(document.createElement("span"), { className: "label-ruang label-denah", textContent: r.nama })); el.classList.toggle("rinci", luasRuang(r) < 4.4 || r.jenis === "taman"); return el; });
    return { g, ruang, label, y: tingkat ? 12 : 0 };
  });

  /* garis ukur lahan */
  const ukuran = [[`${LX} m`, new T.Vector3(0, 0, Z(-0.75))], [`${LY} m`, new T.Vector3(X(LX + 0.95), 0, 0)]].map(([teks, p]) => ({ p, el: wadah.appendChild(Object.assign(document.createElement("span"), { className: "label-ukur-denah", textContent: teks })) }));
  for (const [x, y, w, d] of [[0, -0.77, LX, 0.05], [0, -0.92, 0.05, 0.35], [LX - 0.05, -0.92, 0.05, 0.35], [LX + 0.3, 0, 0.05, LY], [LX + 0.15, 0, 0.35, 0.05], [LX + 0.15, LY - 0.05, 0.35, 0.05]]) balok(dasar, x, y, w, d, 0.03, M.nila, -0.1).castShadow = false;

  /* ---------- Gambar ---------- */
  const kini = { sudut: -0.75, el: 0.5, h: 5 }, tuju = { sudut: -0.52, el: 0.86, h: 5 };
  let aktif = 0, disorot = null, miring = 0, antre = false, lalu = 0;
  const jingga = new T.Color(css("--lembayung")), v = new T.Vector3(), kanan = new T.Vector3(), atas = new T.Vector3(), maju = new T.Vector3();
  const minta = () => { if (!antre) { antre = true; requestAnimationFrame(gambar); } };
  function gambar(t) {
    antre = false;
    const dt = Math.min(0.05, (t - lalu) / 1000) || 0.016, l = tenang ? 1 : 1 - Math.exp(-dt * 5); lalu = t;
    let gerak = false;
    const dekati = (o, k, ke, batas = 0.001, cepat = l) => { const b = ke - o[k]; if (Math.abs(b) > batas) { o[k] += b * cepat; gerak = true; } else o[k] = ke; };
    dekati(kini, "sudut", tuju.sudut + miring); dekati(kini, "el", tuju.el);
    lantai.forEach((n, i) => {
      dekati(n, "y", i <= aktif ? (i ? TINGGI + LANTAI : 0) : 12, 0.005);
      n.g.position.y = n.y; n.g.visible = n.y < 11.9;
      n.ruang.forEach((r) => { dekati(r, "k", i === aktif && r.r === disorot ? 1 : 0, 0.004, tenang ? 1 : 1 - Math.exp(-dt * 11)); r.m.color.copy(r.asli).lerp(jingga, r.k); });
    });
    const w = wadah.clientWidth, h = wadah.clientHeight, e = kini.el, s = kini.sudut;
    kamera.position.set(60 * Math.sin(s) * Math.cos(e), 60 * Math.sin(e), 60 * Math.cos(s) * Math.cos(e)); kamera.up.set(-Math.sin(s) * Math.sin(e), Math.cos(e), -Math.cos(s) * Math.sin(e)); kamera.lookAt(0, 0, 0); kamera.updateMatrixWorld();
    kamera.matrixWorld.extractBasis(kanan, atas, maju);
    let a = 0, b1 = -99, b0 = 99;                                    // selalu pas di wadah, dari sudut mana pun
    for (const x of [-LX / 2 - 0.7, LX / 2 + 1.3]) for (const z of [-LY / 2 - 0.6, LY / 2 + 1.6]) for (const y of [0, aktif ? 2.6 : 1.4]) { v.set(x, y, z); a = Math.max(a, Math.abs(v.dot(kanan))); b1 = Math.max(b1, v.dot(atas)); b0 = Math.min(b0, v.dot(atas)); }
    const tengah = (b1 + b0) / 2, ss = Math.max(a, ((b1 - b0) / 2) * (w / h)) * 1.03;
    Object.assign(kamera, { left: -ss, right: ss, top: (ss * h) / w + tengah, bottom: (-ss * h) / w + tengah }); kamera.updateProjectionMatrix();
    const letak = (el, p) => { v.copy(p).project(kamera); el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -50%)`; };
    lantai.forEach((n, i) => n.label.forEach((el, k) => { const p = n.ruang[k]; el.style.opacity = i === aktif && Math.abs(n.y - (i ? TINGGI + LANTAI : 0)) < 0.4 && (!el.classList.contains("rinci") || p.r === disorot) ? 1 : 0; el.classList.toggle("aktif", p.r === disorot); letak(el, p.pusat.clone().setY(n.y + (p.r.jenis === "taman" ? 0 : 1))); }));
    ukuran.forEach((u) => letak(u.el, u.p));
    gl.render(adegan, kamera);
    if (gerak) minta();
  }
  const ukur = () => { if (wadah.clientWidth) { gl.setSize(wadah.clientWidth, wadah.clientHeight); minta(); } };
  new ResizeObserver(ukur).observe(wadah); ukur();

  /* ---------- Penunjuk: tarik untuk memutar, sorot untuk melihat ukuran ---------- */
  const sinar = new T.Raycaster(), titik = new T.Vector2(), kanvas = gl.domElement;
  const kena = (e) => { const k = kanvas.getBoundingClientRect(); titik.set(((e.clientX - k.left) / k.width) * 2 - 1, 1 - ((e.clientY - k.top) / k.height) * 2); sinar.setFromCamera(titik, kamera); return sinar.intersectObjects(lantai[aktif].ruang.flatMap((r) => r.petak))[0]?.object.userData.ruang ?? null; };
  let tarik = null;
  kanvas.addEventListener("pointerdown", (e) => { tarik = { x: e.clientX, s: tuju.sudut, geser: 0 }; });
  addEventListener("pointermove", (e) => {
    if (tarik) { const g = e.clientX - tarik.x; tarik.geser = Math.max(tarik.geser, Math.abs(g)); if (tuju.el < 1.4) { tuju.sudut = tarik.s - g * 0.008; minta(); } return; }
    if (e.target === kanvas && e.pointerType === "mouse") { const r = kena(e); if (r !== disorot) saatSorot(r); }
  });
  addEventListener("pointerup", (e) => { if (tarik && tarik.geser < 6 && e.target === kanvas) saatSorot(kena(e)); tarik = null; });
  addEventListener("pointercancel", () => (tarik = null));
  kanvas.addEventListener("pointerleave", () => !tarik && saatSorot(null));

  return {
    lantai(i) { aktif = i; disorot = null; minta(); },
    sorot(r) { disorot = r; minta(); },
    atas(ya) { Object.assign(tuju, ya ? { el: Math.PI / 2 - 0.0001, sudut: Math.round(tuju.sudut / (Math.PI * 2)) * Math.PI * 2 } : { el: 0.86, sudut: tuju.sudut - 0.52 }); minta(); },
    putar(arah) { tuju.sudut += arah * (Math.PI / 4); minta(); },
  };
}
