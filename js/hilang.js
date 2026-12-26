/* 404: papan yang tinggal bergantung di satu paku. Bisa ditarik, lalu berayun sampai diam. */
(() => {
  const papan = $("#papan-hilang"), DIAM = 0.34, tanah = { id: "hilang", t: "jual", tipe: "tanah", lebar: 14, panjang: 16, tanah: 224, bangunan: 0, lantai: 0 };
  Maket.pasang($("#maket-hilang"), tanah, $("#tiang-hilang"));
  let s = DIAM, v = 0, raf = 0, dulu = 0, tarik = null;
  const tulis = () => (papan.style.transform = `rotate(${s.toFixed(4)}rad)`); tulis(); if (tenang) return;
  const maju = (t) => { const dt = Math.min(0.033, (t - dulu) / 1000 || 0.016); dulu = t; v += (-26 * Math.sin(s - DIAM) - 1.1 * v) * dt; s += v * dt; if (s > 1.75 || s < -0.3) { s = s > 0 ? 1.75 : -0.3; v *= -0.35; } tulis(); raf = Math.abs(v) + Math.abs(s - DIAM) > 0.004 ? requestAnimationFrame(maju) : 0; };
  const jalan = () => { dulu = performance.now(); raf ||= requestAnimationFrame(maju); };
  const paku = () => { const k = papan.offsetParent.getBoundingClientRect(); return [k.left + papan.offsetLeft + papan.offsetWidth * 0.04, k.top + papan.offsetTop + papan.offsetHeight * 0.08]; };
  const arah = (e) => { const [x, y] = paku(); return Math.atan2(e.clientY - y, e.clientX - x); };
  papan.addEventListener("pointerdown", (e) => { tarik = arah(e) - s; papan.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); raf = 0; });
  papan.addEventListener("pointermove", (e) => { if (tarik === null) return; const baru = Math.min(1.7, Math.max(-0.25, arah(e) - tarik)); v = Math.max(-5, Math.min(5, (baru - s) * 30)); s = baru; tulis(); });
  for (const n of ["pointerup", "pointercancel"]) papan.addEventListener(n, () => { if (tarik === null) return; tarik = null; jalan(); });
  s = 0; jalan();   // paku kanan baru saja lepas
})();
