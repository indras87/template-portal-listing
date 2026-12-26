/* Maket: model 3D kecil yang dibangun dari data satu iklan. Lantai, lebar tanah, bentuk atap, warna cat, jumlah kamar kos,
   dan letak unit di menara apartemen semuanya dibaca dari data, jadi iklan baru langsung punya gambar.
   Semua maket digambar oleh satu WebGL di belakang layar, lalu disalin ke <canvas> biasa. Diam = tidak memakai GPU. */
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.min.js";
const Maket = (() => {
  let T, gl, adegan, kamera, matahari, langit, M, kubus, siap = null;
  const simpanan = new Map(), jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const SUDUT = -0.62, TINGGI = 0.44;

  async function mulai() {
    T = await import(THREE_URL);
    gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    gl.shadowMap.enabled = true; gl.toneMapping = T.NoToneMapping;
    adegan = new T.Scene(); kamera = new T.PerspectiveCamera(20, 1, 1, 2000);
    langit = new T.HemisphereLight("#ffffff", "#a9c3b4", 1.7);
    matahari = new T.DirectionalLight("#fff3dc", 2.3); matahari.castShadow = true; matahari.shadow.mapSize.setScalar(1024); matahari.shadow.normalBias = 0.06;
    adegan.add(langit, matahari, matahari.target);
    const b = (w, o) => new T.MeshLambertMaterial({ color: w, flatShading: true, ...o });
    const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    M = {
      jual: b(css("--jual")), sewa: b(css("--sewa")), tinta: b(css("--tinta")), rumput: b("#8FC98A"), rumput2: b("#7DBB7B"), aspal: b("#5B6B68"), paving: b("#CDD5CF"), putih: b("#FBFCFA"), abu: b("#B9C4BF"), abu2: b("#98A6A1"),
      kayu: b("#A8744A"), genteng: b("#C4573A"), genteng2: b("#7F4B3F"), seng: b("#6E8590"), daun: b("#3F8F5B"), daun2: b("#5BA85F"), air: b("#4CB8DA"), kusen: b("#2B3D49"),
      kaca: b("#8FC3D6", { emissive: "#FFCF70", emissiveIntensity: 0 }), unit: b(css("--jual"), { emissive: css("--jual"), emissiveIntensity: 0.25 }), lampu: b("#FFE7AE", { emissive: "#FFD277", emissiveIntensity: 0 }),
    };
    kubus = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  }

  /* ---------- Bentuk dasar ---------- */
  const catat = new Map(), cat = (w) => { if (!catat.has(w)) catat.set(w, new T.MeshLambertMaterial({ color: w, flatShading: true })); return catat.get(w); };
  const pasang = (g, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  /* x, z = titik tengah; y = alas */
  const kotak = (g, x, z, w, d, t, m, y = 0) => { const o = pasang(g, kubus, m, x, y, z); o.scale.set(w, t, d); return o; };
  /* atap dengan bubungan sepanjang sumbu x. masuk = 0 pelana, > 0 limas */
  function atap(g, x, z, w, d, t, m, y, masuk = 0, putar = false) {
    const [a, b] = putar ? [d, w] : [w, d], k = Math.min(masuk, a / 2 - 0.05), P = [[-a / 2, 0, -b / 2], [a / 2, 0, -b / 2], [a / 2, 0, b / 2], [-a / 2, 0, b / 2], [-a / 2 + k, t, 0], [a / 2 - k, t, 0]];
    const S = [[0, 4, 5], [0, 5, 1], [3, 2, 5], [3, 5, 4], [0, 3, 4], [1, 5, 2], [0, 1, 2], [0, 2, 3]], geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(new Float32Array(S.flatMap((s) => s.flatMap((i) => P[i]))), 3)); geo.computeVertexNormals();
    const o = pasang(g, geo, m, x, y, z); if (putar) o.rotation.y = Math.PI / 2; return o;
  }
  const miring = (g, x, z, w, d, t, m, y) => { const o = kotak(g, x, z, w, Math.hypot(d, t) + 0.2, 0.22, m, y + t / 2); o.rotation.x = Math.atan2(t, d); return o; };
  const pohon = (g, x, z, s = 1, n = 0) => { kotak(g, x, z, 0.22 * s, 0.22 * s, 1.5 * s, M.kayu); for (const [a, b, c, r] of [[0, 2.3, 0, 1], [0.5, 1.8, 0.3, 0.7], [-0.45, 1.9, -0.2, 0.72]]) pasang(g, new T.IcosahedronGeometry(r * s, 1), n % 2 ? M.daun2 : M.daun, x + a * s, b * s, z + c * s); };
  const palem = (g, x, z, s = 1) => { kotak(g, x, z, 0.24, 0.24, 4 * s, M.kayu); for (let i = 0; i < 7; i++) { const o = kotak(g, x, z, 2.2 * s, 0.45, 0.08, M.daun, 4 * s); o.geometry = new T.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0); o.rotation.set(0, (i * Math.PI * 2) / 7, -0.45, "YXZ"); } };
  const semak = (g, x, z, s = 0.5) => pasang(g, new T.IcosahedronGeometry(s, 0), M.daun2, x, s * 0.6, z);
  const mobil = (g, x, z, m, putar = 0) => { const a = new T.Group(); a.position.set(x, 0, z); a.rotation.y = putar; g.add(a); kotak(a, 0, 0, 1.75, 4.1, 0.65, m, 0.3); kotak(a, 0, 0.2, 1.5, 2.2, 0.55, M.kusen, 0.95); for (const [p, q] of [[-0.8, 1.2], [0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]]) kotak(a, p, q, 0.25, 0.65, 0.6, M.tinta); };
  /* jendela di sisi depan (z = depan) atau samping. n kolom */
  const jendela = (g, x, z, w, t, y, n = 2, samping = false) => { samping ? kotak(g, x, z, 0.1, w, t, M.kusen, y) : kotak(g, x, z, w, 0.1, t, M.kusen, y); const l = (w - 0.12 * (n + 1)) / n; for (let i = 0; i < n; i++) { const p = -w / 2 + 0.12 + l / 2 + i * (l + 0.12); samping ? kotak(g, x, z + p, 0.16, l, t - 0.24, M.kaca, y + 0.12) : kotak(g, x + p, z, l, 0.16, t - 0.24, M.kaca, y + 0.12); } };
  const acak = (id) => { let s = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

  /* ---------- Bangunan ---------- */
  const T1 = 3.1;                                                // tinggi satu lantai, meter
  function rumah(g, i, r) {
    const W = i.lebar, D = i.panjang, vila = i.tipe === "vila", c = cat(i.warna), depan = D / 2, L = Math.max(1, i.lantai);
    const bw = vila ? Math.min(W * 0.62, 15) : W > 11 ? W * 0.74 : W - 0.5, bd = Math.min(D * 0.64, Math.max(5, i.bangunan / L / bw)), bz = depan - bd / 2 - Math.max(vila ? 9 : 4.6, (D - bd) * 0.72), bx = W > 11 ? -(W - bw) / 2 + 0.8 : 0;
    const muka = bz + bd / 2, g1 = i.genteng ?? (r() > 0.5 ? M.genteng : M.genteng2), lp = Math.min(3.1, bw * 0.46), sx = bx + bw / 2 - lp / 2;
    kotak(g, bx, bz, bw, bd, T1, c);
    for (let l = 1; l < L; l++) { const mundur = l === 1 ? -0.5 : 0.9; kotak(g, bx, bz - mundur / 2, bw - (l > 1 ? 0.6 : 0), bd - mundur, T1, l % 2 ? c : M.putih, l * T1); kotak(g, bx, bz - mundur / 2, bw + 0.12, bd - mundur + 0.12, 0.18, M.putih, l * T1); }
    /* muka rumah */
    kotak(g, bx - bw / 2 + bw * 0.44, muka + 0.05, 1.05, 0.14, 2.25, M.kayu); jendela(g, bx - bw / 2 + bw * 0.2, muka + 0.03, bw * 0.28, 1.5, 0.75);
    for (let l = 1; l < L; l++) { const z = bz - (l === 1 ? -0.25 : 0.45) + (bd - (l === 1 ? -0.5 : 0.9)) / 2 + 0.03; jendela(g, bx - bw * 0.23, z, bw * 0.32, 1.6, l * T1 + 0.75); jendela(g, bx + bw * 0.24, z, bw * 0.3, 2.1, l * T1 + 0.25, 3); if (l === 1) { kotak(g, bx + bw * 0.24, z + 0.55, bw * 0.4, 1.1, 0.14, M.putih, T1); kotak(g, bx + bw * 0.24, z + 1.05, bw * 0.4, 0.08, 0.85, M.kusen, T1 + 0.1); } }
    for (let l = 0; l < L; l++) for (const s of [0.28, -0.24]) jendela(g, bx + bw / 2 - (l > 1 ? 0.3 : 0) + 0.02, bz + bd * s, 1.3, 1.2, l * T1 + 1, 2, true);
    /* atap */
    const y = L * T1, dz = L > 1 ? (L === 2 ? 0.25 : -0.45) : 0, aw = bw + 1, ad = bd + 1.1, t = Math.min(3, ad * 0.27), lebar = bw >= bd;
    if (i.atap === "datar") { kotak(g, bx, bz + dz, bw + 0.3, bd + 0.3, 0.3, M.putih, y); kotak(g, bx - bw * 0.2, bz + dz - bd * 0.15, 2.2, 2.2, 1.3, c, y + 0.3); }
    else if (i.atap === "miring") { miring(g, bx - bw * 0.2, bz + dz, aw * 0.62, ad, 1.7, M.seng, y); kotak(g, bx - bw * 0.2, bz + dz - bd / 2 + 0.4, bw * 0.55, 0.7, 1.4, c, y); kotak(g, bx + bw * 0.31, bz + dz, bw * 0.4, bd + 0.2, 0.28, M.putih, y); }
    else atap(g, bx, bz + dz, aw, ad, t + (lebar ? 0 : 0.5), g1, y, i.atap === "limas" ? ad * 0.42 : 0, !lebar);
    if (L > 1 && i.atap === "pelana") atap(g, bx - bw * 0.22, muka + 0.7, bw * 0.52, 2, 0.8, g1, T1 - 0.05);
    /* carport, mobil, pagar, taman */
    if (i.parkir) { const pj = Math.min(5, depan - muka - 0.3); kotak(g, sx, muka + pj / 2, lp, pj, 0.06, M.paving); if (!vila) { kotak(g, sx, muka + pj / 2, lp, pj, 0.14, i.atap === "miring" ? M.seng : M.kusen, 2.6); for (const p of [-1, 1]) kotak(g, sx + p * (lp / 2 - 0.12), muka + pj - 0.2, 0.14, 0.14, 2.6, M.kusen); } mobil(g, sx, muka + pj / 2, [M.putih, M.sewa, M.abu2, M.jual][Math.floor(r() * 4)]); if (i.parkir > 1 && W > 11) mobil(g, sx + lp + 0.4 < W / 2 - 1 ? sx + lp : sx - lp, muka + pj / 2 + 0.3, M.abu); }
    if (vila) { const kx = bx - bw * 0.12, kz = muka + 3.6; kotak(g, kx, kz, bw * 0.72, 5, 0.18, M.kayu); kotak(g, kx, kz + 0.3, bw * 0.56, 3.2, 0.24, M.air); palem(g, -W / 2 + 1.6, depan - 2, 1); palem(g, bx - bw / 2 - 1, bz, 1.15); for (const p of [0, 1.2]) kotak(g, kx + bw * 0.3, kz - 1.6 + p, 1.5, 0.6, 0.35, M.putih, 0.18); }
    else { const pg = W * 0.98, gx = sx, gl2 = lp + 0.2; for (const [a, b] of [[-W / 2, gx - gl2 / 2], [gx + gl2 / 2, W / 2]]) if (b - a > 0.3) { kotak(g, (a + b) / 2, depan - 0.15, b - a, 0.18, 0.65, M.putih); kotak(g, (a + b) / 2, depan - 0.15, b - a, 0.07, 0.6, M.kusen, 0.65); } kotak(g, -pg / 2, (depan + muka) / 2, 0.16, depan - muka, 0.9, M.putih); kotak(g, pg / 2, (depan + muka) / 2, 0.16, depan - muka, 0.9, M.putih); }
    if (!vila) { pohon(g, -W / 2 + 1.5, depan - 1.8, 0.85, 1); semak(g, -W / 2 + 2.8, depan - 1); }
    const sisa = bz - bd / 2 + D / 2; if (sisa > 2) for (let k = 0; k < Math.min(4, W / 4); k++) pohon(g, -W / 2 + 1.6 + (k * (W - 3)) / Math.max(1, Math.min(4, W / 4) - 1 || 1), -D / 2 + sisa / 2, 0.8 + r() * 0.4, k);
    if (W > 11) for (let k = 0; k < 3; k++) (vila ? semak : pohon)(g, W / 2 - 1.5, bz + bd / 2 - k * 3.4, vila ? 0.7 : 0.9, k);
  }
  function menara(g, i) {
    const n = i.lantai, w = 17, d = 13, t = 2.7, c = cat(i.warna), badan = n * t; g.userData.lahan = [28, 26];
    kotak(g, 0, -1, 24, 19, 4.2, M.abu); jendela(g, 0, 8.55, 18, 2.6, 0.7, 8); kotak(g, 0, 8.9, 5, 2.2, 0.25, M.jual, 3.2);
    kotak(g, 0, -2, w - 0.6, d - 0.6, badan, M.kusen, 4.2);
    const banyak = n * (6 + 4), kotakKaca = new T.InstancedMesh(kubus, M.kaca, banyak), pelat = new T.InstancedMesh(kubus, c, n + 1), tiang = new T.InstancedMesh(kubus, c, 7 * 2 + 5 * 2), m = new T.Matrix4(); let k = 0;
    const taruh = (im, j, x, y, z, a, b, e) => im.setMatrixAt(j, m.makeScale(a, b, e).setPosition(x, y, z));
    for (let l = 0; l < n; l++) { const y = 4.2 + l * t + 0.5; for (let q = 0; q < 6; q++) taruh(kotakKaca, k++, -w / 2 + (w / 6) * (q + 0.5), y, -2 + d / 2 - 0.28, w / 6 - 0.7, t - 0.8, 0.1); for (let q = 0; q < 4; q++) taruh(kotakKaca, k++, w / 2 - 0.28, y, -2 - d / 2 + (d / 4) * (q + 0.5), 0.1, t - 0.8, d / 4 - 0.7); }
    for (let l = 0; l <= n; l++) taruh(pelat, l, 0, 4.2 + l * t - 0.2, -2, w + 0.3, 0.42, d + 0.3);
    k = 0; for (let q = 0; q <= 6; q++) for (const z of [d / 2, -d / 2]) taruh(tiang, k++, -w / 2 + (w / 6) * q, 4.2, -2 + z, 0.5, badan, 0.4); for (let q = 0; q <= 4; q++) for (const x of [w / 2, -w / 2]) taruh(tiang, k++, x, 4.2, -2 - d / 2 + (d / 4) * q, 0.4, badan, 0.5);
    for (const o of [kotakKaca, pelat, tiang]) { o.castShadow = o.receiveShadow = true; g.add(o); }
    const y = 4.2 + (i.unitLantai - 1) * t; kotak(g, w / 2 - w / 6, -2 + d / 2 - 0.9, w / 3 + 0.7, 2.6, t + 0.15, M.unit, y - 0.1);   // unit yang diiklankan
    kotak(g, -3, -3, 6, 5, 3, c, 4.2 + badan); kotak(g, 4, -3, 0.2, 0.2, 5, M.kusen, 4.2 + badan);
    kotak(g, -9, 10.8, 6, 2.6, 0.2, M.air); for (const x of [-12, -5, 6, 9.5, 12.6]) pohon(g, x, 11.2, 1.3, x > 0);
  }
  function ruko(g, i, r) {
    const w = i.lebar, d = Math.min(i.panjang - 3, 11), L = i.lantai, W = w * 3; g.userData.lahan = [W + 1, i.panjang + 1];
    for (const s of [-1, 0, 1]) {
      const x = s * w, ini = s === 0, n = ini ? L : Math.max(2, L + (s < 0 ? 0 : -1)), c = ini ? cat(i.warna) : s < 0 ? M.putih : M.abu, z = -1.6;
      kotak(g, x, z, w - 0.08, d, n * 3.4, c);
      kotak(g, x, z + d / 2 + 0.04, w - 0.7, 0.1, 2.5, ini ? M.kaca : M.abu2);
      if (ini) { kotak(g, x + w * 0.28, z + d / 2 + 0.08, 0.1, 0.12, 2.5, M.kusen); kotak(g, x - w * 0.05, z + d / 2 + 0.08, 0.1, 0.12, 2.5, M.kusen); const o = kotak(g, x, z + d / 2 + 0.75, w - 0.3, 1.6, 0.12, M.putih, 2.75); o.rotation.x = 0.2; }
      kotak(g, x, z + d / 2 + 0.12, w - 0.3, 0.25, 0.9, ini ? M.tinta : M.abu2, 3.05); if (ini) kotak(g, x, z + d / 2 + 0.27, w * 0.55, 0.06, 0.3, M.jual, 3.35);
      for (let l = 1; l < n; l++) { jendela(g, x, z + d / 2 + 0.03, w - 1.1, 1.8, l * 3.4 + 0.85, 3); if (s === 1) for (const q of [-0.25, 0.2]) jendela(g, x + w / 2, z + d * q, 1.5, 1.4, l * 3.4 + 1, 2, true); }
      kotak(g, x, z, w + 0.05, d + 0.1, 0.35, M.putih, n * 3.4); if (ini) { kotak(g, x - 0.8, z - 2, 1.5, 1.5, 1.6, M.seng, n * 3.4 + 0.3); }
    }
    kotak(g, 0, i.panjang / 2 - 1.6, W, 3.2, 0.08, M.paving); mobil(g, -w + 0.2, i.panjang / 2 - 1.4, M.jual, Math.PI / 2); if (i.parkir > 1) mobil(g, w * 0.8, i.panjang / 2 - 1.4, M.putih, Math.PI / 2); pohon(g, W / 2 - 0.8, i.panjang / 2 - 0.9, 0.8);
  }
  function kos(g, i, r) {
    const W = i.lebar, D = i.panjang, L = i.lantai, n = Math.max(3, Math.min(8, Math.round(i.kamar / L))), w = W - 1, d = Math.min(5.5, D * 0.42), z = -D / 2 + d / 2 + 1, c = cat(i.warna), lw = (w - 2.4) / n, pilih = [Math.floor(r() * n), Math.floor(r() * L)];
    kotak(g, 0, z, w, d, L * T1, c);
    for (let l = 0; l < L; l++) {
      const y = l * T1, m = z + d / 2; kotak(g, 0, m + 0.75, w, 1.5, 0.16, M.putih, y); if (l) { kotak(g, 0.6, m + 1.45, w - 1.2, 0.08, 0.12, M.kusen, y + 0.95); for (let q = 0; q <= n * 2; q++) kotak(g, -w / 2 + 1.2 + (q * (w - 1.2)) / (n * 2), m + 1.45, 0.06, 0.06, 0.9, M.kusen, y + 0.1); }
      for (let q = 0; q < n; q++) { const x = -w / 2 + 2.2 + lw * (q + 0.5), ini = q === pilih[0] && l === pilih[1]; if (ini) kotak(g, x, m + 0.02, lw - 0.1, 0.06, T1 - 0.25, M.unit, y + 0.15); kotak(g, x - lw * 0.2, m + 0.06, 0.85, 0.1, 2.1, ini ? M.tinta : M.kayu, y + 0.16); jendela(g, x + lw * 0.24, m + 0.04, Math.max(0.5, lw * 0.34), 1.1, y + 1, 1); }
    }
    for (let l = 0; l < L - 1; l++) for (let s = 0; s < 9; s++) kotak(g, -w / 2 + 0.8, z + d / 2 + 1.6 + (l % 2 ? s : 8 - s) * 0.34, 1.2, 0.34, 0.12, M.abu2, l * T1 + (s + 1) * (T1 / 9.5));
    for (const q of [-1, 1]) for (let k = 0; k < Math.ceil(n / 2) + 1; k++) if (q > 0) kotak(g, -w / 2 + 1.8 + (k * (w - 1.8)) / Math.ceil(n / 2), z + d / 2 + 1.45, 0.14, 0.14, L * T1, M.putih);
    atap(g, 0, z + 0.6, w + 0.9, d + 2.3, 1.7, M.genteng, L * T1, 1.6);
    kotak(g, 0.8, D / 2 - 2.6, W - 3, 3.6, 0.08, M.paving); for (let k = 0; k < 5; k++) { kotak(g, 0.2 + k * 0.85, D / 2 - 2, 0.35, 1.5, 0.75, k % 2 ? M.tinta : M.sewa, 0.15); } if (i.parkir) mobil(g, -W / 2 + 2.6, D / 2 - 2.8, M.putih);
    pohon(g, W / 2 - 1.4, D / 2 - 1.6, 1, 1); pohon(g, W / 2 - 1.2, 0.5, 0.8);
  }
  function tanah(g, i, r) {
    const W = i.lebar, D = i.panjang, s = Math.max(1, W / 14);
    for (let k = 0; k < 26; k++) kotak(g, (r() - 0.5) * (W - 1), (r() - 0.5) * (D - 1), 0.5 + r() * s * 1.4, 0.4 + r() * s, 0.12 + r() * 0.12, r() > 0.5 ? M.rumput2 : M.daun2);
    const pt = 1.1 * Math.sqrt(s); for (const [x, z, a, b] of [[0, -D / 2, W, 0], [0, D / 2, W, 0], [-W / 2, 0, 0, D], [W / 2, 0, 0, D]]) kotak(g, x, z, a || 0.08 * s, b || 0.08 * s, 0.1 * s, M.jual, pt * 0.8);
    const nx = Math.max(2, Math.round(W / 6)), nz = Math.max(2, Math.round(D / 6)); for (let q = 0; q <= nx; q++) for (const z of [-D / 2, D / 2]) kotak(g, -W / 2 + (q * W) / nx, z, 0.16 * s, 0.16 * s, pt, M.kayu); for (let q = 1; q < nz; q++) for (const x of [-W / 2, W / 2]) kotak(g, x, -D / 2 + (q * D) / nz, 0.16 * s, 0.16 * s, pt, M.kayu);
    for (let k = 0; k < 3; k++) pohon(g, -W / 2 + W * (0.16 + 0.13 * k), -D / 2 + 1.6 * s + k * 0.8, 1.1 * s, k);
    const px = W * 0.2, pz = D * 0.18; for (const x of [-1, 1]) kotak(g, px + x * 1.2 * s, pz, 0.18 * s, 0.18 * s, 3.1 * s, M.kayu); kotak(g, px, pz + 0.12 * s, 3.2 * s, 0.14 * s, 1.5 * s, i.t === "jual" ? M.jual : M.sewa, 1.5 * s); kotak(g, px, pz + 0.21 * s, 2.2 * s, 0.05, 0.28 * s, M.tinta, 2.3 * s); kotak(g, px, pz + 0.21 * s, 1.5 * s, 0.05, 0.2 * s, M.tinta, 1.8 * s);
  }
  const PEMBUAT = { rumah, vila: rumah, apartemen: menara, ruko, kos, tanah };

  function bangun(i) {
    const kunci = i.id + JSON.stringify([i.tipe, i.t, i.lantai, i.lebar, i.panjang, i.bangunan, i.atap, i.warna, i.unitLantai, i.kamar, i.parkir]);
    if (simpanan.has(kunci)) return simpanan.get(kunci);
    const isi = new T.Group(); PEMBUAT[i.tipe](isi, i, acak(i.id));
    const [W, D] = isi.userData.lahan ?? [i.lebar, i.panjang], g = new T.Group(), pj = Math.max(W, D) * 0.045 + 0.5, jl = Math.min(4.5, Math.max(2.4, W * 0.22));
    /* papan alas: tepinya kuning untuk dijual, hijau untuk disewa */
    kotak(g, 0, jl / 2, W + pj * 2, D + pj * 2 + jl, 0.55 + pj * 0.35, i.t === "jual" ? M.jual : M.sewa, -0.62 - pj * 0.35); kotak(g, 0, jl / 2, W + pj * 1.5, D + pj * 1.5 + jl, 0.07, M.putih, -0.09);
    kotak(g, 0, 0, W, D, 0.06, i.tipe === "ruko" ? M.paving : M.rumput, -0.04); kotak(g, 0, D / 2 + jl / 2 + pj * 0.2, W + pj * 1.5, jl, 0.05, M.aspal, -0.03);
    for (let q = 0, n = Math.max(3, Math.round(W / 4)); q < n; q++) kotak(g, -W / 2 + (W / n) * (q + 0.5), D / 2 + jl / 2 + pj * 0.2, (W / n) * 0.5, 0.16, 0.02, M.putih, 0.02).castShadow = false;
    g.add(isi);
    const kb = new T.Box3().setFromObject(g), R = Math.hypot(Math.max(-kb.min.x, kb.max.x), Math.max(-kb.min.z, kb.max.z));
    const m = { g, isi, kb, atas: kb.max.y, bawah: kb.min.y, R, W, D };
    simpanan.set(kunci, m); if (simpanan.size > 90) { const [k] = simpanan.keys(); simpanan.delete(k); }
    return m;
  }

  /* Merakit: tiap bagian jatuh ke tempatnya dari bawah ke atas. p 0 = tanah kosong, 1 = jadi */
  function susun(m, p) {
    m.urut ??= [...m.isi.children].map((o) => ({ o, y: o.position.y })).sort((a, b) => a.y - b.y);
    m.urut.forEach(({ o, y }, k) => { const t = jepit((p * 1.3 - k / m.urut.length) / 0.3); o.visible = t > 0; o.position.y = y + (1 - t) ** 3 * 9; });
  }

  /* Menggambar satu maket ke <canvas>. malam 0..1 menyalakan jendela, dekat memperbesar, rakit 0..1 menyusun bangunannya */
  function gambar(kanvas, i, { sudut = SUDUT, tinggi = TINGGI, malam = 0, dekat = 1, rakit = 1 } = {}) {
    const dpr = Math.min(devicePixelRatio, 2), w = Math.round(kanvas.clientWidth * dpr), h = Math.round(kanvas.clientHeight * dpr);
    if (!w || !h) return;
    if (kanvas.width !== w || kanvas.height !== h) { kanvas.width = w; kanvas.height = h; }
    const u = gl.domElement; if (u.width < w || u.height < h) gl.setSize(Math.max(u.width, w), Math.max(u.height, h), false);
    const m = bangun(i), ty = (m.atas + m.bawah) / 2; adegan.add(m.g); if (rakit < 1) susun(m, rakit);
    /* jarak kamera dihitung supaya maket selalu pas, dari sudut mana pun */
    kamera.aspect = w / h; const tv = Math.tan((kamera.fov * Math.PI) / 360), th = tv * kamera.aspect, cs = Math.cos(tinggi), sn = Math.sin(tinggi); let jarak = 0;
    const R = m.R * 0.93; for (const y of [m.bawah - ty, m.atas - ty]) for (let q = 0; q < 12; q++) { const a = (q * Math.PI) / 6, rr = y > 0 && m.atas > 2 * m.R ? R * 0.62 : R, x = Math.sin(a) * rr, z = Math.cos(a) * rr, maju = z * cs + y * sn, naik = y * cs - z * sn; jarak = Math.max(jarak, Math.abs(x) / th + maju, Math.abs(naik) / tv + maju); }
    jarak = (jarak * 1.04) / dekat; kamera.position.set(Math.sin(sudut) * cs * jarak, ty + sn * jarak, Math.cos(sudut) * cs * jarak); kamera.near = jarak * 0.3; kamera.far = jarak * 2.4; kamera.lookAt(0, ty, 0); kamera.updateProjectionMatrix();
    const s = Math.max(m.R, m.atas * 0.62) * 1.3, sc = matahari.shadow.camera; matahari.position.set(-s * 0.95, ty + s * 1.5, s * 0.9); matahari.target.position.set(0, ty, 0); Object.assign(sc, { left: -s, right: s, top: s, bottom: -s, near: 0.1, far: s * 5 }); sc.updateProjectionMatrix();
    matahari.intensity = 2.3 - 1.95 * malam; langit.intensity = 1.7 - 1.05 * malam; matahari.color.set(malam > 0.5 ? "#9db8ff" : "#fff3dc"); M.kaca.emissiveIntensity = 1.25 * malam; M.unit.emissiveIntensity = 0.25 + 0.9 * malam;
    gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.setScissorTest(true); gl.clear(); gl.setPixelRatio(1); gl.render(adegan, kamera); adegan.remove(m.g); if (rakit < 1) susun(m, 1);
    const c = kanvas.getContext("2d"); c.clearRect(0, 0, w, h); c.drawImage(u, 0, u.height - h, w, h, 0, 0, w, h);
    kanvas.classList.add("jadi");
    return kanvas.clientHeight / 2 / tv / kamera.position.y;   // piksel per meter di tanah, berlaku saat dilihat tepat dari atas
  }

  /* Memasang maket di banyak <canvas data-maket="id">: digambar saat hampir terlihat, berputar saat disorot */
  const diam = matchMedia("(prefers-reduced-motion: reduce)").matches, terpasang = new WeakMap();
  const antre = []; let jalan = false;
  const giliran = () => { const mulai = performance.now(); while (antre.length && performance.now() - mulai < 9) antre.shift()(); if (antre.length) requestAnimationFrame(giliran); else jalan = false; };
  const antrekan = (f) => { antre.push(f); if (!jalan) { jalan = true; requestAnimationFrame(giliran); } };
  const pengamat = new IntersectionObserver((masuk) => masuk.forEach((e) => { if (!e.isIntersecting) return; pengamat.unobserve(e.target); antrekan(() => e.target.isConnected && gambar(e.target, terpasang.get(e.target).i)); }), { rootMargin: "500px" });
  function pasangDi(kanvas, i, pemicu = kanvas) {
    const baru = !terpasang.has(kanvas); terpasang.set(kanvas, { i });
    kanvas.setAttribute("role", "img"); kanvas.setAttribute("aria-label", `Maket ${TIPE[i.tipe].toLowerCase()}${i.lantai ? ` ${i.lantai} lantai` : ""}`);
    muat().then(() => { pengamat.observe(kanvas); if (!baru) antrekan(() => gambar(kanvas, i)); }).catch(() => kanvas.classList.add("tanpa"));
    if (!baru || diam) return;
    let s = 0, tuju = 0, raf = 0;
    const maju = () => { s += (tuju - s) * 0.11; if (siap && gl) gambar(kanvas, terpasang.get(kanvas).i, { sudut: SUDUT + s }); raf = Math.abs(tuju - s) > 0.002 ? requestAnimationFrame(maju) : 0; };
    pemicu.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" || !gl) return; const k = kanvas.getBoundingClientRect(); tuju = ((e.clientX - k.left) / k.width - 0.5) * 1.9; raf ||= requestAnimationFrame(maju); });
    pemicu.addEventListener("pointerleave", () => { tuju = 0; if (gl) raf ||= requestAnimationFrame(maju); });
  }
  /* Letak sudut paling bawah papan alas di gambar terakhir, 0 atas sampai 1 bawah */
  const alas = (i) => { const { kb } = bangun(i); let y = 1; for (const a of [kb.min.x, kb.max.x]) for (const b of [kb.min.z, kb.max.z]) y = Math.min(y, new T.Vector3(a, kb.min.y, b).project(kamera).y); return (1 - y) / 2; };
  const muat = () => (siap ??= mulai());
  return { muat, gambar, alas, pasang: pasangDi, bangun: (i) => bangun(i), SUDUT, TINGGI };
})();
