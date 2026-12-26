/* Menyalin menu dan kaki dari cari.html ke semua halaman lain. Ubah di cari.html, lalu jalankan: node js/samakan.js */
const fs = require("fs"), path = require("path"), akar = path.join(__dirname, ".."), baca = (f) => fs.readFileSync(path.join(akar, f), "utf8");
const pola = (n) => new RegExp(`<!-- ${n} -->[\\s\\S]*?<!-- /${n} -->`), sumber = baca("cari.html");
for (const f of ["index.html", "iklan.html", "agen.html", "bandingkan.html", "panduan.html", "privasi.html", "404.html"]) {
  let h = baca(f); for (const n of ["kepala", "kaki"]) { if (!pola(n).test(h)) throw Error(`${f}: penanda ${n} tidak ada`); h = h.replace(pola(n), () => sumber.match(pola(n))[0]); }
  fs.writeFileSync(path.join(akar, f), h); console.log("disamakan:", f);
}
