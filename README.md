# Plang, template portal listing properti

Delapan halaman HTML, CSS, dan JS biasa. Tanpa build. Buka `index.html` langsung, atau taruh foldernya di hosting mana pun, termasuk GitHub Pages.

Contoh jadi: https://indras87.github.io/template-portal-listing/

**Semua iklan, harga, dan letak di sini contoh.** Nama "Plang" juga contoh.

| Halaman | Isi |
|---|---|
| `index.html` | Pencarian, cerita perjalanan satu iklan, luas rumah per anggaran, peta wilayah, iklan terbaru, pasang iklan |
| `cari.html` | Daftar dan peta yang saling terhubung, saringan, gambar area di peta, simpanan |
| `iklan.html?id=p101` | Maket 3D, foto, harga dibanding sekitarnya, denah, hitungan biaya, lokasi, daftar tanya |
| `agen.html?id=neneng` | Daftar agen, urut dari yang paling rajin mengecek, dan semua iklan yang dipegangnya |
| `bandingkan.html?id=p501,p701` | Sampai tiga iklan dengan skala yang sama. Diisi dari tombol Bandingkan di kartu, lalu dari simpanan |
| `panduan.html` | Iklan palsu, arti surat, biaya di luar harga, urutan membeli dan menyewa |
| `privasi.html` | Kebijakan privasi, plus isi penyimpanan di perangkat pengunjung |
| `404.html` | Halaman tidak ditemukan. GitHub Pages memakainya otomatis |

## Mengganti isi

1. **Iklan**: `IKLAN` di `js/data.js`. Satu baris satu iklan. Maket, kartu, plang di peta, dan hitungan langsung ikut.
2. **Nomor WhatsApp**: `PORTAL.whatsapp` di `js/data.js`. Selama kosong, tombolnya membuka WhatsApp tanpa tujuan.
3. **Kota dan wilayah**: `PORTAL.pusat` dan `WILAYAH` di `js/data.js`.
4. **Foto**: simpan `.webp` di `foto/`, tulis namanya tanpa akhiran di `foto: ["nama"]`.
5. **Warna dan huruf**: `:root` di `css/style.css`. Peta dan maket ikut membacanya. Tiga tempat lain yang memakai kode warna langsung: `theme-color` dan ikon tab di `<head>` tiap halaman, dan gambar pagar di `css/halaman.css`.
6. **Agen**: `AGEN` di `js/data-agen.js`. Iklan yang bukan dari pemilik harus dipegang tepat satu agen.
7. **Menu dan kaki**: ubah di `cari.html`, lalu `node js/samakan.js`.
8. **Isian yang masih kosong** ditandai oranye, misalnya [nama kantor] dan [email].

Setelah mengubah, jalankan `node js/cek.js`.

## Sebelum dipakai sungguhan

- Hapus pita contoh dan baris `robots` di tiap halaman. Keduanya bertanda `data-contoh`.
- Template ini tidak punya server. Akun pemilik, unggah foto, menyimpan iklan baru, dan cek ulang 30 hari perlu dibuatkan di belakangnya. Formulir "Pasang iklan" saat ini membuka WhatsApp.
- `dicek` di data adalah angka hari. Di sistem sungguhan, hitung dari tanggal terakhir pemilik mengecek.
- Tarif pajak dan honor di `panduan.html` berlaku untuk Kota Bandung dan diperiksa Desember 2026. Periksa lagi sebelum tayang. Rumusnya di `js/panduan.js`.
- `privasi.html` naskah contoh. Minta penasihat hukum memeriksanya.
- Untuk ribuan iklan, `cari()` di `js/data.js` perlu diganti pencarian di server.

## Yang dipakai

- Scroll storytelling di beranda: [GSAP](https://gsap.com) ScrollTrigger dan [Lenis](https://lenis.dev).
- Peta: [MapLibre GL JS](https://maplibre.org) dan ubin [OpenFreeMap](https://openfreemap.org), data OpenStreetMap. Gratis dan tanpa kunci. Tulisan sumber di pojok peta wajib tetap ada.
- Maket: [Three.js](https://threejs.org). Ikon: [Phosphor](https://phosphoricons.com). Huruf: Barlow, dari Google Fonts.
- Tanpa internet, daftar dan hitungan tetap jalan, tetapi maket, peta, dan ikon tidak tampil.
