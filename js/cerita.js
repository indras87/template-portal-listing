/* Scroll storytelling di beranda: perjalanan satu iklan, dari tanah kosong sampai dicek ulang.
   Perlu GSAP ScrollTrigger. Tanpa itu, atau saat pengunjung meminta gerak dikurangi, ceritanya tampil utuh sebagai daftar. */
(() => {
  const akar = document.documentElement, cerita = $("#jujur"), panel = $("#adegan"), kanvas = $("#maket-cerita"), i = IKLAN.find((k) => k.id === "p303") ?? IKLAN[0];
  const hidup = !tenang && !!window.ScrollTrigger; akar.classList.toggle("cerita-hidup", hidup);
  $$("[data-harga-cerita]").forEach((e) => (e.textContent = hargaTeks(i)));
  if (!hidup) { Maket.pasang(kanvas, i); return; }

  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (window.Lenis) { lenis = new Lenis({ lerp: 0.115, anchors: { offset: 12 } }); lenis.on("scroll", (l) => { ScrollTrigger.update(); if (Math.abs(l.velocity) > 1) dispatchEvent(new CustomEvent("plang:geser", { detail: l.velocity })); }); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const keY = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: "smooth" }));

  /* ---------- Cerita ----------
     u berjalan 0 sampai 6. Tiap baris di bawah menyebut kapan suatu gerak mulai dan selesai. */
  const BATAS = [0, 0.85, 1.95, 2.95, 4.25, 5], babak = $$("#babak > li"), tombol = $$("#babak-nav button"), papan = $("#papan"), baru = $("#papan-baru"), gantung = $("#gantung-papan"), [tiang, lengan] = $$("#adegan > i"), hariEl = $("#hari-cerita"), [ux, uy] = $$(".ukur", panel);
  const rentang = (u, a, b) => Math.min(1, Math.max(0, (u - a) / (b - a))), halus = (t) => t * t * (3 - 2 * t), campur = (a, b, t) => a + (b - a) * t;
  const ayun = (t) => Math.exp(-3.4 * t) * Math.cos(t * 13);            // t 0..1, mulai 1 lalu mereda
  let u = 0, kini = -1, siap = false, tambahan = 0, tarik = null, hariKini = -1;
  $$("b", ux).forEach((b) => (b.textContent = `${angka(i.lebar, 1)} m`)); $$("b", uy).forEach((b) => (b.textContent = `${angka(i.panjang, 1)} m`));

  function tulis() {
    let n = 0; BATAS.forEach((b, k) => { if (u >= b) n = k; });
    if (n !== kini) { kini = n; babak.forEach((l, k) => { l.classList.toggle("kini", k === n); l.classList.toggle("lewat", k < n); }); tombol.forEach((t, k) => (k === n ? t.setAttribute("aria-current", "step") : t.removeAttribute("aria-current"))); }
    tombol.forEach((t, k) => t.style.setProperty("--isi", `${((1 - rentang(u, BATAS[k], BATAS[k + 1] ?? 6)) * 100).toFixed(1)}%`));
    /* tiang tumbuh, papan jatuh ke kaitnya lalu berayun */
    tiang.style.transform = `scaleY(${halus(rentang(u, 1.9, 2.2))})`; lengan.style.transform = `scaleX(${halus(rentang(u, 2.12, 2.4))})`;
    const pasang = rentang(u, 2.35, 2.95), lepas = rentang(u, 4.25, 4.75), kait = halus(rentang(u, 5, 5.18)), miring = (lepas > 0 ? 14 * (1 - ayun(lepas)) : 0) * (1 - kait);
    gantung.style.opacity = pasang > 0 ? 1 : 0; gantung.style.transform = `translateY(${(-130 * (1 - rentang(pasang, 0, 0.22)) ** 2).toFixed(1)}%) rotate(${((pasang > 0.2 && pasang < 1 ? 7 * ayun((pasang - 0.2) / 0.8) : 0) + miring).toFixed(2)}deg)`;
    /* hari berganti: 30 hari dalam empat malam */
    const h = Math.round(rentang(u, 3.05, 4.35) * 30), cat = rentang(u, 5.15, 5.6), hari = cat >= 1 ? 0 : h, putaran = rentang(u, 3.05, 4.35), malam = putaran > 0 && putaran < 1 ? 0.5 - 0.5 * Math.cos(putaran * Math.PI * 8) : 0;
    papan.style.setProperty("--pudar", pudar({ dicek: h }).toFixed(3)); baru.style.clipPath = `inset(-4px ${((1 - cat) * 100).toFixed(1)}% -4px -4px)`; baru.style.visibility = cat > 0 ? "visible" : "hidden";
    if (hari !== hariKini) { hariKini = hari; hariEl.textContent = hari ? `Hari ke-${hari}` : "Hari ini"; } hariEl.classList.toggle("tampil", u > 2.6);
    panel.style.setProperty("--malam", malam.toFixed(3));
    /* maket: dari denah, miring, dirakit, lalu berputar pelan */
    if (!siap) return; const turun = halus(rentang(u, 0.6, 1.35)), s = Maket.gambar(kanvas, i, { tinggi: campur(1.5699, Maket.TINGGI, turun), sudut: (Maket.SUDUT + 0.5 * Math.sin(Math.max(0, u - 2) * 0.9) + tambahan) * turun, malam, rakit: rentang(u, 0.95, 1.95) });
    const denah = 1 - rentang(u, 0.55, 0.8); ux.style.opacity = uy.style.opacity = denah;
    if (denah > 0 && s) { const x = kanvas.offsetLeft + kanvas.clientWidth / 2, y = kanvas.offsetTop + kanvas.clientHeight / 2, w = i.lebar * s, p = i.panjang * s, luar = (Math.max(i.lebar, i.panjang) * 0.045 + 0.5) * s + 20, muncul = halus(rentang(u, 0, 0.4)) * 0.75 + 0.25; Object.assign(ux.style, { left: `${x - (w * muncul) / 2}px`, width: `${w * muncul}px`, top: `${y - p / 2 - luar}px` }); Object.assign(uy.style, { top: `${y - (p * muncul) / 2}px`, height: `${p * muncul}px`, left: `${x - w / 2 - luar}px` }); }
  }
  const jalur = ScrollTrigger.create({ trigger: cerita, start: "top 64px", end: "bottom bottom", onUpdate: (s) => { u = s.progress * 6; tulis(); } });
  tombol.forEach((t, k) => t.addEventListener("click", () => keY(jalur.start + ((BATAS[k] + 0.45) / 6) * (jalur.end - jalur.start))));
  kanvas.addEventListener("pointerdown", (e) => { if (u < 1.4) return; tarik = e.clientX; kanvas.setPointerCapture(e.pointerId); }); kanvas.addEventListener("pointermove", (e) => { if (tarik === null) return; tambahan -= (e.clientX - tarik) * 0.008; tarik = e.clientX; tulis(); }); for (const n of ["pointerup", "pointercancel"]) kanvas.addEventListener(n, () => (tarik = null));
  Maket.muat().then(() => { siap = true; tulis(); }).catch(() => kanvas.classList.add("tanpa")); new ResizeObserver(tulis).observe(kanvas); tulis();

  /* ---------- Section lain ikut scroll ---------- */
  /* anggaran naik sendiri saat section-nya masuk, sampai pengunjung memegang slidernya */
  const uang = $("#uang"); let dipegang = false; for (const n of ["pointerdown", "keydown"]) uang.addEventListener(n, () => (dipegang = true));
  ScrollTrigger.create({ trigger: ".uang", start: "top 70%", end: "top 64px", onUpdate: (s) => { if (dipegang) return; uang.value = 500 + 700 * s.progress; uang.dispatchEvent(new Event("input")); } });
  /* maket di "Pasang iklan" berputar mengikuti scroll */
  ScrollTrigger.create({ trigger: "#pasang", start: "top bottom", end: "bottom top", onUpdate: (s) => dispatchEvent(new CustomEvent("plang:putar", { detail: (0.5 - s.progress) * 1.5 })) });
  /* judul disapu seperti cat */
  const sapu = new IntersectionObserver((m) => m.forEach((e) => { if (e.isIntersecting) { $("h2", e.target).classList.add("tersapu"); sapu.unobserve(e.target); } }), { rootMargin: "0px 0px -42% 0px" }); $$(".layar").forEach((l) => { $("h2", l).classList.add("sapu"); sapu.observe(l); });   // yang diamati section-nya, karena judul yang masih terpotong dianggap tidak terlihat

  addEventListener("load", () => { ScrollTrigger.refresh(); const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (t) { const y = t.getBoundingClientRect().top + scrollY - 64; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); } });
})();
