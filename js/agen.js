/* Halaman agen: agen.html atau agen.html?id=neneng */
(() => {
  const urut = [...AGEN].sort((a, b) => umurCek(a) - umurCek(b)), papan = $("#papan-agen"), jalan = $("#jalan");
  const hari = (n) => (n < 1 ? "hari ini" : `${angka(n, n < 10 ? 1 : 0)} hari lalu`), isian = (t, nama) => (t ? aman(t) : `<span class="kosong-isi">[${nama}]</span>`);
  papan.innerHTML = urut.map((a) => `<a href="agen.html?id=${a.id}" data-id="${a.id}" style="${pudarGaya({ dicek: umurCek(a) })}"><strong>${aman(a.nama)}</strong><span>${iklanAgen(a).length} iklan, rata-rata dicek ${hari(umurCek(a))}</span></a>`).join("");
  let kini = null, peta = null, tanda = [], barisan = [], siap = false, raf = 0;

  function pilih(id, catat) {
    kini = urut.find((a) => a.id === id) ?? urut[0]; const iklan = iklanAgen(kini), depan = kini.nama.split(" ")[0], wil = wilayahAgen(kini);
    if (catat) history.pushState(null, "", `?id=${kini.id}`); document.title = `${kini.nama}, agen properti | Plang`;
    $$("a", papan).forEach((a) => (a.dataset.id === kini.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    $("#nama-agen").textContent = kini.nama; $("#wilayah-agen").textContent = `Memegang ${iklan.length} iklan di ${wil.length > 1 ? wil.slice(0, -1).join(", ") + " dan " + wil.at(-1) : wil[0]}.`;
    $("#data-agen").innerHTML = `<div><dt>Kantor</dt><dd>${isian(kini.kantor, "nama kantor")}</dd></div><div><dt>Sertifikat kompetensi</dt><dd>${isian(kini.sertifikat, "nomor sertifikat")}</dd></div>`;
    const wa = $("#wa-agen"); wa.href = `https://wa.me/${kini.whatsapp || PORTAL.whatsapp}?text=${encodeURIComponent(`Halo ${kini.nama}, saya melihat iklan Anda di ${PORTAL.nama}.`)}`; $("span", wa).textContent = `Hubungi ${depan}`;

    /* jalan: semua iklannya berdiri berderet */
    jalan.style.setProperty("--n", iklan.length);
    jalan.replaceChildren(...iklan.map((i) => { const li = document.createElement("li"); li.className = i.t; li.style.cssText = pudarGaya(i); li.innerHTML = `<div class="tempat-maket"><canvas aria-hidden="true"></canvas></div><div class="alas-jalan"><p class="plang">${hargaTeks(i)}</p><h3><a href="iklan.html?id=${i.id}">${aman(i.judul)}</a></h3><p>${fakta(i).slice(0, 2).join(", ")}</p></div>`; return li; }));
    barisan = iklan.map((i, k) => ({ i, kanvas: $("canvas", jalan.children[k]), s: 0, tuju: 0 }));
    barisan.forEach((d, k) => { const li = jalan.children[k]; li.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = li.getBoundingClientRect(); d.tuju = ((e.clientX - r.left) / r.width - 0.5) * 1.8; putar(); }); li.addEventListener("pointerleave", () => { d.tuju = 0; putar(); }); });
    if (siap) { gambar(); if (!tenang) barisan.forEach((d, k) => d.kanvas.parentElement.animate([{ transform: "translateY(24px) scale(.9)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, delay: k * 55, fill: "backwards", easing: "cubic-bezier(.23, 1, .32, 1)" })); }

    /* garis waktu cek */
    garisWaktu(iklan);    $("#judul-cek").textContent = `Kapan ${depan} terakhir mengecek`;
    const lama = iklan.filter((i) => i.dicek > 14).length; $("#teks-cek").textContent = lama ? `${lama} dari ${iklan.length} iklannya sudah lebih dari dua minggu tidak dicek. Tanyakan dulu apakah masih ada.` : `Semua iklannya dicek dalam dua minggu terakhir.`;
    if (peta) tandai(true);
  }
  /* Plang yang berdekatan naik satu baris, dihitung dari lebar layar */
  const garis = $("#garis-cek");
  function garisWaktu(iklan) {
    const L = garis.clientWidth || 1000, tepi = (44 / L) * 100, jarak = (92 / L) * 100, di = (h) => tepi + (h / PORTAL.batasHari) * (100 - 2 * tepi), baris = [];
    garis.innerHTML = iklan.map((i) => { const x = di(i.dicek); let b = baris.findIndex((akhir) => x - akhir > jarak); if (b < 0) b = baris.push(0) - 1; baris[b] = x; return `<a class="${i.t}" href="iklan.html?id=${i.id}" style="left:${x}%;--b:${b};${pudarGaya(i)}" aria-label="${aman(i.judul)}, ${dicekTeks(i.dicek).toLowerCase()}"><i></i><span class="plang">${hargaTeks(i).replace(/^Rp\s/, "")}</span></a>`; }).join(""); garis.style.setProperty("--baris", baris.length);
  }
  new ResizeObserver(() => kini && garisWaktu(iklanAgen(kini))).observe(garis);
  const gambar = () => { barisan.forEach((d) => (d.sudut = Maket.SUDUT + d.s)); Barisan.gambar(barisan, { rata: 0.5 }); };
  const maju = () => { let lagi = false; barisan.forEach((d) => { if (Math.abs(d.tuju - d.s) < 0.002) return; lagi = true; d.s += (d.tuju - d.s) * 0.12; }); if (lagi) gambar(); raf = lagi ? requestAnimationFrame(maju) : 0; };
  const putar = () => { if (siap && !tenang) raf ||= requestAnimationFrame(maju); };
  Maket.muat().then(() => { siap = true; new ResizeObserver(gambar).observe(jalan); }).catch(() => $$("canvas", jalan).forEach((c) => c.classList.add("tanpa")));

  papan.addEventListener("click", (e) => { const a = e.target.closest("a"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); pilih(a.dataset.id, true); $("#profil").scrollIntoView({ behavior: tenang ? "auto" : "smooth" }); });
  addEventListener("popstate", () => pilih(new URLSearchParams(location.search).get("id")));

  function tandai(terbang) {
    tanda.forEach((m) => m.remove()); const iklan = iklanAgen(kini), b = new maplibregl.LngLatBounds(); tanda = iklan.map((i) => { b.extend(letak(i)); return penanda(i, () => (location.href = `iklan.html?id=${i.id}`)).addTo(peta); });
    peta.fitBounds(b, { padding: { top: 70, bottom: 50, left: 60, right: 60 }, maxZoom: 13.5, duration: terbang && !tenang ? 1000 : 0 });
  }
  pilih(new URLSearchParams(location.search).get("id"));
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); peta = buatPeta($("#peta-agen"), { scrollZoom: false }); if (!peta) return; peta.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right"); tandai(false); }, { rootMargin: "300px" }).observe($("#peta-agen"));
})();
