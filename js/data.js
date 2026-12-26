/* Semua iklan dan pengaturan portal. SEMUA DATA DI SINI CONTOH: harga, ukuran, dan letaknya tidak nyata.
   Halaman, peta, maket, dan hitungan membacanya dari sini. Setelah mengubah, jalankan: node js/cek.js */
const PORTAL = {
  nama: "Plang",
  whatsapp: "",                          // nomor pengelola, contoh "6281234567890". Kosong = WhatsApp terbuka tanpa tujuan
  kota: "Bandung",
  pusat: [107.618, -6.905],              // [bujur, lintang]
  batasHari: 30,                         // iklan yang tidak dicek ulang selama ini turun sendiri
  kpr: { uangMuka: 20, tenor: 20, bunga: 8 },   // persen, tahun, persen per tahun
};

/* Titik tengah tiap wilayah, [bujur, lintang] */
const WILAYAH = {
  dago:       { nama: "Dago",        titik: [107.6165, -6.8790] },
  setiabudi:  { nama: "Setiabudi",   titik: [107.5935, -6.8630] },
  sukajadi:   { nama: "Sukajadi",    titik: [107.5900, -6.8900] },
  riau:       { nama: "Riau",        titik: [107.6205, -6.9075] },
  antapani:   { nama: "Antapani",    titik: [107.6600, -6.9150] },
  arcamanik:  { nama: "Arcamanik",   titik: [107.6780, -6.9120] },
  buahbatu:   { nama: "Buahbatu",    titik: [107.6440, -6.9470] },
  gedebage:   { nama: "Gedebage",    titik: [107.6950, -6.9500] },
  kopo:       { nama: "Kopo",        titik: [107.5800, -6.9480] },
  cimahi:     { nama: "Cimahi",      titik: [107.5450, -6.8780] },
  lembang:    { nama: "Lembang",     titik: [107.6180, -6.8130] },
  jatinangor: { nama: "Jatinangor",  titik: [107.7700, -6.9300] },
};
const TIPE = { rumah: "Rumah", vila: "Vila", apartemen: "Apartemen", ruko: "Ruko", kos: "Kos", tanah: "Tanah" };
const TRANSAKSI = { jual: "Dijual", sewa: "Disewa" };

/* Iklan.
   harga    rupiah. Untuk sewa: harga per `per` ("bulan" atau "tahun")
   tanah, bangunan dalam m2. lebar, panjang tanah dalam meter
   dicek    berapa hari lalu pemilik memastikan iklannya masih berlaku. Dalam sistem sungguhan, hitung dari tanggal
   geser    letak dari titik tengah wilayah, [timur, utara] dalam meter. Sengaja kira-kira, alamat persis diberikan pemilik
   atap     pelana, limas, datar, miring. warna = cat dinding maket
   foto     nama berkas di folder foto. Kosong = maket yang tampil di depan */
const J = "jual", S = "sewa";
const IKLAN = [
  { id: "p101", t: J, tipe: "rumah", judul: "Rumah dua lantai dekat Taman Cikapayang", w: "dago", geser: [-300, -500], harga: 2850e6, tanah: 160, bangunan: 190, lebar: 10, panjang: 16, lantai: 2, kt: 4, km: 3, parkir: 2, listrik: 3500, surat: "SHM", hadap: "timur", dicek: 2, pemilik: true, atap: "pelana", warna: "#F2E3CF", foto: ["pradana"] },
  { id: "p102", t: J, tipe: "rumah", judul: "Rumah lama halaman luas di Dago atas", w: "dago", geser: [500, 1200], harga: 4200e6, tanah: 420, bangunan: 210, lebar: 18, panjang: 23, lantai: 1, kt: 4, km: 2, parkir: 3, listrik: 4400, surat: "SHM", hadap: "selatan", dicek: 19, pemilik: false, atap: "limas", warna: "#FFFFFF", foto: [] },
  { id: "p103", t: S, tipe: "apartemen", judul: "Studio lantai 18, jendela ke arah gunung", w: "dago", geser: [-700, -200], harga: 4200e3, per: "bulan", bangunan: 24, tanah: 0, lantai: 32, unitLantai: 18, kt: 1, km: 1, parkir: 0, listrik: 1300, surat: "PPJB", hadap: "utara", dicek: 1, pemilik: true, perabot: "Lengkap", warna: "#E9EEF0", foto: ["kamar"] },
  { id: "p104", t: S, tipe: "kos", judul: "Kos putri 10 menit jalan kaki ke ITB", w: "dago", geser: [-450, -900], harga: 1850e3, per: "bulan", tanah: 210, bangunan: 14, lebar: 14, panjang: 15, lantai: 3, kamar: 18, kt: 1, km: 1, parkir: 0, listrik: 900, surat: "SHM", hadap: "barat", dicek: 4, pemilik: true, perabot: "Lengkap", warna: "#F7C9C0", foto: [] },
  { id: "p105", t: J, tipe: "apartemen", judul: "Apartemen 2 kamar dekat Simpang Dago", w: "dago", geser: [250, -650], harga: 865e6, bangunan: 46, tanah: 0, lantai: 20, unitLantai: 7, kt: 2, km: 1, parkir: 1, listrik: 2200, surat: "SHMSRS", hadap: "timur", dicek: 11, pemilik: false, perabot: "Sebagian", warna: "#DCE6DF", foto: ["ruang-keluarga"] },

  { id: "p201", t: J, tipe: "rumah", judul: "Rumah minimalis di jalan buntu", w: "setiabudi", geser: [200, 400], harga: 1980e6, tanah: 128, bangunan: 145, lebar: 8, panjang: 16, lantai: 2, kt: 3, km: 3, parkir: 1, listrik: 2200, surat: "SHM", hadap: "utara", dicek: 3, pemilik: false, atap: "miring", warna: "#DDE3E6", foto: ["nirmala"] },
  { id: "p202", t: J, tipe: "tanah", judul: "Tanah siap bangun, sudah dipagar", w: "setiabudi", geser: [-900, 900], harga: 1450e6, tanah: 250, bangunan: 0, lebar: 12.5, panjang: 20, lantai: 0, surat: "SHM", hadap: "timur", dicek: 8, pemilik: true, foto: [] },
  { id: "p203", t: S, tipe: "rumah", judul: "Rumah sewa dekat kampus UPI", w: "setiabudi", geser: [-250, -300], harga: 65e6, per: "tahun", tanah: 140, bangunan: 110, lebar: 10, panjang: 14, lantai: 1, kt: 3, km: 2, parkir: 1, listrik: 2200, surat: "SHM", hadap: "selatan", dicek: 6, pemilik: true, perabot: "Kosong", atap: "pelana", warna: "#F6EBD2", foto: [] },

  { id: "p301", t: J, tipe: "ruko", judul: "Ruko tiga lantai di jalan utama", w: "sukajadi", geser: [100, 200], harga: 3600e6, tanah: 75, bangunan: 210, lebar: 5, panjang: 15, lantai: 3, km: 3, parkir: 2, listrik: 5500, surat: "HGB", hadap: "barat", dicek: 5, pemilik: false, warna: "#F4B942", foto: [] },
  { id: "p302", t: S, tipe: "apartemen", judul: "Dua kamar, satu gedung dengan mal", w: "sukajadi", geser: [500, -100], harga: 7800e3, per: "bulan", bangunan: 52, tanah: 0, lantai: 28, unitLantai: 23, kt: 2, km: 1, parkir: 1, listrik: 2200, surat: "SHMSRS", hadap: "selatan", dicek: 0, pemilik: false, perabot: "Lengkap", warna: "#E7E2D8", foto: ["ruang-keluarga", "kamar"] },
  { id: "p303", t: J, tipe: "rumah", judul: "Rumah hook dua muka", w: "sukajadi", geser: [-600, -500], harga: 2350e6, tanah: 150, bangunan: 180, lebar: 10, panjang: 15, lantai: 2, kt: 4, km: 3, parkir: 2, listrik: 3500, surat: "SHM", hadap: "barat", dicek: 14, pemilik: true, atap: "limas", warna: "#CFE0D4", foto: [] },
  { id: "p304", t: S, tipe: "ruko", judul: "Ruko dua lantai bekas kedai kopi", w: "sukajadi", geser: [-150, 700], harga: 120e6, per: "tahun", tanah: 60, bangunan: 110, lebar: 4.5, panjang: 13, lantai: 2, km: 2, parkir: 1, listrik: 4400, surat: "HGB", hadap: "timur", dicek: 9, pemilik: true, warna: "#7DB8A8", foto: [] },

  { id: "p401", t: J, tipe: "rumah", judul: "Rumah tua terawat dekat Jalan Riau", w: "riau", geser: [150, -200], harga: 7500e6, tanah: 380, bangunan: 300, lebar: 18, panjang: 21, lantai: 1, kt: 5, km: 3, parkir: 3, listrik: 5500, surat: "SHM", hadap: "utara", dicek: 12, pemilik: false, atap: "limas", warna: "#FBF7EE", foto: [] },
  { id: "p402", t: S, tipe: "ruko", judul: "Ruko empat lantai untuk kantor", w: "riau", geser: [-350, 250], harga: 285e6, per: "tahun", tanah: 90, bangunan: 320, lebar: 6, panjang: 15, lantai: 4, km: 4, parkir: 3, listrik: 11000, surat: "HGB", hadap: "selatan", dicek: 3, pemilik: false, warna: "#D8765B", foto: [] },
  { id: "p403", t: S, tipe: "kos", judul: "Kos campur dekat stasiun, parkir mobil", w: "riau", geser: [-700, -400], harga: 2400e3, per: "bulan", tanah: 260, bangunan: 18, lebar: 16, panjang: 16, lantai: 2, kamar: 12, kt: 1, km: 1, parkir: 1, listrik: 1300, surat: "SHM", hadap: "timur", dicek: 7, pemilik: false, perabot: "Lengkap", warna: "#BFD7E3", foto: ["kamar"] },

  { id: "p501", t: J, tipe: "rumah", judul: "Rumah siap huni dekat pasar Antapani", w: "antapani", geser: [-300, 200], harga: 1250e6, tanah: 105, bangunan: 110, lebar: 7, panjang: 15, lantai: 2, kt: 3, km: 2, parkir: 1, listrik: 2200, surat: "SHM", hadap: "selatan", dicek: 1, pemilik: true, atap: "pelana", warna: "#FFFFFF", foto: ["nirmala", "dapur"] },
  { id: "p502", t: J, tipe: "rumah", judul: "Rumah satu lantai, sisa tanah di belakang", w: "antapani", geser: [400, -350], harga: 980e6, tanah: 126, bangunan: 70, lebar: 9, panjang: 14, lantai: 1, kt: 2, km: 1, parkir: 1, listrik: 1300, surat: "SHM", hadap: "timur", dicek: 16, pemilik: true, atap: "pelana", warna: "#E8D9B8", foto: ["kirana"] },
  { id: "p503", t: J, tipe: "rumah", judul: "Rumah baru renovasi, dapur terbuka", w: "antapani", geser: [100, 600], harga: 1580e6, tanah: 120, bangunan: 150, lebar: 8, panjang: 15, lantai: 2, kt: 4, km: 3, parkir: 1, listrik: 2200, surat: "SHM", hadap: "utara", dicek: 5, pemilik: false, atap: "datar", warna: "#D9DEDA", foto: ["dapur"] },
  { id: "p504", t: S, tipe: "rumah", judul: "Rumah sewa untuk keluarga kecil", w: "antapani", geser: [-550, -500], harga: 38e6, per: "tahun", tanah: 90, bangunan: 60, lebar: 7.5, panjang: 12, lantai: 1, kt: 2, km: 1, parkir: 1, listrik: 1300, surat: "SHM", hadap: "barat", dicek: 10, pemilik: true, perabot: "Kosong", atap: "pelana", warna: "#CDE3DA", foto: [] },
  { id: "p505", t: J, tipe: "rumah", judul: "Rumah butuh renovasi, harga tanah saja", w: "antapani", geser: [650, 350], harga: 690e6, tanah: 112, bangunan: 80, lebar: 8, panjang: 14, lantai: 1, kt: 3, km: 1, parkir: 0, listrik: 900, surat: "AJB", hadap: "utara", dicek: 27, pemilik: true, atap: "pelana", warna: "#CFC7B4", foto: [] },

  { id: "p601", t: J, tipe: "rumah", judul: "Rumah di cluster satu gerbang", w: "arcamanik", geser: [-200, -300], harga: 1390e6, tanah: 120, bangunan: 120, lebar: 8, panjang: 15, lantai: 2, kt: 3, km: 2, parkir: 1, listrik: 2200, surat: "SHM", hadap: "timur", dicek: 2, pemilik: false, atap: "miring", warna: "#F0F0EA", foto: [] },
  { id: "p602", t: J, tipe: "rumah", judul: "Rumah dekat lapangan olahraga", w: "arcamanik", geser: [500, 300], harga: 1120e6, tanah: 108, bangunan: 90, lebar: 9, panjang: 12, lantai: 1, kt: 3, km: 2, parkir: 1, listrik: 1300, surat: "SHM", hadap: "selatan", dicek: 13, pemilik: true, atap: "limas", warna: "#EBC9A4", foto: [] },
  { id: "p603", t: J, tipe: "tanah", judul: "Kavling sudut 200 meter persegi", w: "arcamanik", geser: [800, -500], harga: 1300e6, tanah: 200, bangunan: 0, lebar: 10, panjang: 20, lantai: 0, surat: "SHM", hadap: "barat", dicek: 21, pemilik: false, foto: [] },

  { id: "p701", t: J, tipe: "rumah", judul: "Rumah tiga lantai dengan ruang jemur", w: "buahbatu", geser: [-250, 150], harga: 1650e6, tanah: 90, bangunan: 180, lebar: 6, panjang: 15, lantai: 3, kt: 5, km: 4, parkir: 1, listrik: 3500, surat: "SHM", hadap: "selatan", dicek: 6, pemilik: false, atap: "datar", warna: "#F5D9A8", foto: [] },
  { id: "p702", t: S, tipe: "kos", judul: "Kos karyawan dekat gerbang tol", w: "buahbatu", geser: [450, -350], harga: 1300e3, per: "bulan", tanah: 180, bangunan: 12, lebar: 12, panjang: 15, lantai: 2, kamar: 14, kt: 1, km: 1, parkir: 0, listrik: 900, surat: "SHM", hadap: "timur", dicek: 2, pemilik: true, perabot: "Sebagian", warna: "#F3E08C", foto: [] },
  { id: "p703", t: S, tipe: "apartemen", judul: "Studio dekat kampus Telkom", w: "buahbatu", geser: [200, -900], harga: 2600e3, per: "bulan", bangunan: 21, tanah: 0, lantai: 16, unitLantai: 5, kt: 1, km: 1, parkir: 0, listrik: 1300, surat: "SHMSRS", hadap: "barat", dicek: 15, pemilik: true, perabot: "Lengkap", warna: "#D7E2EA", foto: [] },
  { id: "p704", t: J, tipe: "ruko", judul: "Ruko dua lantai di mulut perumahan", w: "buahbatu", geser: [-700, -150], harga: 1750e6, tanah: 64, bangunan: 120, lebar: 4.5, panjang: 14, lantai: 2, km: 2, parkir: 2, listrik: 3500, surat: "HGB", hadap: "utara", dicek: 24, pemilik: true, warna: "#9CC9E0", foto: [] },

  { id: "p801", t: J, tipe: "rumah", judul: "Rumah baru dekat stadion", w: "gedebage", geser: [-300, -200], harga: 890e6, tanah: 72, bangunan: 65, lebar: 6, panjang: 12, lantai: 2, kt: 2, km: 2, parkir: 1, listrik: 1300, surat: "HGB", hadap: "utara", dicek: 0, pemilik: false, atap: "miring", warna: "#FFFFFF", foto: ["nirmala"] },
  { id: "p802", t: J, tipe: "rumah", judul: "Rumah dekat stasiun kereta cepat", w: "gedebage", geser: [600, 400], harga: 1050e6, tanah: 98, bangunan: 85, lebar: 7, panjang: 14, lantai: 2, kt: 3, km: 2, parkir: 1, listrik: 2200, surat: "SHM", hadap: "timur", dicek: 9, pemilik: true, atap: "pelana", warna: "#E2EBD9", foto: [] },
  { id: "p803", t: J, tipe: "tanah", judul: "Tanah pinggir jalan untuk gudang", w: "gedebage", geser: [200, -700], harga: 3900e6, tanah: 750, bangunan: 0, lebar: 25, panjang: 30, lantai: 0, surat: "SHM", hadap: "selatan", dicek: 18, pemilik: false, foto: [] },

  { id: "p901", t: J, tipe: "rumah", judul: "Rumah dekat gerbang tol Kopo", w: "kopo", geser: [-200, 100], harga: 780e6, tanah: 90, bangunan: 75, lebar: 6, panjang: 15, lantai: 1, kt: 3, km: 1, parkir: 1, listrik: 1300, surat: "SHM", hadap: "barat", dicek: 4, pemilik: true, atap: "pelana", warna: "#F9D7B9", foto: ["kirana"] },
  { id: "p902", t: J, tipe: "rumah", judul: "Rumah dua lantai, garasi tertutup", w: "kopo", geser: [450, -400], harga: 1100e6, tanah: 100, bangunan: 130, lebar: 8, panjang: 12.5, lantai: 2, kt: 4, km: 2, parkir: 1, listrik: 2200, surat: "SHM", hadap: "selatan", dicek: 20, pemilik: false, atap: "limas", warna: "#D6CFE0", foto: [] },
  { id: "p903", t: S, tipe: "ruko", judul: "Ruko tiga lantai dekat sentra kain", w: "kopo", geser: [-600, -300], harga: 95e6, per: "tahun", tanah: 70, bangunan: 190, lebar: 5, panjang: 14, lantai: 3, km: 3, parkir: 1, listrik: 5500, surat: "HGB", hadap: "timur", dicek: 12, pemilik: false, warna: "#E98D74", foto: [] },

  { id: "p1001", t: J, tipe: "rumah", judul: "Rumah mungil dekat stasiun Cimahi", w: "cimahi", geser: [200, 100], harga: 560e6, tanah: 72, bangunan: 48, lebar: 6, panjang: 12, lantai: 1, kt: 2, km: 1, parkir: 1, listrik: 1300, surat: "SHM", hadap: "utara", dicek: 3, pemilik: true, atap: "pelana", warna: "#F4F1E6", foto: ["kirana"] },
  { id: "p1002", t: J, tipe: "rumah", judul: "Rumah dua lantai di jalan lebar", w: "cimahi", geser: [-500, 350], harga: 925e6, tanah: 110, bangunan: 120, lebar: 8, panjang: 14, lantai: 2, kt: 3, km: 2, parkir: 2, listrik: 2200, surat: "SHM", hadap: "timur", dicek: 7, pemilik: false, atap: "pelana", warna: "#C9DDE6", foto: [] },
  { id: "p1003", t: S, tipe: "kos", judul: "Kos putra dekat kampus Unjani", w: "cimahi", geser: [350, -600], harga: 950e3, per: "bulan", tanah: 150, bangunan: 10, lebar: 10, panjang: 15, lantai: 2, kamar: 10, kt: 1, km: 1, parkir: 0, listrik: 900, surat: "SHM", hadap: "selatan", dicek: 5, pemilik: true, perabot: "Sebagian", warna: "#CDE6B8", foto: [] },

  { id: "p1101", t: J, tipe: "vila", judul: "Vila kolam renang menghadap lembah", w: "lembang", geser: [600, -300], harga: 5200e6, tanah: 620, bangunan: 280, lebar: 22, panjang: 28, lantai: 2, kt: 5, km: 5, parkir: 4, listrik: 7700, surat: "SHM", hadap: "selatan", dicek: 6, pemilik: false, perabot: "Lengkap", atap: "miring", warna: "#FFFFFF", foto: ["survei-rumah", "ruang-keluarga"] },
  { id: "p1102", t: J, tipe: "tanah", judul: "Kebun datar dengan mata air", w: "lembang", geser: [-900, 500], harga: 1700e6, tanah: 1000, bangunan: 0, lebar: 28, panjang: 36, lantai: 0, surat: "Girik", hadap: "timur", dicek: 26, pemilik: true, foto: [] },
  { id: "p1103", t: S, tipe: "vila", judul: "Vila kayu untuk disewa tahunan", w: "lembang", geser: [200, 900], harga: 110e6, per: "tahun", tanah: 350, bangunan: 120, lebar: 17, panjang: 21, lantai: 1, kt: 3, km: 2, parkir: 2, listrik: 3500, surat: "SHM", hadap: "barat", dicek: 8, pemilik: true, perabot: "Lengkap", atap: "pelana", warna: "#B9855A", foto: [] },

  { id: "p1201", t: S, tipe: "kos", judul: "Kos dekat gerbang Unpad, dapur bersama", w: "jatinangor", geser: [-200, 150], harga: 1100e3, per: "bulan", tanah: 200, bangunan: 12, lebar: 14, panjang: 14, lantai: 3, kamar: 24, kt: 1, km: 1, parkir: 0, listrik: 900, surat: "SHM", hadap: "timur", dicek: 1, pemilik: true, perabot: "Lengkap", warna: "#F2B8A8", foto: [] },
  { id: "p1202", t: J, tipe: "apartemen", judul: "Studio untuk mahasiswa, masih disewa", w: "jatinangor", geser: [350, -250], harga: 295e6, bangunan: 20, tanah: 0, lantai: 14, unitLantai: 9, kt: 1, km: 1, parkir: 0, listrik: 1300, surat: "PPJB", hadap: "selatan", dicek: 17, pemilik: true, perabot: "Lengkap", warna: "#E6D9EE", foto: [] },
  { id: "p1203", t: J, tipe: "rumah", judul: "Rumah dekat kampus, belum dicek ulang", w: "jatinangor", geser: [-600, -400], harga: 620e6, tanah: 95, bangunan: 70, lebar: 7, panjang: 13.5, lantai: 1, kt: 3, km: 1, parkir: 1, listrik: 1300, surat: "SHM", hadap: "utara", dicek: 41, pemilik: true, atap: "pelana", warna: "#DDD3C2", foto: [] },   // lewat 30 hari: contoh iklan yang turun sendiri
];

/* Arti surat, dan yang perlu ditanyakan. Dipakai di halaman iklan */
const SURAT = {
  SHM: "Sertifikat Hak Milik. Tanpa batas waktu.",
  HGB: "Hak Guna Bangunan. Ada masa berlakunya, tanyakan sisa tahunnya.",
  SHMSRS: "Sertifikat Hak Milik atas Satuan Rumah Susun, surat untuk unit apartemen.",
  PPJB: "Perjanjian pengikatan. Sertifikatnya belum atas nama pembeli, tanyakan kapan dipecah.",
  AJB: "Akta jual beli, belum bersertifikat. Tanyakan alasannya dan biaya mengurusnya.",
  Girik: "Bukti pajak lama, bukan bukti kepemilikan. Periksa ke kantor pertanahan sebelum membayar.",
};

/* ---------- Hitungan ---------- */
const aktif = (i) => i.dicek <= PORTAL.batasHari;
const letak = (i) => { const [b, l] = WILAYAH[i.w].titik, [x, y] = i.geser; return [b + x / (111320 * Math.cos((l * Math.PI) / 180)), l + y / 110574]; };
const perTahun = (i) => (i.per === "bulan" ? i.harga * 12 : i.harga);
/* Harga per m2: tanah untuk tanah, bangunan untuk lainnya */
const perMeter = (i) => (i.t === "jual" ? i.harga : perTahun(i)) / (i.tipe === "tanah" ? i.tanah : i.bangunan);
const tengah = (n) => { const a = [...n].sort((x, y) => x - y), m = a.length >> 1; return a.length ? (a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2) : 0; };
/* Pembanding: tipe dan transaksi yang sama. Di wilayah yang sama bila ada 3 atau lebih, kalau tidak di seluruh kota */
function pembanding(i) {
  const sama = IKLAN.filter((k) => aktif(k) && k.t === i.t && k.tipe === i.tipe), dekat = sama.filter((k) => k.w === i.w), pakai = dekat.length >= 3 ? dekat : sama;
  const median = tengah(pakai.map(perMeter));
  return { daftar: pakai, median, selisih: perMeter(i) / median - 1, tempat: dekat.length >= 3 ? WILAYAH[i.w].nama : PORTAL.kota };
}
function cicilan(harga, { uangMuka, tenor, bunga } = PORTAL.kpr) {
  const p = harga * (1 - uangMuka / 100), n = tenor * 12, b = bunga / 1200;
  return b ? (p * b) / (1 - (1 + b) ** -n) : p / n;
}
/* Titik di dalam poligon, untuk "gambar area" di peta */
const didalamArea = ([x, y], area) => area.reduce((d, [x1, y1], k) => { const [x2, y2] = area[(k + 1) % area.length]; return y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !d : d; }, false);

/* Satu penyaring dipakai halaman pencarian, beranda, dan js/cek.js. Nilai kosong = tidak disaring */
function cari(f) {
  const kata = (f.q ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const cocok = IKLAN.filter((i) => aktif(i) && (!f.t || i.t === f.t) && (!f.tipe?.length || f.tipe.includes(i.tipe)) && (!f.w || i.w === f.w)
    && (!f.min || nilaiHarga(i) >= f.min) && (!f.maks || nilaiHarga(i) <= f.maks) && (!f.kt || (i.kt ?? 0) >= f.kt) && (!f.luas || Math.max(i.bangunan, i.tipe === "tanah" ? i.tanah : 0) >= f.luas)
    && (!f.pemilik || i.pemilik) && (!f.shm || i.surat === "SHM") && (!f.baru || i.dicek <= 7) && (!f.area?.length || didalamArea(letak(i), f.area)) && (!f.id || f.id.includes(i.id))
    && kata.every((k) => `${i.judul} ${WILAYAH[i.w].nama} ${TIPE[i.tipe]} ${TRANSAKSI[i.t]}`.toLowerCase().includes(k)));
  const urut = { murah: (a, b) => nilaiHarga(a) - nilaiHarga(b), mahal: (a, b) => nilaiHarga(b) - nilaiHarga(a), luas: (a, b) => b.bangunan + b.tanah - a.bangunan - a.tanah, meter: (a, b) => perMeter(a) - perMeter(b) };
  return cocok.sort(urut[f.urut] ?? ((a, b) => a.dicek - b.dicek));
}
/* Harga untuk penyaring: jual = harga, sewa = per bulan, supaya kos dan rumah tahunan bisa dibandingkan */
const nilaiHarga = (i) => (i.t === "jual" ? i.harga : perTahun(i) / 12);
