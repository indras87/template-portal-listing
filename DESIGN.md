# Arah desain Plang

Untuk siapa: pencari rumah, kos, dan ruko yang capek menghubungi iklan yang ternyata sudah terjual.
Dial: ENERGY 3, RHYTHM 3, MOTION 2.

## Ide

Papan "DIJUAL" di pagar rumah. Papan harga dipakai di kartu, peta, dan halaman iklan. Catnya memudar sesuai umur cek (`--pudar`), dan lewat 30 hari papannya jatuh.

## Warna

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--jual` | `#FF7F32` oranye | Dijual, kepala halaman, pegangan slider |
| `--sewa` | `#86CCF3` biru muda | Disewa |
| `--tinta` | `#1B2733` biru tua | Teks, garis, tombol utama |
| `--kabut`, `--putih` | `#EFF3F6`, `#FBFCFD` | Latar |

Oranye selalu berarti dijual dan biru muda selalu berarti disewa. Di atas keduanya teks selalu `--tinta`, bukan putih. Selalu ada kata yang menyertainya. Satu tema terang, karena papan jalan memang benda siang hari.

## Huruf

Barlow Condensed tebal untuk judul dan harga, Barlow untuk teks. Barlow dirancang dari pelat nomor dan rambu jalan.

## Bentuk

Sudut 6px di mana pun, 4px untuk papan harga. Dua titik paku hanya di papan. Garis tepi tinta menandai benda yang bisa disentuh atau dibaca sebagai papan. Tanpa bayangan.

## Arsiran garis

Diambil dari gambar potongan arsitek, dengan arti yang tetap: tanah di bawah garis tanah, lantai di belakang maket, bayangan papan dan kotak bertepi, cat yang aus di papan harga, area di peta, bagian grafik, dan tempat yang belum terisi. Polanya `--arsir` dan `--arsir-rapat` di `css/style.css`, warnanya ikut `color`. Jangan dipakai di belakang teks paragraf.

## Gerak

Beranda punya satu cerita yang berjalan mengikuti scroll: tanah, rumah dirakit, plang dipasang, cat memudar, hari ke-30, dicek ulang (`js/cerita.js`). Waktunya diatur di fungsi `tulis`. Setelah itu tiap section hanya bergerak sekali saat masuk.

Gerak lain menjawab sentuhan, lalu berhenti sendiri: plang berayun saat disenggol, maket berputar saat disorot, rumah membesar saat anggaran digeser. Tidak ada gerak yang berulang terus. Saat pengunjung meminta gerak dikurangi, semuanya langsung ke keadaan akhir.

## Jangan

Label kecil di atas judul, huruf kapital berjarak, tanda pisah panjang, gradasi, angka tanpa sumber, atau ulasan buatan.
