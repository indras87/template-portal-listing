/* Pemeriksaan mandiri: node js/cek.js. Jalankan setelah mengubah data atau halaman. */
const fs = require("fs"), path = require("path"), assert = require("assert"), akar = path.join(__dirname, ".."), baca = (f) => fs.readFileSync(path.join(akar, f), "utf8");
const D = new Function(baca("js/data.js") + baca("js/data-agen.js") + "; return { AGEN, PORTAL, WILAYAH, TIPE, IKLAN, SURAT, aktif, letak, perMeter, tengah, pembanding, cicilan, didalamArea, cari, nilaiHarga };")();

/* data */
assert.equal(new Set(D.IKLAN.map((i) => i.id)).size, D.IKLAN.length, "id iklan ganda");
for (const i of D.IKLAN) {
  const s = `iklan ${i.id}: `;
  assert(D.WILAYAH[i.w], s + "wilayah tidak dikenal"); assert(D.TIPE[i.tipe], s + "tipe tidak dikenal"); assert(["jual", "sewa"].includes(i.t), s + "t harus jual atau sewa"); assert(D.SURAT[i.surat], s + "surat tidak dikenal"); assert(i.harga > 0 && i.dicek >= 0, s + "harga atau dicek salah");
  assert(i.t === "jual" ? !i.per : ["bulan", "tahun"].includes(i.per), s + "per hanya untuk sewa: bulan atau tahun"); assert(i.tipe === "tanah" ? i.tanah > 0 : i.bangunan > 0, s + "luas kosong"); if (i.tipe !== "apartemen") assert(i.lebar > 0 && i.panjang > 0, s + "lebar dan panjang tanah wajib"); if (i.tipe === "apartemen") assert(i.unitLantai <= i.lantai, s + "unitLantai melebihi gedung"); if (i.tipe === "kos") assert(i.kamar > 0, s + "kamar wajib");
  if (i.lebar && i.tanah) assert(Math.abs(i.lebar * i.panjang / i.tanah - 1) < 0.12, s + `tanah ${i.tanah} tidak cocok dengan ${i.lebar} x ${i.panjang}`);
  for (const f of i.foto) assert(fs.existsSync(path.join(akar, "foto", f + ".webp")), s + `foto/${f}.webp tidak ada`);
}
for (const a of D.AGEN) for (const id of a.iklan) { const i = D.IKLAN.find((x) => x.id === id); assert(i, `agen ${a.id}: iklan ${id} tidak ada`); assert(!i.pemilik, `agen ${a.id}: iklan ${id} dipasang pemiliknya sendiri`); }
for (const i of D.IKLAN) if (!i.pemilik) assert.equal(D.AGEN.filter((a) => a.iklan.includes(i.id)).length, 1, `iklan ${i.id}: harus dipegang tepat satu agen di js/data-agen.js`);
/* hitungan */
assert(Math.abs(D.cicilan(1e9, { uangMuka: 20, tenor: 20, bunga: 8 }) - 6691520) < 5, "rumus cicilan"); assert.equal(D.cicilan(120e6, { uangMuka: 0, tenor: 1, bunga: 0 }), 10e6); assert.equal(D.tengah([3, 1, 2, 10]), 2.5);
const kotak = [[0, 0], [10, 0], [10, 10], [0, 10]]; assert(D.didalamArea([5, 5], kotak) && !D.didalamArea([15, 5], kotak));
/* penyaring */
const c = D.cari; assert(c({}).every(D.aktif), "iklan lewat batas masih tampil"); assert(c({ t: "sewa", maks: 2e6 }).every((i) => D.nilaiHarga(i) <= 2e6)); assert(c({ q: "antapani rumah" }).every((i) => i.w === "antapani" && i.tipe === "rumah") && c({ q: "antapani rumah" }).length); assert(c({ tipe: ["ruko"], t: "jual" }).every((i) => i.tipe === "ruko")); const m = c({ urut: "murah", t: "jual" }).map(D.nilaiHarga); assert.deepEqual(m, [...m].sort((a, b) => a - b)); assert.equal(c({ q: "tidakada" }).length, 0);
/* halaman */
const HAL = ["index.html", "cari.html", "iklan.html", "agen.html", "bandingkan.html", "panduan.html", "privasi.html", "404.html"], potong = (h, n) => h.match(new RegExp(`<!-- ${n} -->[\\s\\S]*?<!-- /${n} -->`))?.[0], isi = Object.fromEntries(HAL.map((h) => [h, baca(h)]));
for (const h of HAL) {
  for (const n of ["kepala", "kaki"]) assert.equal(potong(isi[h], n), potong(isi["cari.html"], n), `${h}: ${n} berbeda, jalankan node js/samakan.js`);
  for (const [, u] of isi[h].matchAll(/(?:href|src)="([^"]+)"/g)) { if (/^(https?:|data:|#)/.test(u)) continue; const [f, j] = u.split("#"), b = f.split("?")[0]; assert(fs.existsSync(path.join(akar, b)), `${h}: ${u} tidak ada`); if (j) assert(isi[b].includes(`id="${j}"`), `${h}: ${u} tidak punya tujuan`); }
}
for (const f of [...HAL, "css/style.css", "css/halaman.css", ...fs.readdirSync(path.join(akar, "js")).map((x) => "js/" + x)]) assert(!/[\u2013\u2014]/.test(baca(f)), `${f}: ada tanda pisah panjang`);
console.log(`Beres: ${D.IKLAN.length} iklan, ${HAL.length} halaman.${D.PORTAL.whatsapp ? "" : " Nomor WhatsApp belum diisi di js/data.js."}`);
