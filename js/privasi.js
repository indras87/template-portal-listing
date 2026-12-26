/* Menunjukkan apa yang benar-benar tersimpan dan server yang benar-benar dihubungi, supaya kebijakannya bisa diperiksa sendiri */
(() => {
  const kunciMaket = () => { try { return Object.keys(sessionStorage).filter((k) => k.startsWith("maket-")); } catch { return []; } };
  const tulis = () => { $("#n-banding").textContent = Banding.isi.length; $("#n-simpan").textContent = Simpan.isi.size; $("#n-maket").textContent = kunciMaket().length; $("#hapus-data").disabled = !(Simpan.isi.size + Banding.isi.length + kunciMaket().length); };
  $("#hapus-data").addEventListener("click", () => { Simpan.isi.clear(); Banding.isi = []; try { sessionStorage.removeItem("plang-banding"); localStorage.removeItem("plang-simpan"); kunciMaket().forEach((k) => sessionStorage.removeItem(k)); } catch { /* penyimpanan dimatikan */ } Simpan.tulis(); tulis(); $("#ket-hapus").textContent = "Sudah dihapus dari perangkat ini."; });
  const NAMA = { "fonts.googleapis.com": "Google Fonts", "fonts.gstatic.com": "Google Fonts", "cdn.jsdelivr.net": "jsDelivr", "tiles.openfreemap.org": "OpenFreeMap" }, ada = new Set();
  const catat = (n) => n.forEach((e) => { if (!/^https?:/.test(e.name)) return; const h = new URL(e.name).hostname; if (ada.has(h)) return; ada.add(h); $("#server").insertAdjacentHTML("beforeend", `<li>${aman(h)}<span>${h === location.hostname ? "Plang" : NAMA[h] ?? "Lainnya"}</span></li>`); });
  if (/^http/.test(location.protocol)) catat([{ name: location.href }]); new PerformanceObserver((l) => catat(l.getEntries())).observe({ type: "resource", buffered: true });
  tulis();
})();
