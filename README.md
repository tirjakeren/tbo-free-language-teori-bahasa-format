# Kebun Satwa Automata

Website edukasi interaktif bertema kebun binatang kertas (*paper diorama*) untuk mempelajari dua kelas bahasa formal:

- **Zona Hutan Tropis · Context-Free Language (CFL)**, dikenali oleh *Pushdown Automaton* (PDA).
- **Zona Savana · Context-Sensitive Language (CSL)**, dikenali oleh *Linear Bounded Automaton* (LBA).

Setiap zona memuat papan materi (What, Why, How, Mesin Logika, Contoh), analogi ekosistem dan satwa, simulasi mesin, lab derivasi, dan kuis diorama.

## Fitur utama

- **Gerbang & Hierarki Chomsky.** Peta kedalaman hutan dari Type 0 sampai Type 3, lengkap dengan permainan "Lepaskan bahasa ke habitat terdalamnya".
- **Simulasi PDA "Penjaga Menara Pakan".** Mendukung aⁿbⁿ dan kurung seimbang, dengan mode langkah demi langkah atau otomatis, preset string, dan log konfigurasi.
- **Simulasi LBA "Jalur Patroli Ranger".** Menguji aⁿbⁿcⁿ dengan pita berpagar `[ ]` dan penandaan X/Y/Z.
- **Parse tree pohon kertas.** Bisa ditumbuhkan secara leftmost atau rightmost, ditumbuhkan sendiri, lalu dibaca *yield*-nya.
- **Lab derivasi CFG & CSG.** Umpan balik menjelaskan konteks yang dibutuhkan setiap aturan.
- **Teropong konteks.** Menyorot konteks α dan β pada aturan αAβ → αγβ.
- **Uji batas PDA (aabbcc), "Siapa yang tertipu?", jembatan konsep, dan Tebak Habitat.**
- **Kuis diorama.** Kancil atau anak gajah mendekat setiap kali jawabanmu benar. Soal diambil acak dari bank soal, dan setiap pilihan yang salah punya penjelasan.
- **Jurnal lapangan (kamus dinamis).** Ada 51 istilah dengan definisi akademik dan analogi alam.
- **Jejak pemahaman.** Ada 8 milestone, centang zona, dan zona Savana yang terbuka bertahap.
- **Mode Presentasi.** Tombol layar di header membuka semua zona untuk dosen atau presenter.

## Struktur file

| File | Isi |
|---|---|
| `index.html` | Seluruh markup halaman dan gaya (CSS ada di dalam `<style>`) |
| `app.js` | Logika materi, kamus, simulasi PDA/LBA, lab, kuis, progres, dan semua interaksi |
| `fx.js` | Animasi GSAP (ScrollSmoother, ScrollTrigger, SplitText), tirai transisi, efek suara, dan musik |
| `particles.js` | Lapisan partikel 3D Three.js: daun kertas, kunang-kunang, kupu-kupu, dan hujan perayaan |
| `paper.webp`, `paper-dark.webp` | Tekstur serat kertas untuk mode terang dan gelap |
| `favicon.svg` | Ikon tab |
| `.nojekyll` | Mencegah GitHub Pages memproses situs dengan Jekyll |

## Menjalankan di komputer sendiri

Karena `particles.js` adalah *ES module*, buka situs lewat server lokal, bukan dengan klik dua kali pada file:

```bash
python -m http.server 8000
```

Setelah itu buka `http://localhost:8000` di browser. Cara lain: pakai ekstensi **Live Server** di VS Code.

## Publikasi dengan GitHub Pages

1. Buat repository baru di GitHub, misalnya `kebun-satwa-automata`.
2. Pilih **Add file → Upload files**, lalu seret **semua file di folder ini** (termasuk `.nojekyll`). Setelah itu tekan **Commit changes**.
3. Buka **Settings → Pages**. Pada *Build and deployment*, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
4. Tunggu 1–2 menit. Situs akan tersedia di `https://<username>.github.io/kebun-satwa-automata/`.

## Catatan

- **Butuh koneksi internet.** GSAP, Three.js, dan Google Fonts dimuat dari CDN. Tanpa internet, materi dan simulasi tetap berjalan, tetapi animasi halus dan partikel 3D tidak aktif.
- **Progres disimpan di `localStorage` browser** dengan kunci `kebun-satwa-automata-v1`. Tombol reset tersedia di panel Pencapaian.
- **Pratinjau diorama perayaan:** tambahkan `?rayakan` di akhir URL, misalnya `.../kebun-satwa-automata/?rayakan`.

## Pustaka pihak ketiga

- [GSAP](https://gsap.com/) 3.13 (gsap, ScrollTrigger, ScrollSmoother, SplitText), dengan lisensi standar GSAP.
- [Three.js](https://threejs.org/) 0.160, dengan lisensi MIT.
- Font Fredoka, Nunito, dan JetBrains Mono dari Google Fonts, dengan lisensi SIL Open Font License.

Semua ilustrasi satwa, pohon, tekstur kertas, dan efek suara dibuat sendiri dengan SVG, kanvas, dan Web Audio.
