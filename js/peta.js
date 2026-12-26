/* Peta: MapLibre dengan ubin gratis OpenFreeMap (data OpenStreetMap). Warnanya mengikuti css/style.css, jadi peta terasa bagian dari halaman.
   Atribusi di pojok peta wajib tetap ada. */
function gayaPeta() {
  const css = warna, s = { source: "peta" };
  const jalan = (id, kelas, lebar, warna, min = 0) => ({ id, type: "line", ...s, "source-layer": "transportation", minzoom: min, filter: ["in", ["get", "class"], ["literal", kelas]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": warna, "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 10, lebar * 0.35, 14, lebar * 1.6, 18, lebar * 9] } });
  const teks = (id, lapis, isi) => ({ id, type: "symbol", ...s, "source-layer": lapis, ...isi, paint: { "text-color": css("--redup"), "text-halo-color": css("--kabut"), "text-halo-width": 1.6 } });
  return {
    version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: { peta: { type: "vector", url: "https://tiles.openfreemap.org/planet" } },
    layers: [
      { id: "dasar", type: "background", paint: { "background-color": css("--kabut") } },
      { id: "kota", type: "fill", ...s, "source-layer": "landuse", filter: ["in", ["get", "class"], ["literal", ["residential", "commercial", "industrial", "retail"]]], paint: { "fill-color": css("--kabut-tua"), "fill-opacity": 0.55 } },
      { id: "hijau", type: "fill", ...s, "source-layer": "landcover", filter: ["in", ["get", "class"], ["literal", ["wood", "grass", "farmland"]]], paint: { "fill-color": "#BFE0BE", "fill-opacity": 0.5 } },
      { id: "taman", type: "fill", ...s, "source-layer": "park", paint: { "fill-color": "#A9D6AC", "fill-opacity": 0.5 } },
      { id: "air", type: "fill", ...s, "source-layer": "water", paint: { "fill-color": "#9FD6E6" } },
      { id: "sungai", type: "line", ...s, "source-layer": "waterway", paint: { "line-color": "#9FD6E6", "line-width": 1.6 } },
      jalan("kecil", ["minor", "service", "track"], 0.8, css("--putih"), 12.5), jalan("sedang", ["tertiary", "secondary"], 1.7, css("--putih")), jalan("besar", ["primary", "trunk"], 2.3, "#C6D6CD"), jalan("tol", ["motorway"], 2.6, "#93B1A5"),
      { id: "rel", type: "line", ...s, "source-layer": "transportation", filter: ["==", ["get", "class"], "rail"], paint: { "line-color": "#8AA099", "line-width": 1.2, "line-dasharray": [4, 3] } },
      { id: "gedung-datar", type: "fill", ...s, "source-layer": "building", minzoom: 13.3, maxzoom: 15, paint: { "fill-color": "#CBD9D1" } },
      { id: "gedung", type: "fill-extrusion", ...s, "source-layer": "building", minzoom: 15, paint: { "fill-extrusion-color": "#D3DED7", "fill-extrusion-height": ["coalesce", ["get", "render_height"], 5], "fill-extrusion-opacity": 0.85 } },
      teks("nama-jalan", "transportation_name", { minzoom: 13.5, layout: { "symbol-placement": "line", "text-field": ["coalesce", ["get", "name"], ""], "text-font": ["Noto Sans Regular"], "text-size": 11 } }),
      teks("nama-tempat", "place", { filter: ["in", ["get", "class"], ["literal", ["suburb", "town", "village", "neighbourhood", "city"]]], layout: { "text-field": ["coalesce", ["get", "name"], ""], "text-font": ["Noto Sans Bold"], "text-size": ["interpolate", ["linear"], ["zoom"], 10, 11, 15, 15], "text-max-width": 7 } }),
    ],
  };
}
function buatPeta(wadah, opsi = {}, atribusi = "bottom-right") {
  if (!window.maplibregl) { wadah.classList.add("tanpa-peta"); wadah.insertAdjacentHTML("beforeend", `<p class="peta-gagal">Peta tidak bisa dimuat. Daftar iklan tetap bisa dipakai.</p>`); return null; }
  const peta = new maplibregl.Map({ container: wadah, style: gayaPeta(), center: PORTAL.pusat, zoom: 11.6, minZoom: 9, maxZoom: 16.5, attributionControl: false, ...opsi });
  peta.addControl(new maplibregl.AttributionControl({ compact: true }), atribusi);
  if (wadah.clientWidth < 500) setTimeout(() => $(".maplibregl-ctrl-attrib", wadah)?.classList.remove("maplibregl-compact-show"), 5000);   // di layar kecil atribusi menyusut jadi tombol i
  peta.on("error", (e) => console.warn("Peta:", e.error?.message ?? e));
  return peta;
}
/* Pola arsiran untuk area di peta, setara --arsir di css/style.css */
function polaArsir(peta, nama, warnaGaris) {
  const n = 16, c = Object.assign(document.createElement("canvas"), { width: n, height: n }).getContext("2d"); c.strokeStyle = warnaGaris; c.lineWidth = 3; for (const g of [-n, 0, n]) { c.beginPath(); c.moveTo(g - 2, n + 2); c.lineTo(g + n + 2, -2); c.stroke(); }
  peta.addImage(nama, c.getImageData(0, 0, n, n), { pixelRatio: 2 });
}
/* Plang harga sebagai penanda */
function penanda(i, saatKlik) {
  const el = document.createElement("button"); el.type = "button"; el.className = `plang-peta ${i.t}`; el.style.cssText = pudarGaya(i); el.dataset.id = i.id;
  el.innerHTML = `<span>${hargaTeks(i).replace(/^Rp\s/, "")}</span>`; el.setAttribute("aria-label", `${i.judul}, ${hargaTeks(i)}`);
  el.addEventListener("click", (e) => { e.stopPropagation(); saatKlik(i); });
  return new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat(letak(i));
}
