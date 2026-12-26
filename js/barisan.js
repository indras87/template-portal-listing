/* Menggambar beberapa maket berdiri di garis tanah yang sama.
   rata 0 = tiap maket memenuhi kotaknya, 1 = skala sungguhan (jarak kamera sama untuk semua). */
const Barisan = (() => {
  const jarakPas = new Map(), TV = Math.tan(Math.PI / 18);   // setengah sudut pandang kamera di js/maket.js, 20 derajat
  function pas(kanvas, i, tinggi) {
    const kunci = [i.id, (kanvas.clientWidth / kanvas.clientHeight).toFixed(2), tinggi].join();
    if (!jarakPas.has(kunci)) { const s = Maket.gambar(kanvas, i, { tinggi }), m = Maket.bangun(i); jarakPas.set(kunci, (kanvas.clientHeight / 2 / TV / s - (m.atas + m.bawah) / 2) / Math.sin(tinggi)); }
    return jarakPas.get(kunci);
  }
  function gambar(daftar, { sudut = Maket.SUDUT, tinggi = 0.3, rata = 1, dasar = 0.96 } = {}) {
    const siap = daftar.filter((d) => d.kanvas.clientWidth); if (!siap.length) return;
    const j = siap.map((d) => pas(d.kanvas, d.i, tinggi)), jauh = Math.max(...j);
    siap.forEach((d, k) => { Maket.gambar(d.kanvas, d.i, { sudut: d.sudut ?? sudut, tinggi, dekat: (j[k] / jauh) ** rata }); d.kanvas.style.transform = `translateY(${((dasar - Maket.alas(d.i)) * 100).toFixed(2)}%)`; });
  }
  return { gambar };
})();
