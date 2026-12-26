/* Halaman satu iklan: iklan.html?id=p101 */
(() => {
  const i = IKLAN.find((k) => k.id === new URLSearchParams(location.search).get("id")); if (!i) { $("#tidak-ada").hidden = false; return; }
  $("#iklan").hidden = false; document.body.classList.add(i.t); const tempat = WILAYAH[i.w].nama, jual = i.t === "jual", turun = !aktif(i); document.title = `${i.judul}, ${hargaTeks(i)} | Plang`;
  const pesan = linkWa(`Halo, saya melihat iklan "${i.judul}" di ${PORTAL.nama} (${hargaTeks(i)}). Apakah masih ${jual ? "dijual" : "disewakan"}?`);

  /* ---------- Kembali ke hasil, dengan saringan yang sama ---------- */
  const k = $("#kembali"), dariCari = document.referrer.includes("cari.html"); k.innerHTML = `${ikon("arrow-left")}${dariCari ? "Kembali ke hasil" : `Semua iklan di ${tempat}`}`; k.href = dariCari ? document.referrer : `cari.html?t=${i.t}&q=${tempat}`;

  /* ---------- Maket: putar dengan ditarik atau tombol panah ---------- */
  const kanvas = $("#maket"), malam = $("#malam"), foto = $("#foto"); let sudut = Maket.SUDUT, tinggi = Maket.TINGGI, v = 0, raf = 0, siap = false;
  try { const s = sessionStorage.getItem("maket-" + i.id); if (s) { const g = new Image(); g.className = "singgah"; g.alt = ""; g.src = s; kanvas.after(g); } } catch { /* tanpa gambar singgah */ }
  const gambar = () => siap && Maket.gambar(kanvas, i, { sudut, tinggi, malam: malam.value / 100 });
  const luncur = () => { v *= 0.93; sudut += v; gambar(); raf = Math.abs(v) > 0.0008 ? requestAnimationFrame(luncur) : 0; };
  kanvas.setAttribute("role", "img"); kanvas.setAttribute("aria-label", `Maket ${TIPE[i.tipe].toLowerCase()}. Tarik atau tekan panah kiri dan kanan untuk memutar.`);
  Maket.muat().then(() => { siap = true; if (tenang) return gambar(); const mulai = performance.now(); const masuk = (t) => { const u = Math.min(1, Math.max(0, (t - mulai) / 1100)); sudut = Maket.SUDUT + 0.7 * Math.sin(Math.PI * u) * (1 - u); gambar(); if (u < 1 && !tarik) raf = requestAnimationFrame(masuk); else raf = 0; }; raf = requestAnimationFrame(masuk); }).catch(() => kanvas.classList.add("tanpa"));
  let tarik = null;
  kanvas.addEventListener("pointerdown", (e) => { tarik = [e.clientX, e.clientY]; kanvas.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); raf = 0; v = 0; });
  kanvas.addEventListener("pointermove", (e) => { if (!tarik) return; v = -(e.clientX - tarik[0]) * 0.008; sudut += v; if (e.pointerType === "mouse") tinggi = Math.min(1.2, Math.max(0.12, tinggi + (e.clientY - tarik[1]) * 0.005)); tarik = [e.clientX, e.clientY]; raf ||= requestAnimationFrame(() => { raf = 0; gambar(); }); });
  for (const n of ["pointerup", "pointercancel"]) kanvas.addEventListener(n, () => { if (!tarik) return; tarik = null; cancelAnimationFrame(raf); raf = 0; if (!tenang) luncur(); });
  kanvas.addEventListener("keydown", (e) => { const a = { ArrowLeft: -0.18, ArrowRight: 0.18 }[e.key]; if (a) { e.preventDefault(); sudut += a; gambar(); } });
  malam.addEventListener("input", () => { $("#panggung").style.setProperty("--malam", malam.value / 100); gambar(); }); new ResizeObserver(gambar).observe(kanvas);
  if (i.foto.length) {
    $("#tampilan").innerHTML = ["Maket", ...i.foto.map((_, n) => (i.foto.length > 1 ? `Foto ${n + 1}` : "Foto"))].map((n, k) => `<label><input type="radio" name="tampilan" value="${k}"${k ? "" : " checked"}><span>${n}</span></label>`).join("");
    $("#tampilan").addEventListener("change", (e) => { const n = +e.target.value; if (n) foto.innerHTML = `<img src="foto/${i.foto[n - 1]}.webp" alt="Foto contoh untuk ${aman(i.judul)}" width="1200" height="900"><figcaption>Foto contoh</figcaption>`; foto.classList.toggle("tampil", n > 0); $("#waktu").style.visibility = n ? "hidden" : ""; });
  }

  /* ---------- Ringkasan ---------- */
  const angkaUtama = [i.tanah && i.tipe !== "kos" && ["Tanah", `${angka(i.tanah)} m²`], i.bangunan && [i.tipe === "kos" ? "Kamar" : i.tipe === "apartemen" ? "Luas" : "Bangunan", `${angka(i.bangunan)} m²`], i.unitLantai && ["Lantai", `${i.unitLantai} dari ${i.lantai}`], i.tipe === "kos" && ["Jumlah kamar", i.kamar], i.kt && i.tipe !== "kos" && ["Kamar tidur", i.kt], i.km && !i.unitLantai && ["Kamar mandi", i.km], i.tipe === "tanah" && ["Ukuran", `${angka(i.lebar, 1)} x ${angka(i.panjang, 1)} m`]].filter(Boolean).slice(0, 4);
  const agen = agenDari(i);
  $("#ringkas").innerHTML = `<p class="plang" style="${pudarGaya(i)}">${hargaTeks(i)}</p><div><h1>${aman(i.judul)}</h1><p class="sub">${TIPE[i.tipe]} ${TRANSAKSI[i.t].toLowerCase()} di ${tempat}, ${PORTAL.kota}</p></div>
    <dl class="angka-utama">${angkaUtama.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
    <p class="cek-info"><strong>${turun ? "Iklan ini sudah turun" : dicekTeks(i.dicek)}</strong>${turun ? `Terakhir dicek ${i.dicek} hari lalu, lewat batas ${PORTAL.batasHari} hari.` : `Turun sendiri bila tidak dicek lagi dalam ${PORTAL.batasHari - i.dicek} hari.`} ${i.pemilik ? "Dipasang langsung oleh pemiliknya." : agen ? `Dipasang oleh agen <a href="agen.html?id=${agen.id}">${aman(agen.nama)}</a>.` : "Dipasang oleh agen."}</p>
    <div class="aksi"><a class="tombol utama" href="${pesan}" target="_blank" rel="noopener">${ikon("whatsapp-logo")}Tanya lewat WhatsApp</a><button type="button" class="tombol simpan-lebar" data-simpan="${i.id}">${ikon("heart")}${ikon("heart-fill")}<span>Simpan</span></button><button type="button" class="tombol" id="bagikan">${ikon("share-network")}<span>Bagikan</span></button></div>`;
  $("#bilah").innerHTML = `<p class="plang" style="${pudarGaya(i)}">${hargaTeks(i)}</p><a class="tombol utama" href="${pesan}" target="_blank" rel="noopener">${ikon("whatsapp-logo")}Tanya</a>`;
  $("#bagikan").addEventListener("click", async (e) => { const t = $("span", e.currentTarget); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: i.judul, url: location.href }); else { await navigator.clipboard.writeText(location.href); t.textContent = "Tautan disalin"; setTimeout(() => (t.textContent = "Bagikan"), 1800); } } catch (x) { if (x.name !== "AbortError") prompt("Salin tautan ini:", location.href); } });

  /* ---------- Harga dibanding sekitarnya ---------- */
  const b = pembanding(i), satuan = jual ? "per m²" : "per m² setahun", ini = perMeter(i), persen = Math.round(Math.abs(b.selisih) * 100), banding = b.daftar.filter((x) => x.id !== i.id), bagian = $("#titik").closest(".bagian");
  if (banding.length < 2) bagian.hidden = true;
  else {
    $("#j-wajar").textContent = persen < 5 ? `Harganya sama dengan ${TIPE[i.tipe].toLowerCase()} lain di ${b.tempat}` : `${persen}% ${b.selisih > 0 ? "di atas" : "di bawah"} harga tengah ${TIPE[i.tipe].toLowerCase()} di ${b.tempat}`;
    $("#t-wajar").textContent = b.selisih < -0.25 ? `Jauh lebih murah dari ${banding.length} iklan pembanding. Tanyakan alasannya, dan jangan membayar apa pun sebelum melihat properti dan suratnya.` : `Dibanding ${banding.length} iklan ${TIPE[i.tipe].toLowerCase()} ${TRANSAKSI[i.t].toLowerCase()} lain di ${b.tempat}, dihitung ${satuan}. Umur bangunan dan lebar jalan tidak ikut dihitung.`;
    const semua = [...banding.map(perMeter), ini], a = Math.min(...semua), z = Math.max(...semua), di = (n) => 3 + ((n - a) / (z - a || 1)) * 94, x = di(ini);
    $("#titik").innerHTML = banding.map((q) => `<a href="iklan.html?id=${q.id}" style="left:${di(perMeter(q))}%" aria-label="${aman(q.judul)}, ${singkat(perMeter(q))} ${satuan}"><span>${aman(q.judul)}, ${singkat(perMeter(q))}</span></a>`).join("") + `<i class="median" style="left:${di(b.median)}%"><span>Tengah ${singkat(b.median)}</span></i><i class="batang" style="left:${x}%"></i><p class="plang ini ${x < 15 ? "kiri" : x > 85 ? "kanan" : ""}" style="left:${x}%;bottom:102px">${singkat(ini)} ${satuan}</p>`;
    $$("#titik a > span").forEach((s) => { const l = parseFloat(s.parentElement.style.left); if (l < 18) Object.assign(s.style, { left: "0", translate: "0" }); if (l > 82) Object.assign(s.style, { left: "auto", right: "0", translate: "0" }); });
  }

  /* ---------- Rincian ---------- */
  const baris = (judul, isi) => { const a = isi.filter((x) => x && x[1] !== undefined && x[1] !== 0 && x[1] !== ""); return a.length ? `<div><h3>${judul}</h3><dl>${a.map(([p, q]) => `<dt>${p}</dt><dd>${q}</dd>`).join("")}</dl></div>` : ""; };
  $("#rinci").innerHTML = baris(i.tipe === "tanah" ? "Tanah" : "Bangunan", [["Luas tanah", i.tanah && `${angka(i.tanah)} m²`], ["Lebar x panjang", i.lebar && `${angka(i.lebar, 1)} x ${angka(i.panjang, 1)} m`], [i.tipe === "kos" ? "Luas kamar" : i.tipe === "apartemen" ? "Luas unit" : "Luas bangunan", i.bangunan && `${angka(i.bangunan)} m²`], [i.tipe === "apartemen" ? "Lantai gedung" : "Jumlah lantai", i.lantai], ["Hadap", i.hadap[0].toUpperCase() + i.hadap.slice(1)]])
    + baris("Isi", [["Kamar tidur", i.tipe !== "kos" && i.kt || ""], ["Kamar mandi", i.km], ["Parkir mobil", i.parkir], ["Listrik", i.listrik && `${angka(i.listrik)} VA`], ["Perabot", i.perabot]]) + `<div><h3>Surat: ${i.surat}</h3><p>${SURAT[i.surat]}</p></div>`;

  /* Denah: maket yang sama dilihat dari atas, dengan garis ukur tanahnya */
  if (["rumah", "vila", "kos", "tanah"].includes(i.tipe)) {
    const r = $("#rinci"), d = document.createElement("div"); d.className = "denah"; d.innerHTML = `<canvas role="img" aria-label="Tanah dilihat dari atas, ${angka(i.lebar, 1)} x ${angka(i.panjang, 1)} meter"></canvas><i class="ukur x" aria-hidden="true"><b>${angka(i.lebar, 1)} m</b></i><i class="ukur y" aria-hidden="true"><b>${angka(i.panjang, 1)} m</b></i>`; r.classList.add("berdenah"); r.prepend(d);
    const c = $("canvas", d), [x, y] = $$(".ukur", d), ukur = () => { const s = Maket.gambar(c, i, { sudut: 0, tinggi: 1.5699, dekat: 1.12 }); if (!s) return; const t = c.clientHeight / 2, w = i.lebar * s, p = i.panjang * s, luar = (Math.max(i.lebar, i.panjang) * 0.045 + 0.5) * s + 16; Object.assign(x.style, { left: `${t - w / 2}px`, width: `${w}px`, top: `${Math.max(12, t - p / 2 - luar)}px` }); Object.assign(y.style, { top: `${t - p / 2}px`, height: `${p}px`, left: `${Math.max(12, t - w / 2 - luar)}px` }); };
    Maket.muat().then(() => new ResizeObserver(ukur).observe(c)).catch(() => d.remove());
  }

  /* ---------- Biaya ---------- */
  const form = $("#hitung"), nota = $("#nota"), geser = (n, teks, a, z, langkah, nilai) => `<label class="isian"><span>${teks}<output></output></span><input type="range" name="${n}" aria-label="${teks}" min="${a}" max="${z}" step="${langkah}" value="${nilai}"></label>`;
  if (jual) {
    $("#j-hitung").textContent = "Cicilan per bulan"; $("#t-hitung").textContent = "Perkiraan dengan bunga tetap. Bunga dan biaya sebenarnya ditentukan bank.";
    form.innerHTML = geser("uangMuka", "Uang muka", 10, 60, 5, PORTAL.kpr.uangMuka) + geser("tenor", "Lama cicilan", 5, 30, 1, PORTAL.kpr.tenor) + geser("bunga", "Bunga per tahun", 3, 14, 0.25, PORTAL.kpr.bunga);
  } else {
    $("#j-hitung").textContent = "Uang yang disiapkan di awal"; $("#t-hitung").textContent = "Besar deposit dan lama bayar di muka tergantung kesepakatan. Tanyakan ke pemiliknya.";
    form.innerHTML = i.per === "bulan" ? geser("muka", "Bayar di muka", 1, 12, 1, 3) + geser("deposit", "Deposit", 0, 3, 1, 1) : geser("muka", "Bayar di muka", 1, 3, 1, 1) + geser("deposit", "Deposit", 0, 20, 5, 10);
  }
  const satu = i.per === "bulan" ? "bulan" : "tahun";
  function hitung() {
    const n = (k) => +form[k].value, tulis = (k, t) => { form[k].closest("label").querySelector("output").textContent = t; form[k].setAttribute("aria-valuetext", t); }; let atas, besar, bagi, kaki;
    if (jual) {
      const o = { uangMuka: n("uangMuka"), tenor: n("tenor"), bunga: n("bunga") }, c = cicilan(i.harga, o), dp = (i.harga * o.uangMuka) / 100, pokok = i.harga - dp, bunga = c * o.tenor * 12 - pokok;
      tulis("uangMuka", `${o.uangMuka}%, ${singkat(dp)}`); tulis("tenor", `${o.tenor} tahun`); tulis("bunga", `${angka(o.bunga, 2)}%`);
      atas = "Sekitar"; besar = `${singkat(c)} per bulan`; bagi = [["Uang muka", dp], ["Pinjaman pokok", pokok], ["Total bunga", bunga]]; kaki = `Agar cicilan tidak lewat 30% penghasilan, penghasilan bulanannya sekitar ${singkat(c / 0.3)}.`;
    } else {
      const m = n("muka"), d = n("deposit"), sewa = i.harga * m, dep = i.per === "bulan" ? i.harga * d : (i.harga * d) / 100; tulis("muka", `${m} ${satu}`); tulis("deposit", i.per === "bulan" ? `${d} bulan sewa` : `${d}% dari sewa setahun`);
      atas = "Totalnya"; besar = singkat(sewa + dep); bagi = [[`Sewa ${m} ${satu}`, sewa], ["Deposit", dep]]; kaki = "Deposit biasanya kembali saat pindah. Minta perjanjiannya tertulis.";
    }
    nota.innerHTML = `<p>${atas}</p><p class="besar">${besar}</p><div class="pita" aria-hidden="true">${bagi.map(([, x]) => `<i style="--f:${Math.max(0, x / 1e6)}"></i>`).join("")}</div><dl>${bagi.map(([a, x]) => `<div><dt>${a}</dt><dd>${rupiah(Math.round(x / 1e4) * 1e4)}</dd></div>`).join("")}</dl><p>${kaki}</p>`;
  }
  form.addEventListener("input", hitung); form.addEventListener("submit", (e) => e.preventDefault()); hitung();

  /* ---------- Lokasi dan daftar tanya ---------- */
  const TANYA = [jual ? `Apakah surat ${i.surat} atas nama penjual, dan boleh dilihat aslinya?` : "Siapa pemiliknya, dan boleh melihat bukti kepemilikannya?", i.tipe === "tanah" ? "Apa peruntukan tanahnya menurut tata ruang?" : i.tipe === "apartemen" ? "Berapa iuran pengelolaan tiap bulan?" : "Pernah kebanjiran atau bocor? Kapan terakhir diperbaiki?", jual ? "Apakah PBB sudah lunas, dan siapa menanggung biaya balik nama?" : "Apa saja yang sudah termasuk: air, listrik, internet, kebersihan?", i.tipe === "tanah" ? "Apakah batas tanahnya sudah diukur ulang?" : "Kapan bisa datang melihat, siang dan malam?"];
  $("#tanya").innerHTML = TANYA.map((t) => `<label class="centang"><input type="checkbox">${t}</label>`).join("");
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect();
    const p = buatPeta($("#peta-iklan"), { center: letak(i), zoom: 13.8, scrollZoom: false }); if (!p) return; p.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    const [x, y] = letak(i), r = 450, lingkar = Array.from({ length: 49 }, (_, n) => { const a = (n / 48) * Math.PI * 2; return [x + (Math.cos(a) * r) / (111320 * Math.cos((y * Math.PI) / 180)), y + (Math.sin(a) * r) / 110574]; });
    p.on("load", () => { p.addSource("kira", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [lingkar] } } }); p.addLayer({ id: "kira", type: "fill", source: "kira", paint: { "fill-color": warna(jual ? "--jual" : "--sewa"), "fill-opacity": 0.42 } }); polaArsir(p, "arsir", warna("--tinta")); p.addLayer({ id: "kira-arsir", type: "fill", source: "kira", paint: { "fill-pattern": "arsir", "fill-opacity": 0.32 } }); p.addLayer({ id: "kira-tepi", type: "line", source: "kira", paint: { "line-color": warna("--tinta"), "line-width": 3 } }); });
  }, { rootMargin: "300px" }).observe($("#peta-iklan"));

  /* ---------- Serupa: tipe sama dulu, lalu wilayah sama, lalu harga terdekat ---------- */
  const jauh = (q) => (q.tipe === i.tipe ? 0 : 3) + (q.w === i.w ? 0 : 1) + Math.abs(Math.log(nilaiHarga(q) / nilaiHarga(i)));
  $("#serupa").append(...cari({ t: i.t }).filter((q) => q.id !== i.id).sort((p, q) => jauh(p) - jauh(q)).slice(0, 4).map(kartu)); Simpan.tulis();
})();
