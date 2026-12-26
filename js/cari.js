/* Halaman pencarian. Semua saringan tersimpan di alamat halaman, jadi hasilnya bisa dibagikan dan tombol kembali tetap benar. */
(() => {
  const form = $("#saring"), daftar = $("#daftar"), wadah = $("#peta"), lebar = matchMedia("(min-width: 1001px)");
  const p = new URLSearchParams(location.search), hanyaSimpan = p.has("simpan");
  let area = [], hasil = [], terpilih = null, peta = null, menggambar = false;
  const tanda = new Map();

  /* ---------- Alamat halaman ke form ---------- */
  form.t.value = ["jual", "sewa"].includes(p.get("t")) ? p.get("t") : "jual"; form.q.value = p.get("q") ?? ""; form.kt.value = p.get("kt") ?? ""; form.luas.value = p.get("luas") ?? "";
  for (const n of ["pemilik", "shm", "baru"]) form[n].checked = p.has(n);
  /* tipe tampil sebagai tombol di layar lebar, dan di dalam "Saringan lain" di layar kecil. Isinya satu kelompok yang dipindah */
  const kelompokTipe = $("#tipe"), sempit = matchMedia("(max-width: 1339px)"), taruhTipe = () => { sempit.matches ? $('[data-lapis="lain"] .lapis').prepend(kelompokTipe) : $('[data-lapis="harga"]').before(kelompokTipe); };
  kelompokTipe.insertAdjacentHTML("beforeend", Object.entries(TIPE).map(([k, n]) => `<label><input type="checkbox" name="tipe" value="${k}"><span>${n}</span></label>`).join("")); taruhTipe(); sempit.addEventListener("change", taruhTipe);
  $$('[name="tipe"]', form).forEach((c) => (c.checked = (p.get("tipe") ?? "").split(",").includes(c.value)));
  if (p.has("urut")) form.urut.value = p.get("urut");
  if (p.has("area")) area = p.get("area").split("_").map((a) => a.split(",").map(Number)).filter((a) => a.length === 2 && a.every(Number.isFinite));
  $("#pilihan-wilayah").innerHTML = Object.values(WILAYAH).map((w) => `<option value="${w.nama}">`).join("");

  /* ---------- Harga: grafik sebaran dengan dua pegangan ---------- */
  const TANGGA = { jual: [0, 3e8, 5e8, 7e8, 9e8, 11e8, 14e8, 18e8, 25e8, 40e8, 60e8, 1e10], sewa: [0, 1e6, 15e5, 2e6, 3e6, 4e6, 6e6, 8e6, 1e7, 15e6, 25e6, 5e7] };
  const min = form.min, maks = form.maks, akhir = TANGGA.jual.length - 1; min.max = maks.max = akhir;
  const ke = (n, atas) => { const a = TANGGA[form.t.value]; let k = a.findIndex((x) => x >= n); if (k < 0) k = akhir; return atas ? k : Math.max(0, k); };
  min.value = +p.get("min") ? ke(+p.get("min")) : 0; maks.value = +p.get("maks") ? ke(+p.get("maks"), true) : akhir;
  function sebaran() {
    const a = TANGGA[form.t.value], n = Array(akhir).fill(0);
    cari({ ...baca(), min: 0, maks: 0 }).forEach((i) => { const h = nilaiHarga(i); let k = a.findIndex((x) => x > h) - 1; if (k < 0) k = akhir - 1; n[k]++; });
    const m = Math.max(1, ...n); $("#sebaran").innerHTML = n.map((x, k) => `<i class="${k >= +min.value && k < +maks.value ? "masuk" : ""}" style="--t:${x / m}"></i>`).join("");
    const penuh = +min.value === 0 && +maks.value === akhir, teks = penuh ? "Harga" : +maks.value === akhir ? `Mulai ${singkat(a[+min.value])}` : +min.value ? `${singkat(a[+min.value])} sampai ${singkat(a[+maks.value])}` : `Sampai ${singkat(a[+maks.value])}`;
    $("#label-harga").textContent = teks; $("#harga-kini").textContent = penuh ? "Semua harga" : teks; $("#per-harga").textContent = form.t.value === "sewa" ? "Dihitung per bulan. Sewa tahunan dibagi 12." : "";
    min.setAttribute("aria-valuetext", singkat(a[+min.value])); maks.setAttribute("aria-valuetext", +maks.value === akhir ? "tanpa batas" : singkat(a[+maks.value]));
  }
  for (const r of [min, maks]) r.addEventListener("input", () => { if (+min.value >= +maks.value) r === min ? (min.value = +maks.value - 1) : (maks.value = +min.value + 1); });

  function baca() {
    const a = TANGGA[form.t.value];
    return { t: form.t.value, q: form.q.value, tipe: $$('[name="tipe"]:checked', form).map((c) => c.value), min: +min.value ? a[+min.value] : 0, maks: +maks.value < akhir ? a[+maks.value] : 0, kt: +form.kt.value || 0, luas: +form.luas.value || 0, pemilik: form.pemilik.checked, shm: form.shm.checked, baru: form.baru.checked, urut: form.urut.value, area };
  }
  function tulisAlamat(f) {
    const u = new URLSearchParams(); u.set("t", f.t);
    for (const k of ["q", "min", "maks", "kt", "luas"]) if (f[k]) u.set(k, f[k]); if (f.tipe.length) u.set("tipe", f.tipe.join(",")); for (const k of ["pemilik", "shm", "baru"]) if (f[k]) u.set(k, 1); if (f.urut) u.set("urut", f.urut);
    if (area.length) u.set("area", area.map((a) => a.map((x) => x.toFixed(4)).join(",")).join("_"));
    history.replaceState(null, "", `?${u}`);
  }

  /* ---------- Menampilkan hasil ---------- */
  const kartuJadi = new Map(), ambilKartu = (i) => { if (!kartuJadi.has(i.id)) kartuJadi.set(i.id, kartu(i)); return kartuJadi.get(i.id); };
  function tampil() {
    const f = hanyaSimpan ? { id: [...Simpan.isi], urut: form.urut.value } : baca();
    hasil = cari(f); if (!hanyaSimpan) tulisAlamat(f);
    const dulu = new Map(tenang ? [] : $$(".kartu", daftar).map((k) => [k, k.getBoundingClientRect()]));
    const kosong = $("#kosong"); kosong.hidden = hasil.length > 0; daftar.replaceChildren(...hasil.map(ambilKartu));
    $$(".kartu", daftar).forEach((k, n) => { const a = dulu.get(k), b = k.getBoundingClientRect(); if (tenang || b.top > innerHeight) return; if (a) { if (Math.hypot(a.left - b.left, a.top - b.top) > 1) k.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.23, 1, .32, 1)" }); } else k.animate([{ opacity: 0, transform: "rotate(-2.5deg) translateY(-14px)", transformOrigin: "50% 0" }, { opacity: 1, transform: "none", transformOrigin: "50% 0" }], { duration: 380, delay: Math.min(n, 8) * 28, fill: "backwards", easing: "cubic-bezier(.23, 1, .32, 1)" }); });
    const kata = hanyaSimpan ? "iklan tersimpan" : `properti ${TRANSAKSI[f.t].toLowerCase()}`; $("#jumlah").textContent = hasil.length ? `${hasil.length} ${kata}${area.length ? " di area Anda" : ""}` : hanyaSimpan ? "Simpanan Anda" : `0 ${kata}`;
    $("#terapkan").textContent = hasil.length ? `Tampilkan ${hasil.length} properti` : "Tidak ada yang cocok";
    if (!hasil.length) kosongkan(f);
    if (!hanyaSimpan) { sebaran(); const n = [f.tipe.length, f.min || f.maks, f.kt, f.luas, f.pemilik, f.shm, f.baru].filter(Boolean).length; $("#jumlah-saring").textContent = n || ""; $("#hapus-saring").hidden = !(n || f.q || area.length); $$("[data-lapis]").forEach((d) => d.classList.toggle("terisi", { harga: f.min || f.maks, lain: f.luas || f.pemilik || f.shm || f.baru || f.kt }[d.dataset.lapis] ? true : false)); }
    Simpan.tulis(); tandai(); gambarArea();
  }
  /* Tidak ada hasil: sebutkan satu saringan yang paling banyak membuka iklan bila dilepas */
  function kosongkan(f) {
    if (hanyaSimpan) { $("#kosong h2").textContent = "Belum ada yang disimpan"; $("#kosong p").textContent = "Tekan tanda hati di iklan mana pun untuk menyimpannya di sini."; $("#saran").innerHTML = `<a class="tombol" href="cari.html">Cari properti</a>`; return; }
    const lepas = [["area", "Hapus area di peta", { area: [] }], ["harga", "Longgarkan harga", { min: 0, maks: 0 }], ["q", `Hapus kata "${f.q}"`, { q: "" }], ["tipe", "Semua tipe", { tipe: [] }], ["lain", "Hapus syarat lain", { kt: 0, luas: 0, pemilik: false, shm: false, baru: false }]].map(([k, teks, g]) => [k, teks, cari({ ...f, ...g }).length]).filter((x) => x[2]).sort((a, b) => b[2] - a[2]);
    $("#kosong p").textContent = lepas.length ? "Lepaskan satu syarat untuk melihat iklan yang mendekati." : "Belum ada iklan yang mendekati. Coba hapus semua saringan.";
    $("#saran").innerHTML = lepas.slice(0, 3).map(([k, teks, n]) => `<button type="button" class="tombol" data-lepas="${k}">${aman(teks)}, ada ${n}</button>`).join("") || `<button type="button" class="tombol" data-lepas="semua">Hapus semua saringan</button>`;
  }
  function lepas(k) {
    if (k === "area" || k === "semua") area = []; if (k === "harga" || k === "semua") { min.value = 0; maks.value = akhir; } if (k === "q" || k === "semua") form.q.value = ""; if (k === "tipe" || k === "semua") $$('[name="tipe"]', form).forEach((c) => (c.checked = false));
    if (k === "lain" || k === "semua") { form.kt.value = form.luas.value = ""; form.pemilik.checked = form.shm.checked = form.baru.checked = false; } tampil(); pasDiPeta();
  }
  $("#kosong").addEventListener("click", (e) => { const b = e.target.closest("[data-lepas]"); if (b) lepas(b.dataset.lepas); });
  $("#hapus-saring").addEventListener("click", () => lepas("semua"));

  let tunda = 0;
  form.addEventListener("input", (e) => { if (e.target.name === "t") { min.value = 0; maks.value = akhir; } clearTimeout(tunda); tunda = setTimeout(() => { tampil(); if (["q", "t"].includes(e.target.name)) pasDiPeta(); }, e.target.name === "q" ? 220 : 0); });
  form.urut.addEventListener("input", tampil);   // di luar <form>, jadi tidak ikut pendengar di atas
  form.addEventListener("submit", (e) => { e.preventDefault(); aturPanel(false); });
  document.addEventListener("simpanan", () => hanyaSimpan && tampil());
  /* panel lepas (harga, saringan lain) tertutup saat mengklik di luar */
  document.addEventListener("click", (e) => $$("details[data-lapis][open]").forEach((d) => !d.contains(e.target) && lebar.matches && (d.open = false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { $$("details[data-lapis][open]").forEach((d) => { d.open = false; $("summary", d).focus(); }); aturPanel(false); if (menggambar) mulaiGambar(false); } });
  const aturPanel = (b) => { form.classList.toggle("buka", b); $("#buka-saring").setAttribute("aria-expanded", b); if (!lebar.matches) $$("details[data-lapis]").forEach((d) => (d.open = b)); };
  $("#buka-saring").addEventListener("click", () => aturPanel(!form.classList.contains("buka")));
  $("#ganti-tampilan").addEventListener("click", (e) => { const b = document.body.classList.toggle("lihat-peta"); e.currentTarget.textContent = b ? "Lihat daftar" : "Lihat peta"; if (b) { siapkanPeta(); peta?.resize(); pasDiPeta(); } scrollTo(0, 0); });

  /* ---------- Peta ---------- */
  function tandai() {
    if (!peta) return; const ada = new Set(hasil.map((i) => i.id));
    for (const [id, m] of tanda) if (!ada.has(id)) { m.remove(); tanda.delete(id); }
    hasil.forEach((i) => { if (!tanda.has(i.id)) tanda.set(i.id, penanda(i, (x) => pilih(x, true)).addTo(peta)); });
    if (terpilih && !ada.has(terpilih.id)) pilih(null); rapikan();
  }
  /* Plang yang bertumpuk mengecil jadi patok, dan terbuka lagi saat peta didekatkan atau disorot */
  function rapikan() {
    const pakai = [];
    hasil.forEach((i) => { const el = tanda.get(i.id).getElement(), { x, y } = peta.project(letak(i)), w = 24 + hargaTeks(i).length * 6, muat = i === terpilih || !pakai.some((p) => Math.abs(p.x - x) < (p.w + w) / 2 && Math.abs(p.y - y) < 36); el.classList.toggle("kecil", !muat); if (muat) pakai.push({ x, y, w }); });
  }
  function pasDiPeta() {
    if (!peta || !hasil.length) return; const b = new maplibregl.LngLatBounds(); (area.length ? area : hasil.map(letak)).forEach((x) => b.extend(x));
    peta.fitBounds(b, { padding: { top: 90, bottom: 60, left: 60, right: 60 }, maxZoom: 14.2, duration: tenang ? 0 : 900 });
  }
  const goyang = (id, ya) => tanda.get(id)?.getElement().classList.toggle("sorot", ya);
  daftar.addEventListener("pointerover", (e) => { const k = e.target.closest(".kartu"); $$(".plang-peta.sorot").forEach((x) => x.classList.remove("sorot")); if (k) goyang(k.dataset.id, true); });
  daftar.addEventListener("pointerleave", () => $$(".plang-peta.sorot").forEach((x) => x.classList.remove("sorot")));
  const kilas = $("#kilas");
  function pilih(i, dariPeta) {
    if (terpilih) tanda.get(terpilih.id)?.getElement().classList.remove("aktif"); terpilih = i; kilas.hidden = !i; $$(".kartu.terpilih").forEach((k) => k.classList.remove("terpilih")); if (!i) return;
    tanda.get(i.id)?.getElement().classList.add("aktif"); kartuJadi.get(i.id)?.classList.add("terpilih");
    kilas.className = i.t; kilas.innerHTML = `<canvas></canvas><div><p class="plang" style="${pudarGaya(i)}">${hargaTeks(i)}</p><h3><a href="iklan.html?id=${i.id}">${aman(i.judul)}</a></h3><p>${fakta(i).join(", ")}</p></div><button type="button" aria-label="Tutup">${ikon("x")}</button>`;
    $("button", kilas).addEventListener("click", () => pilih(null)); Maket.muat().then(() => Maket.gambar($("canvas", kilas), i)).catch(() => {});
    if (dariPeta && lebar.matches) kartuJadi.get(i.id)?.scrollIntoView({ block: "center", behavior: tenang ? "auto" : "smooth" });
  }

  /* Gambar area dengan jari atau mouse */
  const lapisan = $("#lapisan-gambar"), tombolGambar = $("#gambar-area");
  function mulaiGambar(ya) { menggambar = ya; wadah.parentElement.classList.toggle("menggambar", ya); tombolGambar.setAttribute("aria-pressed", ya); $("span", tombolGambar).textContent = ya ? "Tarik garis di peta" : area.length ? "Hapus area" : "Gambar area"; if (!ya) $("path", lapisan).setAttribute("d", ""); }
  tombolGambar.addEventListener("click", () => { if (area.length) { area = []; mulaiGambar(false); tampil(); return; } mulaiGambar(!menggambar); });
  /* Setelah peta digeser sendiri, tawarkan mencari di bagian yang terlihat. Tidak pernah otomatis */
  const cariSini = $("#cari-sini");
  cariSini.addEventListener("click", () => { const b = peta.getBounds(); area = [b.getNorthWest(), b.getNorthEast(), b.getSouthEast(), b.getSouthWest()].map((x) => x.toArray()); cariSini.hidden = true; mulaiGambar(false); tampil(); });
  let jejak = null;
  lapisan.addEventListener("pointerdown", (e) => { jejak = [[e.offsetX, e.offsetY]]; lapisan.setPointerCapture(e.pointerId); });
  lapisan.addEventListener("pointermove", (e) => { if (!jejak) return; const [x, y] = jejak.at(-1); if (Math.hypot(e.offsetX - x, e.offsetY - y) < 7) return; jejak.push([e.offsetX, e.offsetY]); $("path", lapisan).setAttribute("d", "M" + jejak.join("L") + "Z"); });
  const selesai = () => { if (!jejak) return; const t = jejak; jejak = null; if (t.length < 6) return; const n = Math.max(1, Math.ceil(t.length / 36)); area = t.filter((_, k) => k % n === 0).map(([x, y]) => peta.unproject([x, y]).toArray()); mulaiGambar(false); tampil(); };
  lapisan.addEventListener("pointerup", selesai); lapisan.addEventListener("pointercancel", () => (jejak = null));
  function gambarArea() { if (!peta?.getSource?.("area")) return; peta.getSource("area").setData({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: area.length ? [[...area, area[0]]] : [] } }); if (!menggambar) mulaiGambar(false); }

  function siapkanPeta() {
    if (peta || wadah.classList.contains("tanpa-peta")) return;
    peta = buatPeta(wadah); if (!peta) { tombolGambar.hidden = true; return; }
    peta.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right"); peta.on("click", () => pilih(null)); peta.on("zoom", rapikan); peta.on("moveend", (e) => { if (e.originalEvent && !hanyaSimpan) cariSini.hidden = false; });
    peta.on("load", () => { peta.addSource("area", { type: "geojson", data: { type: "FeatureCollection", features: [] } }); peta.addLayer({ id: "area", type: "fill", source: "area", paint: { "fill-color": warna("--jual"), "fill-opacity": 0.22 } }); polaArsir(peta, "arsir", warna("--tinta")); peta.addLayer({ id: "area-arsir", type: "fill", source: "area", paint: { "fill-pattern": "arsir", "fill-opacity": 0.32 } }); peta.addLayer({ id: "area-tepi", type: "line", source: "area", paint: { "line-color": warna("--tinta"), "line-width": 3 } }); gambarArea(); });
    tandai(); pasDiPeta();
  }
  if (hanyaSimpan) { document.body.classList.add("hanya-simpan"); $("h1").textContent = "Simpanan Anda"; document.title = "Simpanan Anda | Plang"; }
  tampil(); if (lebar.matches) siapkanPeta(); lebar.addEventListener("change", () => lebar.matches && siapkanPeta());
})();
