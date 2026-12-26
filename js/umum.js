/* Dipakai semua halaman: format angka, plang harga, kartu iklan, simpanan, menu. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
const warna = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const angka = (n, d = 0) => n.toLocaleString("id-ID", { maximumFractionDigits: d });
const rupiah = (n) => "Rp\u00a0" + angka(Math.round(n));
const singkat = (n) => (n >= 1e9 ? `Rp\u00a0${angka(n / 1e9, 2)}\u00a0M` : n >= 1e6 ? `Rp\u00a0${angka(n / 1e6, n < 1e8 ? 1 : 0)}\u00a0jt` : `Rp\u00a0${angka(n / 1e3)}\u00a0rb`);
const hargaTeks = (i) => singkat(i.harga) + (i.per ? `/${i.per === "bulan" ? "bln" : "thn"}` : "");
const linkWa = (pesan) => `https://wa.me/${PORTAL.whatsapp}?text=${encodeURIComponent(pesan)}`;
const aman = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const dicekTeks = (h) => (h === 0 ? "Dicek hari ini" : h === 1 ? "Dicek kemarin" : `Dicek ${h} hari lalu`);
/* Cat plang memudar sejak terakhir dicek: 0 = baru, 1 = hampir turun */
const pudar = (i) => Math.min(1, Math.max(0, (i.dicek - 3) / (PORTAL.batasHari - 3)));
const pudarGaya = (i) => `--pudar:${pudar(i).toFixed(2)}`;
const fakta = (i) => [i.tanah && `Tanah ${angka(i.tanah)} m²`, i.bangunan && `${i.tipe === "kos" ? "Kamar" : i.tipe === "apartemen" ? "Luas" : "Bangunan"} ${angka(i.bangunan)} m²`, i.kt && i.tipe !== "kos" && `${i.kt} kamar tidur`, i.unitLantai && `Lantai ${i.unitLantai}`, i.tipe === "ruko" && `${i.lantai} lantai`].filter(Boolean).filter((f, _, a) => !(i.tipe === "kos" && f.startsWith("Tanah"))).slice(0, 3);
const ikon = (n) => `<i class="ikon" style="--i:url(https://cdn.jsdelivr.net/npm/@phosphor-icons/core@2.1.1/assets/${n.endsWith("-fill") ? "fill" : "bold"}/${n}${n.endsWith("-fill") ? "" : "-bold"}.svg)" aria-hidden="true"></i>`;

/* ---------- Simpanan, di perangkat pengunjung ---------- */
const Simpan = {
  isi: (() => { try { return new Set(JSON.parse(localStorage.getItem("plang-simpan")) ?? []); } catch { return new Set(); } })(),
  ganti(id) { this.isi.has(id) ? this.isi.delete(id) : this.isi.add(id); try { localStorage.setItem("plang-simpan", JSON.stringify([...this.isi])); } catch { /* penyimpanan dimatikan */ } this.tulis(); },
  tulis() { $$("[data-jumlah-simpan]").forEach((e) => (e.textContent = this.isi.size || "")); $$("[data-simpan]").forEach((b) => { const ya = this.isi.has(b.dataset.simpan); b.setAttribute("aria-pressed", ya); b.setAttribute("aria-label", ya ? "Hapus dari simpanan" : "Simpan iklan"); const t = $("span", b); if (t) t.textContent = ya ? "Tersimpan" : "Simpan"; }); },
};
document.addEventListener("click", (e) => { const b = e.target.closest("[data-simpan]"); if (b) { e.preventDefault(); Simpan.ganti(b.dataset.simpan); document.dispatchEvent(new Event("simpanan")); } });

/* ---------- Bandingkan: sampai tiga iklan, diingat sampai tab ditutup ---------- */
const Banding = {
  MAKS: 3, nampan: null,
  isi: (() => { try { const a = JSON.parse(sessionStorage.getItem("plang-banding") ?? "[]").map((id) => IKLAN.find((i) => i.id === id && aktif(i))).filter(Boolean); return a.filter((i) => i.t === a[0].t).slice(0, 3); } catch { return []; } })(),
  simpan(a) { this.isi = a; try { sessionStorage.setItem("plang-banding", JSON.stringify(a.map((i) => i.id))); } catch { /* penyimpanan dimatikan */ } },
  ganti(i, asal) {
    const ada = this.isi.includes(i);
    if (!ada && this.isi.length >= this.MAKS) return this.tulis("Paling banyak tiga. Buang satu dulu.");
    if (!ada && this.isi.length && this.isi[0].t !== i.t) return this.tulis(`Yang dipilih iklan ${TRANSAKSI[this.isi[0].t].toLowerCase()}. Kosongkan dulu untuk membandingkan iklan ${TRANSAKSI[i.t].toLowerCase()}.`);
    this.simpan(ada ? this.isi.filter((x) => x !== i) : [...this.isi, i]); this.tulis("", ada ? null : i, asal);
  },
  tulis(pesan = "", baru, asal) {
    const n = this.isi.length; $$("[data-banding]").forEach((b) => b.setAttribute("aria-pressed", this.isi.some((i) => i.id === b.dataset.banding)));
    if (!this.nampan) {
      if (!n && !pesan) return; const el = (this.nampan = document.createElement("section")); el.className = "nampan"; el.setAttribute("aria-label", "Iklan yang dibandingkan"); el.innerHTML = `<ul></ul><p aria-live="polite"></p><div><a class="tombol utama">Bandingkan</a><button type="button" class="teks-tombol">Kosongkan</button></div>`; document.body.append(el);
      $(".teks-tombol", el).addEventListener("click", () => { this.simpan([]); this.tulis(); }); $("ul", el).addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) { this.simpan(this.isi.filter((i) => i.id !== b.dataset.id)); this.tulis(); ($("ul button", el) ?? $("[data-banding]"))?.focus({ preventScroll: true }); } });
    }
    const el = this.nampan, ul = $("ul", el), lama = new Map([...ul.children].map((l) => [l.dataset.id, l])); el.hidden = !n; document.body.classList.toggle("ada-nampan", n > 0); if (!n) { ul.replaceChildren(); return; }
    ul.replaceChildren(...this.isi.map((i) => { if (lama.has(i.id)) return lama.get(i.id); const li = document.createElement("li"); li.dataset.id = i.id; li.innerHTML = `<button type="button" data-id="${i.id}" aria-label="Buang ${aman(i.judul)}" title="Buang"><canvas></canvas>${ikon("x")}</button>`; Maket.pasang($("canvas", li), i); return li; }));
    $("p", el).textContent = pesan || (n === 1 ? "Pilih satu iklan lagi" : `${n} iklan ${TRANSAKSI[this.isi[0].t].toLowerCase()}`); el.classList.toggle("ingatkan", !!pesan); el.classList.toggle("cukup", !pesan && n > 1);
    const a = $("a", el); a.hidden = n < 2; a.href = `bandingkan.html?id=${this.isi.map((i) => i.id).join(",")}`;
    /* maketnya melompat dari kartu ke nampan */
    if (baru && asal && !tenang) { const c = $(`[data-id="${baru.id}"] canvas`, ul), p = asal.getBoundingClientRect(), q = c.getBoundingClientRect(); c.animate([{ transform: `translate(${p.left + p.width / 2 - q.left - q.width / 2}px, ${p.top + p.height / 2 - q.top - q.height / 2}px) scale(${(p.height / q.height).toFixed(2)})` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.77, 0, .175, 1)" }); }
  },
};

/* ---------- Kartu iklan ---------- */
function kartu(i) {
  const el = document.createElement("article"); el.className = `kartu ${i.t}`; el.dataset.id = i.id; el.style.cssText = pudarGaya(i);
  el.innerHTML = `
    <div class="kartu-gambar"><canvas></canvas>${i.foto?.length ? `<img src="foto/${i.foto[0]}.webp" alt="Foto ${aman(i.judul)}" width="800" height="600" loading="lazy" decoding="async"><button type="button" class="lihat-foto" aria-pressed="false">Foto</button>` : ""}
      <button type="button" class="simpan" data-simpan="${i.id}">${ikon("heart")}${ikon("heart-fill")}</button>
      <button type="button" class="banding-kan" data-banding="${i.id}" aria-pressed="${Banding.isi.includes(i)}" aria-label="Bandingkan ${aman(i.judul)}">${ikon("check")}Bandingkan</button></div>
    <div class="kartu-isi"><p class="plang">${hargaTeks(i)}</p><h3><a href="iklan.html?id=${i.id}">${aman(i.judul)}</a></h3>
      <p class="tempat">${TIPE[i.tipe]} ${TRANSAKSI[i.t].toLowerCase()} di ${WILAYAH[i.w].nama}</p><p class="fakta">${fakta(i).map((f) => `<span>${f}</span>`).join("")}</p>
      <p class="dicek">${dicekTeks(i.dicek)}${i.pemilik ? ", langsung dari pemilik" : ""}</p></div>`;
  Maket.pasang($("canvas", el), i, $(".kartu-gambar", el));
  const foto = $(".lihat-foto", el);
  foto?.addEventListener("click", () => { const ya = foto.getAttribute("aria-pressed") !== "true"; foto.setAttribute("aria-pressed", ya); foto.textContent = ya ? "Maket" : "Foto"; });
  $(".banding-kan", el).addEventListener("click", () => Banding.ganti(i, $(".kartu-gambar", el))); if (!Banding.nampan) queueMicrotask(() => Banding.nampan || Banding.tulis());   // nampan hanya muncul di halaman yang punya kartu
  /* maketnya ikut berpindah ke halaman iklan */
  $("a", el).addEventListener("click", () => { $$(".kartu canvas").forEach((c) => (c.style.viewTransitionName = "")); const c = $("canvas", el); c.style.viewTransitionName = "maket"; try { sessionStorage.setItem("maket-" + i.id, c.toDataURL("image/webp", 0.8)); } catch { /* halaman iklan menggambar sendiri */ } });
  return el;
}

/* ---------- Kepala halaman ---------- */
const tombolMenu = $("#tombol-menu"), menu = $("#menu");
const aturMenu = (b) => { menu.classList.toggle("buka", b); tombolMenu.setAttribute("aria-expanded", b); tombolMenu.textContent = b ? "Tutup" : "Menu"; };
tombolMenu?.addEventListener("click", () => aturMenu(!menu.classList.contains("buka")));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu?.classList.contains("buka")) { aturMenu(false); tombolMenu.focus(); } });
$$("[data-tahun]").forEach((e) => (e.textContent = new Date().getFullYear()));
$$("[data-wa]").forEach((a) => { a.href = linkWa(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
Simpan.tulis();
