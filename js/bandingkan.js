/* Bandingkan sampai tiga iklan: bandingkan.html?id=p501,p601. Tanpa ?id=, diisi dari tombol Bandingkan di kartu, lalu simpanan, lalu contoh. */
(() => {
  const MAKS = 3, CONTOH = ["p501", "p1001", "p701"], ada = (id) => IKLAN.find((i) => i.id === id && aktif(i)), satuJenis = (a) => a.filter((i) => i.t === a[0].t).slice(0, MAKS);
  const dariAlamat = [...new Set((new URLSearchParams(location.search).get("id") ?? "").split(","))].map(ada).filter(Boolean), disimpan = [...Simpan.isi].map(ada).filter(Boolean);
  let pilihan = dariAlamat.length ? satuJenis(dariAlamat) : Banding.isi.length > 1 ? [...Banding.isi] : disimpan.length > 1 ? satuJenis(disimpan) : CONTOH.map(ada).filter(Boolean), contoh = !dariAlamat.length && Banding.isi.length < 2 && disimpan.length < 2;
  const deret = $("#deret-banding"), tabel = $("#tabel-banding"), skala = $("#skala"), putar = $("#putar"), beda = $("#beda"), dialog = $("#pilih-iklan"), cariDi = $("#cari-pilihan"), daftar = $("#daftar-pilihan");
  let siap = false, barisan = [], rata = 1, raf = 0, ganti = null;

  const gambar = () => siap && Barisan.gambar(barisan, { sudut: Maket.SUDUT + (+putar.value * Math.PI) / 180, rata });
  const nama = (i) => aman(i.judul), daftarKata = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} dan ${a.at(-1)}` : a[0]);

  const keterangan = () => ($("#keterangan").textContent = contoh ? "Ini contoh. Ganti dengan iklan pilihan Anda, atau tekan Bandingkan di kartu iklan." : skala.checked ? "Skalanya sama untuk semua, jadi yang tampak lebih besar memang lebih besar." : "Tiap maket diperbesar supaya jelas. Ukurannya tidak bisa dibandingkan dari gambar.");

  function tulis(masuk) {
    if (!contoh) Banding.simpan([...pilihan]);
    history.replaceState(null, "", contoh ? location.pathname : `?id=${pilihan.map((i) => i.id).join(",")}`); keterangan();
    deret.replaceChildren(...pilihan.map((i, k) => { const li = document.createElement("li"); li.className = i.t; li.innerHTML = `<div class="tempat-maket"><canvas role="img" aria-label="Maket ${TIPE[i.tipe].toLowerCase()}"></canvas></div><div class="alas-jalan"><p class="plang" style="${pudarGaya(i)}">${hargaTeks(i)}</p><h2><a href="iklan.html?id=${i.id}">${nama(i)}</a></h2><p>${TIPE[i.tipe]} di ${WILAYAH[i.w].nama}</p><div class="aksi"><button type="button" class="teks-tombol" data-ganti="${k}">Ganti</button>${pilihan.length > 1 ? `<button type="button" class="teks-tombol" data-buang="${k}">Buang</button>` : ""}</div></div>`; return li; }),
      ...(pilihan.length < MAKS ? [Object.assign(document.createElement("li"), { className: "tambah", innerHTML: `<button type="button" data-ganti="${pilihan.length}"><span class="tombol utama">Tambah iklan</span></button>` })] : []));
    deret.style.setProperty("--n", Math.min(MAKS, pilihan.length + 1)); tabel.style.setProperty("--n", pilihan.length);
    barisan = pilihan.map((i, k) => ({ i, kanvas: $("canvas", deret.children[k]) })); gambar();
    if (masuk !== undefined && !tenang) deret.children[masuk]?.querySelector(".tempat-maket")?.animate([{ transform: "translateY(-40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.23, 1, .32, 1)" });
    isiTabel(); Simpan.tulis();
  }

  /* arah: -1 kecil lebih baik, 1 besar lebih baik, 0 tidak dinilai */
  function isiTabel() {
    const jual = pilihan[0].t === "jual", luas = (n) => (n ? `${angka(n)} m²` : "Tidak ada"), jml = (n) => (n ? angka(n) : "Tidak ada");
    const KELOMPOK = [
      ["Uang", [jual ? ["Harga", (i) => i.harga, singkat, -1, "terendah"] : ["Sewa per bulan", nilaiHarga, singkat, -1, "terendah"], [jual ? "Harga per m²" : "Sewa per m² setahun", perMeter, singkat, -1, "termurah"], ...(jual ? [[`Cicilan, uang muka ${PORTAL.kpr.uangMuka}%, ${PORTAL.kpr.tenor} tahun`, (i) => cicilan(i.harga), (n) => `${singkat(n)} per bulan`, 0]] : [["Cara bayar", (i) => i.per, (p) => `Per ${p}`, 0]])]],
      ["Ruang", [["Tanah", (i) => (i.tipe === "kos" ? 0 : i.tanah), luas, 1, "terluas"], ["Bangunan", (i) => i.bangunan, luas, 1, "terluas"], ["Kamar tidur", (i) => (i.tipe === "kos" ? 1 : i.kt ?? 0), jml, 1, "terbanyak"], ["Kamar mandi", (i) => i.km ?? 0, jml, 1, "terbanyak"], ["Parkir mobil", (i) => i.parkir ?? 0, jml, 1, "terbanyak"], ["Listrik", (i) => i.listrik ?? 0, (n) => (n ? `${angka(n)} VA` : "Tidak ada"), 0]]],
      ["Surat dan pemasang", [["Surat", (i) => i.surat, (s) => `${s}. ${SURAT[s].split(". ").at(-1)}`, 0], ["Hadap", (i) => i.hadap, (h) => h[0].toUpperCase() + h.slice(1), 0], ["Terakhir dicek", (i) => i.dicek, (h) => dicekTeks(h).replace("Dicek ", "").replace(/^./, (c) => c.toUpperCase()), -1, "terbaru"], ["Dipasang oleh", (i) => (i.pemilik ? "Pemilik langsung" : agenDari(i)?.nama ?? "Agen"), (x) => x, 0]]],
    ];
    const menang = {};
    tabel.innerHTML = KELOMPOK.map(([judul, baris]) => `<h3>${judul}</h3>` + baris.map(([label, ambil, format, arah, kata]) => {
      const n = pilihan.map(ambil), sama = n.every((x) => x === n[0]), berlaku = n.filter((x) => x !== 0 || kata === "terbaru"), juara = arah && !sama && berlaku.length > 1 ? (arah < 0 ? Math.min : Math.max)(...berlaku) : null;
      if (juara !== null) menang[label] = pilihan.filter((_, k) => n[k] === juara);
      return `<dl class="${sama ? "sama" : ""}"><dt>${label}</dt>${n.map((x, k) => `<dd class="${x === juara ? "juara" : ""}">${format(x)}${x === juara ? ` <em>${kata}</em>` : ""}</dd>`).join("")}</dl>`;
    }).join("")).join("");
    const kata = [["Harga per m²", "Termurah per m²"], ["Sewa per m² setahun", "Termurah per m²"], ["Bangunan", "Bangunan terluas"], ["Terakhir dicek", "Paling baru dicek"]].filter(([l]) => menang[l]?.length === 1).map(([l, t]) => `<li><span>${t}</span><strong>${nama(menang[l][0])}</strong></li>`);
    $("#ringkas-banding").innerHTML = kata.join("") || `<li><span>Belum ada yang bisa disimpulkan.</span><strong>Tambah satu iklan lagi untuk membandingkan.</strong></li>`; tabel.classList.toggle("beda", beda.checked);
  }

  /* ---------- Memilih iklan ---------- */
  function isiPilihan() {
    const t = pilihan.length > 1 || (pilihan.length && ganti !== 0) ? pilihan[0].t : null, a = cari({ q: cariDi.value, ...(t && { t }) }).filter((i) => !pilihan.includes(i)).sort((p, q) => Simpan.isi.has(q.id) - Simpan.isi.has(p.id));
    $("#ket-pilihan").textContent = t ? `Hanya iklan ${TRANSAKSI[t].toLowerCase()}, supaya harganya bisa dibandingkan.` : "Pilih iklan dijual atau disewa.";
    daftar.innerHTML = a.map((i) => `<li class="${i.t}"><button type="button" data-id="${i.id}"><canvas></canvas><span><strong>${nama(i)}</strong><span>${TIPE[i.tipe]} di ${WILAYAH[i.w].nama}${Simpan.isi.has(i.id) ? ", tersimpan" : ""}</span></span><b class="plang" style="${pudarGaya(i)}">${hargaTeks(i)}</b></button></li>`).join("") || `<li><p>Tidak ada iklan dengan kata itu. Coba nama wilayah, misalnya Antapani.</p></li>`;
    $$("canvas", daftar).forEach((c, k) => Maket.pasang(c, a[k]));
  }
  deret.addEventListener("click", (e) => { const g = e.target.closest("[data-ganti]"), b = e.target.closest("[data-buang]"); if (b) { pilihan.splice(+b.dataset.buang, 1); contoh = false; tulis(); $("button", deret)?.focus(); } if (g) { ganti = +g.dataset.ganti; cariDi.value = ""; dialog.showModal(); isiPilihan(); daftar.scrollTop = 0; } });
  cariDi.addEventListener("input", isiPilihan); $("#tutup-pilihan").addEventListener("click", () => dialog.close()); dialog.addEventListener("click", (e) => e.target === dialog && dialog.close());
  daftar.addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (!b) return; pilihan[ganti] = ada(b.dataset.id); contoh = false; dialog.close(); tulis(ganti); $(`[data-ganti="${ganti}"]`, deret)?.focus(); });

  /* ---------- Kendali ---------- */
  putar.addEventListener("input", gambar); beda.addEventListener("change", () => tabel.classList.toggle("beda", beda.checked));
  skala.addEventListener("change", () => { keterangan(); const a = rata, b = skala.checked ? 1 : 0, mulai = performance.now(); cancelAnimationFrame(raf); if (tenang) { rata = b; return gambar(); } const jalan = (t) => { const u = Math.min(1, Math.max(0, (t - mulai) / 520)); rata = a + (b - a) * (1 - (1 - u) ** 4); gambar(); if (u < 1) raf = requestAnimationFrame(jalan); }; raf = requestAnimationFrame(jalan); });
  $("#salin").addEventListener("click", async (e) => { const b = e.currentTarget, u = new URL(location.href); u.search = `?id=${pilihan.map((i) => i.id).join(",")}`; try { await navigator.clipboard.writeText(u.href); b.textContent = "Tautan disalin"; setTimeout(() => (b.textContent = "Salin tautan"), 1800); } catch { prompt("Salin tautan ini:", u.href); } });
  tulis(); Maket.muat().then(() => { siap = true; new ResizeObserver(gambar).observe(deret); }).catch(() => $$("canvas", deret).forEach((c) => c.classList.add("tanpa")));
})();
