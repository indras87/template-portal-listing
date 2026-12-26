/* Beranda. Tiap blok berdiri sendiri. Gerak hanya berjalan saat ada yang disentuh atau baru muncul, lalu berhenti. */

/* ---------- Pencarian cepat ---------- */
(() => {
  const f = $(".cari-cepat"), harga = $("#cepat-harga"), PILIHAN = { jual: [5e8, 7e8, 9e8, 14e8, 25e8, 60e8], sewa: [1e6, 2e6, 4e6, 8e6, 15e6] };
  $("#pilihan-wilayah").innerHTML = Object.values(WILAYAH).map((w) => `<option value="${w.nama}">`).join("");
  $("#cepat-tipe").insertAdjacentHTML("beforeend", Object.entries(TIPE).map(([k, n]) => `<option value="${k}">${n}</option>`).join(""));
  const isi = () => (harga.innerHTML = `<option value="">Bebas</option>` + PILIHAN[f.t.value].map((n) => `<option value="${n}">${singkat(n)}${f.t.value === "sewa" ? " per bulan" : ""}</option>`).join(""));
  $$('[name="t"]', f).forEach((r) => r.addEventListener("change", isi)); isi();
})();

/* ---------- Plang bergantung di kawat ----------
   Tiap papan adalah bandul: ditarik gravitasi, didorong gerakan mouse, berhenti sendiri. */
(() => {
  const wadah = $("#gantungan"), hero = $(".hero"), kawat = $("path", wadah), PAKAI = [["p101", 0.62, 1.06, 58], ["p103", 0.795, 0.86, 128], ["p301", 0.93, 0.8, 52]];
  const papan = PAKAI.map(([id, x, besar, tali]) => {
    const i = IKLAN.find((k) => k.id === id) ?? IKLAN[0], a = document.createElement("a"); a.className = `gantung ${i.t}`; a.href = `iklan.html?id=${i.id}`; a.draggable = false;
    a.innerHTML = `<i class="bayang"></i><span class="papan"><b>${TRANSAKSI[i.t]}</b><canvas></canvas><span>${hargaTeks(i)}</span></span>`; a.setAttribute("aria-label", `${i.judul}, ${hargaTeks(i)}`);
    wadah.append(a); Maket.pasang($("canvas", a), i, a); return { a, x, besar, tali, s: 0, v: 0, px: 0, py: 0 };
  });
  let L = 0, raf = 0, dulu = 0;
  function ukur() {
    L = wadah.clientWidth; const hp = innerWidth <= 640, T = wadah.clientHeight, w = hp ? L * 0.29 : Math.min(250, L * 0.168, T * 0.3), y0 = hp ? 0 : -4, lendut = hp ? 34 : T * 0.1;
    const xs = hp ? [0.18, 0.5, 0.82] : papan.map((p) => p.x), kiri = hp ? 0 : 0.42;      // kawat mulai di kanan judul
    const yKawat = (x) => { const u = Math.min(1, Math.max(0, (x - kiri) / (1.04 - kiri))); return y0 + 4 * lendut * u * (1 - u); };
    kawat.setAttribute("d", Array.from({ length: 25 }, (_, k) => { const x = kiri + ((1.04 - kiri) * k) / 24; return `${k ? "L" : "M"}${(x * L).toFixed(1)} ${yKawat(x).toFixed(1)}`; }).join(""));
    papan.forEach((p, k) => { const lw = w * (hp ? 1 : p.besar); p.a.style.setProperty("--w", lw + "px"); const tl = hp ? 14 + p.tali * 0.34 : 18 + (p.tali * T) / 760, sm = lw * 0.36; p.a.style.setProperty("--tali", tl + "px"); p.a.style.setProperty("--sdt", Math.atan2(sm, tl) + "rad"); p.a.style.setProperty("--pj", Math.hypot(sm, tl) + 3 + "px"); p.px = xs[k] * L - lw / 2; p.py = yKawat(xs[k]); p.panjang = p.a.offsetHeight; }); tulis();
  }
  const tulis = () => papan.forEach((p) => (p.a.style.transform = `translate(${p.px}px, ${p.py}px) rotate(${p.s.toFixed(4)}rad)`));
  const maju = (t) => { const dt = Math.min(0.033, (t - dulu) / 1000 || 0.016); dulu = t; let gerak = false; for (const p of papan) { p.v += (-15 * (240 / Math.max(160, p.panjang)) * Math.sin(p.s) - 0.85 * p.v) * dt; p.s += p.v * dt; if (Math.abs(p.s) + Math.abs(p.v) > 0.003) gerak = true; } tulis(); raf = gerak ? requestAnimationFrame(maju) : 0; };
  const jalan = () => { if (!raf && !tenang) { dulu = performance.now(); raf = requestAnimationFrame(maju); } };
  new ResizeObserver(ukur).observe(wadah); ukur();
  if (tenang) return;
  papan.forEach((p, k) => (p.s = [0.2, -0.16, 0.24][k])); jalan();
  addEventListener("plang:geser", (e) => { if (scrollY > innerHeight) return; papan.forEach((p, k) => (p.v += Math.max(-1, Math.min(1, e.detail * 0.0035)) * (k % 2 ? -1 : 1) * 0.35)); jalan(); });   // ikut berayun saat halaman digulir
  let mx = null;
  hero.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const k = wadah.getBoundingClientRect(), x = e.clientX - k.left, y = e.clientY - k.top, d = mx === null ? 0 : Math.max(-40, Math.min(40, x - mx)); mx = x; for (const p of papan) { const jx = Math.abs(x - p.px - p.a.offsetWidth / 2) / p.a.offsetWidth, dalam = Math.min(1, Math.max(0, (y - p.py) / p.panjang)); if (jx < 0.75 && y > p.py && y < p.py + p.panjang + 40) p.v -= d * 0.011 * dalam; } jalan(); });
  hero.addEventListener("pointerleave", () => (mx = null));
})();

/* ---------- Dengan uang yang sama ---------- */
(() => {
  const wadah = $("#deret"), geser = $("#uang"), WARNA = ["#F2E3CF", "#FFFFFF", "#CFE0D4", "#F5D9A8", "#DDE3E6", "#F7C9C0", "#C9DDE6", "#E2EBD9", "#EBC9A4", "#FFFFFF"], ATAP = ["pelana", "limas", "miring", "datar"];
  const data = Object.keys(WILAYAH).map((w) => [w, tengah(IKLAN.filter((i) => aktif(i) && i.t === "jual" && i.tipe === "rumah" && i.w === w).map(perMeter))]).filter((x) => x[1]).sort((a, b) => a[1] - b[1])
    .map(([w, m], k) => { const a = document.createElement("a"); a.innerHTML = `<canvas aria-hidden="true"></canvas><span class="alas"><strong></strong><span>${WILAYAH[w].nama}</span></span>`; wadah.append(a); return { w, m, k, a, kanvas: $("canvas", a), kunci: "", s: 0, tuju: 0, dasar: 0.86 }; });
  wadah.style.setProperty("--n", data.length); let siap = false, raf = 0;
  /* luas menentukan jumlah lantai dan lebar rumah contohnya */
  const contoh = (d, luas) => { const lantai = luas < 85 ? 1 : luas < 260 ? 2 : 3, lebar = Math.round(Math.min(11, Math.max(5, Math.sqrt(luas / lantai) * 0.95)) * 2) / 2; return { id: `u${d.k}`, t: "jual", tipe: "rumah", lantai, lebar, panjang: Math.round(lebar * 1.45), bangunan: lebar * lebar * 0.9 * lantai, atap: ATAP[d.k % 4], warna: WARNA[d.k], parkir: 1 }; };
  /* Rumah yang berubah bentuk digambar satu per frame supaya geserannya tetap lancar. Alasnya dicatat supaya semua berdiri di garis yang sama */
  const animasi = () => { let lagi = false; const d = data.find((x) => x.baru); if (d) { Maket.gambar(d.kanvas, d.baru, { dekat: 1.08 }); d.dasar = Maket.alas(d.baru); d.baru = null; lagi = true; } for (const d of data) { d.s += (d.tuju - d.s) * (tenang ? 1 : 0.16); if (Math.abs(d.tuju - d.s) > 0.002) lagi = true; d.kanvas.style.transformOrigin = `50% ${d.dasar * 100}%`; d.kanvas.style.transform = `translateY(${((0.86 - d.dasar) * 100).toFixed(2)}%) scale(${d.s.toFixed(4)})`; } raf = lagi ? requestAnimationFrame(animasi) : 0; };
  function hitung() {
    const uang = geser.value * 1e6; $("#uang-kini").textContent = singkat(uang); geser.setAttribute("aria-valuetext", singkat(uang));
    for (const d of data) {
      const luas = uang / d.m; $("strong", d.a).textContent = `${angka(Math.round(luas))} m²`; d.a.href = `cari.html?t=jual&tipe=rumah&q=${WILAYAH[d.w].nama}`; d.a.setAttribute("aria-label", `${WILAYAH[d.w].nama}, sekitar ${angka(Math.round(luas))} m². Lihat rumah dijual`);
      d.tuju = Math.min(1.02, Math.max(0.36, Math.sqrt(luas / 270))); if (siap) { const i = contoh(d, luas), k = [i.lantai, i.lebar].join(); if (k !== d.kunci) { d.kunci = k; d.baru = i; } }
    }
    if (siap) raf ||= requestAnimationFrame(animasi);
  }
  geser.addEventListener("input", hitung); hitung();
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); Maket.muat().then(() => { siap = true; hitung(); }).catch(() => {}); }, { rootMargin: "100px" }).observe(wadah);
  let tunda; new ResizeObserver(() => { clearTimeout(tunda); tunda = setTimeout(() => { data.forEach((d) => (d.kunci = "")); hitung(); }, 200); }).observe(wadah);
})();

/* ---------- Wilayah: peta miring yang terbang ke pilihan ---------- */
(() => {
  const wadah = $("#peta-wilayah"), info = $("#info-wilayah"), daftar = $("#daftar-wilayah"); let peta = null, kini = "dago", tanda = [];
  const isi = (w) => IKLAN.filter((i) => aktif(i) && i.w === w);
  daftar.innerHTML = Object.entries(WILAYAH).map(([k, w]) => `<li><button type="button" data-w="${k}" aria-pressed="${k === kini}">${w.nama}<small>${isi(k).length} iklan</small></button></li>`).join("");
  function pilih(w, terbang = true) {
    kini = w; $$("button", daftar).forEach((b) => b.setAttribute("aria-pressed", b.dataset.w === w));
    const a = isi(w), j = a.filter((i) => i.t === "jual").length, s = a.length - j, t = j >= s ? "jual" : "sewa", harga = a.filter((i) => i.t === t).map(nilaiHarga);
    info.innerHTML = `<h3>${WILAYAH[w].nama}</h3><p>${[j && `${j} dijual`, s && `${s} disewa`].filter(Boolean).join(", ")}. ${t === "jual" ? "Harga jual" : "Sewa"} mulai ${singkat(Math.min(...harga))}${t === "sewa" ? " per bulan" : ""}.</p><a class="tombol utama" href="cari.html?t=${t}&q=${WILAYAH[w].nama}">Lihat iklan ${WILAYAH[w].nama}</a>`;
    if (!peta) return; tanda.forEach((m) => m.remove()); tanda = a.map((i) => penanda(i, () => (location.href = `iklan.html?id=${i.id}`)).addTo(peta));
    const kamera = { center: WILAYAH[w].titik, zoom: innerWidth < 860 ? 13 : 13.7, pitch: 56, bearing: -22, padding: { bottom: 130 } }; terbang && !tenang ? peta.flyTo({ ...kamera, duration: 1700, curve: 1.3 }) : peta.jumpTo(kamera);
  }
  daftar.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pilih(b.dataset.w); }); pilih(kini);
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); peta = buatPeta(wadah, { scrollZoom: false, dragRotate: false }, "top-right"); peta?.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right"); pilih(kini, false);
    if (!peta || tenang) return; peta.jumpTo({ center: PORTAL.pusat, zoom: 10.6, pitch: 0, bearing: 0 });   // mulai dari seluruh kota, lalu terbang ke wilayah pertama saat terlihat
    new IntersectionObserver((m, q) => { if (!m[0].isIntersecting) return; q.disconnect(); pilih(kini); }, { threshold: 0.55 }).observe(wadah);
  }, { rootMargin: "300px" }).observe(wadah);
})();

/* ---------- Baru dicek: satu besar, empat kecil ---------- */
(() => {
  const k = $("#bento"), jatuh = () => $$(".kartu", k).forEach((x, n) => x.animate([{ opacity: 0, transform: "rotate(-3deg) translateY(-34px)", transformOrigin: "50% 0" }, { opacity: 1, transform: "none", transformOrigin: "50% 0" }], { duration: 520, delay: n * 70, fill: "backwards", easing: "cubic-bezier(.23, 1, .32, 1)" }));
  const isi = () => { k.replaceChildren(...cari({ t: $("#pilih-baru").b.value }).slice(0, 5).map(kartu)); Simpan.tulis(); };
  $("#pilih-baru").addEventListener("change", () => { isi(); if (!tenang) jatuh(); }); isi();
  if (!tenang) { k.classList.add("menunggu"); new IntersectionObserver((m, q) => { if (!m[0].isIntersecting) return; q.disconnect(); k.classList.remove("menunggu"); jatuh(); }, { threshold: 0.12 }).observe(k); }
})();

/* ---------- Pasang iklan ---------- */
(() => {
  const f = $("#form-pasang"), kanvas = $("#maket-pasang"), CAT = [["#F2E3CF", "Krem"], ["#FBFCFA", "Putih"], ["#CFE0D4", "Hijau muda"], ["#C9DDE6", "Biru muda"], ["#F7C9C0", "Merah muda"], ["#F4B942", "Kuning"], ["#D8765B", "Bata"]];
  f.tipe.innerHTML = ["rumah", "vila", "ruko", "kos", "tanah"].map((k) => `<option value="${k}">${TIPE[k]}</option>`).join(""); f.w.innerHTML = Object.entries(WILAYAH).map(([k, w]) => `<option value="${k}"${k === "antapani" ? " selected" : ""}>${w.nama}</option>`).join("");
  $("#cat-pilih").innerHTML = CAT.map(([c, n], k) => `<label><input type="radio" name="warna" value="${c}" aria-label="${n}"${k ? "" : " checked"}><span style="--c:${c}"></span></label>`).join("");
  let sudut = Maket.SUDUT, raf = 0, siap = false;
  const batas = (el) => Math.min(+el.max, Math.max(+el.min, +el.value || +el.min));
  function data() {
    const tipe = f.tipe.value, lebar = batas(f.lebar), panjang = batas(f.panjang), lantai = tipe === "tanah" ? 0 : Math.round(batas(f.lantai)), tanah = Math.round(lebar * panjang);
    return { id: "baru", t: f.t.value, tipe, lebar, panjang, lantai, tanah, bangunan: Math.round(tanah * 0.55 * lantai), harga: batas(f.harga) * 1e6, per: f.t.value === "sewa" ? "tahun" : undefined, atap: f.atap.value, warna: f.warna.value, w: f.w.value, parkir: 1, kamar: lantai * 6, dicek: 0 };
  }
  function tulis(putar) {
    const i = data(), polos = i.tipe === "tanah"; f.lantai.disabled = polos; f.atap.disabled = !["rumah", "vila"].includes(i.tipe); $("#cat-pilih").closest("fieldset").disabled = polos; $("#label-harga-pasang").textContent = i.t === "jual" ? "Harga (juta Rp)" : "Sewa/tahun (juta)";
    const p = $("#plang-pasang"); p.className = `plang ${i.t}`; p.textContent = `${TRANSAKSI[i.t]} ${hargaTeks(i)}`; $("#teks-pasang").textContent = `${TIPE[i.tipe]} di ${WILAYAH[i.w].nama}, tanah ${angka(i.tanah)} m²${i.lantai ? `, ${i.lantai} lantai` : ""}`;
    if (!siap) return; if (!putar || tenang) return Maket.gambar(kanvas, i, { sudut });
    cancelAnimationFrame(raf); const mulai = performance.now(); const jalan = (t) => { const u = Math.min(1, Math.max(0, (t - mulai) / 700)); Maket.gambar(kanvas, i, { sudut: sudut + 0.55 * (1 - u) ** 3 }); raf = u < 1 ? requestAnimationFrame(jalan) : 0; }; raf = requestAnimationFrame(jalan);
  }
  f.addEventListener("input", (e) => { if (e.target.name === "t") f.harga.value = e.target.value === "jual" ? 1350 : 45; tulis(true); });
  f.addEventListener("submit", (e) => { e.preventDefault(); const i = data(); open(linkWa(`Halo, saya mau memasang iklan di ${PORTAL.nama}.\n${TIPE[i.tipe]} ${TRANSAKSI[i.t].toLowerCase()} di ${WILAYAH[i.w].nama}\nTanah ${i.lebar} x ${i.panjang} m${i.lantai ? `, ${i.lantai} lantai` : ""}\nHarga ${rupiah(i.harga)}${i.per ? ` per ${i.per}` : ""}`), "_blank", "noopener"); });
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); Maket.muat().then(() => { siap = true; tulis(true); }).catch(() => kanvas.classList.add("tanpa")); }, { rootMargin: "0px" }).observe(kanvas);
  new ResizeObserver(() => tulis()).observe(kanvas); tulis();
  addEventListener("plang:putar", (e) => { sudut = Maket.SUDUT + e.detail; if (siap && !raf) Maket.gambar(kanvas, data(), { sudut }); });
})();
