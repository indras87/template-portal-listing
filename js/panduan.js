/* Halaman panduan. Sumber angka ditulis di bawah tiap bagian di panduan.html. */

/* ---------- Mencari yang janggal ---------- */
(() => {
  const wadah = $("#iklan-janggal"), hasil = $("#temuan"), hitung = $("#hitung-temuan");
  const JAWAB = {
    foto: [1, "Fotonya terlalu bagus dan tanpa nomor rumah", "Cari gambarnya di Google Lens. Foto curian biasanya muncul juga di iklan kota lain."],
    harga: [1, "Harganya jauh di bawah yang lain", "Bandingkan harga per m² dengan iklan di wilayah yang sama. Selisih besar harus ada alasannya."],
    desak: [1, "Anda didesak supaya buru-buru", "Pemilik sungguhan mau menunggu Anda melihat rumahnya dulu."],
    kunci: [1, "Pemilik tidak bisa ditemui", "Jangan lanjut kalau tidak ada yang bisa membukakan pintu dan menunjukkan suratnya."],
    dp: [1, "Diminta mengirim uang sebelum melihat", "Ini tanda paling kuat. Jangan mengirim uang apa pun sebelum melihat tempat dan suratnya."],
    rekening: [1, "Rekeningnya atas nama orang lain", "Nama di rekening harus sama dengan nama di surat dan di KTP."],
    luas: [0, "Ukuran tanah", "Ini wajar. Tetap cocokkan dengan angka di sertifikat."],
    nego: [0, "Harga bisa dinego", "Ini wajar di jual beli properti bekas."],
  }, perlu = Object.values(JAWAB).filter((j) => j[0]).length, ketemu = new Set();
  function buka(k) {
    const b = $(`[data-k="${k}"]`, wadah), [salah, judul, isi] = JAWAB[k]; if (b.classList.contains("dibuka")) return; b.classList.add("dibuka", salah ? "janggal" : "wajar"); b.setAttribute("aria-pressed", "true"); if (salah) ketemu.add(k);
    if (!salah) { $("#ket-wajar").textContent = `${judul}: ${isi[0].toLowerCase()}${isi.slice(1)}`; return; }
    const li = document.createElement("li"); li.innerHTML = `<strong>${judul}</strong><span>${isi}</span>`; $(".slot", hasil).replaceWith(li); hitung.textContent = ketemu.size === perlu ? "Ketemu semua" : `${ketemu.size} dari ${perlu} ketemu`; $("#buka-semua").hidden = ketemu.size === perlu;
    if (!tenang) li.animate([{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.23, 1, .32, 1)" });
  }
  wadah.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) buka(b.dataset.k); }); $("#buka-semua").addEventListener("click", () => Object.keys(JAWAB).filter((k) => JAWAB[k][0]).forEach(buka)); hasil.innerHTML = `<li class="slot" aria-hidden="true"></li>`.repeat(perlu); hitung.textContent = `0 dari ${perlu} ketemu`;
})();

/* ---------- Tumpukan surat ---------- */
(() => {
  const CEK = {
    SHM: ["Sertifikat Hak Milik", "Nama di sertifikat sama dengan KTP penjual, dan tidak sedang dijaminkan ke bank."], SHMSRS: ["Hak milik satuan rumah susun", "Nomor unit dan lantainya cocok, dan iuran pengelolaannya tidak menunggak."], HGB: ["Hak Guna Bangunan", "Tanggal berakhirnya, dan apakah bisa ditingkatkan menjadi SHM."],
    PPJB: ["Perjanjian Pengikatan Jual Beli", "Sertifikat induknya atas nama siapa, dan kapan dipecah."], AJB: ["Akta Jual Beli", "Dibuat di PPAT mana, dan kenapa belum didaftarkan jadi sertifikat."], Girik: ["Catatan pajak tanah lama", "Sejak 2 Februari 2026 tidak lagi diterima sebagai bukti kepemilikan. Tanahnya perlu didaftarkan dulu ke Kantor Pertanahan."],
  }, kunci = Object.keys(CEK), pilih = $("#pilih-surat"), tumpuk = $("#tumpuk"), lembar = kunci.map((k) => { const a = document.createElement("article"); a.className = "lembar"; a.innerHTML = `<h3>${k}</h3><p class="panjang">${CEK[k][0]}</p><h4>Artinya</h4><p>${SURAT[k].replace(new RegExp(`^${CEK[k][0]}[^.]*\\. (?=.)`), "")}</p><h4>${k === "Girik" ? "Yang berubah" : "Yang diperiksa"}</h4><p>${CEK[k][1]}</p>`; tumpuk.append(a); return a; });
  pilih.innerHTML = kunci.map((k, n) => `<label><input type="radio" name="surat" value="${n}"${n ? "" : " checked"}><span>${k}</span></label>`).join("");
  const atur = (n) => lembar.forEach((l, k) => { const d = (k - n + lembar.length) % lembar.length; l.style.setProperty("--d", d); l.style.zIndex = lembar.length - d; l.inert = d > 0; });
  pilih.addEventListener("change", (e) => atur(+e.target.value)); atur(0);
  tumpuk.addEventListener("click", () => { const r = $$("input", pilih), n = (r.findIndex((x) => x.checked) + 1) % r.length; r[n].checked = true; atur(n); });
})();

/* ---------- Biaya di luar harga ----------
   BPHTB 5% setelah dikurangi Rp 80 juta untuk perolehan pertama (Perda Kota Bandung 1/2024). PPh penjual 2,5% (PP 34/2016).
   Honor PPAT paling banyak 1%, 0,75%, 0,5%, 0,25% menurut nilai akta (Permen ATR/BPN 33/2021), dihitung satu tarif dari seluruh nilai.
   Balik nama: seperseribu nilai tanah ditambah Rp 50 ribu. Di sini dipakai seluruh harga, jadi perkiraannya paling tinggi. */
(() => {
  const geser = $("#harga-biaya"), pertama = $("#pertama"), ppat = (h) => h * (h <= 5e8 ? 0.01 : h <= 1e9 ? 0.0075 : h <= 25e8 ? 0.005 : 0.0025);
  const isi = (el, daftar, atas) => { const total = daftar.reduce((s, x) => s + x[1], 0); $(".besar", el).textContent = singkat(total); $(".batang-biaya", el).innerHTML = daftar.map(([, n]) => `<i style="flex-grow:${n / 1e6}"></i>`).join(""); $(".batang-biaya", el).style.width = `${Math.max(6, (total / atas) * 100)}%`; $("dl", el).innerHTML = daftar.map(([t, n]) => `<div><dt>${t}</dt><dd>${rupiah(Math.round(n / 1e4) * 1e4)}</dd></div>`).join(""); };
  function tulis() {
    const h = geser.value * 1e6; $("#harga-biaya-kini").textContent = singkat(h); geser.setAttribute("aria-valuetext", singkat(h)); const atas = 5e9 * 0.06;
    isi($("#biaya-pembeli"), [["BPHTB, pajak pembeli", Math.max(0, h - (pertama.checked ? 80e6 : 0)) * 0.05], ["Honor PPAT, paling banyak", ppat(h)], ["Balik nama", h / 1000 + 5e4]], atas); isi($("#biaya-penjual"), [["PPh, pajak penjual", h * 0.025]], atas);
  }
  geser.addEventListener("input", tulis); pertama.addEventListener("change", tulis); tulis();
})();

/* ---------- Urutan ---------- */
(() => {
  const LANGKAH = {
    beli: [["lihat", "Lihat langsung, siang dan malam", "Cocokkan alamat di iklan dengan nomor rumahnya. Tanya tetangga soal banjir, air, dan jalan."], ["surat", "Periksa suratnya", "Cek nomor sertifikat di aplikasi Sentuh Tanahku untuk saringan awal, lalu minta pengecekan resmi ke Kantor Pertanahan."], ["janji", "Tulis kesepakatannya", "Harga, batas waktu, dan kapan uang tanda jadi kembali. Sebutkan juga kalau KPR ditolak bank."], ["akta", "Tanda tangan AJB di PPAT", "Pajak dibayar sebelum akta ditandatangani. Lunasi ke rekening atas nama penjual."], ["kunci", "Terima kunci dan urus balik nama", "Catat angka meter listrik dan air. Urusannya selesai saat sertifikat sudah atas nama Anda."]],
    sewa: [["lihat", "Lihat kamarnya atau rumahnya", "Coba keran, colokan, dan sinyal. Kalau jauh, minta video call sambil berkeliling, jangan hanya foto."], ["surat", "Pastikan siapa pemiliknya", "Minta melihat bukti kepemilikan atau surat kuasa. Cocokkan dengan KTP orang yang Anda temui."], ["janji", "Buat perjanjian tertulis", "Lama sewa, cara bayar, siapa yang memperbaiki kerusakan, dan kapan deposit kembali."], ["kunci", "Foto semua ruangan saat menerima kunci", "Foto dinding, lantai, dan perabot sebelum barang masuk. Ini bukti Anda saat keluar nanti."], ["pindah", "Simpan kuitansi tiap pembayaran", "Transfer ke rekening yang tertulis di perjanjian, dan simpan bukti transfernya sampai sewa selesai."]],
  };
  const daftar = $("#langkah"), bingkai = $("#foto-langkah"), jenis = $("#jenis-langkah"); let kini = 0;
  const pilih = (n) => { kini = n; $$("li", daftar).forEach((l, k) => { l.classList.toggle("buka", k === n); $("button", l).setAttribute("aria-expanded", k === n); }); $$("img", bingkai).forEach((g, k) => g.classList.toggle("tampil", k <= n)); };
  const isi = () => { const a = LANGKAH[jenis.j.value]; daftar.innerHTML = a.map(([, judul, teks], k) => `<li><button type="button" aria-expanded="false"><b>${k + 1}</b>${judul}</button><p>${teks}</p></li>`).join(""); bingkai.innerHTML = a.map(([f, judul], k) => `<img src="foto/langkah-${f}.webp" alt="${judul}" width="800" height="1000"${k ? ' loading="lazy"' : ""}>`).join(""); pilih(0); };
  daftar.addEventListener("click", (e) => { const l = e.target.closest("li"); if (l) pilih([...daftar.children].indexOf(l)); }); jenis.addEventListener("change", isi); isi();
})();
