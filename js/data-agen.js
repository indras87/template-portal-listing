/* Agen contoh. Nama dan iklannya tidak nyata. Dimuat setelah js/data.js.
   kantor, sertifikat   kosong = tampil sebagai [isian] supaya tidak lupa diganti
   iklan                id iklan yang dipegangnya. Tiap iklan yang bukan dari pemilik harus dipegang tepat satu agen (diperiksa js/cek.js) */
const AGEN = [
  { id: "dadan", nama: "Dadan Permana", whatsapp: "", kantor: "", sertifikat: "", iklan: ["p102", "p105", "p201", "p1101"] },
  { id: "neneng", nama: "Neneng Rohaeni", whatsapp: "", kantor: "", sertifikat: "", iklan: ["p301", "p302", "p401", "p402", "p403"] },
  { id: "yohanes", nama: "Yohanes Tan", whatsapp: "", kantor: "", sertifikat: "", iklan: ["p503", "p601", "p603", "p801", "p803"] },
  { id: "sri", nama: "Sri Wulandari", whatsapp: "", kantor: "", sertifikat: "", iklan: ["p701", "p902", "p903", "p1002"] },
];
const agenDari = (i) => AGEN.find((a) => a.iklan.includes(i.id));
const iklanAgen = (a) => IKLAN.filter((i) => aktif(i) && a.iklan.includes(i.id)).sort((p, q) => p.dicek - q.dicek);
const umurCek = (a) => { const n = iklanAgen(a); return n.length ? n.reduce((s, i) => s + i.dicek, 0) / n.length : 0; };
const wilayahAgen = (a) => [...new Set(iklanAgen(a).map((i) => WILAYAH[i.w].nama))];
