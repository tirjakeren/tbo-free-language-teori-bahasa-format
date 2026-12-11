{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sub=s=>String(s).replace(/q(\d)/g,(m,d)=>'q'+'₀₁₂₃₄₅'[d]);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- penyimpanan ---------------- */
const KEY='kebun-satwa-automata-v1';
const blank=()=>({terms:[],read:[],sims:{pda:{acc:0,rej:0},lba:{acc:0,rej:0}},labs:{cfg:0,csg:0},quiz:{},pet:0,pet2:0,cel:0,ms:{},present:0,draw:{}});
let S=blank();
try{
 const o=JSON.parse(localStorage.getItem(KEY)||'null');
 if(o&&typeof o==='object'){
  S={terms:Array.isArray(o.terms)?o.terms:[],read:Array.isArray(o.read)?o.read:[],
     sims:{pda:{acc:0,rej:0,...(o.sims&&o.sims.pda)},lba:{acc:0,rej:0,...(o.sims&&o.sims.lba)}},
     labs:{cfg:0,csg:0,...(o.labs||{})},quiz:{...(o.quiz||{})},pet:Math.min(100,+o.pet||0),pet2:Math.min(100,+o.pet2||0),cel:+o.cel||0,ms:(o.ms&&typeof o.ms==='object')?o.ms:{},present:+o.present||0,draw:(o.draw&&typeof o.draw==='object')?o.draw:{}};
 }
}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ---------------- kamus ---------------- */
const TERMS=[
['chomsky','Hierarki Chomsky','u','Klasifikasi tata bahasa formal oleh Noam Chomsky (1956) menjadi Type 0–3. Makin besar nomor tipenya, makin ketat aturannya dan makin kecil kelas bahasanya; tiap tipe berpasangan dengan satu jenis mesin pengenal.'],
['grammar','Grammar (Tata Bahasa Formal)','u','Empat-tuple G = (V, Σ, R, S) yang menghasilkan string dengan menulis ulang simbol memakai aturan produksi, dimulai dari simbol awal S.'],
['automaton','Automaton (Mesin Abstrak)','u','Model matematis mesin yang membaca input simbol demi simbol, berpindah state, lalu menerima atau menolak string tersebut.'],
['cfl','Context-Free Language (CFL)','h','Bahasa Type 2: dihasilkan oleh suatu CFG, dan setara dengan bahasa yang dikenali PDA nondeterministik. Contoh: {aⁿbⁿ | n ≥ 1}.'],
['reguler','Bahasa Reguler','h','Bahasa Type 3 yang dikenali finite automaton dan dapat ditulis sebagai ekspresi reguler. Tidak mampu menghitung tanpa batas, sehingga {aⁿbⁿ} bukan bahasa reguler.'],
['fa','Finite Automaton','h','Mesin dengan jumlah state berhingga dan tanpa memori tambahan; mengenali tepat kelas bahasa reguler.'],
['nested','Struktur Bersarang','h','Struktur yang memuat struktur sejenis di dalamnya, seperti kurung di dalam kurung atau blok if di dalam blok if. Yang terakhir dibuka harus ditutup pertama.'],
['parser','Parser','h','Bagian kompilator yang memeriksa apakah kode sesuai grammar dan membangun pohon sintaksnya. Umumnya dibangun dari CFG.'],
['bnf','BNF (Backus–Naur Form)','h','Notasi penulisan CFG untuk mendefinisikan sintaks bahasa pemrograman, misalnya ⟨expr⟩ ::= ⟨expr⟩ + ⟨term⟩.'],
['cfg','Context-Free Grammar (CFG)','h','Grammar yang setiap produksinya berbentuk A → γ dengan A tepat satu non-terminal. A boleh diganti tanpa memandang simbol di sekitarnya.'],
['nonterminal','Non-Terminal (Variabel)','h','Simbol perantara, biasanya huruf kapital, yang masih harus diganti memakai aturan produksi. Tidak muncul di string akhir.'],
['terminal','Terminal','h','Simbol dari alfabet Σ yang muncul di string akhir dan tidak dapat diganti lagi.'],
['start','Simbol Awal','h','Non-terminal khusus (biasanya S) tempat setiap derivasi dimulai.'],
['produksi','Aturan Produksi','h','Aturan penulisan ulang α → β. Pada CFG, sisi kirinya tepat satu non-terminal.'],
['derivasi','Derivasi','h','Urutan penerapan aturan produksi dari simbol awal sampai string terminal, ditulis dengan tanda ⇒.'],
['sentensial','Bentuk Sentensial','u','Untai campuran terminal dan non-terminal yang muncul di tengah derivasi.'],
['leftmost','Leftmost Derivation','h','Derivasi yang pada setiap langkah selalu mengganti non-terminal paling kiri.'],
['rightmost','Rightmost Derivation','h','Derivasi yang pada setiap langkah selalu mengganti non-terminal paling kanan.'],
['parsetree','Parse Tree (Pohon Urai)','h','Pohon dengan akar simbol awal, simpul dalam berupa non-terminal, dan daun yang bila dibaca kiri ke kanan membentuk string hasil derivasi.'],
['ambigu','Grammar Ambigu','h','Grammar yang memberi lebih dari satu parse tree (atau lebih dari satu leftmost derivation) untuk string yang sama.'],
['pda','Pushdown Automaton (PDA)','h','Finite automaton yang dilengkapi satu stack: 7-tuple (Q, Σ, Γ, δ, q₀, Z₀, F). PDA nondeterministik mengenali tepat kelas CFL.'],
['stack','Stack (Tumpukan)','h','Memori LIFO (last in, first out): hanya elemen paling atas yang bisa dibaca, ditambah, atau diambil.'],
['push','Push','h','Operasi menaruh simbol baru di puncak stack.'],
['pop','Pop','h','Operasi mengambil (menghapus) simbol di puncak stack.'],
['delta-pda','Fungsi Transisi PDA','h','δ(q, a, X) = (p, γ): di state q, membaca a (atau ε) dengan puncak stack X, mesin pindah ke p dan mengganti X dengan untai γ.'],
['gamma','Alfabet Stack (Γ)','h','Himpunan simbol yang boleh disimpan di stack; boleh berbeda dari alfabet input Σ.'],
['z0','Simbol Dasar Stack (Z₀)','h','Simbol yang sejak awal berada di dasar stack dan menandai stack "kosong secara logis".'],
['epsilon','Transisi ε','h','Perpindahan state tanpa membaca simbol input apa pun.'],
['acceptance','Penerimaan PDA','h','PDA menerima bila input habis dan mesin berada di final state (atau, pada mode lain, stack kosong). Untuk PDA nondeterministik kedua mode setara.'],
['dpda','DPDA dan NPDA','h','PDA deterministik punya paling banyak satu langkah di setiap konfigurasi. PDA nondeterministik lebih kuat: palindrom genap {wwᴿ} hanya bisa dikenali secara nondeterministik.'],
['config','Konfigurasi (Instantaneous Description)','h','Tripel (q, w, γ): state sekarang, sisa input, dan isi stack dari puncak ke dasar. Satu langkah mesin = satu perpindahan konfigurasi.'],
['accrej','Accepted / Rejected','u','Hasil akhir mesin. Diterima bila berhenti dalam kondisi penerimaan; ditolak bila macet (tidak ada transisi yang berlaku) atau berhenti di kondisi bukan penerimaan.'],
['csl','Context-Sensitive Language (CSL)','s','Bahasa Type 1: dihasilkan oleh CSG, dan setara dengan bahasa yang dikenali LBA. Contoh klasik: {aⁿbⁿcⁿ | n ≥ 1}.'],
['csg','Context-Sensitive Grammar (CSG)','s','Grammar dengan produksi αAβ → αγβ dan γ tidak kosong: A hanya boleh diganti γ bila diapit konteks α dan β.'],
['konteks','Konteks','s','Untai α (kiri) dan β (kanan) yang harus mengapit sebuah non-terminal agar aturan produksinya boleh diterapkan.'],
['decidable','Bahasa Rekursif (Decidable)','s','Bahasa yang keanggotaannya dapat diputuskan oleh mesin yang selalu berhenti. Setiap CSL rekursif.'],
['pumping','Pumping Lemma untuk CFL','s','Setiap string z yang cukup panjang di suatu CFL dapat ditulis uvwxy dengan |vwx| ≤ p dan |vx| ≥ 1, sehingga uvⁱwxⁱy tetap di bahasa untuk semua i ≥ 0. Dipakai untuk membuktikan suatu bahasa bukan CFL.'],
['crossserial','Dependensi Silang (Cross-Serial)','s','Pola N₁ N₂ … V₁ V₂ … dengan Nᵢ berpasangan dengan Vᵢ secara berurutan, bukan bersarang. Muncul di bahasa Belanda dan Jerman Swiss, dan melampaui kemampuan CFG.'],
['agreement','Kesesuaian (Agreement)','s','Ketergantungan bentuk kata pada kata lain, misalnya subjek jamak menuntut predikat jamak: "the dogs are".'],
['semantik','Analisis Semantik','s','Tahap kompilator setelah parsing yang memeriksa aturan bergantung konteks, seperti deklarasi sebelum pemakaian dan kecocokan tipe.'],
['symtab','Tabel Simbol','s','Struktur data kompilator yang mencatat setiap nama yang sudah dideklarasikan beserta tipe dan cakupannya.'],
['noncontract','Non-Contracting','s','Sifat aturan α → β dengan |α| ≤ |β|, sehingga bentuk sentensial tidak pernah memendek. Grammar non-contracting menghasilkan tepat kelas CSL.'],
['lba','Linear Bounded Automaton (LBA)','s','Mesin Turing nondeterministik yang head-nya tidak boleh keluar dari bagian pita berisi input, yang diapit penanda batas. Mengenali tepat kelas CSL.'],
['tm','Mesin Turing','s','Mesin dengan pita tak terbatas yang dapat dibaca, ditulis, dan dijelajahi ke kiri maupun kanan; model komputasi umum untuk bahasa Type 0.'],
['tape','Pita (Tape)','s','Deretan sel memori yang dibaca dan ditulis mesin. Pada LBA panjangnya dibatasi oleh panjang input.'],
['head','Head (Kepala Baca/Tulis)','s','Penunjuk sel pita yang sedang dibaca. Setiap langkah head dapat menulis simbol lalu bergeser ke kiri (L) atau kanan (R).'],
['endmarker','Penanda Batas ([ dan ])','s','Simbol khusus di kiri dan kanan input yang tidak boleh ditimpa dan tidak boleh dilewati head LBA.'],
['delta-lba','Fungsi Transisi LBA','s','δ(q, X) = (p, Y, D): di state q membaca X, mesin menulis Y, pindah ke state p, dan menggerakkan head ke arah D ∈ {L, R}.'],
['lbaproblem','Masalah LBA','s','Pertanyaan terbuka sejak Kuroda (1964): apakah LBA deterministik sama kuat dengan LBA nondeterministik? Pertanyaan pasangannya, ketertutupan CSL terhadap komplemen, dijawab "ya" oleh Immerman dan Szelepcsényi (1987–1988).'],
['marking','Penandaan (Marking)','s','Teknik menimpa simbol yang sudah diperiksa dengan simbol penanda (X, Y, Z) agar tidak dihitung dua kali, tanpa memori di luar pita.'],
['halt','Halt (Berhenti)','u','Kondisi saat mesin tidak lagi melangkah: masuk state terima (accept) atau tidak ada transisi yang berlaku (reject).']
];
const TMAP=Object.fromEntries(TERMS.map(t=>[t[0],t]));
const ZN={u:'Umum',h:'Hutan',s:'Savana'};
const READ={gerbang:['g-map'],hutan:['h-what','h-why','h-how','h-pda','h-ex'],savana:['s-what','s-why','s-how','s-lba','s-ex']};
const ALLREAD=[...READ.gerbang,...READ.hutan,...READ.savana];
const UNLOCK={
 'g-map':['chomsky','grammar','automaton'],
 'h-what':['cfl','chomsky','reguler','fa'],
 'h-why':['nested','parser','bnf'],
 'h-how':['cfg','nonterminal','terminal','start','produksi','derivasi','sentensial','leftmost','rightmost','parsetree','ambigu'],
 'h-pda':['pda','stack','push','pop','delta-pda','gamma','z0','epsilon','acceptance','dpda'],
 'h-ex':['grammar'],
 's-what':['csl','csg','konteks','decidable'],
 's-why':['pumping','crossserial','agreement','semantik','symtab'],
 's-how':['noncontract','sentensial'],
 's-lba':['lba','tm','tape','head','endmarker','delta-lba','lbaproblem'],
 's-ex':['csl']
};

/* ---------------- cap ikon & analogi alam ---------------- */
const GLY={
 leaf:'<path class="stamp-g" d="M5 19C4 11 9 5 19 4c0 9-5 15-14 15z"/><path d="M6 18L15 9" style="stroke:var(--paper);stroke-width:1.6"/>',
 bird:'<circle class="stamp-g" cx="9" cy="13" r="6"/><path class="stamp-g" d="M13 11C17 9 21 10 23 13 19 14 16 14 13 13z"/><path class="stamp-g" d="M12 8c3-3 7-3 9-1-3 1-6 1-9 2z"/><circle cx="9" cy="12" r="1.7" style="fill:var(--paper)"/>',
 tree:'<circle class="stamp-g" cx="12" cy="9" r="7.5"/><rect class="stamp-g" x="10.8" y="12" width="2.6" height="10"/><path d="M12 9L8 6M12 11L16 7" style="stroke:var(--paper);stroke-width:1.4;fill:none"/>',
 basket:'<path class="stamp-g" d="M3 10h18l-2.4 10H5.4z"/><path class="stamp-s" d="M7 10l3-6M17 10l-3-6"/><path d="M5 14h14M6 17h12" style="stroke:var(--paper);stroke-width:1.2"/>',
 paw:'<g class="stamp-g"><ellipse cx="12" cy="16" rx="5" ry="4.2"/><circle cx="5.8" cy="10.5" r="2.2"/><circle cx="9.6" cy="6.5" r="2.2"/><circle cx="14.4" cy="6.5" r="2.2"/><circle cx="18.2" cy="10.5" r="2.2"/></g>',
 acacia:'<path class="stamp-g" d="M2 9C6 4 18 4 22 9 16 11 8 11 2 9z"/><path class="stamp-s" d="M12 10V22M12 15L8 11M12 15L16 11"/>',
 fence:'<g class="stamp-g"><rect x="4" y="5" width="3" height="16"/><rect x="10.5" y="5" width="3" height="16"/><rect x="17" y="5" width="3" height="16"/><rect x="2" y="9" width="20" height="2.2"/><rect x="2" y="15" width="20" height="2.2"/></g>',
 nest:'<ellipse cx="9" cy="9.5" rx="2.8" ry="3.4" style="fill:var(--paper);stroke:var(--zb);stroke-width:1.4"/><ellipse cx="15" cy="9.5" rx="2.8" ry="3.4" style="fill:var(--paper);stroke:var(--zb);stroke-width:1.4"/><path class="stamp-g" d="M2 12h20c0 6-4.5 9-10 9S2 18 2 12z"/><path d="M4 15h16M6 18h12" style="stroke:var(--paper);stroke-width:1.2"/>',
 compass:'<circle class="stamp-s" cx="12" cy="12" r="9"/><path class="stamp-g" d="M12 4l3 8-3 8-3-8z"/>',
 path:'<g class="stamp-g"><rect x="2" y="9" width="5" height="6" rx="1"/><rect x="9.5" y="9" width="5" height="6" rx="1"/><rect x="17" y="9" width="5" height="6" rx="1"/></g><path class="stamp-s" d="M3 19h18"/>',
 fruit:'<circle class="stamp-g" cx="9" cy="14" r="5.5"/><circle class="stamp-g" cx="15.5" cy="14" r="5.5" style="opacity:.7"/><path class="stamp-s" d="M12 9c0-3 2-5 4-6"/>',
 water:'<path class="stamp-g" d="M12 2C8 8 5 11.5 5 15a7 7 0 0 0 14 0c0-3.5-3-7-7-13z"/><path d="M9 15a3 3 0 0 0 3 3" style="stroke:var(--paper);stroke-width:1.6;fill:none"/>',
 ranger:'<path class="stamp-g" d="M3 15c3-1.4 15-1.4 18 0-2 2.4-16 2.4-18 0z"/><path class="stamp-g" d="M7 14c0-5 2-8 5-8s5 3 5 8z"/><path d="M7.4 12h9.2" style="stroke:var(--paper);stroke-width:1.4"/>'
};
const stamp=(ico,cls)=>`<svg viewBox="0 0 48 48" class="${cls}" aria-hidden="true"><circle class="stamp-c" cx="24" cy="24" r="22"/><circle class="stamp-r" cx="24" cy="24" r="18"/><g transform="translate(12 12)">${GLY[ico]||GLY.leaf}</g></svg>`;
const ANA={
 chomsky:['compass','Seperti tingkatan kerumitan komunikasi satwa: dari kicau alarm berulang (Type 3) sampai perilaku sosial yang bergantung teritori (Type 1).'],
 grammar:['tree','Buku aturan pertumbuhan pohon: dari satu benih, setiap aturan menentukan cabang apa yang boleh tumbuh.'],
 automaton:['compass','Penjaga yang membaca jejak satu per satu, berpindah pos jaga, lalu memutuskan apakah jejak itu sah.'],
 cfl:['bird','Seperti duet rangkong: setiap panggilan pembuka dijawab penutupnya dalam urutan terbalik, dan duet boleh bersarang.'],
 reguler:['bird','Kicau alarm berulang “cuit-cuit-cuit” yang dikenali tanpa perlu menghitung sudah berapa kali berbunyi.'],
 fa:['paw','Penjaga tanpa buku catatan: ia hanya tahu sedang berdiri di pos jaga mana.'],
 nested:['nest','Sarang manyar yang dianyam berlapis: lapisan dalam selesai lebih dulu sebelum lapisan luar ditutup.'],
 parser:['leaf','Ahli botani yang memeriksa apakah tanaman tumbuh sesuai buku panduan, lalu menggambar pohon cabangnya.'],
 bnf:['leaf','Kunci identifikasi spesies di buku lapangan: daftar aturan baku untuk mengenali bentuk yang sah.'],
 cfg:['tree','Aturan tumbuh dahan: satu cabang boleh bertunas kapan saja tanpa melihat cabang di sebelahnya.'],
 nonterminal:['tree','Cabang utama yang masih bisa bercabang lagi.'],
 terminal:['leaf','Daun atau buah di ujung ranting yang tidak bercabang lagi.'],
 start:['tree','Benih atau batang pokok tempat seluruh pohon mulai tumbuh.'],
 produksi:['leaf','Satu pola pertunasan: dari cabang ini boleh tumbuh susunan cabang dan daun tertentu.'],
 derivasi:['tree','Rekaman pertumbuhan pohon langkah demi langkah, dari benih sampai semua ujungnya berdaun.'],
 sentensial:['leaf','Foto pohon di tengah masa tumbuh: sebagian sudah berdaun, sebagian masih berupa tunas.'],
 leftmost:['tree','Tukang kebun yang selalu merawat tunas paling kiri lebih dulu.'],
 rightmost:['tree','Tukang kebun yang selalu merawat tunas paling kanan lebih dulu.'],
 parsetree:['tree','Pohon sungguhan: akar adalah simbol awal, percabangan adalah aturan, dan daun dibaca dari kiri ke kanan menjadi string.'],
 ambigu:['leaf','Satu tanaman yang bisa ditafsirkan tumbuh dari dua pola cabang berbeda, sehingga para ahli berselisih.'],
 pda:['basket','Penjaga menara pakan dengan keranjang susun: menumpuk saat buah tiba, menurunkan saat rangkong meminta makan.'],
 stack:['basket','Tumpukan keranjang pakan di menara: hanya keranjang paling atas yang bisa diambil.'],
 push:['basket','Menaruh satu keranjang pakan baru di puncak menara.'],
 pop:['basket','Menurunkan keranjang paling atas untuk seekor rangkong yang berkicau.'],
 'delta-pda':['compass','Buku SOP penjaga: di pos ini, bila tiba kiriman ini dan keranjang teratas itu, lakukan ini.'],
 gamma:['basket','Jenis-jenis keranjang yang boleh ditumpuk di menara.'],
 z0:['basket','Alas menara: tanda bahwa tumpukan keranjang sudah habis.'],
 epsilon:['paw','Penjaga berpindah pos tanpa menunggu kiriman apa pun.'],
 acceptance:['paw','Hari kerja dinyatakan sukses: semua kiriman habis dan penjaga tiba di pos “tugas selesai”.'],
 dpda:['paw','Penjaga yang selalu tahu satu langkah pasti, dibanding penjaga yang boleh menebak beberapa jalan sekaligus.'],
 config:['compass','Catatan sesaat penjaga: di pos mana, kiriman apa yang tersisa, dan isi menara saat itu.'],
 accrej:['paw','Cap akhir laporan jaga: “diterima” bila semua cocok, “ditolak” bila penjaga kebingungan.'],
 csl:['acacia','Perilaku satwa yang bergantung pada tetangga dan teritorinya.'],
 csg:['acacia','Aturan kawanan: seekor satwa baru berubah peran bila diapit tetangga tertentu.'],
 konteks:['paw','Tetangga di kiri dan kanan yang menentukan apakah seekor satwa boleh berubah perilaku.'],
 decidable:['compass','Survei populasi yang dijamin selesai, sepanjang apa pun daftar satwanya.'],
 pumping:['paw','Uji rombongan: jika satu bagian digandakan lalu keseimbangannya rusak, rombongan itu bukan pola bebas konteks.'],
 crossserial:['paw','Induk dan anak berbaris berselang: induk 1, 2, 3 lalu anak 1, 2, 3, sehingga pasangannya menyilang, bukan bersarang.'],
 agreement:['bird','Panggilan kawanan harus sesuai jumlah anggotanya, seperti “the dogs are” yang mengikuti subjek jamak.'],
 semantik:['compass','Petugas yang memeriksa apakah setiap satwa yang disebut di laporan memang terdaftar di kebun.'],
 symtab:['compass','Buku registrasi satwa: siapa saja yang sudah tercatat beserta jenisnya.'],
 noncontract:['acacia','Koridor habitat yang tidak boleh menyusut selama masa pemulihan.'],
 lba:['fence','Ranger yang berpatroli bolak-balik di koridor berpagar tanpa pernah keluar pagar.'],
 tm:['path','Penjelajah dengan jalur tak berujung: boleh berjalan sejauh apa pun ke kiri atau kanan.'],
 tape:['path','Deretan pos pengamatan di sepanjang jalur patroli.'],
 head:['ranger','Posisi ranger saat ini: pos yang sedang ia amati.'],
 endmarker:['fence','Pagar di kedua ujung koridor patroli.'],
 'delta-lba':['compass','SOP patroli: di tahap ini, bila melihat satwa itu, tandai lalu melangkah ke arah tertentu.'],
 lbaproblem:['compass','Pertanyaan riset yang belum terjawab: apakah ranger yang tak boleh menebak sama hebatnya dengan ranger yang boleh menebak?'],
 marking:['paw','Memasang kalung pelacak pada satwa yang sudah dihitung agar tidak terhitung dua kali.'],
 halt:['paw','Ranger berhenti patroli: laporan selesai, entah populasinya seimbang atau tidak.']
};
const FRESH=new Set();
const ICO={
 a:'<circle cx="9" cy="14" r="6" fill="#e5484d"/><circle cx="15.5" cy="13.5" r="5.5" fill="#f2b632"/><path d="M12 8c0-3 2-5 4-6" stroke="#3f8a52" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="17" cy="4" rx="3" ry="1.6" fill="#5fa064" transform="rotate(-20 17 4)"/>',
 b:'<circle cx="8" cy="13" r="6.5" fill="#1f1f1f"/><path d="M13 11.5C17 10 21.5 11 23.5 14 19.5 15 16 14.8 13.5 14z" fill="#f2b632"/><path d="M12 8.5c3-3 7.5-3 10-.5-3 1.2-6.5 1.4-9.5 1.8z" fill="#e5484d"/><circle cx="9" cy="12" r="1.8" fill="#fffaf0"/><path d="M19 3v5.5M19 3l3 1" stroke="#3f8a52" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="18" cy="8.6" r="1.6" fill="#3f8a52"/>',
 '(':'<path d="M3 7h18v3.5a2 2 0 0 0 0 4V18H3v-3.5a2 2 0 0 0 0-4z" fill="#3f8fbf"/><path d="M8 12.2h7M12.6 9.6L15.2 12.2 12.6 14.8" stroke="#fffaf0" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
 ')':'<path d="M3 7h18v3.5a2 2 0 0 0 0 4V18H3v-3.5a2 2 0 0 0 0-4z" fill="#e39314"/><path d="M16 12.2H9M11.4 9.6L8.8 12.2 11.4 14.8" stroke="#fffaf0" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
};
const icoSvg=c=>ICO[c]?`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[c]}</svg>`:'';

let fil='all',dq='';
function renderDict(flash){
 const q=dq.trim().toLowerCase();
 const inZ=t=>fil==='all'||t[2]===fil;
 const open=TERMS.filter(t=>S.terms.includes(t[0])&&inZ(t)&&(!q||(t[1]+' '+t[3]+' '+(ANA[t[0]]?ANA[t[0]][1]:'')).toLowerCase().includes(q)));
 const showing=drawer.classList.contains('on');
 const locked=TERMS.filter(t=>!S.terms.includes(t[0])&&inZ(t));
 $('#dmeta').textContent=`${S.terms.length} dari ${TERMS.length} istilah terbuka`+(q?` · ${open.length} cocok`:'');
 $('#dlist').innerHTML=(open.length?open.map(t=>{const a=ANA[t[0]],fr=showing&&FRESH.has(t[0]);return `<div class="term${fr?' fresh':''}" id="t-${t[0]}"><span class="stampico">${stamp(a?a[0]:'leaf','st-'+t[2])}</span><div><h4>${esc(t[1])}<span class="zt ${t[2]}">${ZN[t[2]]}</span></h4><p class="def"><b>Definisi akademik</b>${esc(t[3])}</p>${a?`<p class="ana"><b>Analogi alam</b>${esc(a[1])}</p>`:''}</div></div>`}).join('')
  :`<p class="note">${q?'Tidak ada istilah terbuka yang cocok dengan pencarian.':'Belum ada istilah di sini. Baca papan materi atau selesaikan simulasi untuk membukanya.'}</p>`)
  +(locked.length&&!q?`<p class="note" style="margin:16px 0 0">${locked.length} istilah masih bersembunyi di habitatnya. Ketuk kartu untuk pergi ke tempat persembunyiannya:</p><div class="locked2">${locked.map(t=>{const a=ANA[t[0]],hn=HINT&&HINT[t[0]];return `<button type="button" class="lk"${hn?` data-hint="${t[0]}"`:''}><span class="stampico">${stamp(a?a[0]:'leaf','st-'+t[2])}</span><span><b>???</b><small>${hn?'Temukan di: '+esc(hn[1]):ZN[t[2]]}</small></span></button>`}).join('')}</div>`:'');
 if(showing)open.forEach(t=>FRESH.delete(t[0]));
 $('#dictCount').textContent=S.terms.length;
 if(flash){const el=document.getElementById('t-'+flash); if(el){el.scrollIntoView({block:'center'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1500)}}
}
function unlock(ids,quiet){
 const fresh=[...new Set(ids)].filter(i=>TMAP[i]&&!S.terms.includes(i));
 if(!fresh.length) return;
 fresh.forEach(i=>FRESH.add(i));if(!quiet)guideSay(`${fresh.length} istilah baru tercatat di jurnal lapangan.`,'nod');
 S.terms.push(...fresh); save(); toast(fresh); window.FX&&FX.sfx&&FX.sfx('chime'); renderDict(); renderProg();
 const b=$('#dictCount'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}
let tEl=null,tIds=[],tTimer=0;
function toast(ids){
 tIds=[...tIds,...ids];
 if(!tEl||!tEl.isConnected){tEl=document.createElement('button');tEl.className='toast';tEl.onclick=()=>{openDrawer('kamus',tIds[0]);tEl.remove();tIds=[]};$('#toasts').append(tEl)}
 else{tEl.classList.remove('bump');void tEl.offsetWidth;tEl.classList.add('bump')}
 tEl.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#f2b632"><ellipse cx="20" cy="25" rx="7" ry="6"/><circle cx="12" cy="17" r="3.2"/><circle cx="17.5" cy="13" r="3.2"/><circle cx="23" cy="13" r="3.2"/><circle cx="28" cy="17" r="3.2"/></g></svg><div><b>+${tIds.length} istilah baru di kamus</b><span>${tIds.slice(-3).map(i=>esc(TMAP[i][1])).join(' · ')}</span></div>`;
 clearTimeout(tTimer);tTimer=setTimeout(()=>{if(tEl)tEl.remove();tIds=[]},3400);
}

/* ---------------- laci ---------------- */
const drawer=$('#drawer'),scrim=$('#scrim');
function setTab(t){$$('.dtabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));$('#tab-kamus').hidden=t!=='kamus';$('#tab-prog').hidden=t!=='prog'}
function openDrawer(tab,flash){
 if(flash){fil='all';dq='';$('#dq').value='';$$('#dfil button').forEach(b=>b.classList.toggle('on',b.dataset.f==='all'))}
 setTab(tab); drawer.classList.add('on'); drawer.setAttribute('aria-hidden','false'); scrim.classList.add('on');
 renderDict(flash); if(!flash) setTimeout(()=>$('#dClose').focus(),60); window.FX&&FX.pause&&FX.pause(true);
}
function closeDrawer(){window.FX&&FX.pause&&FX.pause(false);drawer.classList.remove('on');drawer.setAttribute('aria-hidden','true');scrim.classList.remove('on')}
$('#dictBtn').onclick=()=>openDrawer('kamus');
$('#progBtn').onclick=()=>openDrawer('prog');
$('#dClose').onclick=closeDrawer; scrim.onclick=closeDrawer;
addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer()});
$$('.dtabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
$('#dq').addEventListener('input',e=>{dq=e.target.value;renderDict()});
$('#dfil').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fil=b.dataset.f;$$('#dfil button').forEach(x=>x.classList.toggle('on',x===b));renderDict()});
document.addEventListener('click',e=>{const d=e.target.closest('dfn[data-t]');if(!d)return;unlock([d.dataset.t]);openDrawer('kamus',d.dataset.t)});

/* ---------------- kuis ---------------- */
const QZB={
 hutan:[
  {id:'h1',q:'Di tingkat mana CFL berada dalam Hierarki Chomsky?',o:['Type 3','Type 2','Type 1','Type 0'],a:1,e:'CFL adalah Type 2: lebih luas dari bahasa reguler (Type 3) dan lebih sempit dari CSL (Type 1).'},
  {id:'h2',q:'Mengapa {aⁿbⁿ | n ≥ 1} bukan bahasa reguler?',o:['Karena memakai dua simbol berbeda','Karena mesin harus mengingat n yang tidak terbatas, sedangkan finite automaton hanya punya state berhingga','Karena panjang string-nya selalu genap','Karena tidak memiliki simbol awal'],a:1,e:'Untuk mencocokkan jumlah b dengan a, mesin harus mengingat berapa banyak a yang lewat. Tanpa stack, ingatan itu terbatas pada jumlah state.'},
  {id:'h3',q:'Aturan mana yang sah dalam Context-Free Grammar?',o:['aA → ab','AB → BA','A → aAb','ab → A'],a:2,e:'Sisi kiri aturan CFG harus tepat satu non-terminal. Hanya A → aAb yang memenuhi; aturan lain bergantung pada konteks atau sisi kirinya bukan satu non-terminal.'},
  {id:'h4',q:'PDA untuk aⁿbⁿ berada di q₁, membaca b, dengan puncak stack A. Apa yang terjadi?',o:['Push A','Pop A dan tetap di q₁','Pindah ke q₂ tanpa membaca input','String langsung ditolak'],a:1,e:'δ(q₁, b, A) = (q₁, ε): setiap b memasangkan diri dengan satu A di stack, lalu A diambil (pop).'}
,
  {id:'h9',q:'PDA aⁿbⁿ membaca aaabb sampai habis. Bagaimana hasil dan alasannya?',o:['Diterima, karena urutannya a lalu b','Ditolak: input habis tetapi masih tersisa satu keranjang A di atas Z₀','Ditolak: b datang saat menara kosong','Diterima, karena stack tidak pernah kosong'],a:1,e:'Tiga a mendorong tiga A, dua b hanya mengambil dua. Saat input habis puncak stack masih A, sehingga transisi ε ke q₂ tidak bisa dipakai: a lebih banyak dari b.'},
  {id:'h10',q:'PDA aⁿbⁿ membaca aabbb. Di mana mesin berhenti?',o:['Setelah a kedua, karena stack penuh','Pada b ketiga: menara sudah kembali ke Z₀, jadi tidak ada A untuk di-pop','Di akhir input, lalu diterima','Pada b pertama, karena state masih q₀'],a:1,e:'Dua b pertama mengambil dua A. b ketiga datang ketika puncak stack Z₀ dan tidak ada transisi δ(q₁, b, Z₀): ditolak karena b lebih banyak dari a.'},
  {id:'h5',q:'Pada parse tree, simpul daun berisi…',o:['Non-terminal','Terminal (atau ε)','Aturan produksi','Hanya simbol awal'],a:1,e:'Daun parse tree selalu terminal atau ε. Dibaca dari kiri ke kanan, daun-daun itu membentuk string yang diturunkan (yield). Simpul dalam adalah non-terminal.'},
  {id:'h6',q:'Sebuah grammar disebut ambigu bila…',o:['Punya lebih dari satu simbol awal','Ada string yang memiliki dua parse tree berbeda','Memakai aturan ε','Bahasanya tak berhingga'],a:1,e:'Ambigu berarti ada string dengan dua atau lebih parse tree (setara: dua leftmost derivation berbeda). Contohnya E → E + E | E * E | id untuk id + id * id.'},
  {id:'h7',q:'Grammar S → (S) | SS | ε menghasilkan bahasa…',o:['Semua untai kurung apa pun','Kurung seimbang','Hanya ( yang diikuti )','Palindrom atas ( dan )'],a:1,e:'S → (S) selalu menutup setiap ( yang dibuka, SS menyambung dua kelompok seimbang, dan ε mengakhiri derivasi. Hasilnya tepat bahasa kurung seimbang.'},
  {id:'h8',q:'Mengapa palindrom genap {wwᴿ} membutuhkan PDA nondeterministik?',o:['Karena alfabetnya dua simbol','Karena mesin harus menebak titik tengah string untuk beralih dari push ke pop','Karena stack harus dikosongkan dua kali','Karena palindrom bukan CFL'],a:1,e:'Tanpa penanda tengah, mesin deterministik tidak tahu kapan berhenti push dan mulai pop. PDA nondeterministik mencoba setiap kemungkinan titik tengah. Bila ada penanda, seperti {wcwᴿ}, DPDA sudah cukup.'}
 ],
 savana:[
  {id:'s1',q:'Bentuk aturan Context-Sensitive Grammar yang benar adalah…',o:['A → γ','αAβ → αγβ dengan γ tidak kosong','α → β tanpa batasan apa pun','A → aB atau A → a'],a:1,e:'Non-terminal A boleh diganti γ hanya bila diapit konteks α dan β, dan γ tidak boleh kosong sehingga derivasi tidak menyusut.'},
  {id:'s2',q:'Mengapa PDA tidak bisa mengenali aⁿbⁿcⁿ?',o:['Karena alfabetnya terdiri dari tiga simbol','Setelah stack dipakai mencocokkan a dengan b, tidak tersisa ingatan untuk memeriksa c','Karena PDA tidak punya state akhir','Karena string-nya terlalu panjang'],a:1,e:'Satu stack hanya bisa mencocokkan satu pasangan hitungan. Pumping lemma untuk CFL membuktikan bahwa aⁿbⁿcⁿ memang bukan CFL.'},
  {id:'s3',q:'Apa pembeda utama LBA dari Mesin Turing biasa?',o:['LBA tidak bisa menulis ke pita','Head LBA hanya boleh bergerak di bagian pita yang berisi input','LBA memakai dua stack','LBA selalu deterministik'],a:1,e:'LBA adalah Mesin Turing yang pitanya dibatasi oleh penanda [ dan ] di sekitar input, sehingga memorinya linear terhadap panjang input.'},
  {id:'s4',q:'Pada simulasi patroli, Ranger di state q₀ membaca Y. Artinya…',o:['Masih ada zebra yang belum tercatat di pos itu','Semua gajah sudah tercatat; tinggal memastikan sisa pita hanya Y dan Z','String pasti ditolak','Ranger harus kembali ke pagar kiri'],a:1,e:'Di awal putaran Ranger mencari a. Bila yang ditemukan Y, semua a sudah menjadi X, sehingga Ranger pindah ke q₄ untuk memverifikasi sisa pita.'},
  {id:'s9',q:'LBA aⁿbⁿcⁿ memeriksa aabbc. Mengapa string ini ditolak?',o:['Karena head melewati pagar ]','Pada putaran kedua Ranger mencari jerapah c untuk melengkapi trio, tetapi tiba di pagar ]: jerapah kurang satu','Karena huruf a tidak boleh muncul dua kali','Karena pita terlalu pendek untuk ditulisi X, Y, Z'],a:1,e:'Putaran 1 menandai a, b, c menjadi X, Y, Z. Putaran 2 menandai a dan b kedua, lalu mencari c yang belum ditandai di kanan; ia tiba di pagar ] tanpa menemukannya. Jumlah c tidak seimbang.'},
  {id:'s10',q:'LBA memeriksa abcabc. Kapan Ranger menolaknya?',o:['Saat membaca a pertama','Di putaran kedua: Ranger bertemu Y dan menganggap semua a sudah tercatat, lalu pemeriksaan sisa pita menemukan a yang belum tercatat','Ketika head menyentuh pagar [','Tidak pernah, string ini diterima'],a:1,e:'Putaran 1 menandai trio pertama. Di awal putaran 2 Ranger bertemu Y, artinya semua a dianggap tercatat; fase pemeriksaan lalu menemukan a setelah Z. Satwanya tidak berkelompok gajah-zebra-jerapah.'},
  {id:'s5',q:'Sifat non-contracting pada CSG berarti…',o:['Setiap langkah derivasi tidak membuat bentuk sentensial lebih pendek','Grammar tidak boleh memakai non-terminal','Setiap string panjangnya genap','Derivasi selalu selesai dalam satu langkah'],a:0,e:'Karena γ tidak kosong, |αAβ| ≤ |αγβ|: panjang bentuk sentensial tidak pernah turun. Sifat inilah yang membuat keanggotaan CSL selalu bisa diputuskan.'},
  {id:'s6',q:'Pada aturan bB → bb, huruf b di sebelah kiri B berperan sebagai…',o:['Konteks kiri α','Non-terminal yang diganti','Konteks kanan β','Simbol awal'],a:0,e:'Dalam bentuk αAβ → αγβ: α = b, A = B, β = ε, dan γ = b. B hanya boleh berubah menjadi b bila tepat di kirinya ada b.'},
  {id:'s7',q:'Mengapa setiap CSL bersifat decidable?',o:['Karena CSG tidak memiliki aturan produksi','Karena derivasi non-contracting cukup diperiksa pada bentuk sentensial sepanjang ≤ |w|, dan jumlahnya berhingga','Karena LBA selalu deterministik','Karena setiap CSL berhingga'],a:1,e:'Untuk menguji w, semua bentuk sentensial yang lebih panjang dari |w| bisa diabaikan, sebab panjang tidak pernah turun. Ruang pencariannya berhingga, sehingga pemeriksaan pasti berhenti.'},
  {id:'s8',q:'Aturan pemrograman manakah yang berada di luar kemampuan CFG?',o:['Kurung harus seimbang','Variabel harus dideklarasikan sebelum dipakai','Ekspresi aritmetika boleh bersarang','Blok kode boleh berisi blok lain'],a:1,e:'Memeriksa deklarasi berarti mencocokkan nama yang sama di dua tempat berjauhan, mirip bahasa {wcw} yang bukan CFL. Kompilator menanganinya pada analisis semantik dengan tabel simbol.'}
 ]
};
const QW={
 h1:{0:'Type 3 adalah bahasa reguler (finite automaton). CFL lebih luas karena butuh stack.',2:'Type 1 adalah CSL, satu tingkat di atas CFL; aturannya boleh melihat konteks.',3:'Type 0 adalah bahasa tanpa batasan aturan (Mesin Turing), jauh lebih luas dari CFL.'},
 h2:{0:'Banyaknya simbol tidak menentukan kelas: a*b* juga memakai dua simbol dan tetap reguler.',2:'Panjang genap bisa diperiksa finite automaton dengan 2 state; masalahnya adalah kesamaan jumlah a dan b.',3:'Ini bukan soal simbol awal: kelas bahasa ditentukan oleh ingatan yang dibutuhkan mesin.'},
 h3:{0:'Sisi kiri aA memuat a sebagai tetangga kiri: itu bentuk peka konteks.',1:'Sisi kiri AB berisi dua simbol, jadi bukan bentuk A → γ.',3:'Sisi kiri ab hanya terminal; aturan CFG harus mengganti tepat satu non-terminal.'},
 h4:{0:'Push terjadi saat membaca a. Membaca b berarti memasangkan, jadi A justru diambil.',2:'Transisi ε ke q₂ hanya dipakai saat puncak stack Z₀, bukan A.',3:'Ada transisi δ(q₁, b, A), jadi mesin tidak macet di sini.'},
 h5:{0:'Non-terminal selalu menjadi simpul dalam karena masih bercabang.',2:'Aturan produksi tidak menjadi simpul; ia terlihat sebagai percabangan induk ke anak-anaknya.',3:'Simbol awal adalah akar pohon, bukan daun.'},
 h6:{0:'Menurut definisi, grammar hanya punya satu simbol awal.',2:'Aturan ε tidak membuat ambigu; S → aSb | ε tetap tak ambigu.',3:'Banyak bahasa tak berhingga punya grammar tak ambigu, misalnya aⁿbⁿ.'},
 h7:{0:'Untai seperti )( tidak bisa diturunkan, karena setiap ( lahir bersama pasangan )-nya.',2:'SS menyambung dua kelompok, jadi ()() juga dihasilkan: tidak hanya satu ( diikuti ).',3:'()() dihasilkan grammar ini, padahal dibaca terbalik menjadi )()(: bukan palindrom.'},
 h8:{0:'Banyaknya simbol tidak memengaruhi determinisme; {wcwᴿ} cukup dikenali DPDA.',2:'Stack hanya dikosongkan sekali, saat paruh kedua dicocokkan dengan paruh pertama.',3:'Palindrom adalah CFL: S → aSa | bSb | ε menghasilkannya.'},
 h9:{0:'Urutannya memang a lalu b, tetapi PDA juga memeriksa jumlah lewat isi stack: satu A masih tersisa.',2:'Tidak ada b yang datang saat menara kosong; justru menara belum kosong ketika input habis.',3:'Karena stack tidak kembali ke Z₀, mesin tidak bisa pindah ke state akhir q₂.'},
 h10:{0:'Stack PDA tak terbatas, jadi tidak pernah penuh.',2:'b ketiga tidak bisa diproses, jadi mesin berhenti sebelum input habis dan menolak.',3:'Membaca b di q₀ dengan puncak A adalah transisi sah: pop A lalu pindah ke q₁.'},
 s1:{0:'A → γ adalah bentuk CFG yang tidak melihat konteks.',2:'Tanpa batasan apa pun adalah Type 0 (unrestricted).',3:'A → aB | a adalah bentuk grammar reguler (Type 3).'},
 s2:{0:'Tiga simbol bukan masalahnya: aⁿbⁿcᵐ juga tiga simbol dan tetap CFL.',2:'PDA punya state akhir; masalahnya ada pada ingatan yang hanya satu stack.',3:'Panjang string tidak membatasi PDA karena stack-nya tak terbatas.'},
 s3:{0:'LBA justru menulis penanda seperti X, Y, Z ke pita.',2:'Mesin dengan dua stack sekuat Mesin Turing; LBA memakai pita berpagar.',3:'LBA umumnya nondeterministik; apakah versi deterministiknya setara masih soal terbuka.'},
 s4:{0:'Y adalah zebra yang sudah tercatat, bukan zebra yang belum.',2:'Bertemu Y di q₀ belum berarti gagal; Ranger lalu memeriksa sisa pita.',3:'Ranger tidak perlu kembali; ia melanjutkan pemeriksaan ke kanan.'},
 s5:{1:'CSG tetap memakai non-terminal; non-contracting hanya membatasi panjang.',2:'Panjang genap tidak berkaitan: abc (panjang 3) dihasilkan CSG.',3:'Derivasi boleh banyak langkah; yang dijamin hanyalah panjangnya tidak turun.'},
 s6:{1:'Yang diganti adalah B (huruf kapital); b di kirinya hanya diperiksa, tidak diubah.',2:'Konteks kanan β berada di kanan B; pada aturan ini β kosong.',3:'Simbol awal grammar ini adalah S.'},
 s7:{0:'CSG punya aturan produksi; tanpa aturan tidak ada bahasa.',2:'LBA umumnya nondeterministik, dan itu tidak menghalangi decidability.',3:'aⁿbⁿcⁿ adalah CSL yang tak berhingga.'},
 s8:{0:'Kurung seimbang adalah contoh klasik CFL.',2:'Ekspresi bersarang ditangani CFG lewat aturan seperti F → ( E ).',3:'Blok di dalam blok adalah struktur bersarang, wilayah CFG.'},
 s9:{0:'Head LBA tidak pernah keluar pagar; pagar justru menandai bahwa c tidak ditemukan.',2:'a boleh muncul berapa pun, asal jumlahnya sama dengan b dan c.',3:'Pita sepanjang input cukup, karena penanda menimpa simbol di tempatnya.'},
 s10:{0:'a pertama sah: Ranger menandainya X lalu mencari b.',2:'Pagar [ hanya titik balik patroli, bukan alasan penolakan.',3:'Urutannya tidak berkelompok, jadi abcabc bukan anggota aⁿbⁿcⁿ.'}};
const QZ={hutan:[],savana:[]},QZ_ALL=[];
function drawQuiz(z,fresh){
 const B=QZB[z];let ids=!fresh&&Array.isArray(S.draw[z])?S.draw[z].filter(id=>B.some(q=>q.id===id)):[];
 if(ids.length!==4){const prev=new Set(fresh?QZ[z].map(q=>q.id):[]);const pool=B.filter(q=>!prev.has(q.id)).map(q=>q.id).sort(()=>Math.random()-.5);
  const rest=B.filter(q=>prev.has(q.id)).map(q=>q.id).sort(()=>Math.random()-.5);ids=[...pool,...rest].slice(0,4);S.draw[z]=ids;save()}
 QZ[z].splice(0,QZ[z].length,...ids.map(id=>B.find(q=>q.id===id)));
 QZ_ALL.splice(0,QZ_ALL.length,...QZ.hutan,...QZ.savana);
}
drawQuiz('hutan');drawQuiz('savana');
function renderQuiz(){
 $$('[data-quiz]').forEach(box=>{
  const z=box.dataset.quiz;
  if(DIO[z]){DIO[z].render();return}
  box.innerHTML=QZ[z].map((q,qi)=>{const ans=S.quiz[q.id],has=ans!==undefined;
   return `<div class="q"><p>${qi+1}. ${esc(q.q)}</p><div class="opts">${q.o.map((o,i)=>`<button data-q="${q.id}" data-i="${i}"${has?' disabled':''} class="${has&&i===q.a?'right':''}${has&&i===ans&&ans!==q.a?' wrong':''}">${esc(o)}</button>`).join('')}</div>${has?`<p class="ex"><b class="${ans===q.a?'ok':'bad'}">${ans===q.a?'Tepat!':'Belum tepat.'}</b> ${esc(q.e)}</p>`:''}</div>`}).join('')
  +`<div><button class="btn ghost" data-qreset="${z}">Ulangi kuis</button> <span class="note" style="margin-left:8px">${QZ[z].filter(q=>S.quiz[q.id]===q.a).length}/${QZ[z].length} benar</span></div>`;
 });
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-q]');
 if(b&&!b.disabled){S.quiz[b.dataset.q]=+b.dataset.i;save();const q=QZ_ALL.find(x=>x.id===b.dataset.q);window.FX&&FX.sfx&&FX.sfx(q&&q.a===+b.dataset.i?'win':'fail');renderQuiz();renderProg();return}
 const r=e.target.closest('[data-qreset]');
 if(r){QZ[r.dataset.qreset].forEach(q=>delete S.quiz[q.id]);drawQuiz(r.dataset.qreset,true);QZ[r.dataset.qreset].forEach(q=>delete S.quiz[q.id]);save();renderQuiz();renderProg()}
});

/* ---------------- kuis diorama: hewan boneka kertas yang mendekat ---------------- */
const DIOSTEP=[{x:360,y:374,s:.3},{x:296,y:421,s:.46},{x:426,y:471,s:.64},{x:300,y:536,s:.86},{x:400,y:616,s:1.08}];
function fqTw(ms,fn,done){if(reduce)ms=1;const t0=performance.now(),ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
 (function f(now){const p=Math.min(1,(now-t0)/ms);fn(ease(p),p);if(p<1)requestAnimationFrame(f);else done&&done()})(t0)}
function fqWob(cx,cy,rx,ry,sd){let d='';for(let i=0;i<=96;i++){const t=i/96*Math.PI*2,r=1+.05*Math.sin(3*t+sd)+.035*Math.sin(7*t+sd*2)+.022*Math.sin(13*t+sd*3);d+=(i?'L':'M')+(cx+Math.cos(t)*rx*r).toFixed(1)+' '+(cy+Math.sin(t)*ry*r).toFixed(1)}return d+'Z'}
function fqHill(base,amp,sd){let s=sd;const r=()=>(s=(s*9301+49297)%233280)/233280;let d=`M-20 700V${base}`,x=-20;
 while(x<1020){const w=80+r()*100,h=(r()-.35)*amp;d+=`Q${(x+w/2).toFixed(0)} ${(base-h*2).toFixed(0)} ${(x+w).toFixed(0)} ${base}`;x+=w}return d+'V700Z'}
const fqMush=(x,y,s)=>`<g filter="url(#diecutS)" transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0C-6-14-5-26-4-34H4C5-26 6-14 6 0Z" fill="#f3e6cc"/><path d="M-26-30C-26-54 26-54 26-30C10-26-10-26-26-30Z" fill="#d9463b"/><circle cx="-12" cy="-38" r="3.6" fill="#fffaf0"/><circle cx="4" cy="-45" r="3" fill="#fffaf0"/><circle cx="14" cy="-34" r="3.2" fill="#fffaf0"/></g>`;
const fqFlower=(x,y,s,r,c='#fffaf0',m='#e8b04a')=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-15" rx="10" ry="16" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="7" fill="${m}"/></g>`;
const fqTuft=(x,y,s,c)=>`<use href="#tuft" transform="translate(${x} ${y}) scale(${s})" fill="${c}"/>`;
const PIN=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.6" fill="#e0b84f" stroke="#7a5a20" stroke-width="1.2"/>`;
const FQDEFS=`<defs><filter id="fqsh" x="-5%" y="-10%" width="110%" height="125%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#0c1a10" flood-opacity=".42"/></filter>
 <radialGradient id="fqglow" cx="36%" cy="38%" r="40%"><stop offset="0" stop-color="#fbf7ea"/><stop offset="1" stop-color="#d9dcc4"/></radialGradient>
 <linearGradient id="svsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4b26e"/><stop offset=".55" stop-color="#f7c98c"/><stop offset="1" stop-color="#fde3b4"/></linearGradient></defs>`;

/* boneka kancil (hutan) */
const KANCIL=`<g class="p-root" filter="url(#diecutS)"><g class="p-bob">
 <g class="p-HF"><path d="M-40-96C-48-60-44-30-46-2L-36-2C-34-30-28-62-24-96Z" fill="#8a5a30"/><rect x="-47" y="-6" width="12" height="7" rx="2" fill="#3b2414"/></g>
 <g class="p-FF"><path d="M30-98C32-60 34-30 32-2L42-2C44-30 46-64 50-98Z" fill="#8a5a30"/><rect x="31" y="-6" width="12" height="7" rx="2" fill="#3b2414"/></g>
 <g class="p-Tail"><path d="M-66-122C-80-134-92-128-90-116C-82-112-74-114-64-116Z" fill="#a86c3a"/><path d="M-88-118C-82-116-74-116-66-118L-66-116C-76-112-84-112-89-115Z" fill="#fffaf0"/>${PIN(-66,-120)}</g>
 <path d="M-70-118C-72-150-20-162 30-152C64-146 74-120 64-100C52-80-40-78-62-92C-70-98-72-108-70-118Z" fill="#c88a52"/>
 <path d="M-46-92C-20-84 30-84 56-102C44-88-20-82-46-92Z" fill="#f0d6ab"/>
 <path d="M-40-140C-20-146 0-146 20-142M-50-128C-36-132-24-132-12-130" stroke="#a86c3a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
 <g class="p-H"><path d="M-62-112C-70-84-58-62-52-56C-54-34-50-16-52-2L-41-2C-40-20-40-40-34-62C-26-80-26-104-40-116Z" fill="#b07740"/><rect x="-53" y="-6" width="13" height="7" rx="2" fill="#3b2414"/>${PIN(-44,-100)}</g>
 <g class="p-F"><path d="M30-108C26-80 36-50 34-2L45-2C46-44 48-76 54-104Z" fill="#b07740"/><rect x="33" y="-6" width="13" height="7" rx="2" fill="#3b2414"/>${PIN(42,-102)}</g>
 <g class="p-Head">
  <path d="M34-140C40-168 54-188 66-196L84-186C74-172 62-152 58-128Z" fill="#c88a52"/>
  <path d="M50-150C58-160 64-170 70-180M56-142C62-150 68-158 74-166" stroke="#fffaf0" stroke-width="3" stroke-linecap="round" opacity=".85"/>
  <g class="p-Ear"><path d="M64-208C56-232 64-248 75-247C81-236 79-222 74-206Z" fill="#a86c3a"/><path d="M67-212C63-228 67-238 73-239C76-230 75-222 72-210Z" fill="#e9b9a0"/></g>
  <path d="M58-206C66-222 92-222 104-206C112-198 124-194 127-186C127-178 117-175 106-177C94-178 78-176 66-184C58-190 54-198 58-206Z" fill="#c88a52"/>
  <circle cx="125" cy="-186" r="4.2" fill="#3b2414"/>
  <g class="p-eyeO"><ellipse cx="90" cy="-200" rx="5.2" ry="6.2" fill="#2a1a0a"/><circle cx="92" cy="-202.5" r="1.7" fill="#fff"/></g>
  <path class="p-eyeC" d="M84-200Q90-206 96-200" stroke="#2a1a0a" stroke-width="2.6" fill="none" stroke-linecap="round" style="display:none"/>
  <ellipse class="p-blush" cx="101" cy="-188" rx="6.5" ry="3.6" fill="#f2a0a0" opacity="0"/>
  <path d="M40-150C52-141 70-145 81-156L85-146C72-133 52-131 38-140Z" fill="#3f8a52"/><path d="M44-140L36-118L50-128Z" fill="#3f8a52"/><circle cx="58" cy="-143" r="2" fill="#fffaf0"/><circle cx="70" cy="-147" r="2" fill="#fffaf0"/>
  ${PIN(46,-134)}
 </g>
 <ellipse class="p-hit" cx="25" cy="-140" rx="115" ry="85" fill="transparent" pointer-events="all"/>
</g></g>`;

/* boneka anak gajah (savana) */
const GAJAH=`<g class="p-root" filter="url(#diecutS)"><g class="p-bob">
 <g class="p-HF"><path d="M-54-80C-56-50-56-24-54-2H-32C-32-26-30-52-28-80Z" fill="#7d838c"/><path d="M-52-6h18" stroke="#f3ead8" stroke-width="3" stroke-linecap="round"/></g>
 <g class="p-FF"><path d="M18-84C18-52 18-24 18-2H40C40-26 42-54 44-84Z" fill="#7d838c"/><path d="M20-6h18" stroke="#f3ead8" stroke-width="3" stroke-linecap="round"/></g>
 <g class="p-Tail"><path d="M-78-112C-92-104-96-90-94-76" stroke="#8b919a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-98-80L-94-66L-89-79Z" fill="#4b4f56"/>${PIN(-78,-110)}</g>
 <path d="M-82-112C-84-150-40-168 10-164C50-160 74-140 74-108C74-80 52-64 10-62C-40-60-82-72-82-112Z" fill="#9aa0a8"/>
 <path d="M-56-138C-30-156 20-156 46-140L42-100C10-92-30-94-58-104Z" fill="#e39314"/><path d="M-56-138C-30-156 20-156 46-140" stroke="#fffaf0" stroke-width="3" fill="none" stroke-dasharray="6 5"/><path d="M-58-104C-30-94 10-92 42-100" stroke="#c2410c" stroke-width="4" fill="none"/>
 <g fill="#fffaf0"><circle cx="-30" cy="-124" r="3"/><circle cx="-6" cy="-128" r="3"/><circle cx="18" cy="-124" r="3"/></g>
 <g class="p-H"><path d="M-60-90C-62-56-60-26-58-2H-32C-32-26-30-56-26-92Z" fill="#a6acb4"/><path d="M-56-6h20" stroke="#f3ead8" stroke-width="3" stroke-linecap="round"/>${PIN(-44,-82)}</g>
 <g class="p-F"><path d="M22-92C22-56 24-26 24-2H50C50-26 52-58 54-92Z" fill="#a6acb4"/><path d="M26-6h20" stroke="#f3ead8" stroke-width="3" stroke-linecap="round"/>${PIN(38,-84)}</g>
 <g class="p-Head">
  <circle cx="76" cy="-132" r="40" fill="#a6acb4"/>
  <g class="p-Trunk"><path d="M100-122C118-112 124-92 122-70C122-60 132-56 137-63L143-59C136-44 112-48 110-68C110-90 106-106 92-114Z" fill="#a6acb4"/><path d="M114-100h8M116-88h8M116-76h7" stroke="#858b94" stroke-width="2" stroke-linecap="round"/>${PIN(104,-120)}</g>
  <g class="p-Ear"><path d="M62-166C28-178 10-142 18-110C26-88 50-92 64-108C70-124 70-150 62-166Z" fill="#9aa0a8"/><path d="M56-156C34-162 24-138 30-116C36-102 50-104 58-114C62-126 62-144 56-156Z" fill="#e8b8bd"/>${PIN(60,-150)}</g>
  <g class="p-eyeO"><ellipse cx="92" cy="-140" rx="5.4" ry="6.6" fill="#2a1a0a"/><circle cx="94" cy="-142.5" r="1.8" fill="#fff"/></g>
  <path class="p-eyeC" d="M86-140Q92-147 98-140" stroke="#2a1a0a" stroke-width="2.8" fill="none" stroke-linecap="round" style="display:none"/>
  <ellipse class="p-blush" cx="100" cy="-122" rx="7" ry="4" fill="#f2a0a0" opacity="0"/>
  <path d="M60-172C70-186 92-186 100-170" stroke="#8b919a" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${PIN(52,-118)}
 </g>
 <ellipse class="p-hit" cx="20" cy="-110" rx="120" ry="80" fill="transparent" pointer-events="all"/>
</g></g>`;

function hutanSVG(P){
 const R=[[150,130,'#6f9d82'],[205,178,'#5b8b70'],[262,228,'#48795e'],[335,288,'#37684e'],[425,352,'#2a5a42']];
 const H=[[352,12,'#3f6f56',3],[421,10,'#4f8461',5],[471,12,'#62966a',8],[536,10,'#7fb074',11],[616,9,'#a4cc8a',14]];
 const ring=i=>`<path fill-rule="evenodd" fill="${R[i][2]}" filter="url(#fqsh)" d="M-20-20H1020V700H-20Z${fqWob(360+(i%2?8:-6),250,R[i][0],R[i][1],i*1.7+1)}"/>`;
 const hill=i=>`<path fill="${H[i][2]}" filter="url(#fqsh)" d="${fqHill(H[i][0],H[i][1],H[i][3])}"/>`;
 return `${FQDEFS}<rect x="-20" y="-20" width="1040" height="720" fill="url(#fqglow)"/>
 <g fill="#bfcdb0" opacity=".8"><path d="M250 330L272 250L294 330Z"/><path d="M430 330L448 270L466 330Z"/><path d="M300 330L316 284L332 330Z"/></g>
 ${ring(0)}<g class="dio-slot">${P}</g>${hill(0)}${fqTuft(300,352,.45,'#2f5d48')}${fqTuft(430,350,.4,'#2f5d48')}
 ${ring(1)}${hill(1)}${fqMush(250,421,.5)}${fqTuft(470,421,.55,'#3d7052')}<g class="dio-slot"></g>
 ${ring(2)}${hill(2)}${fqMush(520,471,.62)}${fqMush(205,474,.5)}<g class="dio-slot"></g>
 ${ring(3)}${hill(3)}${fqMush(150,538,.85)}${fqTuft(520,536,.8,'#5f9a62')}<g class="dio-slot"></g>
 ${ring(4)}${hill(4)}<g class="dio-slot"></g>
 <g class="fqff">${[[330,300],[420,360],[250,420],[500,330],[380,470],[200,520],[560,430]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3.2" fill="#f3ffb0" style="animation-delay:${-i*.7}s"/>`).join('')}</g>
 <g filter="url(#diecut)">
  <path d="M-20 700V-20H96C72 120 62 280 82 450C94 560 112 640 132 700Z" fill="#9a6b45"/>
  <path d="M60 128C250 60 450 84 620 140C700 166 820 150 1020 104V150C820 196 700 210 620 184C450 126 250 112 70 172Z" fill="#9a6b45"/>
  <path d="M1020 700V-20H900C930 120 944 300 926 450C914 560 892 640 870 700Z" fill="#9a6b45"/>
  <path d="M20 40C30 200 26 400 40 640M950 60C940 220 944 420 930 640M180 120C320 96 460 110 600 150" stroke="#7a4f2e" stroke-width="3" fill="none" opacity=".5"/>
 </g>
 <g filter="url(#diecut)" fill="#a8d08a" style="color:#86b86c">
  <use href="#fr" transform="translate(-10 40) rotate(20) scale(.9)"/><use href="#fr" transform="translate(120 10) rotate(30) scale(.7)"/><use href="#fr" transform="translate(330 30) rotate(-160) scale(.6)"/><use href="#fr" transform="translate(470 40) rotate(15) scale(.65)"/><use href="#fr" transform="translate(700 20) rotate(160) scale(.75)"/><use href="#fr" transform="translate(860 60) rotate(-150) scale(.8)"/><use href="#fr" transform="translate(1010 90) rotate(-170) scale(.9)"/>
  <use href="#fr" transform="translate(-10 260) rotate(-20) scale(.75)" fill="#8cc072"/><use href="#fr" transform="translate(-10 420) rotate(-35) scale(.6)" fill="#8cc072"/>
 </g>
 <g filter="url(#diecutS)" transform="translate(246 112)"><path d="M18-2C34-4 44 10 30 18" stroke="#7d7a78" stroke-width="2.5" fill="none"/><ellipse cx="0" cy="-12" rx="16" ry="13" fill="#a9a5a2"/><circle cx="-12" cy="-26" r="9" fill="#a9a5a2"/><circle cx="-10" cy="-36" r="6" fill="#e9b9b4"/><circle cx="-20" cy="-25" r="1.8" fill="#2a1a0a"/><circle cx="-23" cy="-21" r="1.8" fill="#d98a8a"/></g>
 <g filter="url(#diecut)">
  <use href="#fr" transform="translate(-20 650) rotate(-55) scale(1.1)" fill="#2f6b3f" style="color:#245733"/><use href="#fr" transform="translate(30 660) rotate(-80) scale(.9)" fill="#4f9659" style="color:#3a7a45"/>
  <use href="#fr" transform="translate(1020 660) rotate(-125) scale(1)" fill="#2f6b3f" style="color:#245733"/>
  ${fqFlower(70,600,1.1,10)}${fqFlower(150,640,.9,-20)}${fqFlower(40,520,.8,30)}${fqFlower(620,628,.9,12)}${fqMush(190,650,1.15)}
 </g>`;
}
function savanaSVG(P){
 const H=[[352,12,'#a65a37',3],[421,10,'#b9693e',5],[471,12,'#cb7d45',8],[536,10,'#dc9a52',11],[616,9,'#e9b764',14]];
 const hill=i=>`<path fill="${H[i][2]}" filter="url(#fqsh)" d="${fqHill(H[i][0],H[i][1],H[i][3])}"/>`;
 const grass=(x,y,s,c)=>fqTuft(x,y,s,c);
 return `${FQDEFS}<rect x="-20" y="-20" width="1040" height="720" fill="url(#svsky)"/>
 <g class="pend" style="transform-origin:360px 0px"><line x1="330" y1="-10" x2="330" y2="140" stroke="#7d5a3a" stroke-width="1.6"/><line x1="390" y1="-10" x2="390" y2="140" stroke="#7d5a3a" stroke-width="1.6"/>
  <g filter="url(#fqsh)"><circle cx="360" cy="235" r="122" fill="#ffe9b0"/><circle cx="360" cy="235" r="94" fill="#ffd77f"/><circle cx="360" cy="235" r="68" fill="#ffc35e"/></g></g>
 <g class="pend b" style="transform-origin:600px 0px"><line x1="600" y1="-10" x2="600" y2="96" stroke="#7d5a3a" stroke-width="1.4"/><g filter="url(#diecutS)" fill="#fffaf0"><use href="#cloud" transform="translate(600 116) scale(.55)"/></g></g>
 <path d="M-20 700V320H90L120 296H250L280 322H470L520 300H610L640 326H1020V700Z" fill="#c9805a" filter="url(#fqsh)"/>
 <g fill="#9a5638"><use href="#acacia" transform="translate(150 322) scale(.42)"/><use href="#giraffe" transform="translate(470 324) scale(.36)"/><use href="#giraffe" transform="translate(505 324) scale(.28)"/><use href="#acacia" transform="translate(600 324) scale(.34)"/></g>
 <g stroke="#7a3d22" stroke-width="2.2" fill="none"><path d="M210 190Q218 182 226 190Q234 182 242 190"/><path d="M250 170Q256 164 262 170Q268 164 274 170"/></g>
 <g class="dio-slot">${P}</g>${hill(0)}${grass(260,352,.4,'#8a4628')}${grass(470,350,.4,'#8a4628')}
 ${hill(1)}${grass(230,421,.55,'#9a5230')}<g filter="url(#diecutS)" transform="translate(500 421) scale(.55)"><path d="M-30 0C-26-40-14-80 0-96C14-80 26-40 30 0Z" fill="#b5653a"/><path d="M-8-60C-4-74 4-74 8-60" stroke="#8a4628" stroke-width="3" fill="none"/></g><g class="dio-slot"></g>
 ${hill(2)}${grass(540,471,.7,'#a85e33')}<g filter="url(#diecutS)" fill="#7d8a3e"><use href="#bush" transform="translate(200 474) scale(.5)"/></g><g class="dio-slot"></g>
 ${hill(3)}${grass(150,538,.9,'#b56f3a')}${grass(540,536,.85,'#b56f3a')}<g class="dio-slot"></g>
 ${hill(4)}<g class="dio-slot"></g>
 <g class="fqff">${[[330,300],[420,360],[250,420],[500,330],[380,470],[200,520],[560,430]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#fff3c4" style="animation-delay:${-i*.7}s"/>`).join('')}</g>
 <g filter="url(#diecut)">
  <path d="M40 700C70 520 110 330 170 190C200 126 262 92 336 70L344 94C278 112 232 150 208 210C160 340 132 520 118 700Z" fill="#6b3f24"/>
  <path d="M196 236C150 200 110 176 60 168L58 184C104 190 142 210 184 250Z" fill="#6b3f24"/>
  <path d="M-20 96C80 40 260 30 420 58C560 26 780 20 1020 64V124C800 98 600 110 430 104C280 120 100 120 -20 156Z" fill="#7d8a3e"/>
  <path d="M-20 60C120 10 300 4 430 26C600 0 800 0 1020 30V84C820 60 620 70 440 70C300 84 120 84 -20 118Z" fill="#a3b15a"/>
  <path d="M-20 160C20 150 60 150 100 160C60 176 20 178-20 176Z" fill="#8f9e4c"/>
 </g>
 <g filter="url(#diecutS)" transform="translate(300 108)"><path d="M0-4C-2 10 6 18 0 26" stroke="#7a5a2e" stroke-width="2" fill="none"/><ellipse cx="0" cy="40" rx="15" ry="18" fill="#c9a55a"/><path d="M-6 50h12" stroke="#8a6a38" stroke-width="2"/></g>
 <g filter="url(#diecutS)" transform="translate(372 96)"><ellipse cx="0" cy="-10" rx="13" ry="10" fill="#f2c230"/><circle cx="11" cy="-18" r="7" fill="#f2c230"/><path d="M17-19L24-17L17-15Z" fill="#7a4a1a"/><circle cx="12" cy="-20" r="1.6" fill="#2a1a0a"/><path d="M-12-8L-22-2L-12-4Z" fill="#c99a20"/></g>
 <g filter="url(#diecut)" fill="#8a4a22">
  <use href="#tuft" transform="translate(30 712) scale(2.3)"/><use href="#tuft" transform="translate(110 712) scale(1.7) rotate(8)"/><use href="#tuft" transform="translate(600 712) scale(1.5) rotate(-6)" fill="#a85e2c"/><use href="#tuft" transform="translate(1000 712) scale(2.2)"/>
  ${fqFlower(160,640,.7,10,'#ffd166','#c2410c')}${fqFlower(60,600,.6,-15,'#ffd166','#c2410c')}${fqFlower(560,650,.6,20,'#ffd166','#c2410c')}
 </g>
 <g filter="url(#diecutS)" transform="translate(220 690) scale(1.3)"><use href="#meerkat"/></g>`;
}

const DIO_CFG={
 hutan:{who:'Kancil',pet:'pet',quiz:()=>QZ.hutan,svg:hutanSVG,puppet:KANCIL,label:'Diorama hutan kertas berbentuk terowongan; seekor kancil mendekat setiap jawaban benar',
  piv:{H:[-44,-100],F:[42,-102],HF:[-34,-94],FF:[40,-98],Head:[46,-134],Tail:[-66,-120],Ear:[70,-208]},
  anchor:{back:[-15,-150],head:[80,-214],bang:[95,-250],pet:[70,-190],spread:[40,-200]},
  far:'Kancil masih mengintip dari kejauhan',near:c=>`Kancil sudah ${c} langkah lebih dekat`,
  ok:'Tepat! Kancil melompat mendekat.',bad:'Belum tepat. Kancil kaget dan melompat di tempat.',
  win:'Semua benar! Kancil sudah tiba di depanmu.',btn:'Elus kancil',done:'Kancil kini sahabatmu!',badge:'Sahabat Kancil',after:'Ia selalu menunggumu di hutan.',
  shy:'Kancil masih malu-malu dan belum mau dielus.'},
 savana:{who:'Anak gajah',pet:'pet2',quiz:()=>QZ.savana,svg:savanaSVG,puppet:GAJAH,label:'Diorama savana kertas saat senja; seekor anak gajah mendekat setiap jawaban benar',
  piv:{H:[-44,-82],F:[38,-84],HF:[-42,-78],FF:[30,-80],Head:[52,-118],Tail:[-78,-110],Ear:[60,-150],Trunk:[104,-120]},
  anchor:{back:[-10,-160],head:[78,-170],bang:[80,-200],pet:[70,-140],spread:[30,-150]},
  far:'Anak gajah masih bersembunyi di balik bukit',near:c=>`Anak gajah sudah ${c} langkah lebih dekat`,
  ok:'Tepat! Anak gajah melangkah mendekat.',bad:'Belum tepat. Anak gajah kaget dan mengangkat belalainya.',
  win:'Semua benar! Anak gajah sudah tiba di depanmu.',btn:'Elus anak gajah',done:'Anak gajah kini sahabatmu!',badge:'Sahabat Gajah',after:'Ia akan menyambutmu dengan belalainya.',
  shy:'Anak gajah masih malu-malu dan belum mau dielus.'}
};

function makeDio(zone){
 const C=DIO_CFG[zone],D={view:null,pos:{...DIOSTEP[0],f:1},k:-1,walking:false,hop:0,startleT:0,happyT:0,vis:false,raf:0,built:false,acc:0,lx:null,ly:null};
 let box,stage,card,fx,svg,root,P={},sel=c=>root.querySelector(c);
 const qs=()=>C.quiz(),correct=()=>qs().filter(q=>S.quiz[q.id]===q.a).length,done=()=>qs().every(q=>S.quiz[q.id]!==undefined),pettable=()=>done()&&correct()===qs().length;
 const world=(lx,ly)=>[D.pos.x+lx*D.pos.s*D.pos.f,D.pos.y+D.hop+ly*D.pos.s];
 function client(lx,ly){const [wx,wy]=world(lx,ly),pt=svg.createSVGPoint();pt.x=wx;pt.y=wy;const r=pt.matrixTransform(svg.getScreenCTM()),b=stage.getBoundingClientRect();return [r.x-b.left,r.y-b.top]}
 const rot=(k,a)=>{if(P[k])P[k].setAttribute('transform',`rotate(${a.toFixed(2)} ${C.piv[k][0]} ${C.piv[k][1]})`)};
 function frame(now){
  D.raf=0;const t=now/1000,st=now<D.startleT,hp=now<D.happyT,el=zone==='savana';
  let hn=0,fn=0,hf=0,ff=0,bob=Math.sin(t*2.2)*1.5,head=Math.sin(t*1.1)*5,tail=Math.sin(t*3)*10,
   ear=el?Math.sin(t*2)*6:((t%4.3)<.18?-18:0),trunk=Math.sin(t*1.4)*8;
  if(D.walking){const ph=t*(el?8:11);hn=Math.sin(ph)*(el?16:24);fn=-hn;hf=-Math.sin(ph)*(el?14:20);ff=-hf;bob=-Math.abs(Math.sin(ph))*(el?4:6);head=Math.sin(ph*2)*3;tail=Math.sin(t*9)*16;trunk=Math.sin(ph)*12;if(el)ear=Math.sin(ph)*8}
  if(st){ear=el?-22:-28;head=-10;tail=30;trunk=-45}
  if(hp){head=el?8+Math.sin(t*3)*3:14+Math.sin(t*3)*3;tail=Math.sin(t*16)*28;ear=el?Math.sin(t*11)*16:12;trunk=-60+Math.sin(t*4)*10}
  const p=D.pos;P.root.setAttribute('transform',`translate(${p.x.toFixed(1)} ${(p.y+D.hop).toFixed(1)}) scale(${(p.s*p.f).toFixed(3)} ${p.s.toFixed(3)})`);
  P.bob.setAttribute('transform',`translate(0 ${bob.toFixed(2)})`);
  rot('H',hn);rot('F',fn);rot('HF',hf);rot('FF',ff);rot('Head',head);rot('Tail',tail);rot('Ear',ear);rot('Trunk',trunk);
  P.eyeO.style.display=hp?'none':'';P.eyeC.style.display=hp?'':'none';P.blush.setAttribute('opacity',hp?'.85':'0');
  const A=C.anchor,[ax,ay]=world(A.back[0],A.back[1]+bob),[bx,by]=world(A.head[0],A.head[1]+bob);
  P.s1.setAttribute('x1',(ax+12).toFixed(1));P.s1.setAttribute('y1',-20);P.s1.setAttribute('x2',ax.toFixed(1));P.s1.setAttribute('y2',ay.toFixed(1));
  P.s2.setAttribute('x1',(bx-8).toFixed(1));P.s2.setAttribute('y1',-20);P.s2.setAttribute('x2',bx.toFixed(1));P.s2.setAttribute('y2',by.toFixed(1));
  if(D.vis&&!reduce)D.raf=requestAnimationFrame(frame);
 }
 const kick=()=>{if(!D.raf)D.raf=requestAnimationFrame(frame)};
 const slot=k=>svg.querySelectorAll('.dio-slot')[k];
 function place(k){Object.assign(D.pos,DIOSTEP[k],{f:1});D.k=k;slot(k).appendChild(P.root);kick()}
 function move(k){
  if(D.k<0){place(k);return}if(k===D.k)return;
  const a={...D.pos},b=DIOSTEP[k],far=Math.abs(k-D.k);let moved=false;
  D.walking=true;D.pos.f=b.x>=a.x?1:-1;
  fqTw(1100+far*250,(e,p)=>{D.pos.x=a.x+(b.x-a.x)*e;D.pos.y=a.y+(b.y-a.y)*e;D.pos.s=a.s+(b.s-a.s)*e;D.hop=-Math.sin(Math.PI*p)*(zone==='savana'?26:40)*D.pos.s;
    if(!moved&&p>.5){moved=true;slot(k).appendChild(P.root)}kick()},
   ()=>{D.walking=false;D.hop=0;D.pos.f=1;D.k=k;kick();if(k===DIOSTEP.length-1)bang('♥','#e5484d');const c=correct();if(c!==k)move(c)});
  D.k=k;
 }
 function bang(ch,color){const [x,y]=client(...C.anchor.bang),e=document.createElement('span');e.className='fq-bang';e.textContent=ch;e.style.left=x+'px';e.style.top=y+'px';if(color)e.style.color=color;fx.append(e);setTimeout(()=>e.remove(),1300)}
 function startle(){D.startleT=performance.now()+1000;bang('!');const s=D.pos.s;fqTw(480,(e,p)=>{D.hop=-Math.sin(Math.PI*p)*55*s;kick()},()=>{D.hop=0;kick()})}
 function heart(x,y){const e=document.createElement('span');e.className='fq-heart';e.style.left=x+'px';e.style.top=y+'px';e.style.setProperty('--dx',((Math.random()-.5)*60).toFixed(0)+'px');
  e.innerHTML='<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15 1 11 1 6.5A5.5 5.5 0 0 1 12 4a5.5 5.5 0 0 1 11 2.5C23 11 19 15 12 21Z" fill="#e5484d" stroke="#fffaf0" stroke-width="2"/></svg>';fx.append(e);setTimeout(()=>e.remove(),1200)}
 function pet(x,y,amt){
  if(!pettable())return;D.happyT=performance.now()+1300;kick();heart(x,y);window.FX&&FX.sfx&&FX.sfx(zone==='savana'?'toot':'purr');
  const was=S[C.pet]||0;S[C.pet]=Math.min(100,was+amt);save();
  const l=card.querySelector('.fq-love i'),n=card.querySelector('.fq-love b');if(l)l.style.width=S[C.pet]+'%';if(n)n.textContent=S[C.pet]+'%';
  if(was<100&&S[C.pet]>=100){const m=card.querySelector('.fq-msg');if(m)m.innerHTML=`<b class="ok">${C.done}</b> Lencana <b>${C.badge}</b> terbuka di Pencapaian.`;
   window.FX&&FX.sfx&&FX.sfx('win');renderProg();for(let i=0;i<10;i++)setTimeout(()=>{const s=C.anchor.spread,[hx,hy]=client(s[0]+Math.random()*80,s[1]+Math.random()*80);heart(hx,hy)},i*70)}
 }
 function build(){
  const art=(C.svg(C.puppet)).replace(/fqsh|fqglow|svsky/g,m=>m+'-'+zone);
  box.innerHTML=`<div class="fq fq-${zone}"><div class="fq-stage"><svg viewBox="0 0 1000 640" preserveAspectRatio="xMinYMid slice" role="img" aria-label="${C.label}">${art}<g class="fq-str" stroke="#fffaf0" stroke-width="1.6" opacity=".9"><line/><line/></g></svg><div class="fq-fx" aria-hidden="true"></div></div><div class="fq-card" aria-live="polite"></div></div>`;
  stage=box.querySelector('.fq-stage');card=box.querySelector('.fq-card');fx=box.querySelector('.fq-fx');svg=stage.querySelector('svg');root=svg;
  P={root:sel('.p-root'),bob:sel('.p-bob'),eyeO:sel('.p-eyeO'),eyeC:sel('.p-eyeC'),blush:sel('.p-blush')};
  for(const k of Object.keys(C.piv))P[k]=sel('.p-'+k);
  [P.s1,P.s2]=svg.querySelectorAll('.fq-str line');
  place(correct());
  new IntersectionObserver(es=>{D.vis=es[0].isIntersecting;if(D.vis)kick()}).observe(stage);
  const hit=sel('.p-hit');
  hit.addEventListener('pointermove',e=>{if(!pettable())return;if(e.pointerType!=='mouse'&&!e.buttons)return;
   const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
   if(D.lx!==null)D.acc+=Math.hypot(x-D.lx,y-D.ly);D.lx=x;D.ly=y;if(D.acc>70){D.acc=0;pet(x,y,4)}});
  hit.addEventListener('pointerleave',()=>{D.lx=null});
  hit.addEventListener('pointerdown',e=>{if(pettable()&&e.pointerType!=='mouse')e.preventDefault()});
  box.addEventListener('click',e=>{
   const o=e.target.closest('[data-fq]');
   if(o&&!o.disabled){const q=qs()[D.view],i=+o.dataset.fq;S.quiz[q.id]=i;save();const ok=i===q.a;window.FX&&FX.sfx&&FX.sfx(ok?'win':'fail');if(!ok)startle();render();renderProg();return}
   if(e.target.closest('[data-fqnext]')){D.view++;render();card.scrollTop=0;return}
   if(e.target.closest('[data-fqreset]')){qs().forEach(q=>delete S.quiz[q.id]);drawQuiz(zone,true);qs().forEach(q=>delete S.quiz[q.id]);save();D.view=null;render();renderProg();window.FX&&FX.sfx&&FX.sfx('paper');return}
   if(e.target.closest('[data-fqpet]')){const [x,y]=client(...C.anchor.pet);pet(x,y,10)}
  });
  D.built=true;
 }
 function render(){
  box=$(`[data-quiz="${zone}"]`);if(!box)return;if(!D.built)build();
  const Q=qs(),n=Q.length,c=correct();
  if(D.view===null){const u=Q.findIndex(q=>S.quiz[q.id]===undefined);D.view=u<0?n:u}
  let h=`<div class="fq-trail" aria-label="Kemajuan kuis">${Q.map((q,i)=>{const a=S.quiz[q.id],st=a===undefined?(i===D.view?'cur':''):(a===q.a?'ok':'bad');return `<span class="fq-st ${st}">${a===undefined?i+1:(a===q.a?'✓':'✗')}</span>`}).join('<i></i>')}<span class="fq-st goal" title="${C.who}">♥</span></div>`;
  if(D.view<n){
   const q=Q[D.view],ans=S.quiz[q.id],has=ans!==undefined;
   h+=`<p class="fq-k">Soal ${D.view+1} dari ${n} · ${c===0?C.far:C.near(c)}</p><h3 class="fq-q">${esc(q.q)}</h3>
   <div class="fq-opts">${q.o.map((o,i)=>`<button class="fq-opt${has&&i===q.a?' right':''}${has&&i===ans&&ans!==q.a?' wrong':''}" data-fq="${i}"${has?' disabled':''}><span>${'ABCD'[i]}</span>${esc(o)}</button>`).join('')}</div>
   ${has?`<div class="fq-fb ${ans===q.a?'fbok':'fbbad'}"><b>${ans===q.a?C.ok:C.bad}</b> ${ans!==q.a&&QW[q.id]&&QW[q.id][ans]?`<span class="fb-why"><i>Mengapa “${esc(q.o[ans])}” keliru:</i> ${esc(QW[q.id][ans])}</span><span class="fb-right"><i>Jawaban yang tepat: ${esc(q.o[q.a])}.</i> ${esc(q.e)}</span>`:esc(q.e)}</div><button class="btn" data-fqnext>${D.view+1<n?'Soal berikutnya':'Lihat hasil'}</button>`:''}`;
  }else if(c===n){
   const pv=S[C.pet]||0;
   h+=`<h3 class="fq-q">${C.win}</h3><p>Gerakkan kursor di atasnya, atau usap dengan jari, untuk mengelusnya.</p>
   <div class="fq-love"><span>Rasa sayang</span><div class="meter"><i style="width:${pv}%"></i></div><b>${pv}%</b></div>
   <p class="note fq-msg">${pv>=100?`<b class="ok">${C.done}</b> ${C.after}`:'Elus terus sampai rasa sayangnya penuh.'}</p>
   <div class="runrow"><button class="btn alt" data-fqpet>${C.btn}</button><button class="btn ghost" data-fqreset>Tantangan baru (soal acak)</button></div>`;
  }else{
   h+=`<h3 class="fq-q">Kamu benar ${c} dari ${n}.</h3><p>${C.shy} Jawab semua soal dengan benar agar ia berani mendekat sampai ke depanmu.</p><button class="btn" data-fqreset>Coba lagi dengan soal baru</button>`;
  }
  card.innerHTML=`<div class="fq-in">${h}</div>`;box.querySelector('.fq').classList.toggle('pettable',pettable());
  if(!D.walking&&D.k!==c)move(c);
 }
 return {render};
}
const DIO={hutan:makeDio('hutan'),savana:makeDio('savana')};

/* ---------------- progress ---------------- */
const medal=c=>`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="${c}"/><circle cx="24" cy="24" r="16" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><g fill="#fff"><ellipse cx="24" cy="28" rx="6" ry="5"/><circle cx="17.5" cy="21.5" r="2.6"/><circle cx="22" cy="18.5" r="2.6"/><circle cx="26.5" cy="18.5" r="2.6"/><circle cx="31" cy="21.5" r="2.6"/></g></svg>`;
const quizOk=list=>list.every(q=>S.quiz[q.id]===q.a);
const BADGES=[
 ['Penjelajah Hutan',()=>READ.hutan.every(x=>S.read.includes(x)),'#2f8a52'],
 ['Penjelajah Savana',()=>READ.savana.every(x=>S.read.includes(x)),'#c8651b'],
 ['Penjaga Menara',()=>S.sims.pda.acc&&S.sims.pda.rej,'#9a5f2a'],
 ['Ranger Patroli',()=>S.sims.lba.acc&&S.sims.lba.rej,'#5f7a3a'],
 ['Ahli Derivasi',()=>S.labs.cfg&&S.labs.csg,'#2a7fa8'],
 ['Lulus Kuis',()=>quizOk(QZ_ALL),'#b7791f'],
 ['Sahabat Kancil',()=>(S.pet||0)>=100,'#c88a52'],
 ['Sahabat Gajah',()=>(S.pet2||0)>=100,'#7d838c'],
 ['Kolektor Kamus',()=>S.terms.length===TERMS.length,'#a8432b']
];
function stats(){
 const r=ALLREAD.filter(x=>S.read.includes(x)).length;
 const pda=+!!S.sims.pda.acc + +!!S.sims.pda.rej, lba=+!!S.sims.lba.acc + +!!S.sims.lba.rej;
 const lab=+!!S.labs.cfg + +!!S.labs.csg;
 const qc=QZ_ALL.filter(q=>S.quiz[q.id]===q.a).length, k=S.terms.length;
 const msn=Object.values(MS).flat().filter(m=>msDone(m[0])).length,pct=Math.round(100*msn/8);
 return {r,pda,lba,lab,qc,k,pct,msn};
}
function renderProg(){
 const s=stats();
 const row=(l,v,t)=>`<div class="prow"><span>${l}</span><b>${v}/${t}</b><div class="meter"><i style="width:${t?100*v/t:0}%"></i></div></div>`;
 const html=`<h3 class="ms-h">Jejak pemahaman <small>${s.msn}/8 milestone</small></h3>`+msHTML()+`<h3 class="ms-h">Statistik lain</h3>`+row('Papan materi dibaca',s.r,ALLREAD.length)+row('Simulasi PDA (diterima &amp; ditolak)',s.pda,2)+row('Simulasi LBA (diterima &amp; ditolak)',s.lba,2)
  +row('Lab derivasi selesai',s.lab,2)+row('Jawaban kuis benar',s.qc,QZ_ALL.length)+row('Entri kamus terbuka',s.k,TERMS.length)
  +`<div class="badges">${BADGES.map(b=>`<div class="bdg${b[1]()?'':' off'}">${medal(b[2])}${b[0]}</div>`).join('')}</div><p class="note" style="margin:0">Indikator di header (<b>${s.pct}%</b>) dihitung dari 8 milestone di atas: aktivitas yang benar-benar kamu kerjakan, bukan sekadar halaman yang di-scroll.</p>`+(celDone()?`<div class="celcard-lock"><b>Diorama perayaan terbuka</b><button class="btn alt" type="button" data-celopen style="margin-top:8px">Putar diorama pop-up</button></div>`:`<div class="celcard-lock"><b>Diorama perayaan masih terlipat</b>Buka semua istilah kamus (${S.terms.length}/${TERMS.length}) dan uji PDA serta LBA dengan string yang diterima dan yang ditolak.</div>`);
 $$('[data-prog]').forEach(e=>e.innerHTML=html);
 $('#ring').style.setProperty('--p',s.pct); $('#pct').textContent=s.pct+'%';
 for(const z of ['hutan','savana']){
  const n=READ[z].filter(x=>S.read.includes(x)).length;
  $$(`[data-zm="${z}"]`).forEach(m=>m.style.width=100*n/READ[z].length+'%');
  $$(`[data-zt="${z}"]`).forEach(m=>m.textContent=`${n}/${READ[z].length}`);
 }
 $$('[data-go]').forEach(b=>{const g=b.dataset.go;let d=S.read.includes(g);
  if(g==='h-sim')d=s.pda===2; if(g==='s-sim')d=s.lba===2; if(g==='h-quiz')d=quizOk(QZ.hutan); if(g==='s-quiz')d=quizOk(QZ.savana);
  b.classList.toggle('done',!!d)});
 $('#dictCount').textContent=S.terms.length;
 renderEnd();renderRail();celCheck();renderMission();renderMilestones();
}
function renderEnd(){
 const pdaD=S.sims.pda.acc&&S.sims.pda.rej,lbaD=S.sims.lba.acc&&S.sims.lba.rej,qc=z=>QZ[z].filter(q=>S.quiz[q.id]===q.a).length;
 const chip=(t,ok)=>`<span class="${ok?'ok':''}">${ok?'✓ ':''}${t}</span>`;
 const Z={hutan:[['Papan',READ.hutan],pdaD,S.labs.cfg,qc('hutan'),S.pet||0,'Kancil','Simulasi PDA','Lab CFG'],savana:[['Papan',READ.savana],lbaD,S.labs.csg,qc('savana'),S.pet2||0,'Anak gajah','Simulasi LBA','Lab CSG']};
 $$('[data-endsum]').forEach(el=>{const z=Z[el.dataset.endsum],n=z[0][1].filter(x=>S.read.includes(x)).length;
  el.innerHTML=chip(`Papan dibaca ${n}/${z[0][1].length}`,n===z[0][1].length)+chip(`${z[6]} ${z[1]?'tuntas':'belum tuntas'}`,z[1])+chip(`${z[7]} ${z[2]?'selesai':'belum'}`,z[2])+chip(`Kuis ${z[3]}/4 benar`,z[3]===4)+chip(`${z[5]}: sayang ${z[4]}%`,z[4]>=100)});
}
function markRead(sec){if(!sec||S.read.includes(sec))return;S.read.push(sec);save();unlock(UNLOCK[sec]||[],true);renderProg();
 for(const z of ['hutan','savana'])if(READ[z].includes(sec)&&READ[z].every(x=>S.read.includes(x)))setTimeout(()=>release(z==='hutan'?'macaw':'zebra',`Kelima papan ${z==='hutan'?'Hutan Tropis':'Savana'} sudah dibaca`),2200);
 if(sec!=='g-map'){const l=document.getElementById(sec)?.querySelector('.sign')?.textContent.trim();guideSay(`Papan “${l||'ini'}” selesai dibaca. Jejaknya lengkap!`,excite())}}
let armed=false;
$('#resetBtn').onclick=e=>{
 const b=e.currentTarget;
 if(!armed){armed=true;b.textContent='Yakin? Klik sekali lagi untuk menghapus';setTimeout(()=>{armed=false;b.textContent='Atur ulang progress'},4000);return}
 armed=false;b.textContent='Atur ulang progress';S=blank();save();renderQuiz();renderDict();renderProg();
};

/* ---------------- rel papan ---------------- */
let railIO=null;
function buildRail(h){
 const rail=$('#rail');if(!rail)return;
 if(railIO){railIO.disconnect();railIO=null}
 const arts=$$(`.page[data-page="${h}"] article.card[id]`);
 if(h==='gerbang'||!arts.length){rail.hidden=true;rail.innerHTML='';return}
 rail.hidden=false;
 rail.innerHTML=arts.map(a=>{const l=(a.querySelector('.sign')?.textContent||a.querySelector('h2')?.textContent||'').trim();return `<button data-rail="${a.id}" aria-label="${esc(l)}"><i></i><span>${esc(l)}</span></button>`}).join('');
 railIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)rail.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.rail===e.target.id))}),{rootMargin:'-40% 0px -55% 0px'});
 arts.forEach(a=>railIO.observe(a));renderRail();
}
function renderRail(){$$('#rail button').forEach(b=>{const id=b.dataset.rail;let d=S.read.includes(id);
 if(id==='h-sim')d=S.sims.pda.acc&&S.sims.pda.rej;if(id==='s-sim')d=S.sims.lba.acc&&S.sims.lba.rej;if(id==='h-quiz')d=quizOk(QZ.hutan);if(id==='s-quiz')d=quizOk(QZ.savana);b.classList.toggle('done',!!d)});updBmk()}
$('#rail')&&$('#rail').addEventListener('click',e=>{const b=e.target.closest('[data-rail]');if(!b)return;const t=document.getElementById(b.dataset.rail);ensureOpen(t);
 if(window.FX&&FX.scrollTo)FX.scrollTo(t);else t.scrollIntoView({behavior:reduce?'auto':'smooth'});$('#rail').classList.remove('open');$('#railBtn').setAttribute('aria-expanded','false')});
$('#railBtn')&&($('#railBtn').onclick=()=>{const o=$('#rail').classList.toggle('open');$('#railBtn').setAttribute('aria-expanded',o)});
document.addEventListener('click',e=>{if(e.target.closest('[data-openprog]'))openDrawer('prog')});

/* ---------------- kartu lipat + tab pembatas buku ---------------- */
const FOLDS={hutan:['h-what','h-why','h-how','h-pda','h-ex'],savana:['s-what','s-why','s-how','s-lba','s-ex']};
const TABL=['Apa','Mengapa','Bagaimana','Mesin','Contoh'];
const TEASE={'h-what':'Kenali CFL: bahasa yang dihasilkan aturan A → γ, letaknya di Hierarki Chomsky, dan bedanya dengan bahasa reguler.',
 'h-why':'Kurung berpasangan, ekspresi aritmetika, dan sintaks program sama-sama bersarang. Di sinilah CFL dibutuhkan.',
 'h-how':'Empat-tuple CFG, derivasi leftmost dan rightmost, parse tree yang tumbuh seperti pohon, dan lab derivasi aⁿbⁿ.',
 'h-pda':'Pushdown Automaton: finite automaton yang diberi satu stack, cara kerja push dan pop, dan PDA untuk aⁿbⁿ.',
 'h-ex':'Contoh-contoh CFL beserta aturannya, ditambah pohon derivasi ranting hutan yang bisa kamu tumbuhkan sendiri.',
 's-what':'Kenali CSL: bahasa dari aturan αAβ → αγβ, di mana sebuah simbol hanya boleh berubah bila tetangganya cocok.',
 's-why':'Tiga hitungan yang harus sama sekaligus, seperti aⁿbⁿcⁿ, sudah di luar kemampuan PDA. CSL mengisi celah itu.',
 's-how':'Sifat non-contracting, derivasi aabbcc, teropong konteks yang menyorot tetangga, dan lab derivasi peka konteks.',
 's-lba':'Linear Bounded Automaton: Mesin Turing yang head-nya tidak boleh keluar dari pagar pita input.',
 's-ex':'Contoh-contoh CSL dengan gajah, zebra, dan jerapah di jalur pos pengamatan savana.'};
const CHEV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const stRefresh=()=>{window.ScrollTrigger&&ScrollTrigger.refresh()};
function goTo(t){if(!t)return;if(window.FX&&FX.scrollTo)FX.scrollTo(t);else t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}
function setFold(a,on,quiet,instant){
 if(!a||!a.classList.contains('fold')||a.classList.contains('open')===on)return;
 a.classList.toggle('open',on);a.classList.remove('opened');
 const b=a.querySelector('.fold-tg');b.setAttribute('aria-expanded',String(on));b.querySelector('span').textContent=on?'Lipat papan':'Buka lipatan';
 const body=a.querySelector('.fold-body');if(on)body.removeAttribute('inert');else body.setAttribute('inert','');
 if(!quiet&&window.FX&&FX.sfx)FX.sfx('paper');
 if(reduce||instant){a.classList.add('noanim');if(on)a.classList.add('opened');void a.offsetHeight;requestAnimationFrame(()=>a.classList.remove('noanim'));stRefresh()}
 updFoldAll();
}
function soloOpen(a){
 if(!a||!a.classList.contains('fold'))return;
 const others=[...a.closest('.page').querySelectorAll('.fold.open')].filter(x=>x!==a);
 const above=others.filter(x=>x.compareDocumentPosition(a)&Node.DOCUMENT_POSITION_FOLLOWING),below=others.filter(x=>!above.includes(x));
 below.forEach(x=>setFold(x,false,true));
 if(above.length){const b0=a.getBoundingClientRect().top;above.forEach(x=>setFold(x,false,true,true));const b1=a.getBoundingClientRect().top;if(Math.abs(b1-b0)>1&&window.FX&&FX.jumpBy)FX.jumpBy(b1-b0)}
 setFold(a,true);
}
function ensureOpen(t){const a=t&&(t.classList&&t.classList.contains('fold')?t:t.closest&&t.closest('.fold'));if(a&&!a.classList.contains('open'))soloOpen(a)}
Object.entries(FOLDS).forEach(([z,ids])=>ids.forEach((id,k)=>{
 const a=document.getElementById(id);if(!a)return;
 const h2=a.querySelector(':scope>h2');if(!h2)return;
 const nodes=[];let n=h2.nextSibling;while(n){const nx=n.nextSibling;if(!(n.nodeType===1&&n.classList.contains('tracks')))nodes.push(n);n=nx}
 const body=document.createElement('div');body.className='fold-body';body.id=id+'-isi';
 const inn=document.createElement('div');inn.className='fold-in';inn.append(...nodes);body.append(inn);
 const p=[...inn.querySelectorAll('p')].find(x=>!x.closest('.eco,.analogy,.tile')&&!x.classList.contains('note')&&!x.classList.contains('formula')&&x.textContent.trim().length>40);
 let tx=(p?p.textContent:'').replace(/\s+/g,' ').trim();const dot=tx.search(/[.!?](\s|$)/);
 tx=dot>40&&dot<230?tx.slice(0,dot+1):tx.length>200?tx.slice(0,190).replace(/\s\S*$/,'')+'…':tx;
 const words=inn.textContent.trim().split(/\s+/).length,mins=Math.max(1,Math.round(words/170)),nt=new Set([...inn.querySelectorAll('dfn[data-t]')].map(d=>d.dataset.t)).size;
 const sum=document.createElement('div');sum.className='fold-sum';
 sum.innerHTML=`<p>${esc(TEASE[id]||tx)}</p><div class="fold-meta"><span>± ${mins} menit baca</span>${nt?`<span>${nt} istilah kamus</span>`:''}${inn.querySelector('.eco')?'<span>analogi satwa</span>':''}<span class="ok" data-rd hidden>sudah dibaca</span></div><div class="pleat" aria-hidden="true"></div>`;
 const tg=document.createElement('button');tg.type='button';tg.className='fold-tg';tg.setAttribute('aria-controls',body.id);tg.setAttribute('aria-expanded','false');tg.innerHTML=CHEV+'<span>Buka lipatan</span>';
 const bm=document.createElement('nav');bm.className='bmk';bm.setAttribute('aria-label','Pembatas buku: lompat ke papan lain');
 bm.innerHTML=ids.map((x,j)=>`<button type="button" data-bmk="${x}"${x===id?' class="cur" aria-current="true"':''} aria-label="Papan ${j+1}: ${TABL[j]}"><b>${j+1}</b><span>${TABL[j]}</span></button>`).join('');
 h2.after(tg,sum,body);a.prepend(bm);a.classList.add('fold');body.setAttribute('inert','');
 body.addEventListener('transitionend',e=>{if(e.target!==body||e.propertyName!=='grid-template-rows')return;if(a.classList.contains('open'))a.classList.add('opened');stRefresh()});
 if(k===0)setFold(a,true,true,true);
}));
// tombol buka/lipat semua di deretan chip zona
$$('[data-chips]').forEach(c=>{const z=c.dataset.chips;if(!FOLDS[z])return;const b=document.createElement('button');b.type='button';b.className='foldall';b.dataset.foldall=z;c.append(b)});
function updFoldAll(){$$('[data-foldall]').forEach(b=>{const all=FOLDS[b.dataset.foldall].every(id=>document.getElementById(id)?.classList.contains('open'));b.textContent=all?'Lipat semua papan':'Buka semua papan';b.dataset.all=all?1:''})}
updFoldAll();
function updBmk(){
 $$('[data-bmk]').forEach(b=>b.classList.toggle('done',S.read.includes(b.dataset.bmk)));
 $$('.fold').forEach(a=>{const r=a.querySelector('[data-rd]');if(r)r.hidden=!S.read.includes(a.id)});
}
document.addEventListener('click',e=>{
 const fa=e.target.closest('[data-foldall]');
 if(fa){const on=!fa.dataset.all;FOLDS[fa.dataset.foldall].forEach((id,i)=>{const a=document.getElementById(id);setFold(a,on,i>0)});setTimeout(stRefresh,850);return}
 const tg=e.target.closest('.fold-tg')||e.target.closest('.fold>h2');
 if(tg){const a=tg.closest('.fold');const on=!a.classList.contains('open');if(on)soloOpen(a);else setFold(a,false);if(!on){const r=a.getBoundingClientRect();if(r.top<0)goTo(a)}return}
 const bk=e.target.closest('[data-bmk]');
 if(bk){const a=document.getElementById(bk.dataset.bmk);ensureOpen(a);goTo(a)}
});

/* ---------------- hierarki: menyelam ke kedalaman hutan kertas ---------------- */
const HIER=[
 {t:'Type 0 · Unrestricted',hb:'Hutan liar terluar',lan:'Type 0',
  r:'α → β, α memuat paling sedikit satu non-terminal; tidak ada batas panjang',m:'Mesin Turing',mem:'Pita tak terbatas ke dua arah',
  e:'Bahasa halting {⟨M, w⟩ | M berhenti pada w}',
  z:'Tepi hutan yang gelap. Penjelajahnya (Mesin Turing) boleh berjalan tanpa batas, dan untuk sebagian input ia bisa tak pernah kembali membawa jawaban.',
  pb:'Bahasa halting bisa <i>dikenali</i>: jalankan M pada w dan terima bila berhenti. Tetapi ia tidak bisa <i>diputuskan</i>, karena bila M tak berhenti, pengenalnya pun ikut berjalan selamanya. Karena setiap CSL selalu decidable, bahasa ini pasti berada di luar Type 1.',
  ex:'Di luar Type 0 masih ada kabut: bahasa yang tidak dikenali mesin apa pun, misalnya komplemen bahasa halting.',s:1},
 {t:'Type 1 · Context-Sensitive',hb:'Padang savana',lan:'Type 1',
  r:'αAβ → αγβ dengan γ ≠ ε; setara dengan aturan non-contracting |α| ≤ |β|',m:'Linear Bounded Automaton (nondeterministik)',mem:'Pita sepanjang input, dibatasi penanda [ dan ]',
  e:'{aⁿbⁿcⁿ | n ≥ 1}, {ww | w ∈ {a,b}*}',
  z:'Padang terbuka tempat perubahan bergantung pada tetangga. Ranger berpatroli di koridor berpagar dan boleh menandai pita berulang kali.',
  pb:'aⁿbⁿcⁿ menuntut tiga hitungan sama sekaligus. Pumping lemma CFL membuktikan satu stack tidak cukup, tetapi LBA cukup menandai satu a, satu b, dan satu c per putaran.',
  ex:'Pengecualian kecil: aturan S → ε diizinkan bila S tidak muncul di sisi kanan aturan mana pun, agar string kosong bisa masuk bahasa.',go:'savana',s:1.24},
 {t:'Type 2 · Context-Free',hb:'Hutan hujan tropis',lan:'Type 2',
  r:'A → γ: sisi kiri tepat satu non-terminal, tanpa melihat tetangga',m:'Pushdown Automaton (nondeterministik)',mem:'Satu stack tak terbatas (LIFO)',
  e:'{aⁿbⁿ | n ≥ 1}, kurung seimbang, palindrom {wwᴿ}',
  z:'Kanopi rimbun penuh struktur bersarang. Penjaga menara pakan menumpuk keranjangnya di sini.',
  pb:'aⁿbⁿ menuntut mesin menghitung a sampai berapa pun. Finite automaton kehabisan state (pumping lemma reguler), sedangkan stack menyimpan hitungannya.',
  ex:'PDA deterministik (DPDA) lebih lemah: ia mengenali palindrom bertanda {wcwᴿ}, tetapi tidak {wwᴿ}. Parser LL dan LR di kompilator adalah DPDA.',go:'hutan',s:1.72},
 {t:'Type 3 · Regular',hb:'Kolam teratai',lan:'Type 3',
  r:'A → aB atau A → a (right-linear; A → ε juga sering diizinkan)',m:'Finite Automaton (DFA dan NFA setara)',mem:'Hanya state berhingga, tanpa ingatan tambahan',
  e:'a*b*, (ab)*, bilangan biner genap',
  z:'Kolam kecil di jantung hutan. Katak cukup mengingat daun teratai tempat ia berdiri, tanpa menghitung apa pun.',
  pb:'a*b* hanya memeriksa urutan: a dulu, lalu b. Jumlahnya tidak pernah dibandingkan, jadi beberapa state sudah cukup.',
  ex:'Ingat: yang dikelompokkan adalah bahasa, bukan satu string. String tunggal seperti aabb membentuk bahasa berhingga {aabb}, dan setiap bahasa berhingga reguler.',s:2.55}
];
let HCUR=0;
function depthSVG(){
 const cx=360,cy=250,HO=[[332,214],[254,164],[178,114]],OUT=[356,240];
 let sd=5;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
 const ept=(rx,ry,t)=>[cx+Math.cos(t)*rx,cy+Math.sin(t)*ry];
 // tepi bergerigi seperti semak kertas: lingkaran kecil di sepanjang tepi lubang
 const scallop=(rx,ry,col,r0,out)=>{let s='';const n=Math.round((rx+ry)*Math.PI/(r0*1.5));for(let k=0;k<n;k++){const t=k/n*Math.PI*2+rnd()*.05,[x,y]=ept(rx+(out?r0*.15:-r0*.35),ry+(out?r0*.15:-r0*.35),t);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r0*(.8+rnd()*.45)).toFixed(1)}"/>`}return `<g fill="${col}">${s}</g>`};
 const ring=(i,c1,c2,c3)=>{const [rx,ry]=HO[i];return `<g filter="url(#hdsh)"><path fill-rule="evenodd" fill="${c1}" d="M-30-30H750V510H-30ZM${cx+rx+6} ${cy}A${rx+6} ${ry+6} 0 1 0 ${cx-rx-6} ${cy}A${rx+6} ${ry+6} 0 1 0 ${cx+rx+6} ${cy}Z"/>${scallop(rx+6,ry+6,c1,13)}${scallop(rx+2,ry+2,c2,8)}</g><path fill="none" stroke="${c3}" stroke-width="1.4" stroke-dasharray="2 5" d="M${cx+rx+16} ${cy}A${rx+16} ${ry+16} 0 1 0 ${cx-rx-16} ${cy}A${rx+16} ${ry+16} 0 1 0 ${cx+rx+16} ${cy}Z" opacity=".55"/>`};
 const pine=(x,y,s,c)=>`<path d="M${x} ${y-90*s}L${x+26*s} ${y-30*s}H${x+14*s}L${x+34*s} ${y}H${x-34*s}L${x-14*s} ${y-30*s}H${x-26*s}Z" fill="${c}"/>`;
 const birch=(x,y,h)=>`<g opacity=".8"><path d="M${x-5} ${y}L${x-3} ${y-h}H${x+3}L${x+5} ${y}Z" fill="#d9d3c4"/>${[.2,.4,.62,.8].map(f=>`<path d="M${x-3} ${(y-h*f).toFixed(0)}h4" stroke="#5c5448" stroke-width="1.6"/>`).join('')}</g>`;
 const lantern=(i,x,y)=>`<g class="hlan htag" data-h="${i}" tabindex="0" role="button" aria-label="${HIER[i].t}: ${HIER[i].hb}" style="transform-origin:${x}px 0"><line x1="${x}" y1="-10" x2="${x}" y2="${y-16}" stroke="#d8c7a0" stroke-width="1.3"/><circle class="hlan-glow" cx="${x}" cy="${y}" r="34" fill="url(#hlanG)"/><g filter="url(#hdsh2)"><rect x="${x-8}" y="${y-18}" width="16" height="5" rx="2" fill="#b3452f"/><rect class="hlan-b" x="${x-25}" y="${y-14}" width="50" height="30" rx="13" fill="#fff1c4"/><path d="M${x-12} ${y-12}V${y+14}M${x+12} ${y-12}V${y+14}" stroke="#e5bd62" stroke-width="1.2"/><rect x="${x-8}" y="${y+15}" width="16" height="5" rx="2" fill="#b3452f"/><path d="M${x} ${y+20}v7" stroke="#b3452f" stroke-width="2"/></g><text x="${x}" y="${y+5}" text-anchor="middle" class="htx">${HIER[i].lan}</text></g>`;
 let L0='',L1='',L2='',L3='',FOG='';
 // kabut di luar Type 0
 FOG=`<path fill-rule="evenodd" fill="url(#hdfog)" d="M-30-30H750V510H-30ZM${cx+OUT[0]-8} ${cy}A${OUT[0]-8} ${OUT[1]-8} 0 1 0 ${cx-OUT[0]+8} ${cy}A${OUT[0]-8} ${OUT[1]-8} 0 1 0 ${cx+OUT[0]-8} ${cy}Z"/>${[[60,40],[660,52],[40,440],[680,430],[140,470],[580,470]].map(([x,y])=>`<g class="hmist" fill="#c9d3d6" opacity=".5"><circle cx="${x}" cy="${y}" r="30"/><circle cx="${x+26}" cy="${y+6}" r="22"/><circle cx="${x-24}" cy="${y+8}" r="20"/></g>`).join('')}
  <g class="hfogsign" transform="translate(96 466) rotate(3)"><rect x="-6" y="-2" width="4" height="26" fill="#6b5236"/><rect x="-58" y="-24" width="112" height="26" rx="6" fill="#efe6d2" stroke="#9a8a6a" stroke-width="1.5"/><text x="-2" y="-7" text-anchor="middle" class="hsm" fill="#5a4630">Kabut: di luar Type 0</text></g>`;
 // Type 0: hutan liar
 [[56,330,1.1],[108,402,1.25],[650,330,1.15],[612,404,1.3],[120,150,.95],[600,150,1],[250,40,.75],[470,40,.8],[350,470,.7]].forEach(([x,y,s])=>L0+=pine(x,y,s,'#1a2a1d'));
 L0+=birch(176,120,70)+birch(546,124,64)+birch(160,412,60)+birch(560,410,58);
 L0+=`<g class="howl"><circle cx="96" cy="270" r="4.5" fill="#ffd36b"/><circle cx="110" cy="270" r="4.5" fill="#ffd36b"/></g><g class="howl b"><circle cx="624" cy="286" r="4" fill="#ffd36b"/><circle cx="637" cy="286" r="4" fill="#ffd36b"/></g>`;
 L0+=`<path fill="none" stroke="#e8d9a8" stroke-width="1.6" stroke-dasharray="7 6" d="M${cx+345} ${cy}A345 229 0 1 0 ${cx-345} ${cy}A345 229 0 1 0 ${cx+345} ${cy}Z" opacity=".8"/><text class="hsm hdec" x="${cx}" y="${cy-229+3}" text-anchor="middle" fill="#e8d9a8">garis decidable</text>`;
 // Type 1: savana
 const pt=(i,a,t=.5)=>{const o=i?HO[i-1]:OUT,n=HO[i],rx=o[0]+(n[0]-o[0])*t,ry=o[1]+(n[1]-o[1])*t,r=a*Math.PI/180;return [cx+Math.cos(r)*rx,cy+Math.sin(r)*ry]};
 [[200,.75],[340,.6],[30,.7],[150,.55]].forEach(([a,s])=>{const [x,y]=pt(1,a,.55);L1+=`<use href="#acacia" transform="translate(${x.toFixed(0)} ${(y+18).toFixed(0)}) scale(${s})" style="color:#7d8a3e;--trunk:#5d3a22"/>`});
 {const [x,y]=pt(1,165,.5);L1+=`<use href="#giraffe" transform="translate(${x.toFixed(0)} ${(y+20).toFixed(0)}) scale(.42)" style="color:#e9b04a;--spot:#9a5a22;--eye:#2a1a0a"/>`}
 {const [x,y]=pt(1,15,.5);L1+=`<use href="#zebra" transform="translate(${x.toFixed(0)} ${(y+14).toFixed(0)}) scale(.36)" style="color:#f7f2e8;--stripe:#262626"/>`}
 {const [x,y]=pt(1,120,.55);L1+=`<use href="#elephant" transform="translate(${x.toFixed(0)} ${(y+14).toFixed(0)}) scale(.3)" style="color:#9aa0a8;--ear:#858b94"/>`}
 [55,95,250,290].forEach(a=>{const [x,y]=pt(1,a,.5);L1+=`<use href="#tuft" transform="translate(${x.toFixed(0)} ${(y+10).toFixed(0)}) scale(.32)" fill="#9a5a2e"/>`});
 // Type 2: hutan hujan
 [[200,-30],[160,-60],[20,-120],[340,-150],[110,-80],[70,-100]].forEach(([a,r])=>{const [x,y]=pt(2,a,.45);L2+=`<use href="#fr" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${r}) scale(.32)" fill="#6fb06a" style="color:#2f6b3f"/>`});
 {const [x,y]=pt(2,330,.5);L2+=`<use href="#toucan" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(.55)"/>`}
 {const [x,y]=pt(2,215,.5);L2+=`<use href="#macaw" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(.45)"/>`}
 [[100,.45],[60,.36],[135,.4]].forEach(([a,s])=>{const [x,y]=pt(2,a,.55);L2+=`<g transform="translate(${x.toFixed(0)} ${(y+8).toFixed(0)}) scale(${s})"><path d="M-6 0C-6-14-5-26-4-34H4C5-26 6-14 6 0Z" fill="#f3e6cc"/><path d="M-26-30C-26-54 26-54 26-30C10-26-10-26-26-30Z" fill="#d9463b"/><circle cx="-10" cy="-38" r="3.4" fill="#fffaf0"/><circle cx="8" cy="-42" r="3" fill="#fffaf0"/></g>`});
 // Type 3: kolam
 L3+=`<g class="hrip"><ellipse cx="300" cy="290" rx="18" ry="6" fill="none" stroke="#e8f7fb" stroke-width="2"/><ellipse cx="430" cy="240" rx="14" ry="5" fill="none" stroke="#e8f7fb" stroke-width="2" style="animation-delay:-1.2s"/></g>`;
 [[290,232,22],[420,292,26],[368,318,18],[250,270,15]].forEach(([x,y,r])=>L3+=`<path d="M${x} ${y}L${x+r} ${y-4}A${r} ${r*0.62} 0 1 1 ${x+r} ${y+4}Z" fill="#5fa064" stroke="#3f8a52" stroke-width="2"/>`);
 L3+=`<g transform="translate(290 232)"><ellipse cx="0" cy="-6" rx="12" ry="9" fill="#7ac36a"/><circle cx="-6" cy="-14" r="4.5" fill="#7ac36a"/><circle cx="6" cy="-14" r="4.5" fill="#7ac36a"/><circle cx="-6" cy="-14" r="2" fill="#1b1b1b"/><circle cx="6" cy="-14" r="2" fill="#1b1b1b"/><path d="M-5-4Q0 0 5-4" stroke="#2f6b3f" stroke-width="1.6" fill="none"/></g>`;
 L3+=`<g transform="translate(420 290)">${[0,60,120,180,240,300].map(a=>`<ellipse cx="0" cy="-9" rx="5" ry="10" transform="rotate(${a})" fill="#f4a6be"/>`).join('')}<circle r="4.5" fill="#f2c230"/></g>`;
 L3+=`<path class="hfish" d="M340 262q10-8 20 0q-10 8-20 0zM360 262l7-5v10z" fill="#f08c3a"/>`;
 const LAN=[[130,82],[214,92],[300,118],[424,172]];
 return `<svg viewBox="0 0 720 480" role="img" aria-label="Hierarki Chomsky sebagai kedalaman hutan kertas: kabut di luar peta, tepi hutan liar (Type 0) dengan garis decidable, padang savana (Type 1), hutan hujan (Type 2), dan kolam teratai di jantungnya (Type 3). Setiap lapisan dalam adalah himpunan bagian sejati dari lapisan luarnya.">
 <defs><filter id="hdsh" x="-5%" y="-10%" width="110%" height="125%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#08130b" flood-opacity=".55"/></filter>
 <filter id="hdsh2" x="-40%" y="-40%" width="180%" height="190%"><feMorphology in="SourceAlpha" operator="dilate" radius="2" result="d"/><feFlood flood-color="#fffaf0"/><feComposite in2="d" operator="in" result="w"/><feDropShadow in="SourceAlpha" dx="0" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".4" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <radialGradient id="hdpond" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#a7def0"/><stop offset=".7" stop-color="#5aaed3"/><stop offset="1" stop-color="#2f7fa8"/></radialGradient>
 <radialGradient id="hdfog" cx="50%" cy="52%" r="70%"><stop offset=".5" stop-color="#3a4a48"/><stop offset="1" stop-color="#7d8b8a"/></radialGradient>
 <radialGradient id="hlanG"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient></defs>
 <g class="hz">
  <g class="hl" data-h="3" data-d=".15"><rect x="-30" y="-30" width="780" height="540" fill="url(#hdpond)"/>${L3}</g>
  <g class="hl" data-h="2" data-d=".35">${ring(2,'#3d8550','#57a064','#bfe3a0')}${L2}</g>
  <g class="hl" data-h="1" data-d=".6">${ring(1,'#c4884a','#d9a361','#fde0b4')}${L1}</g>
  <g class="hl" data-h="0" data-d="1">${FOG}${ring(0,'#24372a','#2f4a35','#9fc0a0').replace('M-30-30H750V510H-30Z',`M${cx+OUT[0]} ${cy}A${OUT[0]} ${OUT[1]} 0 1 0 ${cx-OUT[0]} ${cy}A${OUT[0]} ${OUT[1]} 0 1 0 ${cx+OUT[0]} ${cy}Z`).replace('<g filter="url(#hdsh)">',`<g filter="url(#hdsh)">${scallop(OUT[0]-6,OUT[1]-6,'#24372a',15,1)}`)}${L0}</g>
  <g class="htags">${LAN.map(([x,y],i)=>lantern(i,x,y)).join('')}</g>
 </g>
 <g class="hff">${[[180,130],[560,120],[250,400],[480,410],[620,250],[90,250]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3" fill="#f3ffb0" style="animation-delay:${-i*.6}s"/>`).join('')}</g>
</svg>`;
}
const HLANG=[
 {l:'a*b*',d:3,w:'Cukup memeriksa urutan dengan dua state: a dulu, lalu b. Jumlahnya tidak dibandingkan.'},
 {l:'(ab)*',d:3,w:'Pola berulang ab bisa dicek finite automaton dengan dua state yang bergantian.'},
 {l:'{ aⁿbⁿ | n ≥ 1 }',d:2,w:'Butuh hitungan a yang tak terbatas: finite automaton gagal, satu stack cukup.'},
 {l:'Kurung seimbang',d:2,w:'Struktur bersarang: buka dengan push, tutup dengan pop. Tidak reguler karena kedalamannya tak terbatas.'},
 {l:'Palindrom { wwᴿ }',d:2,w:'Paruh kedua dicocokkan terbalik dengan stack (PDA nondeterministik). Finite automaton tak bisa mengingat paruh pertama.'},
 {l:'{ aⁿbⁿcⁿ | n ≥ 1 }',d:1,w:'Tiga hitungan sekaligus: di luar CFL (pumping lemma), tetapi LBA bisa menandainya.'},
 {l:'{ ww | w ∈ {a,b}* }',d:1,w:'Salinan dalam urutan sama, bukan terbalik. Stack membalik urutan, jadi butuh pita LBA.'},
 {l:'{ aᵖ | p bilangan prima }',d:1,w:'Bukan CFL (pumping lemma), tetapi pemeriksaan bilangan prima cukup memakai pita sepanjang input.'},
 {l:'Bahasa halting',d:0,w:'Bisa dikenali Mesin Turing, tetapi tidak decidable; karena itu di luar CSL.'}];
function showH(i,user){
 HCUR=i;const h=HIER[i],box=$('#hdepth');
 if(box){
  box.querySelector('.hz').style.transform=`scale(${h.s})`;
  box.querySelectorAll('.hl').forEach(l=>{const k=+l.dataset.h;l.style.filter=k<i?`blur(${(i-k)*2.2}px)`:'';l.style.opacity=k<i?String(Math.max(.35,1-(i-k)*.25)):''});
  box.querySelectorAll('.htag').forEach(t=>t.classList.toggle('on',+t.dataset.h===i));
  $$('.hsteps button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.h===i)));
 }
 $('#hdet').innerHTML=`<p class="kick" style="margin:0 0 2px">Kedalaman ${i+1} dari 4 · ${h.hb}</p><h3 style="margin-top:0">${h.t}</h3><p style="font-size:15px">${h.z}</p>
  <dl><dt>Aturan</dt><dd>${h.r}</dd><dt>Mesin</dt><dd>${h.m}</dd><dt>Ingatan</dt><dd>${h.mem}</dd><dt>Contoh</dt><dd>${h.e}</dd></dl>
  <div class="hpb"><b>Penghuni khas lapisan ini</b>${h.pb}</div><p class="note" style="margin:10px 0 0">${h.ex}</p>
  <div class="runrow" style="margin-top:14px">${i<3?`<button class="btn alt" data-hgo="${i+1}">Selami lebih dalam</button>`:`<button class="btn ghost" data-hgo="0">Kembali ke tepi hutan</button>`}${h.go?`<a class="btn" href="#${h.go}">Kunjungi zona ini</a>`:''}</div>`;
 if(user){unlock(['chomsky']);window.FX&&FX.sfx&&FX.sfx('whoosh')}
}
(()=>{
 const box=$('#hdepth');if(!box)return;
 box.innerHTML=`<div class="hdfig">${depthSVG()}</div>
  <p class="hlegend"><span>Makin ke dalam</span> aturan makin ketat · mesin makin sederhana · kelas bahasa makin kecil. Setiap lapisan dalam adalah himpunan bagian sejati dari lapisan luarnya: Reguler ⊂ CFL ⊂ CSL ⊂ RE.</p>
  <div class="hsteps" role="group" aria-label="Pilih kedalaman">${HIER.map((h,i)=>`<button data-h="${i}" aria-pressed="false"><b>${i+1} · ${h.lan}</b>${h.hb}</button>`).join('')}</div>
  <div class="hgame"><div class="hg-head"><b>Lepaskan bahasa ke habitat terdalamnya</b><span>Pilih satu bahasa, lalu klik lentera atau tombol kedalaman tempat ia hidup paling dalam.</span></div>
   <div class="hg-chips">${HLANG.map((x,i)=>`<button type="button" data-hl="${i}">${x.l}</button>`).join('')}</div>
   <p class="hg-msg" aria-live="polite">Belum ada bahasa yang dipilih.</p></div>`;
 let sel=-1;const placed=new Set();
 const msg=box.querySelector('.hg-msg');
 function answer(d){
  const x=HLANG[sel],ok=d===x.d,nm=i=>HIER[i].lan+' ('+HIER[i].hb.toLowerCase()+')';
  box.querySelectorAll('.htag').forEach(t=>t.classList.toggle('home',ok&&+t.dataset.h<=x.d));
  if(ok){placed.add(sel);box.querySelector(`[data-hl="${sel}"]`).classList.add('dn');
   msg.innerHTML=`<b class="hg-ok">Tepat!</b> ${x.l} paling dalam hidup di ${nm(x.d)}. ${x.w} Karena lapisan luar memuat lapisan dalam, ia otomatis juga anggota ${HIER.slice(0,x.d).map(h=>h.lan).join(', ')||'tidak ada lapisan lain'}.`;window.FX&&FX.sfx&&FX.sfx('chime');
   if(placed.size===HLANG.length){note('Semua bahasa kembali ke habitatnya','Kamu sudah memetakan 9 bahasa ke Hierarki Chomsky.');unlock(['chomsky','reguler','cfl','csl'])}}
  else{msg.innerHTML=`<b class="hg-no">${d>x.d?'Terlalu dalam.':'Masih bisa lebih dalam.'}</b> ${d>x.d?`${x.l} tidak muat di ${nm(d)}: mesinnya terlalu sederhana.`:`${x.l} memang anggota ${nm(d)}, tetapi ada lapisan yang lebih dalam (lebih sederhana) yang sudah cukup.`} Coba lagi.`;window.FX&&FX.sfx&&FX.sfx('fail')}
  box.querySelectorAll('[data-hl]').forEach(b=>b.classList.toggle('on',ok?false:+b.dataset.hl===sel));
  if(ok)sel=-1;
 }
 box.addEventListener('click',e=>{
  const c=e.target.closest('[data-hl]');
  if(c){sel=+c.dataset.hl;box.querySelectorAll('[data-hl]').forEach(b=>b.classList.toggle('on',b===c));box.querySelectorAll('.htag.home').forEach(l=>l.classList.remove('home'));msg.innerHTML=`Kamu memegang <b>${HLANG[sel].l}</b>. Di lapisan mana ia hidup paling dalam?`;window.FX&&FX.sfx&&FX.sfx('tick');return}
  const t=e.target.closest('[data-h]');if(!t)return;const d=+t.dataset.h;showH(d,true);if(sel>=0)answer(d);
 });
 box.addEventListener('keydown',e=>{const t=e.target.closest('.htag');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
 document.addEventListener('click',e=>{const g=e.target.closest('[data-hgo]');if(g)showH(+g.dataset.hgo,true)});
 const fig=box.querySelector('.hdfig'),L=[...box.querySelectorAll('.hl')];
 fig.addEventListener('pointermove',e=>{if(reduce)return;const r=fig.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width*2-1,my=(e.clientY-r.top)/r.height*2-1;
  L.forEach(l=>{const d=+l.dataset.d;l.style.transform=`translate(${(-mx*d*16).toFixed(1)}px,${(-my*d*10).toFixed(1)}px)`})});
 fig.addEventListener('pointerleave',()=>L.forEach(l=>l.style.transform=''));
})();

/* ---------------- perkakas diorama kertas: dipakai parse tree & ranting hutan ---------------- */
function paperKit(T,gid,rnd){
 const birch=(x,y0,h,w,flip)=>{let marks='';for(let y=y0+16;y<y0+h-8;y+=14+rnd()*14)marks+=`<path d="M${(x-w/2+2+rnd()*w*.3).toFixed(1)} ${y.toFixed(0)}h${(w*.35+rnd()*w*.25).toFixed(1)}" stroke="#7d7466" stroke-width="2.2" stroke-linecap="round"/>`;
  return `<g filter="url(#diecutS)"><path d="M${x-w/2} ${y0+h}L${x-w*.36} ${y0}H${x+w*.36}L${x+w/2} ${y0+h}Z" fill="#f4efe3"/><path d="M${x} ${y0+40}L${x+(flip?-34:34)} ${y0+6}" stroke="#f4efe3" stroke-width="7" stroke-linecap="round"/>${marks}</g>`};
 const bush=(x,y,s,c1,c2)=>`<g filter="url(#diecutS)" transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0C-64-24-44-36-30-30C-26-50 2-56 12-40C24-54 52-46 50-24C66-22 70 0 60 0Z" fill="${c1}"/><path d="M-40 0C-44-16-30-24-20-20C-16-34 4-36 10-24C22-32 40-24 36-10C46-8 46 0 42 0Z" fill="${c2}"/></g>`;
 const mush=(x,y,s)=>`<g filter="url(#diecutS)" transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0C-7-14-6-24-5-30H5C6-24 7-14 7 0Z" fill="#f6ecd6"/><path d="M-28-26C-28-52 28-52 28-26C10-22-10-22-28-26Z" fill="#d9463b"/><circle cx="-13" cy="-38" r="4.4" fill="#fffaf0"/><circle cx="5" cy="-44" r="3.6" fill="#fffaf0"/><circle cx="15" cy="-32" r="3.2" fill="#fffaf0"/><circle cx="-2" cy="-31" r="2.6" fill="#fffaf0"/></g>`;
 const flower=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" filter="url(#diecutS)">${[0,60,120,180,240,300].map(a=>`<path d="M0 0L-4-14L0-20L4-14Z" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="3.5" fill="#fff3c4"/></g>`;
 const vine=(x,len,ph)=>{let lv='';const n=Math.floor(len/9);for(let i=1;i<=n;i++){const y=T+i*9,sx=Math.sin(i*.5+ph)*2.5,side=i%2?1:-1;lv+=`<ellipse cx="${(x+sx+side*5).toFixed(1)}" cy="${y}" rx="5.4" ry="2.4" transform="rotate(${side*38} ${(x+sx+side*5).toFixed(1)} ${y})" fill="${i%3?'#9cc25a':'#7fae4a'}"/>`}
  return `<g class="vine" style="transform-origin:${x}px ${T}px;animation-delay:${(-ph).toFixed(2)}s"><path d="M${x} ${T}Q${x+3} ${T+len/2} ${x+1} ${T+len}" stroke="#6f9a3e" stroke-width="1.4" fill="none"/>${lv}<ellipse cx="${x+1}" cy="${T+len+4}" rx="3" ry="5.4" fill="#9cc25a"/></g>`};
 const lantern=(x,len,cls)=>`<g class="lan ${cls||''}" style="transform-origin:${x}px ${T}px"><line x1="${x}" y1="${T}" x2="${x}" y2="${T+len}" stroke="#6b5236" stroke-width="1.4"/><circle class="lan-glow" cx="${x}" cy="${T+len+22}" r="34" fill="url(#${gid})"/><g filter="url(#diecutS)"><rect x="${x-9}" y="${T+len}" width="18" height="6" rx="2" fill="#c0392b"/><rect class="lan-b" x="${x-17}" y="${T+len+5}" width="34" height="34" rx="14" fill="#fff1b8"/><path d="M${x-8} ${T+len+7}V${T+len+37}M${x} ${T+len+6}V${T+len+38}M${x+8} ${T+len+7}V${T+len+37}" stroke="#e8b84a" stroke-width="1.4"/><rect x="${x-9}" y="${T+len+38}" width="18" height="5" rx="2" fill="#c0392b"/><path d="M${x} ${T+len+43}v8" stroke="#c0392b" stroke-width="2"/></g></g>`;
 const squirrel=(x,y)=>`<g filter="url(#diecutS)" transform="translate(${x} ${y})"><path d="M10-6C30-10 34-36 20-44C8-50-2-38 6-30C14-26 16-16 10-6Z" fill="#a0612f"/><path d="M14-34C20-38 24-30 18-26" stroke="#7a4520" stroke-width="2" fill="none"/><ellipse cx="0" cy="-12" rx="10" ry="13" fill="#b8763e"/><ellipse cx="2" cy="-9" rx="5" ry="8" fill="#f0d2a8"/><circle cx="-4" cy="-28" r="8" fill="#b8763e"/><path d="M-8-34L-6-42L-2-35Z" fill="#a0612f"/><circle cx="-7" cy="-29" r="1.8" fill="#1f1209"/><circle cx="-11.5" cy="-26" r="1.2" fill="#3a2414"/><path d="M-6 0h-6M5 0h6" stroke="#7a4520" stroke-width="3" stroke-linecap="round"/><circle cx="-6" cy="-14" r="3.2" fill="#c98a4a"/></g>`;
 return {birch,bush,mush,flower,vine,lantern,squirrel};
}
/* ---------------- parse tree: pohon kertas berlapis di hutan diorama ---------------- */
(()=>{
 const box=$('#ptreeBox');if(!box)return;
 // id, label, x, y, induk, terminal
 const TN=[['E0','E',320,392,null],['E1','E',176,318,'E0'],['p','+',318,288,'E0',1],['T1','T',466,318,'E0'],
  ['T2','T',176,250,'E1'],['F3','F',176,182,'T2'],['i1','id',176,104,'F3',1],
  ['T4','T',398,250,'T1'],['s','*',494,226,'T1',1],['F5','F',570,250,'T1'],['F6','F',398,182,'T4'],['i2','id',398,104,'F6',1],['i3','id',570,172,'F5',1]];
 const M=Object.fromEntries(TN.map(n=>[n[0],{id:n[0],lb:n[1],x:n[2],y:n[3],par:n[4],t:!!n[5]}]));
 const kids=id=>TN.filter(n=>n[4]===id).map(n=>n[0]);
 const depth=id=>{let d=0,p=M[id].par;while(p){d++;p=M[p].par}return d};
 const PROD={E0:'E → E + T',E1:'E → T',T1:'T → T * F',T2:'T → F',F3:'F → id',T4:'T → F',F6:'F → id',F5:'F → id'};
 const ORD={L:['E0','E1','T2','F3','T1','T4','F6','F5'],R:['E0','T1','F5','T4','F6','E1','T2','F3']};
 const FORM={L:['E','E + T','T + T','F + T','id + T','id + T * F','id + F * F','id + id * F','id + id * id'],R:['E','E + T','E + T * F','E + T * id','E + F * id','E + id * id','T + id * id','F + id * id','id + id * id']};
 let sd=11;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
 const end=n=>n.t?[n.x,n.y+24]:[n.x,n.y];
 // cabang kertas: sisi gelap, badan, sorot terang
 const edge=c=>{const n=M[c],p=M[n.par],[cx,cy]=end(n),w=Math.max(6,24-depth(n.par)*5),
  d=`M${p.x} ${p.y}C${p.x} ${(p.y-(p.y-cy)*.55).toFixed(0)} ${cx} ${(cy+(p.y-cy)*.45).toFixed(0)} ${cx} ${cy}`;
  return `<g class="tb" data-c="${c}"><path d="${d}" pathLength="1" stroke="#5a3a20" stroke-width="${w+3}" transform="translate(2 2)"/><path d="${d}" pathLength="1" stroke="#8d5c33" stroke-width="${w}"/><path d="${d}" pathLength="1" stroke="#c08a55" stroke-width="${Math.max(1.6,w*.26).toFixed(1)}" transform="translate(-${(w*.22).toFixed(1)} 0)"/></g>`};
 // gumpalan daun berlapis (referensi kanopi kertas): tiap daun terminal punya rimbunnya sendiri
 const PAL={id:['#3f8a45','#5fa64f','#86c35e','#b5dc7a'],op:['#b8631e','#d98b2b','#f0b23f','#ffd77a']};
 const clump=n=>{const c=PAL[n.lb==='id'?'id':'op'],cy=n.y-4,B=[[-30,10,19],[28,12,18],[0,-18,24],[-16,-6,20],[16,-8,21],[-4,16,18]];
  const lay=(col,dx,dy,k)=>`<g fill="${col}">${B.map(([x,y,r])=>`<circle cx="${(n.x+x*k+dx).toFixed(1)}" cy="${(cy+y*k+dy).toFixed(1)}" r="${(r*k).toFixed(1)}"/>`).join('')}</g>`;
  return `<g class="tc" data-c="${n.id}" style="transform-origin:${n.x}px ${n.y+20}px"><g class="tcs">${lay(c[0],4,6,1.06)}${lay(c[1],0,0,1)}${lay(c[2],-3,-5,.72)}${lay(c[3],-6,-11,.38)}</g></g>`};
 const leaf=n=>{const op=n.lb!=='id';return `<g class="tn tl" data-n="${n.id}" tabindex="0" role="button" aria-label="Daun terminal ${n.lb}" style="transform-origin:${n.x}px ${n.y+24}px"><g class="sw" style="transform-origin:${n.x}px ${n.y+24}px;animation-delay:${(-n.x/97).toFixed(2)}s"><g filter="url(#diecutS)" transform="translate(${n.x} ${n.y})"><path d="M0 24C-24 9-22-22 0-34C22-22 24 9 0 24Z" fill="${op?'#ffe39a':'#eaf6d2'}" stroke="${op?'#d9922a':'#6aa556'}" stroke-width="2.4"/><path d="M0 20V-26" stroke="${op?'#e0a23a':'#8cc072'}" stroke-width="1.6" fill="none" stroke-linecap="round"/><text y="1" text-anchor="middle" class="ttx${op?' op':''}">${n.lb}</text></g></g></g>`};
 const knot=n=>`<g class="tn tk" data-n="${n.id}" tabindex="0" role="button" aria-label="Simpul ${n.lb}, aturan ${PROD[n.id]}" style="transform-origin:${n.x}px ${n.y}px"><g filter="url(#diecutS)"><circle cx="${n.x}" cy="${n.y}" r="20" fill="#8d5c33"/><circle cx="${n.x}" cy="${n.y}" r="17" fill="#e3b47a"/><circle cx="${n.x}" cy="${n.y}" r="12" fill="none" stroke="#c68f55" stroke-width="1.5"/><circle cx="${n.x}" cy="${n.y}" r="7" fill="none" stroke="#c68f55" stroke-width="1.2"/><path d="M${n.x+4} ${n.y-15}l-3 6" stroke="#a8743f" stroke-width="1.4"/></g><text x="${n.x}" y="${n.y+5.5}" text-anchor="middle" class="tkx">${n.lb}</text></g>`;
 // dekorasi diorama
 const {birch,bush,mush,flower,vine,lantern,squirrel}=paperKit(30,'lanG',rnd);
 let canopy='';for(let x=20;x<=650;x+=34){const r=24+rnd()*12;canopy+=`<circle cx="${x}" cy="${36+rnd()*10}" r="${r.toFixed(1)}"/>`}
 let canopy2='';for(let x=4;x<=660;x+=30){const r=16+rnd()*9;canopy2+=`<circle cx="${x}" cy="${46+rnd()*8}" r="${r.toFixed(1)}"/>`}
 let teeth='';for(let x=630;x>40;x-=12){teeth+=`L${x-6} ${(62+rnd()*7).toFixed(1)}L${Math.max(40,x-12)} 56`}
 const svg=`<svg viewBox="40 30 590 450" role="img" aria-label="Parse tree untuk id + id * id berbentuk pohon kertas: akar E di batang, simpul dalam berupa irisan kayu non-terminal, daun-daunnya terminal id, +, *, id, id dengan rimbun daun kertas">
  <defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7d8cb"/><stop offset=".65" stop-color="#e2eed6"/><stop offset="1" stop-color="#f1ecd2"/></linearGradient>
  <radialGradient id="lanG"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient></defs>
  <rect x="40" y="30" width="590" height="450" fill="url(#tsky)"/>
  <g opacity=".55">${birch(78,40,420,22,0)}${birch(250,70,380,16,1)}${birch(612,50,410,20,1)}${birch(520,90,360,14,0)}</g>
  <g fill="#c9e2a8" opacity=".85">${canopy}</g><g fill="#a8cf83" filter="url(#diecutS)">${canopy2}</g>
  <path d="M40 30H630V56${teeth}L40 30Z" fill="#7fae4a" filter="url(#diecutS)"/><path d="M40 30H630V40C500 46 200 44 40 40Z" fill="#5f9a3e"/>
  ${[[62,58,0],[112,40,1.3],[232,64,2.1],[292,30,.7],[452,52,1.7],[532,38,2.6],[614,60,.3]].map(v=>vine(...v)).join('')}
  ${lantern(246,34)}${lantern(522,20,'b')}
  <path d="M40 480V440C150 420 260 432 330 428C420 422 520 436 630 430V480Z" fill="#8cc47b" filter="url(#diecutS)"/>
  <path d="M40 480V456C170 444 300 452 360 450C470 446 560 456 630 452V480Z" fill="#79b467"/>
  ${bush(92,446,.9,'#5f9f4c','#7dbc5f')}${bush(596,448,1,'#5f9f4c','#7dbc5f')}
  <g stroke="#6b4426" fill="none" stroke-linecap="round"><path d="M320 392C318 412 322 428 320 446" stroke-width="32" stroke="#5a3a20" transform="translate(3 2)"/><path d="M320 392C318 412 322 428 320 446" stroke-width="30" stroke="#8d5c33"/><path d="M313 396C311 414 314 428 312 442" stroke-width="5" stroke="#c08a55"/><path d="M314 440C296 452 270 456 246 452" stroke-width="9" stroke="#8d5c33"/><path d="M326 440C346 454 376 458 398 452" stroke-width="9" stroke="#8d5c33"/><path d="M320 444C318 456 312 464 304 470" stroke-width="7" stroke="#8d5c33"/></g>
  ${mush(230,452,.62)}${mush(444,450,.5)}${mush(140,462,.42)}${flower(186,460,.9,'#f2b84b')}${flower(500,462,.8,'#e5684d')}${flower(372,466,.7,'#f6a5c0')}${flower(560,470,.75,'#f2c230')}
  ${squirrel(470,452)}
  <g class="tbs" fill="none" stroke-linecap="round">${TN.filter(n=>n[4]).map(n=>edge(n[0])).join('')}</g>
  <g class="tcl">${TN.filter(n=>n[5]).map(n=>clump(M[n[0]])).join('')}</g>
  <g>${TN.map(n=>(M[n[0]].t?leaf:knot)(M[n[0]])).join('')}</g>
  <g class="bug" style="transform:translate(150px,446px)"><g filter="url(#diecutS)"><ellipse cx="0" cy="0" rx="11" ry="9" fill="#d9463b"/><path d="M0-9V9" stroke="#2a1a0a" stroke-width="1.6"/><circle cx="-4" cy="-3" r="2" fill="#2a1a0a"/><circle cx="4" cy="3" r="2" fill="#2a1a0a"/><circle cx="5" cy="-4" r="1.6" fill="#2a1a0a"/><circle cx="0" cy="-11" r="4.5" fill="#2a1a0a"/></g></g>
 </svg>`;
 box.innerHTML=`<div class="ptree">${svg}</div>
  <div class="tcap"><span class="tmode">Pohon lengkap</span><code class="tform">id + id * id</code><span class="tprod">Sentuh atau arahkan kursor ke irisan kayu untuk melihat aturan produksinya.</span></div>
  <div class="tctl"><button class="btn" data-grow="L">Tumbuhkan: leftmost</button><button class="btn alt" data-grow="R">Tumbuhkan: rightmost</button><button class="btn" data-pick style="background:#7a4f2e;color:#fffaf0">Kamu yang menumbuhkan</button><button class="btn ghost" data-read>Baca daun (yield)</button></div>`;
 const S2=box.querySelector('svg'),cap=box.querySelector('.tprod'),form=box.querySelector('.tform'),mode=box.querySelector('.tmode'),bug=box.querySelector('.bug');
 const sub=id=>{const r=[id];kids(id).forEach(k=>r.push(...sub(k)));return r};
 const up=id=>{const r=[];let p=id;while(p){r.push(p);p=M[p].par}return r};
 let PK=null; // mode tebak: {i, vis}
 function focusN(id){
  if(PK)return;
  const keep=new Set([...sub(id),...up(id)]);
  S2.querySelectorAll('.tb').forEach(b=>b.classList.toggle('dim',!keep.has(b.dataset.c)));
  S2.querySelectorAll('.tc').forEach(b=>b.classList.toggle('dim',!keep.has(b.dataset.c)));
  S2.querySelectorAll('.tn').forEach(t=>{t.classList.toggle('dim',!keep.has(t.dataset.n));t.classList.toggle('on',t.dataset.n===id)});
  const n=M[id];cap.innerHTML=n.t?`Daun <b>${n.lb}</b> adalah <b>terminal</b>: tidak bisa tumbuh lagi.`:`Irisan <b>${n.lb}</b> bercabang dengan aturan <code>${PROD[id]}</code>.`;
 }
 function clearF(){S2.querySelectorAll('.dim,.on').forEach(e=>e.classList.remove('dim','on'))}
 S2.addEventListener('pointerover',e=>{const t=e.target.closest('.tn');if(t)focusN(t.dataset.n)});
 S2.addEventListener('pointerleave',()=>{if(!PK)clearF()});
 S2.addEventListener('focusin',e=>{const t=e.target.closest('.tn');if(t)focusN(t.dataset.n)});
 S2.addEventListener('focusout',()=>{if(!PK)clearF()});
 let timer=0;
 const lit=on=>S2.classList.toggle('lit',on);
 function setVis(vis){
  S2.querySelectorAll('.tn').forEach(t=>t.classList.toggle('hide',!vis.has(t.dataset.n)));
  S2.querySelectorAll('.tb,.tc').forEach(b=>b.classList.toggle('hide',!vis.has(b.dataset.c)));
 }
 function stopPick(){PK=null;S2.querySelectorAll('.bud,.nope').forEach(x=>x.classList.remove('bud','nope'));box.querySelector('[data-pick]').classList.remove('on')}
 function grow(k){
  clearInterval(timer);stopPick();clearF();lit(false);bug.style.transform='translate(150px,446px)';
  const vis=new Set(['E0']);let i=0;setVis(vis);mode.textContent=k==='L'?'Leftmost · langkah 0':'Rightmost · langkah 0';form.textContent=FORM[k][0];
  cap.textContent='Benih E ditanam. Setiap langkah menumbuhkan cabang dari satu non-terminal.';
  const step=()=>{
   if(i>=ORD[k].length){clearInterval(timer);cap.innerHTML='Pohon selesai tumbuh. Baca daunnya dari kiri ke kanan: <b>id + id * id</b>.';lit(true);msSet('tree');return}
   const id=ORD[k][i++];kids(id).forEach(c=>vis.add(c));setVis(vis);
   mode.textContent=`${k==='L'?'Leftmost':'Rightmost'} · langkah ${i}`;form.textContent=FORM[k][i];
   cap.innerHTML=`Cabang <b>${M[id].lb}</b> tumbuh: <code>${PROD[id]}</code>${k==='L'?' (non-terminal paling kiri)':' (non-terminal paling kanan)'}.`;
   window.FX&&FX.sfx&&FX.sfx('pop');
  };
  timer=setInterval(step,reduce?400:1100);
 }
 // mode tebak: pengguna memilih non-terminal paling kiri yang akan bercabang
 const frontier=()=>[...PK.vis].filter(id=>!M[id].t&&!PK.done.has(id));
 function markBuds(){S2.querySelectorAll('.tk').forEach(t=>t.classList.toggle('bud',frontier().includes(t.dataset.n)))}
 function pick(){
  clearInterval(timer);clearF();lit(false);bug.style.transform='translate(150px,446px)';
  PK={i:0,vis:new Set(['E0']),done:new Set(),miss:0};setVis(PK.vis);markBuds();box.querySelector('[data-pick]').classList.add('on');
  mode.textContent='Giliranmu · langkah 0';form.textContent=FORM.L[0];
  cap.innerHTML='Klik irisan kayu yang berpendar untuk menumbuhkannya. Aturannya: selalu pilih <b>non-terminal paling kiri</b> pada bentuk sentensial.';
 }
 function choose(id){
  if(!PK||M[id].t)return;
  if(!frontier().includes(id)){cap.innerHTML=PK.vis.has(id)?`Irisan <b>${M[id].lb}</b> sudah bercabang. Pilih irisan yang masih berpendar.`:'Irisan itu belum tumbuh. Pilih irisan yang berpendar.';return}
  const want=ORD.L[PK.i];
  if(id!==want){PK.miss++;const el=S2.querySelector(`.tn[data-n="${id}"]`);el.classList.remove('nope');void el.getBBox();el.classList.add('nope');window.FX&&FX.sfx&&FX.sfx('fail');
   const f=FORM.L[PK.i].split(' '),wi=f.findIndex(x=>/^[A-Z]$/.test(x));
   cap.innerHTML=`Belum tepat. Pada bentuk <code>${f.map((x,j)=>j===wi?`<u>${x}</u>`:x).join(' ')}</code>, non-terminal paling kiri adalah <b>${f[wi]}</b> yang digarisbawahi. ${M[id].lb===f[wi]?'Labelnya sama, tetapi irisan yang kamu pilih bukan yang paling kiri.':`<b>${M[id].lb}</b> berada lebih ke kanan.`}`;return}
  PK.done.add(id);kids(id).forEach(c=>PK.vis.add(c));setVis(PK.vis);PK.i++;markBuds();window.FX&&FX.sfx&&FX.sfx('pop');
  mode.textContent=`Giliranmu · langkah ${PK.i}`;form.textContent=FORM.L[PK.i];
  if(PK.i>=ORD.L.length){const m=PK.miss;stopPick();lit(true);msSet('tree');unlock(['leftmost','parsetree']);
   cap.innerHTML=`Pohon tumbuh sempurna dengan derivasi leftmost${m?` (${m} kali salah pilih)`:' tanpa salah pilih'}. Daunnya terbaca <b>id + id * id</b>.`;guideSay(m?'Pohonnya rimbun! Kini kamu paham urutan leftmost.':'Sempurna! Kamu menumbuhkan semuanya dari kiri.',excite())}
  else cap.innerHTML=`Tepat: <code>${PROD[id]}</code>. Bentuk sentensial kini <code>${FORM.L[PK.i]}</code>. Pilih lagi non-terminal paling kiri.`;
 }
 S2.addEventListener('click',e=>{const t=e.target.closest('.tk');if(t&&PK)choose(t.dataset.n)});
 S2.addEventListener('keydown',e=>{const t=e.target.closest('.tk');if(t&&PK&&(e.key==='Enter'||e.key===' ')){e.preventDefault();choose(t.dataset.n)}});
 function read(){
  clearInterval(timer);stopPick();clearF();setVis(new Set(TN.map(n=>n[0])));
  const L=TN.filter(n=>n[5]).map(n=>M[n[0]]).sort((a,b)=>a.x-b.x);let i=0,out=[];
  mode.textContent='Membaca daun';form.textContent='';cap.textContent='Kepik merayap dari daun paling kiri ke paling kanan.';
  const hop=()=>{
   if(i>=L.length){clearInterval(timer);cap.innerHTML='Hasil bacaan daun (yield) = string yang diturunkan: <b>id + id * id</b>.';S2.querySelectorAll('.tl').forEach(t=>t.classList.remove('on'));lit(true);return}
   const n=L[i++];bug.style.transform=`translate(${n.x}px,${n.y-30}px)`;out.push(n.lb);form.textContent=out.join(' ');
   S2.querySelectorAll('.tl').forEach(t=>t.classList.toggle('on',t.dataset.n===n.id));window.FX&&FX.sfx&&FX.sfx('tick');
  };
  hop();timer=setInterval(hop,reduce?300:900);
 }
 box.addEventListener('click',e=>{const g=e.target.closest('[data-grow]');if(g)grow(g.dataset.grow);if(e.target.closest('[data-read]'))read();if(e.target.closest('[data-pick]'))pick()});
})();

/* ---------------- lab derivasi ---------------- */
const LABUNLOCK={cfg:['derivasi','sentensial'],csg:['noncontract','sentensial']};
function makeLab(root,{id,start,rules,done,maxLen,goal,ctx}){
 let form=start,hist=[[start,-1]];
 root.innerHTML=`<p class="note" style="margin:0 0 10px">${goal}</p><div class="lab-rules">${rules.map((r,i)=>`<button class="rule" data-i="${i}"><small>${i+1}</small>${r[0]} → ${r[1]}</button>`).join('')}</div><div class="lab-form" aria-live="polite"></div><ol class="lab-hist"></ol><div class="lab-ctl"><button class="btn ghost" data-a="undo">Batalkan langkah</button><button class="btn ghost" data-a="reset">Mulai ulang</button></div><p class="msg"></p>`;
 const R=root.querySelector('.lab-rules'),F=root.querySelector('.lab-form'),H=root.querySelector('.lab-hist'),M=root.querySelector('.msg');
 const paint=hl=>{F.innerHTML=[...form].map((c,i)=>`<span class="${/[A-Z]/.test(c)?'nt':'t'}${hl&&i>=hl[0]&&i<hl[1]?(i<hl[0]+(hl[2]||0)?' ctx':' hi'):''}">${c}</span>`).join('')};
 const pos=(ch)=>[...form].map((c,i)=>c===ch?i:-1).filter(i=>i>=0);
 const nb=i=>form[i]===undefined?'(tepi string)':form[i];
 function whyNot(k){
  const r=rules[k],L=r[0],cx=ctx?ctx[k]:0;
  if(!/[A-Z]/.test(form))return 'Bentuk sentensial sudah terminal semua, tidak ada lagi yang bisa diganti.';
  if(form.indexOf(L)>=0)return `Hasilnya akan sepanjang ${form.length-L.length+r[1].length} simbol, melebihi batas lab (${maxLen}).`;
  if(L.length===1)return `Aturan ini mengganti ${L}, tetapi tidak ada ${L} di bentuk sentensial <code>${form}</code>.`;
  if(cx){const a=L[0],A=L[1],P=pos(A);
   if(!P.length)return `Aturan <code>${L} → ${r[1]}</code> mengganti ${A}, tetapi tidak ada ${A} di <code>${form}</code>.`;
   const ex=P.map(p=>`${A} di posisi ${p+1} punya tetangga kiri <b>${nb(p-1)}</b>`).join('; ');
   const tip=A==='B'&&/C/.test(form.slice(0,P[0]))?' Masih ada C di kiri B: tukar dulu dengan aturan 3 (CB → BC) agar B berpindah ke kiri.':A==='C'&&/B/.test(form.slice(P[0]))?' Masih ada B di kanan C: pindahkan B ke kiri dengan aturan 3, lalu ubah B menjadi b lebih dulu.':'';
   return `Aturan <code>${L} → ${r[1]}</code> butuh konteks kiri α = <b>${a}</b> tepat di kiri ${A}. Saat ini ${ex}.${tip}`}
  return `Aturan <code>${L} → ${r[1]}</code> butuh ${L[0]} yang tepat diikuti ${L[1]}. Di <code>${form}</code> tidak ada pasangan ${L} yang bersebelahan${L==='CB'?': semua B sudah berada di kiri C':''}.`;
 }
 function deadEnd(){
  const nts=[...form].map((c,i)=>/[A-Z]/.test(c)?i:-1).filter(i=>i>=0);
  const parts=nts.slice(0,3).map(i=>{const A=form[i],need=A==='B'?'a atau b':A==='C'?'b atau c':'konteks yang cocok';return `${A} di posisi ${i+1} diapit <b>${nb(i-1)}</b> dan <b>${nb(i+1)}</b> (butuh ${need} di kirinya)`});
  const cause=/c.*B/.test(form)?' Penyebabnya: ada c yang muncul sebelum B, sehingga B terjebak di kanan jerapah. C diubah menjadi c terlalu cepat.':/b.*C.*B/.test(form)||/C.*B/.test(form)?'':/[bc].*B/.test(form)?' Penyebabnya: urutan b dan B tercampur.':'';
  return `Masih ada non-terminal, tetapi tidak satu pun aturan cocok dengan konteksnya: ${parts.join('; ')}.${cause} Batalkan sampai sebelum langkah itu, jalankan CB → BC hingga semua B di kiri C, baru ubah B lalu C.`;
 }
 function render(){
  paint();
  R.querySelectorAll('.rule').forEach(b=>{const r=rules[+b.dataset.i],off=form.indexOf(r[0])<0||form.length-r[0].length+r[1].length>maxLen;b.classList.toggle('off',off);b.setAttribute('aria-disabled',String(off))});
  H.innerHTML=hist.map(h=>`<li>${h[1]>=0?`<span>⇒ aturan ${h[1]+1}: </span>`:''}<b>${h[0]}</b> <span>· panjang ${h[0].length}</span></li>`).join('');
  H.scrollTop=H.scrollHeight;
  const hasNT=/[A-Z]/.test(form),can=[...R.querySelectorAll('.rule')].some(b=>!b.classList.contains('off'));
  if(!hasNT){const ok=done(form);M.innerHTML=`<span class="ok">String terminal tercapai: ${form}.</span> ${ok}`;
   if(!S.labs[id]){S.labs[id]=1;save();unlock(LABUNLOCK[id]);renderProg()}}
  else if(!can) M.innerHTML='<span class="bad">Jalan buntu.</span> '+deadEnd();
  else M.textContent='';
 }
 const hlRule=b=>{if(!b||b.classList.contains('off'))return;const r=rules[+b.dataset.i],k=form.indexOf(r[0]);paint([k,k+r[0].length,ctx?ctx[+b.dataset.i]:0])};
 R.addEventListener('click',e=>{const b=e.target.closest('.rule');if(!b)return;if(b.classList.contains('off')){M.innerHTML=`<span class="bad">Aturan ${+b.dataset.i+1} belum bisa dipakai.</span> `+whyNot(+b.dataset.i);window.FX&&FX.sfx&&FX.sfx('fail');return}const r=rules[+b.dataset.i],k=form.indexOf(r[0]);form=form.slice(0,k)+r[1]+form.slice(k+r[0].length);hist.push([form,+b.dataset.i]);window.FX&&FX.sfx&&FX.sfx('pop');render()});
 R.addEventListener('mouseover',e=>hlRule(e.target.closest('.rule')));
 R.addEventListener('focusin',e=>hlRule(e.target.closest('.rule')));
 R.addEventListener('mouseout',()=>paint());R.addEventListener('focusout',()=>paint());
 root.querySelector('[data-a=undo]').onclick=()=>{if(hist.length>1){hist.pop();form=hist[hist.length-1][0];render()}};
 root.querySelector('[data-a=reset]').onclick=()=>{form=start;hist=[[start,-1]];render()};
 render();
}
makeLab($('#labCFG'),{id:'cfg',start:'S',maxLen:16,goal:'Target: bentuk <code>aaabbb</code> (n = 3). Huruf kapital adalah non-terminal.',
 rules:[['S','aSb'],['S','ab']],
 done:f=>`Anggota L dengan n = ${f.length/2}. Coba uji string ini di simulasi PDA di bawah.`});
makeLab($('#labCSG'),{id:'csg',start:'S',maxLen:18,goal:'Target: bentuk <code>aabbcc</code>, lalu coba <code>aaabbbccc</code>. Perhatikan kolom panjang: tidak pernah turun.',
 rules:[['S','aSBC'],['S','aBC'],['CB','BC'],['aB','ab'],['bB','bb'],['bC','bc'],['cC','cc']],ctx:[0,0,0,1,1,1,1],
 done:f=>{const m=f.match(/^(a+)(b+)(c+)$/);return m&&m[1].length===m[2].length&&m[2].length===m[3].length?`Anggota L dengan n = ${m[1].length}. Panjang bentuk sentensial tidak pernah turun di setiap langkah: itulah sifat non-contracting.`:'String ini bukan anggota aⁿbⁿcⁿ.'}});

/* ---------------- pohon derivasi ranting hutan (S → aSb | ab) ---------------- */
(()=>{
 const box=$('#ranting');if(!box)return;
 let N=3,s=0,busy=0;
 const CX=320,Y0=384,DY=72,DX=60;
 const yS=k=>Y0-k*DY;
 const LV=['#e5484d','#2f7fb8','#8a5ad6','#d9822b'];
 let sd=23;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
 const K=paperKit(0,'rtLanG',rnd);
 const knot=(k,step)=>{const y=yS(k);return `<g class="rt-n knot" data-s="${step}" data-k="${k}"><g class="rk" filter="url(#diecutS)"><circle cx="${CX}" cy="${y}" r="20" fill="#8d5c33"/><circle cx="${CX}" cy="${y}" r="17" fill="#e3b47a"/><circle cx="${CX}" cy="${y}" r="12" fill="none" stroke="#c68f55" stroke-width="1.5"/><circle cx="${CX}" cy="${y}" r="7" fill="none" stroke="#c68f55" stroke-width="1.2"/><path d="M${CX+4} ${y-15}l-3 6" stroke="#a8743f" stroke-width="1.4"/></g><text x="${CX}" y="${y+6}" text-anchor="middle" class="rtk">S</text></g>`};
 const PAL={a:['#3f8a45','#5fa64f','#86c35e','#b5dc7a'],b:['#b8631e','#d98b2b','#f0b23f','#ffd77a']};
 const clump=(x,y,ch)=>{const c=PAL[ch],B=[[-26,10,17],[25,11,16],[0,-16,21],[-14,-5,18],[14,-7,18],[-3,14,16]];
  const lay=(col,dx,dy,k)=>`<g fill="${col}">${B.map(([bx,by,r])=>`<circle cx="${(bx*k+dx).toFixed(1)}" cy="${(by*k+dy-4).toFixed(1)}" r="${(r*k).toFixed(1)}"/>`).join('')}</g>`;
  return `<g filter="url(#diecutS)">${lay(c[0],4,6,1.06)}${lay(c[1],0,0,1)}${lay(c[2],-3,-5,.72)}${lay(c[3],-6,-11,.38)}</g>`};
 const leaf=(x,y,ch,step,lv)=>{const a=ch==='a';return `<g class="rt-n leaf" data-s="${step}" data-x="${x}" data-lv="${lv}" data-ch="${ch}"><g transform="translate(${x} ${y})"><g class="sw" style="animation-delay:${(-x/90).toFixed(2)}s">${clump(0,0,ch)}<g class="lfx" filter="url(#diecutS)"><path d="M0 22C-22 8-20-20 0-31C20-20 22 8 0 22Z" fill="${a?'#eaf6d2':'#ffe39a'}" stroke="${a?'#6aa556':'#d9922a'}" stroke-width="2.4"/><path d="M0 18V-24" stroke="${a?'#8cc072':'#e0a23a'}" stroke-width="1.5" stroke-linecap="round"/>${a?'<circle cx="13" cy="-20" r="5.5" fill="#d9463b" stroke="#fffaf0" stroke-width="1.6"/><path d="M13-25l2-4" stroke="#4f8a3e" stroke-width="1.6"/>':'<g transform="translate(14 -21)" fill="#7a4a16"><path d="M0 0V-9l6-2v9" stroke="#7a4a16" stroke-width="1.6" fill="none"/><circle cx="-1.6" cy="0" r="2.4"/><circle cx="4.4" cy="-2" r="2.4"/></g>'}<text y="1" text-anchor="middle" class="rtx">${ch}</text><circle class="rt-pair" cy="15" r="4.2" fill="${LV[lv%LV.length]}" stroke="#fffaf0" stroke-width="1.6"/></g></g></g></g>`};
 const br3=(d,w)=>`<path d="${d}" pathLength="1" stroke="#5a3a20" stroke-width="${(w+3).toFixed(1)}" transform="translate(2 2)"/><path d="${d}" pathLength="1" stroke="#8d5c33" stroke-width="${w.toFixed(1)}"/><path d="${d}" pathLength="1" stroke="#c08a55" stroke-width="${Math.max(1.4,w*.26).toFixed(1)}" transform="translate(-${(w*.22).toFixed(1)} 0)"/>`;
 function build(){
  sd=23;let br='',nd=knot(0,0);
  for(let k=0;k<N;k++){
   const y=yS(k),last=k===N-1,step=k+1,ax=CX-(N-k)*DX,bx=CX+(N-k)*DX,ly=y-46,w=Math.max(5,15-k*2.5);
   const twig=x2=>`M${CX} ${y-4}C${(CX+(x2-CX)*.35).toFixed(0)} ${y-12} ${(x2-(x2-CX)*.2).toFixed(0)} ${ly+44} ${x2} ${ly+22}`;
   br+=`<g class="rt-br" data-s="${step}">${br3(twig(ax),w*.62)}${br3(twig(bx),w*.62)}${last?'':br3(`M${CX} ${y-10}C${CX-14} ${y-30} ${CX+12} ${y-DY+34} ${CX} ${y-DY+14}`,w)}</g>`;
   nd+=leaf(ax,ly,'a',step,k)+leaf(bx,ly,'b',step,k);
   if(!last)nd+=knot(k+1,step);
  }
  let canopy='';for(let x=-10;x<=650;x+=32)canopy+=`<circle cx="${x}" cy="${(6+rnd()*10).toFixed(1)}" r="${(22+rnd()*12).toFixed(1)}"/>`;
  let canopy2='';for(let x=-14;x<=660;x+=28)canopy2+=`<circle cx="${x}" cy="${(16+rnd()*8).toFixed(1)}" r="${(15+rnd()*9).toFixed(1)}"/>`;
  let teeth='';for(let x=640;x>0;x-=12)teeth+=`L${x-6} ${(32+rnd()*7).toFixed(1)}L${Math.max(0,x-12)} 26`;
  box.innerHTML=`<div class="rt-fig"><svg viewBox="0 0 640 440" role="img" aria-label="Pohon derivasi kertas berbentuk ranting: akar S di batang, setiap tingkat bercabang menjadi daun a di kiri, ranting S di tengah, dan daun b di kanan. Warna titik di kaki daun menandai pasangan a dan b yang lahir dari satu aturan.">
   <defs><linearGradient id="rtsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7d8cb"/><stop offset=".65" stop-color="#e2eed6"/><stop offset="1" stop-color="#f1ecd2"/></linearGradient>
   <radialGradient id="rtLanG"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient></defs>
   <rect width="640" height="440" fill="url(#rtsky)"/>
   <g opacity=".5">${K.birch(36,20,420,20,0)}${K.birch(128,60,380,14,1)}${K.birch(604,30,410,18,1)}${K.birch(520,80,360,13,0)}</g>
   <g fill="#c9e2a8" opacity=".85">${canopy}</g><g fill="#a8cf83" filter="url(#diecutS)">${canopy2}</g>
   <path d="M0 0H640V26${teeth}L0 0Z" fill="#7fae4a" filter="url(#diecutS)"/><path d="M0 0H640V10C500 16 200 14 0 10Z" fill="#5f9a3e"/>
   ${[[18,62,0],[58,44,1.3],[96,70,2.1],[548,52,1.7],[588,70,2.6],[624,40,.3]].map(v=>K.vine(...v)).join('')}
   ${K.lantern(170,34)}${K.lantern(470,22,'b')}
   <path d="M0 440V410C120 396 230 406 320 402C430 396 530 410 640 404V440Z" fill="#8cc47b" filter="url(#diecutS)"/>
   <path d="M0 440V426C160 414 300 422 360 420C480 416 560 426 640 422V440Z" fill="#79b467"/>
   ${K.bush(54,422,.85,'#5f9f4c','#7dbc5f')}${K.bush(600,424,.95,'#5f9f4c','#7dbc5f')}
   <g fill="none" stroke-linecap="round"><path d="M${CX} ${Y0}C${CX-2} ${Y0+12} ${CX+2} ${Y0+20} ${CX} ${Y0+32}" stroke-width="28" stroke="#5a3a20" transform="translate(3 2)"/><path d="M${CX} ${Y0}C${CX-2} ${Y0+12} ${CX+2} ${Y0+20} ${CX} ${Y0+32}" stroke-width="26" stroke="#8d5c33"/><path d="M${CX-7} ${Y0+4}C${CX-9} ${Y0+14} ${CX-6} ${Y0+22} ${CX-8} ${Y0+30}" stroke-width="4" stroke="#c08a55"/><path d="M${CX-6} ${Y0+28}C${CX-26} ${Y0+40} ${CX-50} ${Y0+42} ${CX-70} ${Y0+40}" stroke-width="8" stroke="#8d5c33"/><path d="M${CX+6} ${Y0+28}C${CX+26} ${Y0+40} ${CX+50} ${Y0+42} ${CX+70} ${Y0+40}" stroke-width="8" stroke="#8d5c33"/></g>
   ${K.mush(212,428,.55)}${K.mush(452,430,.48)}${K.mush(116,436,.4)}${K.flower(170,432,.85,'#f2b84b')}${K.flower(500,436,.8,'#e5684d')}${K.flower(400,434,.7,'#f6a5c0')}${K.flower(258,438,.65,'#f2c230')}
   ${K.squirrel(548,430)}
   <g>${br}</g><g>${nd}</g>
  </svg></div>
  <div class="rt-bar"><div class="rt-form" aria-live="polite"></div><p class="rt-cap"></p></div>
  <div class="rt-ctl"><button class="btn" type="button" data-rt="grow">Tumbuhkan Cabang</button><button class="btn ghost" type="button" data-rt="reset">Pangkas ulang</button>
   <span class="rt-n2" role="group" aria-label="Pilih n">n =${[2,3,4].map(v=>`<button type="button" data-rtn="${v}" aria-pressed="${v===N}">${v}</button>`).join('')}</span></div>`;
  s=0;paint();
 }
 function form(){return s<N?'a'.repeat(s)+'S'+'b'.repeat(s):'a'.repeat(N)+'b'.repeat(N)}
 function paint(){
  const svg=box.querySelector('svg'),f=form();
  svg.querySelectorAll('[data-s]').forEach(e=>e.classList.toggle('show',+e.dataset.s<=s));
  svg.querySelectorAll('.knot').forEach(e=>e.classList.toggle('bud',s<N&&+e.dataset.k===s));
  svg.querySelectorAll('.knot')[0].classList.add('root');
  svg.classList.toggle('lit',s>=N);
  box.querySelector('.rt-form').innerHTML=[...f].map((c,i)=>{const lv=c==='a'?i:c==='b'?f.length-1-i:-1;return `<span class="${c==='S'?'nt':''}"${lv>=0?` data-lv="${lv}" style="--pc:${LV[lv%LV.length]}" tabindex="0"`:''}>${c}</span>`}).join('');
  const cap=box.querySelector('.rt-cap'),g=box.querySelector('[data-rt=grow]');
  g.disabled=s>=N;g.textContent=s>=N?'Pohon selesai tumbuh':'Tumbuhkan Cabang';
  if(s===0)cap.innerHTML='Benih <b>S</b> (simbol awal) sudah ditanam. Irisan yang berpendar adalah non-terminal yang akan bercabang.';
  else if(s<N)cap.innerHTML=`Langkah ${s}: <code>S → aSb</code>. Sepasang daun tumbuh sekaligus: <b>a</b> di kiri dan <b>b</b> di kanan (titik warnanya sama), lalu ranting <b>S</b> baru menunggu di tengah.`;
  else cap.innerHTML=`Langkah ${s}: <code>S → ab</code> menutup pucuk. Dibaca kiri ke kanan: <b>${f}</b>. Pasangan terdalam berada paling dekat ke tengah, persis seperti kurung bersarang. Arahkan kursor ke huruf atau daun untuk melihat pasangannya.`;
 }
 function hl(lv){box.querySelectorAll('[data-lv]').forEach(e=>e.classList.toggle('pair',lv!==null&&+e.dataset.lv===lv))}
 function readLeaves(){
  const L=[...box.querySelectorAll('.leaf')].sort((a,b)=>a.dataset.x-b.dataset.x);
  L.forEach((l,i)=>{l.classList.remove('read');void l.getBBox();setTimeout(()=>{l.classList.add('read');window.FX&&FX.sfx&&FX.sfx('tick')},reduce?0:i*260)});
 }
 const over=e=>{const t=e.target.closest('[data-lv]');if(!t||(t.classList.contains('leaf')&&!t.classList.contains('show')))return hl(null);hl(+t.dataset.lv)};
 box.addEventListener('pointerover',over);box.addEventListener('focusin',over);
 box.addEventListener('pointerleave',()=>hl(null));box.addEventListener('focusout',()=>hl(null));
 box.addEventListener('click',e=>{
  const b=e.target.closest('[data-rt],[data-rtn]');if(!b||busy)return;
  if(b.dataset.rtn){N=+b.dataset.rtn;build();return}
  if(b.dataset.rt==='reset'){s=0;paint();window.FX&&FX.sfx&&FX.sfx('paper');return}
  if(s<N){s++;paint();window.FX&&FX.sfx&&FX.sfx('pop');
   if(s===N){busy=1;setTimeout(()=>{busy=0;readLeaves();unlock(['parsetree','derivasi']);msSet('tree');guideSay(`Pohonnya rimbun! Daunnya terbaca ${form()}.`,'nod')},reduce?0:1300)}}
 });
 build();
})();

/* ---------------- teropong konteks (savana) ---------------- */
(()=>{
 const box=$('#tropong');if(!box)return;
 // [bentuk sebelum, posisi A, |α|, |β|, γ, aturan, penjelasan]
 const ST=[
  ['S',0,0,0,'aSBC','S → aSBC','Benih S tumbuh tanpa melihat tetangga: kedua lensa kosong (α = β = ε). Aturan seperti ini tetap sah di CSG selama hasilnya tidak menyusut.'],
  ['aSBC',1,0,0,'aBC','S → aBC','Masih tanpa syarat tetangga: S terdalam diganti aBC. Panjang naik dari 4 menjadi 6.'],
  ['aaBCBC',3,0,1,'X','CB → XB','Lensa kanan menangkap B. C hanya boleh berubah menjadi penanda X bila tepat di kanannya ada B. Ini langkah pertama menukar CB.'],
  ['aaBXBC',4,1,0,'C','XB → XC','Kini lensa kiri yang bekerja: B berubah menjadi C karena di kirinya ada penanda X.'],
  ['aaBXCC',3,0,1,'B','XC → BC','Lensa kanan melihat C, jadi penanda X kembali menjadi B. Tiga langkah ini setara dengan aturan 3, CB → BC.'],
  ['aaBBCC',2,1,0,'b','aB → ab','Lensa kiri menangkap gajah a. B boleh menjadi zebra b hanya bila tetangga kirinya a.'],
  ['aabBCC',3,1,0,'b','bB → bb','Tetangga kiri sekarang zebra b, maka B berikutnya juga boleh menjadi b.'],
  ['aabbCC',4,1,0,'c','bC → bc','Setelah deretan zebra, C pertama boleh menjadi jerapah c karena tetangga kirinya b.'],
  ['aabbcC',5,1,0,'c','cC → cc','C terakhir menjadi c karena di kirinya sudah ada c. String selesai: aabbcc, dan panjangnya tidak pernah turun.']];
 let cur=5,touched=0;
 box.innerHTML=`<div class="tro-steps" role="group" aria-label="Langkah derivasi">${ST.map((t,i)=>`<button type="button" data-ti="${i}" aria-pressed="false"><small>langkah ${i+1}</small>${t[5]}</button>`).join('')}</div>
  <div class="tro-view"><svg class="tro-lens" aria-hidden="true"><defs><mask id="troM"><rect width="100%" height="100%" fill="#fff"/><g class="lns lgL"><circle r="30" fill="#000"/></g><g class="lns lgR"><circle r="30" fill="#000"/></g></mask></defs>
   <rect class="shade" width="100%" height="100%" mask="url(#troM)"/><line class="bridge" x1="0" y1="0" x2="0" y2="0"/>
   <g class="lns lgL"><circle class="lring" r="30"/><circle class="lring2" r="30"/><text text-anchor="middle" y="-40">α</text></g><g class="lns lgR"><circle class="lring" r="30"/><circle class="lring2" r="30"/><text text-anchor="middle" y="-40">β</text></g></svg>
   <div class="tro-row tro-before"></div><div class="tro-arrow"></div><div class="tro-row tro-after"></div></div>
  <p class="tro-cap" aria-live="polite"></p>`;
 const V=box.querySelector('.tro-view'),BF=box.querySelector('.tro-before'),AF=box.querySelector('.tro-after'),AR=box.querySelector('.tro-arrow'),CAP=box.querySelector('.tro-cap'),SV=box.querySelector('.tro-lens');
 const tile=(c,cls,lab)=>`<span class="${/[A-Z]/.test(c)?'nt':''}${cls?' '+cls:''}">${c}${lab?`<em>${lab}</em>`:''}</span>`;
 function show(i){
  cur=i;const [f,p,la,lb,g,r,tx]=ST[i],A=p,B0=p+1,out=f.slice(0,p)+g+f.slice(p+1);
  BF.innerHTML=[...f].map((c,k)=>tile(c,k===A?'tA':(k>=A-la&&k<A)?'tL':(k>=B0&&k<B0+lb)?'tR':'',k===A?'A':'')).join('');
  AF.innerHTML=[...out].map((c,k)=>tile(c,k>=p&&k<p+g.length?'tG':'','')).join('');
  AR.textContent=`⇓ ${r}   ·   panjang ${f.length} → ${out.length}`;
  const ctx=la||lb?`α = <code>${la?f[A-1]:'ε'}</code>, A = <code>${f[A]}</code>, β = <code>${lb?f[B0]:'ε'}</code>, γ = <code>${g}</code>. `:`α = ε, β = ε, A = <code>${f[A]}</code>, γ = <code>${g}</code>. `;
  CAP.innerHTML=ctx+tx;
  box.querySelectorAll('[data-ti]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.ti===i)));
  requestAnimationFrame(place);
 }
 function place(){
  const ts=[...BF.children];if(!ts.length||!V.offsetWidth)return;
  const box_=t=>({l:BF.offsetLeft+t.offsetLeft,t:BF.offsetTop+t.offsetTop,w:t.offsetWidth,h:t.offsetHeight});
  const [f,p,la,lb]=ST[cur],a=box_(ts[p]),cy=a.t+a.h/2,gap=ts[1]?ts[1].offsetLeft-ts[0].offsetLeft-ts[0].offsetWidth:8;
  const R=Math.max(a.w,a.h)*.74,Re=Math.max(9,a.h*.3);
  const L=la?box_(ts[p-1]):null,Rt=lb?box_(ts[p+1]):null;
  const lx=L?L.l+L.w/2:a.l-gap/2,rx=Rt?Rt.l+Rt.w/2:a.l+a.w+gap/2;
  const set=(cls,x,r,eps)=>SV.querySelectorAll('.'+cls).forEach(g=>{g.style.transform=`translate(${x}px,${cy}px)`;g.querySelectorAll('circle').forEach(c=>{c.setAttribute('r',c.classList.contains('lring')?r+3.5:r);c.classList.toggle('eps',eps&&c.classList.contains('lring2'));if(c.classList.contains('lring'))c.style.opacity=eps?.55:1});const t=g.querySelector('text');if(t){t.setAttribute('y',eps?a.h*.5+16:-r-9);t.setAttribute('x',eps?(cls==='lgL'?-4:4):0);t.setAttribute('text-anchor',eps?(cls==='lgL'?'end':'start'):'middle');t.textContent=(cls==='lgL'?'α':'β')+(eps?' = ε':'')}});
  set('lgL',lx,L?R:Re,!L);set('lgR',rx,Rt?R:Re,!Rt);
  const br=SV.querySelector('.bridge'),rl=L?R:Re,rr=Rt?R:Re;br.setAttribute('x1',lx+rl*.6);br.setAttribute('x2',rx-rr*.6);br.setAttribute('y1',cy-Math.max(rl,rr)*.62);br.setAttribute('y2',cy-Math.max(rl,rr)*.62);
 }
 const pick=e=>{const b=e.target.closest('[data-ti]');if(!b||+b.dataset.ti===cur)return;show(+b.dataset.ti);if(!touched){touched=1;unlock(['konteks','csg'])}};
 box.addEventListener('pointerover',pick);box.addEventListener('focusin',pick);addEventListener('resize',()=>requestAnimationFrame(place));
 box.addEventListener('click',e=>{const b=e.target.closest('[data-ti]');if(b){show(+b.dataset.ti);window.FX&&FX.sfx&&FX.sfx('tick');if(!touched){touched=1;unlock(['konteks','csg'])}msSet('tro')}});
 new ResizeObserver(()=>place()).observe(V);
 show(cur);
})();

/* ---------------- uji "siapa yang tertipu?" ---------------- */
(()=>{
 const NEST='<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M3 9C6 22 34 22 37 9" fill="#b98a4e" stroke="#7a5232" stroke-width="2"/><path d="M6 11L34 13M7 15L33 12" stroke="#7a5232" stroke-width="1.2"/></svg>';
 const EGG='<svg viewBox="0 0 14 16" aria-hidden="true"><ellipse cx="7" cy="9" rx="5.5" ry="6.5" fill="#fff6dc" stroke="#c9a45a" stroke-width="1.4"/></svg>';
 const CFG={k:'cfl',abc:'ab',pre:['ab','aabb','aaab','abab','aaaaabbbbb','ba'],def:'aaab',
  rows:[['Burung alarm','bahasa reguler a⁺b⁺',s=>/^a+b+$/.test(s)],['Penjaga menara','CFG S → aSb | ab',s=>{const m=s.match(/^(a+)(b+)$/);return !!m&&m[1].length===m[2].length}]],
  msg:(r,s)=>r[0]&&!r[1]?'<b>Burung alarm tertipu!</b> Ia hanya memeriksa urutan: deretan a lalu deretan b. Jumlahnya tidak pernah dihitung.':r[0]&&r[1]?'Keduanya setuju: urutannya benar <i>dan</i> jumlah a sama dengan b.':!r[0]&&!r[1]?'Keduanya menolak: urutannya sudah salah sejak awal.':''};
 const CSG={k:'csl',abc:'abc',pre:['abc','aabbcc','aabbc','aabbccc','abcabc','aaabbbccc'],def:'aabbc',
  rows:[['Penjaga menara','PDA satu stack: a dipasangkan dengan b, lalu c lewat',s=>{const m=s.match(/^(a+)(b+)(c+)$/);return !!m&&m[1].length===m[2].length}],['Ranger savana','LBA: gajah = zebra = jerapah',s=>{const m=s.match(/^(a+)(b+)(c+)$/);return !!m&&m[1].length===m[2].length&&m[2].length===m[3].length}]],
  msg:(r,s)=>r[0]&&!r[1]?'<b>Penjaga menara tertipu!</b> Setelah setiap a dipasangkan dengan b, menaranya sudah kembali ke alas. Tidak ada keranjang tersisa untuk menghitung c.':r[0]&&r[1]?'Keduanya setuju, tetapi hanya Ranger yang benar-benar memeriksa jumlah c.':!r[0]&&!r[1]?'Keduanya menolak: urutan atau jumlah a dan b sudah salah.':''};
 $$('[data-duel]').forEach(root=>{
  const C=root.dataset.duel==='cfl'?CFG:CSG;
  root.innerHTML=`<div class="duel-head"><b>Uji coba: siapa yang tertipu?</b><span>Ketik string (${C.abc==='ab'?'hanya a dan b':'hanya a, b, dan c'}) atau pilih contoh.</span></div>
   <div class="duel-in"><input type="text" inputmode="latin" autocomplete="off" spellcheck="false" maxlength="14" aria-label="String uji" value="${C.def}"><div class="duel-pre">${C.pre.map(p=>`<button type="button" data-p="${p}">${p}</button>`).join('')}</div></div>
   <div class="duel-rows">${C.rows.map((r,i)=>`<div class="duel-row" data-r="${i}"><div><b>${r[0]}</b><small>${r[1]}</small></div><span class="duel-v"></span></div>`).join('')}</div>
   <p class="duel-msg" aria-live="polite"></p>
   <div class="duel-mem"></div>`;
  const inp=root.querySelector('input'),pre=root.querySelector('.duel-pre');let fooled=0;
  function mem(s){
   const box=root.querySelector('.duel-mem');
   if(C.k==='cfl'){const n=(s.match(/^a*/)||[''])[0].length,K=4,st=Math.min(n,K-1);
    box.innerHTML=`<p class="duel-ml">Ingatan burung alarm: hanya ${K} sarang, yaitu state q₀ sampai q₃</p><div class="nests">${[...Array(K)].map((_,i)=>`<div class="nest${i===st?' on':''}${n>=K&&i===K-1?' over':''}"><div class="eggs">${i===st?EGG.repeat(Math.min(Math.max(n,0),6)):''}</div>${NEST}<small>q${'₀₁₂₃'[i]} · ${i} buah a</small></div>`).join('')}</div>
     <p class="duel-mn">${n<K?`Setelah membaca ${n} huruf a, burung berada di sarang q${'₀₁₂₃'[n]}: hitungannya masih tercatat dengan tepat.`:`<b>Sarang habis!</b> Huruf a ke-${K} tidak punya sarang baru, jadi burung harus kembali ke salah satu dari q₀–q₃. Akibatnya ${K-1} buah a dan ${n} buah a terlihat sama baginya (prinsip sarang merpati), sehingga ia tak bisa memeriksa jumlah b.`}</p>`}
   else{let h=0;const bars=[...s].map(c=>{if(c==='a')h++;else if(c==='b')h=Math.max(0,h-1);return [c,h]});const mx=Math.max(3,...bars.map(b=>b[1]));
    box.innerHTML=`<p class="duel-ml">Tinggi menara keranjang saat membaca tiap simbol</p><div class="dstk">${bars.map(([c,v])=>`<div class="dsb ${c}"><i style="height:${(v/mx*100).toFixed(0)}%"></i><small>${c}</small></div>`).join('')}</div>
     <p class="duel-mn">${/c/.test(s)?'Saat c datang, menara sudah kosong: c tidak bisa dihitung, hanya dibiarkan lewat.':'Belum ada c: menara cukup untuk memasangkan a dengan b.'}</p>`}
  }
  function run(user){
   const s=inp.value.toLowerCase().replace(new RegExp(`[^${C.abc}]`,'g'),'').slice(0,14);if(inp.value!==s)inp.value=s;
   const r=C.rows.map(x=>x[2](s));
   root.querySelectorAll('.duel-row').forEach((row,i)=>{const v=row.querySelector('.duel-v');v.textContent=s?(r[i]?'Diterima':'Ditolak'):'—';v.className='duel-v '+(s?(r[i]?'acc':'rej'):'');row.classList.toggle('fooled',!!s&&r[0]&&!r[1]&&i===0)});
   root.querySelector('.duel-msg').innerHTML=s?C.msg(r,s):'Ketik sesuatu untuk menguji.';
   pre.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.p===s));
   mem(s);
   if(user&&s&&r[0]&&!r[1]&&!fooled){fooled=1;unlock(C.k==='cfl'?['reguler','fa','nested']:['pumping','csl'])}
  }
  inp.addEventListener('input',()=>run(1));
  pre.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;inp.value=b.dataset.p;run(1);window.FX&&FX.sfx&&FX.sfx('tick')});
  run();
 });
})();

/* ---------------- jalur jelajah: nama tempat & jarak sesuai posisi baca ---------------- */
const AREA={
 'h-what':['Gerbang Hutan','Kuncinya: sisi kiri aturan CFG selalu tepat satu non-terminal. Tidak ada tetangga yang perlu diintip.'],
 'h-why':['Lantai Hutan','Coba uji "aaab" di alat uji. Siapa yang tertipu: burung alarm atau penjaga menara?'],
 'h-how':['Pohon Ara Tua','Tumbuhkan parse tree dengan leftmost lalu rightmost. Urutan tumbuhnya beda, pohon akhirnya sama.'],
 'h-pda':['Menara Pakan','Setiap a menambah satu keranjang, setiap b mengambil satu. Menara kosong tepat waktu berarti diterima.'],
 'h-ex':['Tepian Sungai','Tekan Tumbuhkan Cabang sampai pucuk tertutup, lalu baca daunnya dari kiri ke kanan.'],
 'h-bridge':['Jembatan Gantung','Di jembatan ini semua papan bertemu: aturan, pohon, lalu mesin. Putar perjalanannya!'],
 'h-sim':['Pos Penjaga','Tebak dulu sebelum menjalankan: diterima atau ditolak? Coba juga satu string yang pasti gagal.'],
 'h-quiz':['Rumpun Pakis','Kancil bersembunyi di sini. Setiap jawaban benar membuatnya melangkah lebih dekat.'],
 'h-end':['Pondok Akhir Hutan','Jejakmu di hutan hampir lengkap. Cek pencapaian, lalu lanjut ke savana!'],
 's-what':['Padang Rumput','Di savana, aturan baru berlaku kalau tetangga kiri dan kanannya cocok: αAβ → αγβ.'],
 's-why':['Sabana Akasia','Uji "aabbc" di alat uji. Penjaga menara akan tertipu karena keranjangnya habis dipakai untuk b.'],
 's-how':['Bukit Rayap','Arahkan teropong ke langkah derivasi: lensa kiri dan kanan menunjukkan konteks yang diperiksa.'],
 's-lba':['Koridor Ranger','Ingat: head LBA tidak boleh melewati pagar [ dan ]. Ruangnya sepanjang input saja.'],
 's-ex':['Kubangan','Gajah, zebra, dan jerapah harus sama banyak. Kurang satu, seluruh kawanan ditolak.'],
 's-bridge':['Jembatan Kayu','Ikuti aabbcc dari grammar ke LBA. Perhatikan batang panjangnya yang tak pernah turun.'],
 's-sim':['Pos Patroli','Coba juga string yang urutannya salah, misalnya acb. Lihat di mana Ranger berhenti.'],
 's-quiz':['Bukit Senja','Anak gajah menunggu di bawah matahari senja. Jawab dengan tenang, ia pemalu.'],
 's-compare':['Menara Pandang','Klasifikasikan setiap kartu ke habitat paling sederhana yang cukup. Ringkasan lengkap menunggu setelahnya.'],
 's-end':['Pondok Akhir Savana','Savana sudah kamu jelajahi. Cek kamus: masih ada istilah yang bersembunyi?']};
const ZLEN={hutan:1200,savana:1500};
var TRAIL={area:null,seen:new Set(),tip:null,m:-1};
function updTrail(p){
 const z=document.body.dataset.zone,w=$('#walker');if(!w)return;
 if(!ZLEN[z]){w.hidden=true;TRAIL.area=null;return}
 w.hidden=false;w.style.left=(100*p).toFixed(2)+'%';w.style.setProperty('--wp',(100*p).toFixed(1));
 const arts=$$(`.page[data-page="${z}"] article.card[id]`);let cur=null;
 for(const a of arts){if(a.getBoundingClientRect().top<innerHeight*.42)cur=a.id}
 cur=cur||arts[0]?.id;
 const m=Math.round(p*ZLEN[z]/10)*10;
 if(m!==TRAIL.m){TRAIL.m=m;$('#trailM').textContent=m+' m'}
 if(cur!==TRAIL.area&&AREA[cur]){
  TRAIL.area=cur;const L=$('#trailLbl');L.textContent=AREA[cur][0];
  w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');
  if(!TRAIL.seen.has(cur)){TRAIL.seen.add(cur);TRAIL.tip=cur;$('#galert').hidden=false}
 }
}
function trailTip(){if(!TRAIL.tip||!AREA[TRAIL.tip])return false;const t=AREA[TRAIL.tip];TRAIL.tip=null;$('#galert').hidden=true;guideSay(`${t[0]}: ${t[1]}`,excite());return true}

/* ---------------- kamus: istilah tersembunyi beserta petunjuk habitatnya ---------------- */
var HINT={};
(()=>{
 const SIMS={config:['h-sim','Simulasi PDA'],accrej:['h-sim','Simulasi PDA'],marking:['s-sim','Simulasi LBA'],halt:['s-sim','Simulasi LBA']};
 for(const t of TERMS){const id=t[0];
  const d=document.querySelector(`.page:not([data-page=gerbang]) dfn[data-t="${id}"]`)||document.querySelector(`dfn[data-t="${id}"]`);
  const a=d&&d.closest('article[id]');
  if(a){const pg=a.closest('.page')?.dataset.page;HINT[id]=[a.id,(a.querySelector('.sign')?.textContent.trim()||'papan')+(pg&&pg!=='gerbang'?' · '+(pg==='hutan'?'Hutan':'Savana'):' · Gerbang')];continue}
  const sec=Object.keys(UNLOCK).find(k=>(UNLOCK[k]||[]).includes(id));
  if(sec){const el=document.getElementById(sec);HINT[id]=[sec,(el?.querySelector('.sign')?.textContent.trim()||'papan')+' · '+(sec[0]==='h'?'Hutan':sec[0]==='s'?'Savana':'Gerbang')];continue}
  if(SIMS[id]){HINT[id]=SIMS[id];continue}
  const lab=Object.keys(LABUNLOCK).find(k=>LABUNLOCK[k].includes(id));
  if(lab)HINT[id]=[lab==='cfg'?'h-how':'s-how','Lab derivasi · '+(lab==='cfg'?'Hutan':'Savana')];
 }
})();
function goHint(id){
 const h=HINT[id];if(!h)return;const t=document.getElementById(h[0]);if(!t)return;
 const z=t.closest('.page')?.dataset.page;closeDrawer();
 const go=()=>{ensureOpen(t);setTimeout(()=>goTo(t),80)};
 if(z&&z!==document.body.dataset.zone){location.hash=z;setTimeout(go,1600)}else go();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hint]');if(b)goHint(b.dataset.hint)});

/* ---------------- misi ranger muda (gerbang) ---------------- */
function renderMission(){
 const box=$('#mission');if(!box)return;
 const st=z=>{const rd=READ[z].filter(x=>S.read.includes(x)).length,sim=z==='hutan'?S.sims.pda.acc&&S.sims.pda.rej:S.sims.lba.acc&&S.sims.lba.rej,qz=quizOk(QZ[z]),pet=(S[z==='hutan'?'pet':'pet2']||0)>=100;
  return [[`Papan dibaca ${rd}/5`,rd===5],['Simulasi tuntas',!!sim],['Kuis lulus',qz],['Dielus & bersahabat',pet]]};
 box.querySelectorAll('[data-mis]').forEach(c=>{const z=c.dataset.mis,L=st(z),n=L.filter(x=>x[1]).length;
  c.querySelector('.mis-steps').innerHTML=L.map(x=>`<li class="${x[1]?'dn':''}">${x[0]}</li>`).join('');
  c.querySelector('.mis-trust i').style.width=(n*25)+'%';c.querySelector('.mis-trust b').textContent=n===4?'Sahabat!':`Kepercayaan ${n*25}%`;
  c.classList.toggle('won',n===4)});
}

/* ---------------- jejak pemahaman: milestone interaktif nyata ---------------- */
var MS={hutan:[['tree','Menumbuhkan parse tree sampai berdaun'],['labcfg','Menyelesaikan 1 derivasi di Lab CFG'],['pda','Menjalankan simulasi PDA sampai hasil akhir'],['qh','Menjawab semua soal kuis Kancil']],
 savana:[['tro','Mengamati konteks lewat teropong'],['labcsg','Menyelesaikan 1 derivasi di Lab CSG'],['lba','Menjalankan simulasi LBA sampai hasil akhir'],['qs','Menjawab semua soal kuis Anak Gajah']]};
function msDone(id){switch(id){
 case 'labcfg':return !!S.labs.cfg;case 'labcsg':return !!S.labs.csg;
 case 'pda':return !!(S.sims.pda.acc||S.sims.pda.rej);case 'lba':return !!(S.sims.lba.acc||S.sims.lba.rej);
 case 'qh':case 'qs':{if(S.ms[id])return true;const L=QZ[id==='qh'?'hutan':'savana'];if(L.length&&L.every(q=>S.quiz[q.id]!==undefined)){S.ms[id]=1;save();return true}return false}
 default:return !!S.ms[id]}}
function msSet(id){if(S.ms[id])return;S.ms[id]=1;save();renderProg()}
const zoneDone=z=>MS[z].every(m=>msDone(m[0]));
const savOpen=()=>!!(S.present||msDone('pda')||msDone('qh')||S.ms.limit);
var MSPREV=null,SAVPREV=null;
function note(title,sub,ico){
 const el=document.createElement('div');el.className='toast note';el.setAttribute('role','status');
 el.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true">${ico||'<circle cx="20" cy="20" r="15" fill="#2f8a52"/><path d="M13 20.5l5 5 9-11" stroke="#fffaf0" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'}</svg><div><b>${title}</b><span>${sub||''}</span></div>`;
 $('#toasts').append(el);setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),400)},4200);
}
function renderMilestones(){
 const done=new Set(Object.values(MS).flat().map(m=>m[0]).filter(msDone));
 if(MSPREV){for(const id of done)if(!MSPREV.has(id)){const z=MS.hutan.some(m=>m[0]===id)?'hutan':'savana',n=MS[z].filter(m=>done.has(m[0])).length;
   note(`Jejak pemahaman ${n}/4 · ${z==='hutan'?'Hutan':'Savana'}`,MS[z].find(m=>m[0]===id)[1]);if(n===4)setTimeout(()=>note(`Zona ${z==='hutan'?'Hutan Tropis':'Savana'} tuntas!`,'Tanda centang terpasang di tab zona.'),900)}}
 MSPREV=done;
 for(const z of ['hutan','savana']){const a=$(`.zones a[data-r="${z}"]`);if(a){a.classList.toggle('zdone',zoneDone(z));a.dataset.ms=`${MS[z].filter(m=>done.has(m[0])).length}/4`}}
 const open=savOpen(),sa=$('.zones a[data-r="savana"]');
 if(sa){sa.classList.toggle('zlock',!open);sa.setAttribute('aria-label',open?'Zona Savana · CSL':'Zona Savana · CSL (terkunci: selesaikan simulasi PDA atau kuis Kancil)')}
 if(SAVPREV===false&&open&&!S.present){note('Gerbang Savana terbuka!','Sekarang kamu bisa melanjutkan ke CSL dan LBA.','<circle cx="20" cy="20" r="15" fill="#c8651b"/><path d="M14 18v-3a6 6 0 0 1 12 0" stroke="#fffaf0" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="11" y="18" width="18" height="12" rx="3" fill="#fffaf0"/>');window.FX&&FX.sfx&&FX.sfx('chime');sa&&sa.classList.add('zopen')}
 SAVPREV=open;
 const gs=$('.gate a[href="#savana"]');if(gs){let lk=gs.querySelector('.gate-lock');if(!lk){gs.insertAdjacentHTML('beforeend','<g class="gate-lock" transform="translate(604 196)"><circle r="15" fill="#e0b84f" stroke="#fffaf0" stroke-width="3"/><path d="M-5-2v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#6b4a12" stroke-width="2.4"/><rect x="-7" y="-2" width="14" height="10" rx="2" fill="#6b4a12"/></g>');lk=gs.querySelector('.gate-lock')}lk.style.display=open?'none':''}
 const pb=$('#presentBtn');if(pb){pb.classList.toggle('on',!!S.present);pb.setAttribute('aria-pressed',String(!!S.present))}
 const L=$('#lockDlg');if(L)L.querySelectorAll('[data-req]').forEach(li=>li.classList.toggle('dn',li.dataset.req==='limit'?!!S.ms.limit:msDone(li.dataset.req)));
 return done.size;
}
function msHTML(){return `<div class="mslist">${['hutan','savana'].map(z=>`<div><h4>${z==='hutan'?'Hutan Tropis · CFL':'Savana · CSL'} <small>${MS[z].filter(m=>msDone(m[0])).length}/4</small></h4><ul>${MS[z].map(m=>`<li class="${msDone(m[0])?'dn':''}">${m[1]}</li>`).join('')}</ul></div>`).join('')}</div>`}

/* ---------------- zona bertahap + mode presentasi ---------------- */
function showLock(){
 const L=$('#lockDlg');if(!L)return;L.hidden=false;renderMilestones();window.FX&&FX.sfx&&FX.sfx('fail');setTimeout(()=>L.querySelector('[data-lockgo]').focus(),40);
}
const hideLock=()=>{const L=$('#lockDlg');if(L)L.hidden=true};
document.addEventListener('click',e=>{
 if(e.target.closest('[data-lockx]')||e.target.id==='lockDlg'){hideLock();return}
 const g=e.target.closest('[data-lockgo]');
 if(g){hideLock();const t=document.getElementById(g.dataset.lockgo);const go=()=>{ensureOpen(t);setTimeout(()=>goTo(t),80)};if(document.body.dataset.zone!=='hutan'){location.hash='hutan';setTimeout(go,1600)}else go();return}
 if(e.target.closest('[data-present]')||e.target.closest('#presentBtn')){
  S.present=S.present?0:1;save();hideLock();renderProg();window.FX&&FX.sfx&&FX.sfx('pop');
  note(S.present?'Mode Presentasi aktif':'Mode Presentasi nonaktif',S.present?'Semua zona terbuka; pindah zona kapan saja.':'Zona Savana kembali mengikuti urutan belajar.','<rect x="6" y="8" width="28" height="18" rx="2" fill="#2f6b8a"/><path d="M20 26v6M13 34h14" stroke="#2f6b8a" stroke-width="3" stroke-linecap="round"/><path d="M12 20l5-5 4 3 7-6" stroke="#fffaf0" stroke-width="2.4" fill="none" stroke-linecap="round"/>');
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideLock()});

/* ---------------- momen keterbatasan: PDA mencoba aabbcc ---------------- */
(()=>{
 const box=$('#pdaLimit');if(!box)return;
 const BK='<svg viewBox="0 0 40 22" aria-hidden="true"><path d="M3 4h34l-4 16H7z" fill="#c98b4a" stroke="#7a4a1c" stroke-width="2"/><path d="M8 9h24M9 14h22" stroke="#7a4a1c" stroke-width="1.6"/></svg>';
 const W='aabbcc';let i=-1,tm=0;
 box.innerHTML=`<div class="lim-head"><b>Uji batas: bisakah penjaga menara memeriksa aabbcc?</b><span>Satu stack sudah cukup untuk aⁿbⁿ. Sekarang ada kelompok ketiga: jerapah c.</span></div>
  <div class="lim-stage"><div class="lim-tape">${[...W].map((c,k)=>`<i data-k="${k}">${c}</i>`).join('')}</div>
   <div class="lim-tower"><div class="lim-stack"></div><span class="z0">Z₀</span></div>
   <div class="lim-count"><span data-c="a">a di-push <b>0</b></span><span data-c="b">b memasangkan <b>0</b></span><span data-c="c">c tercocokkan <b>0</b> / 2</span></div></div>
  <p class="lim-msg" aria-live="polite">Tekan tombol untuk melihat isi menara saat setiap simbol dibaca.</p>
  <div class="runrow"><button type="button" class="btn" data-lim="run">Uji aabbcc</button><a class="btn alt lim-go" href="#savana" hidden>Pecahkan dengan pita LBA di Savana →</a></div>`;
 const tape=box.querySelector('.lim-tape'),stk=box.querySelector('.lim-stack'),msg=box.querySelector('.lim-msg'),go=box.querySelector('.lim-go'),btn=box.querySelector('[data-lim]');
 function paint(){
  let h=0,a=0,b=0;for(let k=0;k<=i;k++){const c=W[k];if(c==='a'){h++;a++}else if(c==='b'&&h){h--;b++}}
  stk.innerHTML=`<span>${BK}</span>`.repeat(h);
  tape.querySelectorAll('i').forEach(t=>{const k=+t.dataset.k;t.className=k<i?'rd':k===i?'hd':'';if(k<=i&&W[k]==='c')t.classList.add('miss')});
  box.querySelector('[data-c=a] b').textContent=a;box.querySelector('[data-c=b] b').textContent=b;
  const cc=box.querySelector('[data-c=c]');cc.classList.toggle('bad',i>=4);
  const C=W[i];
  msg.innerHTML=i<0?'Tekan tombol untuk melihat isi menara saat setiap simbol dibaca.':C==='a'?`Membaca <b>a</b>: satu keranjang naik (push). Tinggi menara = ${h}.`:C==='b'?`Membaca <b>b</b>: satu keranjang turun (pop) sebagai pasangan a. Tinggi menara = ${h}.`:
   i<5?'Membaca <b>c</b>: menara sudah kembali ke alas Z₀. Tidak ada keranjang yang bisa dipasangkan dengan jerapah ini.':
   '<b>Penjaga menara kehabisan ingatan.</b> Stack sudah terpakai habis untuk memasangkan a dengan b, sehingga kedua c tidak bisa dihitung: penjaga ini tak bisa membedakan aabbcc dari aabbc atau aabbccc. Strategi lain dengan satu stack bernasib sama; buktinya memakai pumping lemma CFL di papan Why Savana. Butuh mesin yang bisa menandai dan membaca ulang input: LBA dengan pita berpagar.';
 }
 function step(){i++;paint();window.FX&&FX.sfx&&FX.sfx(W[i]==='a'?'push':W[i]==='b'?'popS':'fail');
  if(i>=W.length-1){clearInterval(tm);tm=0;btn.textContent='Ulangi uji';go.hidden=false;if(!S.ms.limit){S.ms.limit=1;save();renderProg();unlock(['csl','pumping'])}guideSay('Stack tunggal tidak cukup untuk tiga kelompok. Ayo ke savana!','nod')}}
 btn.addEventListener('click',()=>{clearInterval(tm);i=-1;paint();go.hidden=true;btn.textContent='Sedang menguji…';tm=setInterval(step,reduce?250:850)});
 paint();
})();

/* ---------------- tebak habitat: jembatan konsep akhir ---------------- */
(()=>{
 const box=$('#habitat');if(!box)return;
 const POOL=[
  ['{ aⁿbⁿ | n ≥ 1 }','bahasa','h','Hanya satu pasangan hitungan: a dengan b. Satu stack PDA sudah cukup.'],
  ['{ aⁿbⁿcⁿ | n ≥ 1 }','bahasa','s','Tiga hitungan harus sama sekaligus. Stack habis setelah b, jadi butuh LBA yang menandai pita.'],
  ['S → aSb','aturan','h','Sisi kiri tepat satu non-terminal tanpa tetangga: bentuk bebas konteks A → γ.'],
  ['aB → ab','aturan','s','B hanya boleh berubah bila tepat di kirinya ada a. Ada konteks kiri α = a: peka konteks.'],
  ['CB → BC','aturan','s','Sisi kirinya dua simbol, jadi bukan A → γ. Aturan non-contracting ini milik grammar peka konteks.'],
  ['Kurung seimbang (()())','bahasa','h','Struktur bersarang klasik: buka dengan push, tutup dengan pop.'],
  ['Palindrom genap { wwᴿ }','bahasa','h','Paruh kedua dicocokkan terbalik dengan paruh pertama memakai satu stack (PDA nondeterministik).'],
  ['{ ww | w ∈ {a,b}* }','bahasa','s','Salinan harus dicocokkan dalam urutan sama, bukan terbalik. Stack membalik urutan, jadi butuh pita LBA.'],
  ['"Variabel harus dideklarasikan sebelum dipakai"','aturan nyata','s','Mencocokkan nama yang sama di dua tempat berjauhan mirip {wcw}: di luar CFG, ditangani analisis semantik.'],
  ['{ aⁿbᵐcⁿ⁺ᵐ }','bahasa','h','Push untuk setiap a dan b, lalu pop untuk setiap c. Hanya satu hitungan gabungan: CFL.'],
  ['{ aⁿbⁿcᵐ | n, m ≥ 1 }','bahasa','h','c tidak perlu dihitung terhadap apa pun. Cukup cocokkan a dengan b, lalu biarkan c lewat.']];
 let set=[],ans={},revealed=!!S.ms.habitat;
 function draw(){const H=POOL.filter(p=>p[2]==='h').sort(()=>Math.random()-.5),Sv=POOL.filter(p=>p[2]==='s').sort(()=>Math.random()-.5);
  set=[H[0],Sv[0],...[...H.slice(1,3),...Sv.slice(1,3)].sort(()=>Math.random()-.5).slice(0,2)].sort(()=>Math.random()-.5);ans={}}
 function render(){
  const n=Object.keys(ans).length,ok=set.filter((p,i)=>ans[i]===p[2]).length;
  box.innerHTML=`<p class="hb-rule">Pilih habitat <b>paling sederhana</b> yang sudah cukup untuk setiap kartu. (Ingat: setiap CFL juga CSL, jadi pertanyaannya adalah mesin termurah yang mampu.)</p>
   <div class="hb-grid">${set.map((p,i)=>{const a=ans[i];return `<div class="hb-card${a?(a===p[2]?' right':' wrong'):''}"><small>${p[1]}</small><div class="hb-t">${p[0]}</div>
    ${a?`<p class="hb-why"><b>${a===p[2]?'Tepat!':'Belum tepat.'}</b> Habitatnya ${p[2]==='h'?'Hutan Tropis (CFL · PDA)':'Savana (CSL · LBA)'}. ${p[3]}</p>`:`<div class="hb-btns"><button type="button" class="hb-h" data-hb="${i}" data-z="h">Hutan · PDA</button><button type="button" class="hb-s" data-hb="${i}" data-z="s">Savana · LBA</button></div>`}</div>`}).join('')}</div>
   <div class="hb-foot"><span>${n<set.length?`${n}/${set.length} kartu terjawab`:`${ok}/${set.length} tepat`}</span><button type="button" class="btn ghost" data-hbnew>Kartu baru</button></div>
   <div class="hb-sum"${revealed?'':' hidden'}>${SUMMARY}</div>${revealed?'':'<p class="hb-lock">Ringkasan perbandingan lengkap terbuka setelah semua kartu diklasifikasikan.</p>'}`;
 }
 const SUMMARY=`<h3>Ringkasan perbandingan: Hutan vs Savana</h3><div class="scroll"><table class="stack"><thead><tr><th>Aspek</th><th>Hutan Tropis · CFL</th><th>Savana · CSL</th></tr></thead><tbody>
  <tr><td>Hierarki Chomsky</td><td>Type 2</td><td>Type 1</td></tr>
  <tr><td>Bentuk aturan</td><td><code>A → γ</code>, tanpa melihat tetangga</td><td><code>αAβ → αγβ</code>, γ ≠ ε (non-contracting)</td></tr>
  <tr><td>Mesin pengenal</td><td>Pushdown Automaton</td><td>Linear Bounded Automaton</td></tr>
  <tr><td>Ingatan</td><td>Satu stack tak terbatas (LIFO)</td><td>Pita sepanjang input, bisa ditandai dan dibaca ulang</td></tr>
  <tr><td>Contoh khas</td><td>aⁿbⁿ, kurung seimbang, palindrom</td><td>aⁿbⁿcⁿ, { ww }, deklarasi sebelum pemakaian</td></tr>
  <tr><td>Batas kemampuan</td><td>Hanya satu pasangan hitungan bersarang</td><td>Ruang dibatasi panjang input; keanggotaan selalu decidable</td></tr>
  <tr><td>Analogi kebun</td><td>Penjaga menara pakan menumpuk keranjang</td><td>Ranger berpatroli di koridor berpagar</td></tr></tbody></table></div>
  <p class="note">Hubungannya: Reguler ⊂ CFL ⊂ CSL. Setiap mesin di kanan bisa mengerjakan tugas mesin di kirinya, tetapi tidak sebaliknya.</p>`;
 box.addEventListener('click',e=>{
  const b=e.target.closest('[data-hb]');
  if(b){const i=+b.dataset.hb;ans[i]=b.dataset.z;const ok=ans[i]===set[i][2];window.FX&&FX.sfx&&FX.sfx(ok?'chime':'fail');
   if(Object.keys(ans).length===set.length&&!revealed){revealed=true;S.ms.habitat=1;save();unlock(['chomsky','csl','cfl']);setTimeout(()=>{guideSay('Ringkasan perbandingan terbuka di bawah kartu!','cheer')},400)}
   render();return}
  if(e.target.closest('[data-hbnew]')){draw();render();window.FX&&FX.sfx&&FX.sfx('paper')}
 });
 draw();render();
})();

/* ---------------- jembatan: perjalanan satu string dari grammar ke mesin ---------------- */
(()=>{
 const cellRow=(s,cls)=>[...s].map((c,i)=>`<i class="${/[A-Z]/.test(c)?'nt':''}${cls?cls(i,c):''}">${c}</i>`).join('');
 // ---------- CFL: aabb ----------
 const CFL={type:'Type 2 · Context-Free',st:['Tata bahasa','Derivasi & parse tree','Mesin pengenal: PDA'],go:['h-how','h-ex','h-sim'],gl:['Papan Bagaimana','Papan Contoh','Simulasi PDA'],
  rules:['S → aSb','S → ab'],
  frames:[
   {s:0,r:-1,form:'S',lv:0,tape:-1,stk:'',q:'q₀',cap:'Semua berawal dari simbol awal <b>S</b> di tata bahasa G: <code>S → aSb | ab</code>. Grammar adalah resep untuk <i>menghasilkan</i> string.'},
   {s:1,r:0,form:'aSb',lv:1,tape:-1,stk:'',q:'q₀',cap:'Aturan 1 dipakai: <code>S ⇒ aSb</code>. Pohon tumbuh satu tingkat: daun a di kiri, ranting S di tengah, daun b di kanan.'},
   {s:1,r:1,form:'aabb',lv:2,tape:-1,stk:'',q:'q₀',cap:'Aturan 2 menutup pucuk: <code>aSb ⇒ aabb</code>. Semua ujung pohon kini terminal.'},
   {s:1,r:-1,form:'aabb',lv:2,yl:1,tape:-1,stk:'',q:'q₀',cap:'Baca daun dari kiri ke kanan: <b>yield = aabb</b>. String inilah yang diserahkan ke mesin untuk diperiksa.'},
   {s:2,form:'aabb',lv:2,tape:0,stk:'A',q:'q₀',cap:'PDA membaca <b>a</b> pertama dan menaruh satu keranjang A di menara (push).'},
   {s:2,form:'aabb',lv:2,tape:1,stk:'AA',q:'q₀',cap:'<b>a</b> kedua: keranjang A bertambah (push). Tinggi menara = banyak a yang sudah lewat.'},
   {s:2,form:'aabb',lv:2,tape:2,stk:'A',q:'q₁',cap:'<b>b</b> pertama: satu keranjang diturunkan (pop) dan mesin masuk fase b, q₁.'},
   {s:2,form:'aabb',lv:2,tape:3,stk:'',q:'q₁',cap:'<b>b</b> kedua: keranjang terakhir diturunkan. Menara kembali ke alas Z₀.'},
   {s:2,form:'aabb',lv:2,tape:4,stk:'',q:'q₂',ok:1,cap:'Input habis dan mesin di state akhir q₂: <b>diterima</b>. Struktur bersarang yang dibangun pohon persis dicocokkan oleh stack.'}]};
 // ---------- CSL: aabbcc ----------
 const CSLD=[['S',-1],['aSBC',0],['aaBCBC',1],['aaBBCC',2],['aabBCC',3],['aabbCC',4],['aabbcC',5],['aabbcc',6]];
 const CSL={type:'Type 1 · Context-Sensitive',st:['Tata bahasa','Rantai derivasi','Mesin pengenal: LBA'],go:['s-how','s-how','s-sim'],gl:['Papan Bagaimana','Teropong konteks','Simulasi LBA'],
  rules:['S → aSBC','S → aBC','CB → BC','aB → ab','bB → bb','bC → bc','cC → cc'],
  frames:[...CSLD.map((d,i)=>({s:i?1:0,r:d[1],dv:i,form:d[0],tape:null,cap:i===0?'Semua berawal dari <b>S</b>. Grammar peka konteks ini tidak pernah memendekkan bentuk sentensial (non-contracting).':i===2?`Aturan 2: <code>${CSLD[i-1][0]} ⇒ ${d[0]}</code>. Kini ada dua B dan dua C, tetapi urutannya masih bercampur.`:i===3?'Aturan 3 menukar CB menjadi BC: semua B berkumpul sebelum C. Panjang tetap 6.':i>=4?`Aturan ${d[1]+1}: <code>${CSL_R(d[1])}</code> hanya boleh dipakai karena tetangga kirinya cocok. Itulah konteks.`:`Aturan 1: <code>S ⇒ aSBC</code>. Panjang naik dari 1 menjadi 4.`})),
   {s:1,r:-1,dv:7,form:'aabbcc',done:1,tape:null,cap:'Tidak ada non-terminal tersisa: <b>aabbcc</b>. Perhatikan batang panjang di samping: tidak pernah turun.'},
   {s:2,form:'aabbcc',dv:7,done:1,tape:'aabbcc',hd:0,cap:'LBA menerima string di antara pagar [ dan ]. Head tidak boleh keluar dari koridor ini.'},
   {s:2,form:'aabbcc',dv:7,done:1,tape:'XaYbZc',hd:4,cap:'Putaran 1: Ranger mencatat satu gajah (a→X), satu zebra (b→Y), dan satu jerapah (c→Z).'},
   {s:2,form:'aabbcc',dv:7,done:1,tape:'XXYYZZ',hd:5,cap:'Putaran 2: trio kedua dicatat. Tidak ada satwa yang tersisa tanpa pasangan.'},
   {s:2,form:'aabbcc',dv:7,done:1,tape:'XXYYZZ',hd:6,ok:1,cap:'Semua pos tercatat dan head tak pernah melewati pagar: <b>diterima</b>. Grammar menghasilkan, LBA mengenali, dalam ruang sepanjang input.'}]};
 function CSL_R(i){return ['S → aSBC','S → aBC','CB → BC','aB → ab','bB → bb','bC → bc','cC → cc'][i]}
 const BASK='<svg viewBox="0 0 40 22" aria-hidden="true"><path d="M3 4h34l-4 16H7z" fill="#c98b4a" stroke="#7a4a1c" stroke-width="2"/><path d="M8 9h24M9 14h22" stroke="#7a4a1c" stroke-width="1.6"/></svg>';
 function treeSVG(lv,yl){
  const show=(k)=>k<=lv?'':' style="opacity:0"';
  const N=(x,y,t,k,leaf)=>`<g${show(k)} class="${yl&&leaf?'brg-yl':''}">${leaf?`<path d="M${x} ${y+12}C${x-13} ${y+4} ${x-12} ${y-12} ${x} ${y-18}C${x+12} ${y-12} ${x+13} ${y+4} ${x} ${y+12}Z" fill="${t==='a'?'#8cc072':'#f2b84b'}" stroke="#fffaf0" stroke-width="2"/>`:`<circle cx="${x}" cy="${y}" r="12" fill="#d9a46a" stroke="#7a5232" stroke-width="2.5"/>`}<text x="${x}" y="${y+5}" text-anchor="middle" class="brg-tx">${t}</text></g>`;
  const E=(x1,y1,x2,y2,k,w)=>`<path${show(k)} d="M${x1} ${y1}Q${x1} ${(y1+y2)/2} ${x2} ${y2}" stroke="#7a5232" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 200 150" class="brg-tree" role="img" aria-label="Parse tree untuk aabb"><path d="M100 150V128" stroke="#7a5232" stroke-width="10" stroke-linecap="round"/>
   ${E(100,118,40,86,1,4)}${E(100,118,100,76,1,6)}${E(100,118,160,86,1,4)}${E(100,64,72,40,2,3)}${E(100,64,128,40,2,3)}
   ${N(100,118,'S',0)}${N(40,80,'a',1,1)}${N(100,70,'S',1)}${N(160,80,'b',1,1)}${N(72,32,'a',2,1)}${N(128,32,'b',2,1)}</svg>`;
 }
 function render(root,C,f,i){
  const F=C.frames[f],cfl=C===CFL;
  root.querySelectorAll('.brg-st').forEach((s,k)=>{s.classList.toggle('on',k===F.s);s.classList.toggle('past',k<F.s)});
  root.querySelectorAll('.brg-link').forEach((l,k)=>l.classList.toggle('lit',k<F.s));
  root.querySelector('.brg-rules').innerHTML=C.rules.map((r,k)=>`<li class="${k===F.r?'on':''}"><small>${k+1}</small>${r}</li>`).join('');
  // station 2
  let mid;
  if(cfl)mid=`${treeSVG(F.lv,F.yl)}<div class="brg-chain">${['S','aSb','aabb'].slice(0,F.lv+1).map((x,k)=>`<span class="${k===F.lv?'on':''}">${x}</span>`).join('<i>⇒</i>')}</div>`;
  else{const rows=CSLD.slice(0,F.dv+1);mid=`<ol class="brg-dv">${rows.map((d,k)=>`<li class="${k===F.dv?'on':''}"><span class="brg-cells">${cellRow(d[0])}</span><b class="brg-len" style="--l:${d[0].length}"><em></em>${d[0].length}</b></li>`).join('')}</ol>`}
  root.querySelector('.brg-mid').innerHTML=mid;
  // station 3
  let mac='';
  if(cfl){const t=F.tape;mac=`<div class="brg-tape">${[...'aabb'].map((c,k)=>`<i class="${t>=0&&k<t?'rd':''}${k===t?' hd':''}">${c}</i>`).join('')}</div>
   <div class="brg-pda"><div class="brg-stack">${[...F.stk].map(()=>`<span>${BASK}</span>`).join('')}<span class="z0">Z₀</span></div><div class="brg-q ${F.ok?'fin':''}">${F.q}</div></div>`}
  else{mac=F.tape?`<div class="brg-tape lba"><i class="fence">[</i>${[...F.tape].map((c,k)=>`<i class="${/[XYZ]/.test(c)?'mk':''}${k===F.hd?' hd':''}">${c}</i>`).join('')}<i class="fence">]</i></div>`:'<p class="brg-wait">Menunggu string selesai diturunkan…</p>'}
  if(cfl&&F.tape<0)mac='<p class="brg-wait">Menunggu string selesai diturunkan…</p>';
  root.querySelector('.brg-mac').innerHTML=mac+(F.ok?'<div class="brg-acc">Diterima</div>':'');
  root.querySelector('.brg-tag').textContent=F.form;root.querySelector('.brg-tag').dataset.st=F.s;
  root.querySelector('.brg-tag').classList.remove('bump');void root.offsetWidth;root.querySelector('.brg-tag').classList.add('bump');
  root.querySelector('.brg-cap').innerHTML=F.cap;
  root.querySelector('.brg-n').textContent=`${f+1}/${C.frames.length}`;
  root.querySelector('[data-b=step]').disabled=f>=C.frames.length-1;
 }
 $$('[data-brg]').forEach(root=>{
  const C=root.dataset.brg==='cfl'?CFL:CSL;let f=0,tm=0,done=0;
  root.innerHTML=`<div class="brg-top"><span class="brg-type">${C.type}</span><span class="brg-moto">Grammar <b>menghasilkan</b> · Mesin <b>mengenali</b></span></div>
   <div class="brg-tagrow" aria-live="polite"><span class="brg-tagl">String saat ini</span><span class="brg-tag">S</span></div>
   <div class="brg-track">${C.st.map((t,k)=>`${k?`<div class="brg-link" aria-hidden="true"><svg viewBox="0 0 40 20"><path d="M2 10H32M26 4l8 6-8 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`:''}<section class="brg-st"><header><b>${k+1}</b>${t}</header><div class="${['brg-g','brg-mid','brg-mac'][k]}">${k===0?`<ol class="brg-rules"></ol><p class="brg-form">Bentuk aturan ${C===CFL?'<code>A → γ</code>: satu non-terminal di kiri, tanpa melihat tetangga.':'<code>αAβ → αγβ</code>: A diganti hanya bila diapit α dan β.'}</p>`:''}</div><button type="button" class="brg-go" data-go="${C.go[k]}">${C.gl[k]} →</button></section>`).join('')}</div>
   <p class="brg-cap"></p>
   <div class="brg-ctl"><button type="button" class="btn" data-b="play">Putar perjalanan</button><button type="button" class="btn alt" data-b="step">Langkah berikutnya</button><button type="button" class="btn ghost" data-b="reset">Ulang</button><span class="brg-n"></span></div>`;
  const play=root.querySelector('[data-b=play]');
  const stop=()=>{clearInterval(tm);tm=0;play.textContent='Putar perjalanan'};
  const go=n=>{f=Math.max(0,Math.min(C.frames.length-1,n));render(root,C,f);window.FX&&FX.sfx&&FX.sfx(C.frames[f].ok?'win':'tick');
   if(f===C.frames.length-1){stop();if(!done){done=1;unlock(C===CFL?['derivasi','parsetree','pda','stack']:['derivasi','noncontract','lba','tape']);guideSay('Perjalanan selesai: dari aturan, lewat derivasi, sampai diterima mesin.','nod')}}};
  root.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;const k=b.dataset.b;
   if(k==='step'){stop();go(f+1)}
   if(k==='reset'){stop();go(0)}
   if(k==='play'){if(tm){stop();return}if(f>=C.frames.length-1)go(0);play.textContent='Jeda';tm=setInterval(()=>{if(f>=C.frames.length-1)stop();else go(f+1)},reduce?900:1700)}});
  render(root,C,0);
 });
})();

/* ---------------- hadiah kecil: satwa dilepas ke habitat ---------------- */
const REL={toucan:['-57 -44 75 106','','fly'],macaw:['-16 -51 32 133','','fly'],elephant:['-62 -98 152 100','color:#a3a8ae;--ear:#8b9098;--eye:#2a2a2a;--tusk:#fffaf0','walk'],zebra:['-84 -129 136 131','color:#f7f2e8;--stripe:#262626;--eye:#262626','walk']};
function release(sym,label){
 const r=REL[sym];if(!r)return;
 const el=document.createElement('div');el.className=`rel ${r[2]}`;el.setAttribute('aria-hidden','true');
 el.innerHTML=`<div class="rel-mover"><div class="rel-bob">${r[2]==='fly'?'<span class="rel-rod"></span>':''}<svg viewBox="${r[0]}"><g filter="url(#diecutS)"><use href="#${sym}" style="${r[1]}"/></g></svg></div></div><div class="rel-tag"><b>Satwa dilepas ke habitat!</b><span>${label}</span></div>`;
 document.body.append(el);window.FX&&FX.sfx&&FX.sfx('chime');setTimeout(()=>window.FX&&FX.sfx&&FX.sfx('whoosh'),500);
 setTimeout(()=>el.remove(),reduce?2600:6200);
}

/* ---------------- rantai derivasi yang bisa ditelusuri langkah demi langkah ---------------- */
(()=>{
 const RULES=[['E','E + T'],['E','T'],['T','T * F'],['T','F'],['F','( E )'],['F','id'],['S','aSb'],['S','ab'],['S','aSBC'],['S','aBC'],['CB','BC'],['aB','ab'],['bB','bb'],['bC','bc'],['cC','cc']];
 const tok=(f,sp)=>sp?f.split(/\s+/).filter(Boolean):[...f];
 const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 function findRule(A,B,sp){
  for(const [l,r] of RULES){const L=tok(l,sp),R=tok(r,sp);   for(let k=0;k+L.length<=A.length;k++){if(!eq(A.slice(k,k+L.length),L))continue;if(eq([...A.slice(0,k),...R,...A.slice(k+L.length)],B))return {l,r,L,R,k}}}
  return null;
 }
 $$('.chain').forEach(ch=>{
  const spans=[...ch.querySelectorAll(':scope>span')];if(spans.length<3)return;
  const smalls=spans.map(s=>{const m=s.querySelector('small');return m?m.outerHTML:''});
  const forms=spans.map(s=>{const c=s.cloneNode(true);c.querySelectorAll('small').forEach(x=>x.remove());return c.textContent.trim()});
  const sp=forms.some(f=>/\s/.test(f)),store=spans.map(s=>s.innerHTML);
  ch.classList.add('chx');
  const cap=document.createElement('p');cap.className='chx-cap';cap.setAttribute('aria-live','polite');
  cap.innerHTML='<b>Telusuri:</b> arahkan kursor atau ketuk satu bentuk sentensial untuk melihat aturan yang baru saja dipakai.';ch.after(cap);
  spans.forEach((s,i)=>{s.tabIndex=0;s.setAttribute('role','button');s.setAttribute('aria-label',`Langkah ${i}: ${forms[i]}`)});
  const reset=()=>spans.forEach((s,i)=>{s.innerHTML=store[i];s.classList.remove('on','prev')});
  const join=T=>T.join(sp?' ':'');
  function show(i){
   reset();spans[i].classList.add('on');
   if(i===0){cap.innerHTML=`<b>Langkah 0:</b> derivasi dimulai dari simbol awal <code>${forms[0]}</code>.`;return}
   const A=tok(forms[i-1],sp),B=tok(forms[i],sp),f=findRule(A,B,sp);
   if(!f){cap.innerHTML=`<b>Langkah ${i}:</b> <code>${forms[i-1]}</code> ⇒ <code>${forms[i]}</code>`;return}
   let pre=0;while(pre<f.L.length-1&&pre<f.R.length&&f.L[pre]===f.R[pre])pre++;
   let suf=0;while(suf<f.L.length-1-pre&&suf<f.R.length-pre&&f.L[f.L.length-1-suf]===f.R[f.R.length-1-suf])suf++;
   const mk=(T,k,len,cls)=>T.map((t,j)=>{if(j<k||j>=k+len)return t;const r=j-k;return `<mark class="${r<pre||r>=len-suf?'ctx':cls}">${t}</mark>`});
   spans[i-1].classList.add('prev');
   spans[i-1].innerHTML=join(mk(A,f.k,f.L.length,'old'))+smalls[i-1];
   spans[i].innerHTML=join(mk(B,f.k,f.R.length,'new'))+smalls[i];
   const ctx=pre||suf?` Simbol berbingkai putus-putus adalah konteks${pre?` kiri α = <code>${f.L.slice(0,pre).join('')}</code>`:''}${suf?` kanan β = <code>${f.L.slice(f.L.length-suf).join('')}</code>`:''}: ia hanya diperiksa, tidak diganti.`:'';
   const nt=f.L.filter(x=>/^[A-Z]$/.test(x)),which=A.slice(0,f.k).some(x=>/^[A-Z]$/.test(x))?'':' (non-terminal paling kiri)';
   cap.innerHTML=`<b>Langkah ${i}:</b> aturan <code>${f.l} → ${f.r}</code> mengganti <code>${nt.join('')}</code> di posisi ${f.k+1+pre}${sp?which:''}.${ctx}`;
  }
  let cur=-1;
  const pick=e=>{const s=e.target.closest('.chx>span');if(!s)return;const i=spans.indexOf(s);if(i<0||i===cur)return;cur=i;show(i)};
  ch.addEventListener('pointerover',pick);ch.addEventListener('focusin',pick);
  ch.addEventListener('click',e=>{const s=e.target.closest('.chx>span');if(s){cur=spans.indexOf(s);show(cur);window.FX&&FX.sfx&&FX.sfx('tick')}});
 });
})();

/* ---------------- string di tabel contoh langsung diuji di simulasi ---------------- */
(()=>{
 const wrap=(td,sim,mode)=>{const parts=td.textContent.split(',').map(x=>x.trim()).filter(Boolean);const cls=td.className;
  td.innerHTML=parts.map(x=>`<button type="button" class="tosim ${cls}" data-sim="${sim}" data-mode="${mode||''}" data-s="${x==='ε (kosong)'?'':x}" title="Uji di simulasi">${x}</button>`).join(' ')};
 const hx=$$('#h-ex table.stack tbody tr');
 [[0,'anbn'],[1,'kurung']].forEach(([r,m])=>{const tr=hx[r];if(!tr)return;tr.querySelectorAll('td.ok,td.bad').forEach(td=>wrap(td,'p',m))});
 $$('#s-ex table.stack tbody tr').forEach(tr=>{const td=tr.querySelector('td');if(td&&td.querySelector('code'))wrap(td,'l')});
 const addNote=sel=>{const t=$(sel);if(!t)return;const p=document.createElement('p');p.className='note tosim-note';p.textContent='Ketuk string bertombol untuk mengujinya langsung di simulasi.';t.closest('.scroll').after(p)};
 addNote('#h-ex table.stack');addNote('#s-ex table.stack');
 document.addEventListener('click',e=>{const b=e.target.closest('.tosim');if(!b)return;const s=b.dataset.s;
  if(b.dataset.sim==='p'){if(P.mode!==b.dataset.mode){const mb=$(`#pMode [data-m="${b.dataset.mode}"]`);mb&&mb.click()}loadP(s);goTo($('#h-sim'))}
  else{if(!savOpen()){showLock();return}loadL(s);goTo($('#s-sim'))}
  window.FX&&FX.sfx&&FX.sfx('pop');setTimeout(()=>guideSay(`“${s||'ε'}” sudah dimuat. Tebak dulu hasilnya, lalu jalankan!`,'nod'),900)});
})();

/* ---------------- diorama pop-up perayaan ---------------- */
function celScene(){
 const U=(id,x,y,k,st,cls)=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${k})"${st?` style="${st}"`:''}${cls?` class="${cls}"`:''}/>`;
 const tab=(x1,x2,y)=>`<path d="M${x1} ${y}l6 7h${x2-x1-12}l6-7z" fill="#efe2c2" stroke="#d6c39a" stroke-width="1"/>`;
 const lay=(d,yb,x1,x2,body,sk)=>`<ellipse class="dsh" style="--d:${d}s" cx="${(x1+x2)/2}" cy="${yb+3}" rx="${(x2-x1)/2}" ry="5" fill="rgba(70,45,15,.22)"/><g class="dl" style="--d:${d}s;--sk:${sk||4}deg"><g filter="url(#diecutS)">${body}</g>${tab(x1+20,x1+60,yb)}${tab(x2-60,x2-20,yb)}</g>`;
 const grass=(x1,x2,y,c)=>{let p=`M${x1} ${y}`;for(let x=x1;x<x2;x+=14)p+=`L${x+4} ${y-10-(x%3)*4}L${x+9} ${y}`;return `<path d="${p}L${x2} ${y}Z" fill="${c}"/>`};
 const flower=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M0 0V-14" stroke="#4f8a3e" stroke-width="2"/>${[0,72,144,216,288].map(r=>`<ellipse cx="0" cy="-19" rx="3" ry="5" transform="rotate(${r} 0 -14)" fill="${c}"/>`).join('')}<circle cy="-14" r="2.6" fill="#f2c230"/></g>`;
 return `<svg viewBox="0 0 640 372" aria-hidden="true">
  <defs><linearGradient id="celSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3ef"/><stop offset=".7" stop-color="#fbe9c4"/><stop offset="1" stop-color="#f6d59a"/></linearGradient>
  <linearGradient id="celPgL" x1="0" x2="1"><stop offset="0" stop-color="#f7edd5"/><stop offset=".85" stop-color="#fbf4e2"/><stop offset="1" stop-color="#d9c69d"/></linearGradient>
  <linearGradient id="celPgR" x1="0" x2="1"><stop offset="0" stop-color="#d9c69d"/><stop offset=".15" stop-color="#fbf4e2"/><stop offset="1" stop-color="#f7edd5"/></linearGradient></defs>
  <g class="bk">
   <path d="M40 304Q180 292 320 314Q460 292 600 304L616 352Q470 342 320 364Q170 342 24 352Z" fill="#2f6b4a"/>
   <path d="M54 300Q186 288 320 308V352Q184 334 40 344Z" fill="#e6d6b0"/><path d="M586 300Q454 288 320 308V352Q456 334 600 344Z" fill="#e6d6b0"/>
   <path d="M60 294Q190 282 320 304V346Q186 328 48 338Z" fill="url(#celPgL)"/><path d="M580 294Q450 282 320 304V346Q454 328 592 338Z" fill="url(#celPgR)"/>
   <path d="M98 300Q208 292 320 310M92 316Q206 306 320 324M544 300Q432 292 320 310M548 316Q434 306 320 324" stroke="rgba(150,115,60,.25)" stroke-width="1.2" fill="none"/>
  </g>
  ${lay(.35,300,120,520,`<path d="M120 300V170Q120 70 320 62Q520 70 520 170V300Z" fill="url(#celSky)"/><circle cx="430" cy="128" r="30" fill="#ffd36b"/><g fill="#fffdf6">${U('cloud',200,120,.5,'','')}${U('cloud',350,96,.36,'','')}</g><path d="M120 300V250Q220 214 320 236Q420 214 520 248V300Z" fill="#e2b56a"/>`,3)}
  ${lay(.6,310,104,536,`<path d="M104 310V268Q200 236 300 258Q420 230 536 262V310Z" fill="#9cc36f"/>${U('acacia',188,276,.52,'color:#7d8a3e;--trunk:#5d3a22')}${U('palm',478,290,.42,'color:#4f9159;--trunk:#8a6438')}<g class="sway">${U('toucan',216,214,.42,'','')}</g><g class="sway" style="animation-delay:-1.3s">${U('macaw',494,212,.36,'','')}</g>`,-4)}
  ${lay(.85,322,150,500,`<path d="M150 322V292Q320 276 500 292V322Z" fill="#b9d98c"/><g class="sway">${U('giraffe',236,308,.6,'color:#e9b04a;--spot:#9a5a22;--eye:#2a1a0a','')}</g><g class="sway" style="animation-delay:-.8s">${U('elephant',330,310,.6,'color:#a3a8ae;--ear:#8b9098;--eye:#2a2a2a;--tusk:#fffaf0','')}</g><g class="sway" style="animation-delay:-1.6s">${U('zebra',444,312,.55,'color:#f7f2e8;--stripe:#262626;--eye:#262626','')}</g>`,5)}
  ${lay(1.1,338,110,530,`<path d="M110 338V322Q320 312 530 322V338Z" fill="#7fbf63"/>${grass(110,530,338,'#6fae5a')}${flower(140,330,'#f49ac1')}${flower(500,332,'#fff3f6')}${flower(300,334,'#ffd36b')}<g class="sway">${U('meerkat',190,334,.6,'','')}</g><g class="sway" style="animation-delay:-1s">${U('elephant',420,334,.32,'color:#b3b8be;--ear:#9a9fa7;--eye:#2a2a2a;--tusk:#fffaf0','')}</g><g fill="#5f9a4c">${U('bush',262,338,.3,'','')}${U('bush',512,338,.24,'','')}</g>`,-3)}
  <g class="flag"><path d="M262 54L378 54L370 70L378 86L262 86L270 70Z" fill="#b3452f" stroke="#fffaf0" stroke-width="3"/><text x="320" y="75" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="14" fill="#fffaf0">Kebun lengkap!</text></g>
 </svg>`;
}
var celEl=null,celT=[];
function celDone(){return S.terms.length>=TERMS.length&&!!(S.sims.pda.acc&&S.sims.pda.rej&&S.sims.lba.acc&&S.sims.lba.rej)}
function celBuild(){
 celEl=document.createElement('div');celEl.className='cel';celEl.id='cel';celEl.hidden=true;celEl.setAttribute('role','dialog');celEl.setAttribute('aria-modal','true');celEl.setAttribute('aria-labelledby','celT');
 const rain=document.getElementById('fx3d')?'':`<div class="cel-rain" aria-hidden="true">${[...Array(26)].map((_,i)=>`<i style="left:${(i*37)%100}%;--c:${['#7fbf5a','#f49ac1','#ffd36b','#4f9a4a','#fff3f6','#e0a23a'][i%6]};--t:${4+i%5}s;--dl:${-(i*.37).toFixed(2)}s;--dx:${(i%2?1:-1)*(20+i*3)}px"></i>`).join('')}</div>`;
 celEl.innerHTML=`${rain}<div class="cel-card">
  <div class="popbook">${celScene()}</div>
  <h2 id="celT">Selamat, Penjelajah Kebun!</h2>
  <p>Semua entri kamus sudah terbuka, dan kamu sudah menguji Penjaga Menara Pakan (PDA) serta Ranger Patroli (LBA) dengan string yang diterima maupun ditolak. Para satwa kertas berdiri memberi hormat.</p>
  <div class="cel-stats"><span>${TERMS.length}/${TERMS.length} istilah</span><span>PDA diterima &amp; ditolak</span><span>LBA diterima &amp; ditolak</span></div>
  <div class="cel-btns"><button class="btn" type="button" data-celx>Kembali menjelajah</button><button class="btn ghost" type="button" data-celre>Putar ulang diorama</button></div></div>`;
 document.body.append(celEl);
 celEl.addEventListener('click',e=>{if(e.target===celEl||e.target.closest('[data-celx]'))celHide();if(e.target.closest('[data-celre]'))celPlay()});
 celEl.addEventListener('keydown',e=>{if(e.key==='Escape')celHide()});
}
const celFx=on=>{window.dispatchEvent(new CustomEvent('kebun-rayakan',{detail:{on}}));document.body.classList.toggle('celebrating',on)};
function celPlay(){celT.forEach(clearTimeout);celEl.classList.remove('open');celFx(false);celT=[setTimeout(()=>{celEl.classList.add('open');celFx(true);window.FX&&FX.sfx&&FX.sfx('paper')},reduce?0:450),setTimeout(()=>window.FX&&FX.sfx&&FX.sfx('win'),reduce?0:1500),setTimeout(()=>window.FX&&FX.sfx&&FX.sfx('chime'),reduce?0:2400)]}
function celShow(){
 if(!celEl)celBuild();if(!celEl.hidden)return;
 celEl.hidden=false;void celEl.offsetWidth;celEl.classList.add('on');window.FX&&FX.pause&&FX.pause(true);
 celPlay();setTimeout(()=>celEl.querySelector('[data-celx]').focus(),60);
}
function celHide(){if(!celEl||celEl.hidden)return;celT.forEach(clearTimeout);celEl.classList.remove('on','open');celFx(false);window.FX&&FX.pause&&FX.pause(false);setTimeout(()=>{celEl.hidden=true},420)}
function celCheck(){if(celDone()&&!S.cel){S.cel=1;save();const go=()=>document.getElementById('loader')?setTimeout(go,500):setTimeout(celShow,1500);go()}}
document.addEventListener('click',e=>{if(e.target.closest('[data-celopen]')){closeDrawer&&closeDrawer();setTimeout(celShow,300)}});
if(/[?&]rayakan/.test(location.search)){const iv=setInterval(()=>{if(!document.getElementById('loader')){clearInterval(iv);setTimeout(celShow,1200)}},400)}

/* ---------------- pengendali simulasi ---------------- */
const GUESS={p:null,l:null};
$$('[data-guess]').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=g.dataset.guess;GUESS[k]=GUESS[k]===b.dataset.g?null:b.dataset.g;g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.g===GUESS[k]))}));
const clearGuess=k=>{GUESS[k]=null;$$(`[data-guess="${k}"] button`).forEach(x=>x.classList.remove('on'))};
const guessFb=(k,acc)=>{const g=GUESS[k];if(!g)return '';return (g==='acc')===acc?'<br><b class="ok">Tebakanmu tepat!</b>':`<br><b class="bad">Tebakanmu belum tepat.</b> Telusuri log langkah di bawah untuk melihat di mana mesin ${acc?'tetap menemukan pasangan untuk setiap simbol':'macet'}.`};
function controller(run,stepB,resetB,spd,step,reset,isDone){
 let timer=null;
 const delay=()=>1400-(+spd.value);
 const stop=()=>{clearInterval(timer);timer=null;run.textContent='Jalankan otomatis'};
 const tick=()=>{if(!step())stop()};
 run.onclick=()=>{if(timer){stop();return}if(isDone())reset();run.textContent='Jeda';tick();if(!isDone())timer=setInterval(tick,delay());else stop()};
 spd.oninput=()=>{if(timer){clearInterval(timer);timer=setInterval(tick,delay())}};
 stepB.onclick=()=>{stop();if(!isDone())step()};
 resetB.onclick=()=>{stop();reset()};
 return {stop};
}

/* ---------------- simulasi PDA ---------------- */
const PM={
 anbn:{alpha:'ab',F:['q2'],d:{'q0|a|Z':['q0','AZ'],'q0|a|A':['q0','AA'],'q0|b|A':['q1',''],'q1|b|A':['q1',''],'q1|ε|Z':['q2','Z']},
  V:['ab','aabb','aaabbb','aaaabbbb'],X:['aab','abb','abab','ba','b'],hint:'Alfabet: a, b · maks. 14 simbol',def:'aabb',
  push:'buah pakan tiba, keranjang dinaikkan',pop:'rangkong berkicau, keranjang diturunkan',eps:'menara kembali ke alas'},
 kurung:{alpha:'()',F:['q0'],d:{'q0|(|Z':['q1','KZ'],'q1|(|K':['q1','KK'],'q1|)|K':['q1',''],'q1|ε|Z':['q0','Z']},
  V:['()','(())','()(())','(()())'],X:[')(','(()','())','(('],hint:'Alfabet: ( dan ) · maks. 14 simbol',def:'(())',
  push:'rombongan masuk area kandang, tiket disimpan',pop:'rombongan keluar, tiket diambil',eps:'semua rombongan sudah keluar'}
};
const D=s=>s==='Z'?'Z₀':s, Dg=g=>g?[...g].map(D).join(''):'ε';
const BK={A:['A','buah'],K:['K','tiket'],Z:['Z₀','alas']};
let P={mode:'anbn',inp:'aabb',pos:0,q:'q0',stk:['Z'],n:0,done:false,key:null};
function bkEl(s){const d=document.createElement('div');d.className='bk '+s;d.innerHTML=`${s==='A'?icoSvg('a'):s==='K'?icoSvg('('):''}${BK[s][0]} <small>${BK[s][1]}</small>`;return d}
function stackFull(){const el=$('#pStack');el.innerHTML='';P.stk.forEach(s=>el.append(bkEl(s)))}
function stackPop(){const live=[...$('#pStack').children].filter(c=>!c.classList.contains('out'));const top=live[live.length-1];if(!top)return;top.classList.add('out');setTimeout(()=>top.remove(),330)}
function tapeP(){const t=$('#pTape');if(!P.inp){t.innerHTML=`<div class="cell${P.done?' used':' cur'}">ε</div>`;return}
 t.innerHTML=[...P.inp].map((c,i)=>`<div class="cell${i<P.pos?' used':''}${i===P.pos&&!P.done?' cur':''}" title="${{a:'buah pakan',b:'kicauan rangkong','(':'rombongan masuk',')':'rombongan keluar'}[c]||''}">${icoSvg(c)}<b>${esc(c)}</b></div>`).join('')}
function resP(html,cls){const r=$('#pRes');r.className='res'+(cls?' '+cls:'');r.innerHTML=html}
function logP(h){const l=$('#pLog'),li=document.createElement('li');li.innerHTML=h;l.append(li);l.scrollTop=l.scrollHeight}
const cfgP=()=>`<code>(${sub(P.q)}, ${esc(P.inp.slice(P.pos))||'ε'}, ${[...P.stk].reverse().map(D).join('')})</code>`;
function drawPDA(){
 const k=P.key,q=P.q;
 const node=(x,y,id,fin)=>`<circle class="sn${q===id&&!(P.done&&!P.res)?' on':''}" cx="${x}" cy="${y}" r="28"/>${fin?`<circle class="sn2" cx="${x}" cy="${y}" r="22"/>`:''}<text class="stt" x="${x}" y="${y+6}" text-anchor="middle">${sub(id)}</text>`;
 const ed=(d,keys)=>`<path class="ed${keys.includes(k)?' on':''}" d="${d}" marker-end="url(#${keys.includes(k)?'ah2':'ah'})"/>`;
 const lb=(x,y,key,txt)=>`<text class="lb${key===k?' on':''}" x="${x}" y="${y}" text-anchor="middle">${txt}</text>`;
 const defs=`<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--mute)"/></marker><marker id="ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:#e8970b"/></marker></defs>`;
 let h=defs;
 if(P.mode==='anbn'){
  h+=ed('M18 130H60',['start'])+ed('M76 106C48 36 132 36 104 106',['q0|a|Z','q0|a|A'])+lb(90,40,'q0|a|Z','a, Z₀ / AZ₀')+lb(90,22,'q0|a|A','a, A / AA')
   +ed('M118 130H240',['q0|b|A'])+lb(180,120,'q0|b|A','b, A / ε')
   +ed('M256 106C228 36 312 36 284 106',['q1|b|A'])+lb(270,40,'q1|b|A','b, A / ε')
   +ed('M298 130H420',['q1|ε|Z'])+lb(360,120,'q1|ε|Z','ε, Z₀ / Z₀')
   +node(90,130,'q0')+node(270,130,'q1')+node(450,130,'q2',1)
   +`<text class="lb" x="450" y="186" text-anchor="middle">state akhir</text>`;
 }else{
  h+=ed('M80 120H120',['start'])+ed('M174 104Q270 40 364 104',['q0|(|Z'])+lb(270,62,'q0|(|Z','(, Z₀ / KZ₀')
   +ed('M376 98C350 28 432 28 404 98',['q1|(|K','q1|)|K'])+lb(390,32,'q1|(|K','(, K / KK')+lb(390,14,'q1|)|K','), K / ε')
   +ed('M366 136Q270 200 176 136',['q1|ε|Z'])+lb(270,200,'q1|ε|Z','ε, Z₀ / Z₀')
   +node(150,120,'q0',1)+node(390,120,'q1')
   +`<text class="lb" x="150" y="172" text-anchor="middle">awal &amp; akhir</text>`;
 }
 $('#pDiag').innerHTML=h;
}
function resetP(note){
 P.pos=0;P.q='q0';P.stk=['Z'];P.n=0;P.done=false;P.key=null;
 $('#pLog').innerHTML='';stackFull();tapeP();drawPDA();
 resP(`<span class="stamp">Siap</span>Konfigurasi awal ${cfgP()}. Pilih tebakan, lalu tekan <b>Langkah</b> atau <b>Jalankan otomatis</b>.${note||''}`);
}
function loadP(str){
 const M=PM[P.mode];const clean=[...str].filter(c=>M.alpha.includes(c)).join('').slice(0,14);
 const note=clean!==str?' <span class="note">Simbol di luar alfabet dihapus.</span>':'';
 $('#pIn').value=clean;P.inp=clean;clearGuess('p');ctlP&&ctlP.stop();resetP(note);
}
const nextP=()=>{const M=PM[P.mode],top=P.stk[P.stk.length-1];return M.d[`${P.q}|ε|${top}`]||(P.pos<P.inp.length&&M.d[`${P.q}|${P.inp[P.pos]}|${top}`])};
function whyP(){
 const top=P.stk[P.stk.length-1],cnt=c=>P.stk.filter(x=>x===c).length;
 if(P.pos<P.inp.length){
  const ch=P.inp[P.pos];
  if(P.mode==='anbn'){
   if(P.q==='q2')return `Menara sudah kembali ke alas dan mesin di q₂, tetapi masih ada input "${esc(P.inp.slice(P.pos))}". Jumlah b melebihi a, atau ada simbol setelah blok b.`;
   if(P.q==='q0'&&ch==='b')return 'Kicauan rangkong (b) datang saat menara masih kosong: string harus diawali a.';
   if(P.q==='q1'&&ch==='a')return 'Buah pakan (a) tiba lagi setelah pembagian dimulai: urutannya harus semua a dulu, baru semua b.';
  }else{
   if(ch===')')return 'Ada rombongan keluar ")" padahal tidak ada tiket di menara: kurung tutup tanpa pasangan.';
  }
  return `Tidak ada aturan δ(${sub(P.q)}, ${esc(ch)}, ${D(top)}).`;
 }
 if(P.mode==='anbn')return top==='A'?`Input habis tetapi masih ada ${cnt('A')} keranjang A di menara: jumlah a lebih banyak daripada b.`:'Input kosong: bahasa ini mensyaratkan n ≥ 1.';
 return `Input habis tetapi masih ada ${cnt('K')} tiket di menara: ada kurung buka yang tidak ditutup.`;
}
function haltP(acc){
 if(P.done)return;P.done=true;P.res=acc;P.key=null;tapeP();drawPDA();
 const n=P.mode==='anbn'?P.inp.length/2:0;
 const msg=acc?(P.mode==='anbn'?`Input habis, menara kembali ke alas Z₀, dan penjaga berada di state akhir q₂. ${n} keranjang dinaikkan dan ${n} keranjang dibagikan, jadi string diterima.`:`Setiap rombongan yang masuk sudah keluar, menara kembali ke alas, dan mesin berada di state akhir q₀, jadi string diterima.`):whyP();
 resP(`<span class="stamp">${acc?'Accepted':'Rejected'}</span>${msg} <span class="note">Konfigurasi akhir ${cfgP()}.</span>${guessFb('p',acc)}`,acc?'acc':'rej');
 logP(`<b>Berhenti.</b> <span>${acc?'Diterima':'Ditolak'} setelah ${P.n} langkah.</span>`);
 guideSay(acc?'Diterima! Setiap buah mendapat pasangan kicauannya.':'Ditolak. Lihat log untuk menemukan sebabnya.',acc?excite():'nod');window.FX&&FX.sfx&&FX.sfx(acc?'win':'fail');const wasP=S.sims.pda.acc&&S.sims.pda.rej;S.sims.pda[acc?'acc':'rej']=1;save();if(!wasP&&S.sims.pda.acc&&S.sims.pda.rej)setTimeout(()=>release('toucan','Simulasi PDA tuntas: string diterima dan ditolak sudah dicoba'),1500);unlock(['config','accrej']);renderProg();
}
function stepP(){
 if(P.done)return false;
 const M=PM[P.mode],top=P.stk[P.stk.length-1];
 let sym='ε',t=M.d[`${P.q}|ε|${top}`];
 if(!t&&P.pos<P.inp.length){sym=P.inp[P.pos];t=M.d[`${P.q}|${sym}|${top}`]}
 if(!t){haltP(P.pos===P.inp.length&&M.F.includes(P.q));return false}
 const [ns,g]=t,from=P.q;P.key=`${P.q}|${sym}|${top}`;
 let act,story;
 if(g===''){P.stk.pop();stackPop();act=`pop ${D(top)}`;story=M.pop;window.FX&&FX.sfx&&FX.sfx('popS')}
 else if(g===top){act='stack tetap';story=M.eps}
 else{const add=[...g.slice(0,-1)].reverse();add.forEach(s=>{P.stk.push(s);$('#pStack').append(bkEl(s))});act=`push ${add.map(D).join(', ')}`;story=M.push;window.FX&&FX.sfx&&FX.sfx('push')}
 if(sym!=='ε')P.pos++;
 P.q=ns;P.n++;
 const kp=$('#pKeeper');window.FX&&FX.act&&FX.act(kp.querySelector('svg'));kp.classList.add('act');setTimeout(()=>kp.classList.remove('act'),300);
 logP(`<b>${P.n}.</b> δ(${sub(from)}, ${esc(sym)}, ${D(top)}) = (${sub(ns)}, ${Dg(g)}) <span>· ${act} · ${story}</span>`);
 tapeP();drawPDA();
 resP(`<span class="stamp">Langkah ${P.n}</span>Konfigurasi sekarang ${cfgP()}.`);
 if(!nextP())haltP(P.pos===P.inp.length&&M.F.includes(P.q));
 return !P.done;
}
function presetsP(){const M=PM[P.mode];
 $('#pPV').innerHTML=M.V.map(s=>`<button class="v" data-s="${esc(s)}">${esc(s)}</button>`).join('');
 $('#pPX').innerHTML=M.X.map(s=>`<button class="x" data-s="${esc(s)}">${esc(s)}</button>`).join('');
 $('#pHint').textContent=M.hint;}
['#pPV','#pPX'].forEach(id=>$(id).addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)loadP(b.dataset.s)}));
$('#pMode').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||b.dataset.m===P.mode)return;P.mode=b.dataset.m;$$('#pMode button').forEach(x=>x.classList.toggle('on',x===b));presetsP();loadP(PM[P.mode].def)});
$('#pLoad').onclick=()=>loadP($('#pIn').value);
$('#pIn').addEventListener('keydown',e=>{if(e.key==='Enter')loadP(e.target.value)});
$('#pIn').addEventListener('change',e=>loadP(e.target.value));
const ctlP=controller($('#pRun'),$('#pStep'),$('#pReset'),$('#pSpd'),stepP,()=>resetP(),()=>P.done);

/* ---------------- simulasi LBA ---------------- */
const LR=[
 ['q0',['a'],'X','R','q1','Catat gajah yang belum tercatat'],
 ['q0',['Y'],'=','R','q4','Semua gajah tercatat, periksa sisa pita'],
 ['q1',['a','Y'],'=','R','q1','Lewati gajah dan zebra tercatat'],
 ['q1',['b'],'Y','R','q2','Catat zebra pasangannya'],
 ['q2',['b','Z'],'=','R','q2','Lewati zebra dan jerapah tercatat'],
 ['q2',['c'],'Z','L','q3','Catat jerapah pasangannya'],
 ['q3',['a','b','Y','Z'],'=','L','q3','Kembali ke kiri'],
 ['q3',['X'],'=','R','q0','Bertemu gajah tercatat, mulai putaran baru'],
 ['q4',['Y','Z'],'=','R','q4','Pastikan hanya ada satwa tercatat'],
 ['q4',[']'],'=','–','q_acc','Sampai di pagar kanan: terima']
];
const deltaL=(q,s)=>LR.findIndex(r=>r[0]===q&&r[1].includes(s));
function lbaTable(el,hi){
 el.innerHTML=`<thead><tr><th>State</th><th>Baca</th><th>Tulis</th><th>Gerak</th><th>Berikutnya</th><th>Arti di jalur patroli</th></tr></thead><tbody>${LR.map((r,i)=>`<tr class="${i===hi?'hl':''}"><td>${sub(r[0])}</td><td>${r[1].join(', ')}</td><td>${r[2]==='='?'sama':r[2]}</td><td>${r[3]}</td><td>${sub(r[4])}</td><td>${r[5]}</td></tr>`).join('')}</tbody>`;
}
lbaTable($('#lbaStatic'),-1);
const AN={a:['gajah','elephant','a'],b:['zebra','zebra','b'],c:['jerapah','giraffe','c'],X:['gajah ✓','elephant','a'],Y:['zebra ✓','zebra','b'],Z:['jerapah ✓','giraffe','c']};
const VB={elephant:'-64 -100 156 102',zebra:'-88 -130 142 132',giraffe:'-46 -214 130 216'};
const NM={a:'gajah (a)',b:'zebra (b)',c:'jerapah (c)',X:'gajah tercatat (X)',Y:'zebra tercatat (Y)',Z:'jerapah tercatat (Z)',']':'pagar kanan ]','[':'pagar kiri ['};
let L={inp:'aabbcc',tape:[],h:1,q:'q0',n:0,done:false,row:-1,dir:'R'};
function drawTapeL(pi){
 $('#lTape').innerHTML=L.tape.map((s,i)=>{const cur=(i===L.h?' cur':'')+(i===pi?' pop':'');
  if(s==='['||s===']')return `<div class="post fence${cur}"><b>${s}</b></div>`;
  const a=AN[s];return `<div class="post ${a[2]}${'XYZ'.includes(s)?' mk':''}${cur}"><svg viewBox="${VB[a[1]]}" aria-hidden="true"><use href="#${a[1]}"/></svg><b>${s}</b><small>${a[0]}</small></div>`}).join('');
 placeRanger();
}
function placeRanger(){
 const cell=$('#lTape').children[L.h];if(!cell)return;
 const r=$('#lRanger');r.style.transform=`translateX(${cell.offsetLeft+cell.offsetWidth/2-28}px)`;r.classList.toggle('L',L.dir==='L');
 const w=$('#lWrap');if(w.scrollWidth>w.clientWidth)w.scrollTo({left:Math.max(0,cell.offsetLeft-w.clientWidth/2+33),behavior:reduce?'auto':'smooth'});
}
function statL(){
 const c=x=>L.tape.filter(s=>s===x).length;
 $('#lStat').innerHTML=`<span>State <b>${sub(L.q)}</b></span><span>Langkah <b>${L.n}</b></span><span>Gajah tercatat <b>${c('X')}</b></span><span>Zebra tercatat <b>${c('Y')}</b></span><span>Jerapah tercatat <b>${c('Z')}</b></span><span>Sel pita <b>${L.tape.length}</b> = input ${L.inp.length} + 2 pagar</span>`;
}
const cfgL=()=>`<code>${esc(L.tape.slice(0,L.h).join(''))} ${sub(L.q)} ${esc(L.tape.slice(L.h).join(''))}</code>`;
function resL(html,cls){const r=$('#lRes');r.className='res'+(cls?' '+cls:'');r.innerHTML=html}
function logL(h){const l=$('#lLog'),li=document.createElement('li');li.innerHTML=h;l.append(li);l.scrollTop=l.scrollHeight}
function resetL(note){
 L.tape=['[',...L.inp,']'];L.h=1;L.q='q0';L.n=0;L.done=false;L.row=-1;L.dir='R';
 $('#lLog').innerHTML='';drawTapeL();statL();lbaTable($('#lTbl'),-1);
 resL(`<span class="stamp">Siap</span>Ranger berdiri di pos pertama setelah pagar kiri, state q₀. Konfigurasi ${cfgL()}.${note||''}`);
}
function loadL(str){
 const clean=[...str].filter(c=>'abc'.includes(c)).join('').slice(0,12);
 const note=clean!==str?' <span class="note">Simbol di luar alfabet dihapus.</span>':'';
 $('#lIn').value=clean;L.inp=clean;clearGuess('l');ctlL&&ctlL.stop();resetL(note);
}
function whyL(s){
 if(L.q==='q0')return s===']'&&!L.inp?'Jalur tanpa satwa: bahasa mensyaratkan n ≥ 1.':`Di awal putaran Ranger harus menemukan gajah (a) yang belum tercatat, atau Y bila semua gajah sudah tercatat. Yang ditemukan ${NM[s]}, jadi urutan populasinya salah.`;
 if(L.q==='q1')return `Ranger mencari zebra (b) untuk dipasangkan dengan gajah yang baru dicatat, tetapi bertemu ${NM[s]}. Zebra kurang, atau urutannya salah.`;
 if(L.q==='q2')return `Ranger mencari jerapah (c) untuk melengkapi trio, tetapi bertemu ${NM[s]}. Jerapah kurang, atau urutannya salah.`;
 if(L.q==='q4')return `Semua gajah sudah tercatat, tetapi pos ini berisi ${NM[s]} yang belum tercatat. Populasi tidak seimbang.`;
 return `Tidak ada aturan δ(${sub(L.q)}, ${esc(s)}).`;
}
function haltL(acc,why){
 if(L.done)return;L.done=true;drawTapeL();statL();lbaTable($('#lTbl'),L.row);
 const n=L.tape.filter(s=>s==='X').length;
 const msg=acc?`Ranger mencapai pagar kanan dan semua pos sudah tercatat: ${n} gajah, ${n} zebra, ${n} jerapah. Head tidak pernah melewati pagar, jadi string diterima.`:why;
 resL(`<span class="stamp">${acc?'Accepted':'Rejected'}</span>${msg} <span class="note">Konfigurasi akhir ${cfgL()}.</span>${guessFb('l',acc)}`,acc?'acc':'rej');
 logL(`<b>Berhenti.</b> <span>${acc?'Diterima':'Ditolak'} setelah ${L.n} langkah, tanpa memakai sel di luar pagar.</span>`);
 guideSay(acc?'Diterima! Ketiga populasi seimbang.':'Ditolak. Ada pos yang tidak berpasangan.',acc?excite():'nod');window.FX&&FX.sfx&&FX.sfx(acc?'win':'fail');const wasL=S.sims.lba.acc&&S.sims.lba.rej;S.sims.lba[acc?'acc':'rej']=1;save();if(!wasL&&S.sims.lba.acc&&S.sims.lba.rej)setTimeout(()=>release('elephant','Simulasi LBA tuntas: string diterima dan ditolak sudah dicoba'),1500);unlock(['marking','halt']);renderProg();
}
function stepL(){
 if(L.done)return false;
 const s=L.tape[L.h],i=deltaL(L.q,s);
 if(i<0){haltL(false,whyL(s));return false}
 const r=LR[i],from=L.q,w=r[2]==='='?s:r[2];L.row=i;L.tape[L.h]=w;L.n++;
 if(r[4]==='q_acc'){L.q='q_acc';logL(`<b>${L.n}.</b> δ(${sub(from)}, ${esc(s)}) = (q_acc) <span>· ${r[5]}</span>`);haltL(true);return false}
 const nh=L.h+(r[3]==='R'?1:-1);
 if(nh<0||nh>=L.tape.length){haltL(false,'Ranger hampir melompati pagar, padahal LBA tidak boleh keluar dari batas pita.');return false}
 const was=L.h;L.dir=r[3];L.h=nh;L.q=r[4];
 logL(`<b>${L.n}.</b> δ(${sub(from)}, ${esc(s)}) = (${sub(r[4])}, ${esc(w)}, ${r[3]}) <span>· ${r[5]}</span>`);
 drawTapeL(w!==s?was:-1);if(w!==s&&window.FX&&FX.sfx)FX.sfx('stamp');window.FX&&FX.act&&FX.act($('#lRanger svg'));statL();lbaTable($('#lTbl'),i);
 resL(`<span class="stamp">Langkah ${L.n}</span>Konfigurasi ${cfgL()} · ${r[5]}.`);
 if(deltaL(L.q,L.tape[L.h])<0)haltL(false,whyL(L.tape[L.h]));
 return !L.done;
}
$('#lPV').innerHTML=['abc','aabbcc','aaabbbccc'].map(s=>`<button class="v" data-s="${s}">${s}</button>`).join('');
$('#lPX').innerHTML=['aabbc','aabcc','abcabc','acb','bca'].map(s=>`<button class="x" data-s="${s}">${s}</button>`).join('');
['#lPV','#lPX'].forEach(id=>$(id).addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)loadL(b.dataset.s)}));
$('#lLoad').onclick=()=>loadL($('#lIn').value);
$('#lIn').addEventListener('keydown',e=>{if(e.key==='Enter')loadL(e.target.value)});
$('#lIn').addEventListener('change',e=>loadL(e.target.value));
const ctlL=controller($('#lRun'),$('#lStep'),$('#lReset'),$('#lSpd'),stepL,()=>resetL(),()=>L.done);
addEventListener('resize',()=>placeRanger());

/* ---------------- latar: potongan kertas ---------------- */
function rng(seed){let s=seed;return()=>(s=(s*9301+49297)%233280)/233280}
function grass(id,y0,h,n,seed){
 const rnd=rng(seed);let d=`M0 900L0 ${y0}`;
 for(let i=0;i<=n;i++){const x=i*1440/n;d+=`L${(x-6).toFixed(1)} ${y0}L${(x+(rnd()-.5)*10).toFixed(1)} ${(y0-h*(.35+rnd()*.65)).toFixed(1)}L${(x+6).toFixed(1)} ${y0}`}
 const p=document.getElementById(id);if(p)p.setAttribute('d',d+'L1440 900Z');
}
function bumps(id,{base,amp,step,dir=-1,seed=1,close=900}){
 const r=rng(seed);let d=`M-20 ${close}V${base}`,x=-20;
 while(x<1460){const w=step*(.7+r()*.6),h=amp*(.6+r()*.7);d+=`Q${(x+w/2).toFixed(1)} ${(base+dir*h*2).toFixed(1)} ${(x+w).toFixed(1)} ${base}`;x+=w}
 const p=document.getElementById(id);if(p)p.setAttribute('d',d+`V${close}H-20Z`);
}
grass('grassS',812,52,150,7);
bumps('gFar',{base:648,amp:26,step:110,seed:4});
bumps('hFar',{base:250,amp:42,step:150,dir:1,seed:2,close:0});
bumps('hMid',{base:150,amp:52,step:180,dir:1,seed:6,close:0});
bumps('hBush',{base:800,amp:36,step:96,seed:9});
(()=>{const g=$('#vPieces');let h='';
 for(let i=0;i<19;i++){const x=36+i*76,t=x/1440,y=4+144*t*(1-t),L=14+((i*7)%3)*8,c=i%2?'v2':'v1',cls=['pend','pend b','pend c'][i%3];
  const piece=i%2?`<path d="M-15 0H15L0 34Z" style="fill:var(--${c})" transform="translate(${x} ${(y+L).toFixed(1)})"/>`:`<use href="#lf" style="fill:var(--${c})" transform="translate(${x} ${(y+L).toFixed(1)}) rotate(90) scale(.46 .34)"/>`;
  h+=`<g class="${cls}" style="transform-origin:${x}px ${y.toFixed(1)}px"><line x1="${x}" y1="${y.toFixed(1)}" x2="${x}" y2="${(y+L).toFixed(1)}" stroke="#6b5236" stroke-width="1.6"/><g filter="url(#diecutS)">${piece}</g></g>`}
 g.innerHTML=h;})();

/* ---------------- scroll: parallax, bar, papan terbaca ---------------- */
let mx=0,my=0,tx=0,ty=0,raf=0,LAY=[];
const VAL=$('.valance');
function frame(){
 raf=0;mx+=(tx-mx)*.07;my+=(ty-my)*.07;
 const y=scrollY,max=document.documentElement.scrollHeight-innerHeight,p=max>0?Math.min(1,y/max):0;
 if(!reduce&&!(window.FX&&FX.parallax)){
  for(const l of LAY){const d=+l.dataset.d||0;l.style.transform=`translate3d(${(-mx*d*90).toFixed(1)}px,${(p*d*.5*innerHeight-my*d*34).toFixed(1)}px,0)`}
  VAL.style.transform=`translate3d(${(-mx*26).toFixed(1)}px,${(-Math.min(y,120)*.35).toFixed(1)}px,0)`;
 }
 $('#sbar').style.width=100*p+'%';updTrail(p);
 updTracks();clearTimeout(trkT);trkT=setTimeout(()=>{updTracks();updTrail(p)},700);clearTimeout(TRAIL.t);TRAIL.t=setTimeout(()=>updTrail(p),1300);
 if(Math.abs(tx-mx)>.002||Math.abs(ty-my)>.002)kick();
}
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
const onScroll=kick;
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;kick()},{passive:true});
document.addEventListener('mouseleave',()=>{tx=0;ty=0;kick()});
addEventListener('scroll',onScroll,{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)markRead(e.target.dataset.sec)}));
$$('.end').forEach(x=>io.observe(x));
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;const t=document.getElementById(b.dataset.go);if(t){ensureOpen(t);if(window.FX&&FX.scrollTo)FX.scrollTo(t);else t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}});

/* ---------------- maskot pemandu ---------------- */
const GD={q:[],busy:0,t:0,tip:{hutan:0,savana:0},seen:{}};
const TIPS={hutan:['Halo! Aku Rangga si rangkong. Aku menemanimu menjelajah hutan.','Klik istilah bergaris kuning agar tercatat di jurnal lapangan.','Coba tumbuhkan pohon parse: leftmost dan rightmost tumbuh dengan urutan berbeda.','Di simulasi, tebak dulu: diterima atau ditolak?','Jejak kaki di pojok kartu menunjukkan seberapa jauh kamu membaca.'],
 savana:['Halo! Aku Mira si meerkat pengintai savana.','Aturan peka konteks selalu melihat tetangga kiri dan kanan.','Ranger tidak boleh melompati pagar [ dan ]!','Di lab derivasi, mengubah B atau C terlalu cepat bisa membuat jalan buntu.','Jawab kuis dengan benar agar anak gajah mendekat.']};
const excite=()=>document.body.dataset.zone==='savana'?'cheer':'flap';
function guideSay(t,m='nod'){const g=$('#guide');if(!g||g.hidden)return;GD.q.push([t,m]);if(GD.q.length>2)GD.q.splice(0,GD.q.length-2);if(!GD.busy)guideNext()}
function guideNext(){const g=$('#guide'),it=GD.q.shift();if(!it){GD.busy=0;g.classList.remove('talk','nod','flap','cheer');return}
 GD.busy=1;$('#gbub').textContent=it[0];g.classList.remove('nod','flap','cheer');void g.offsetWidth;g.classList.add('talk',it[1]);clearTimeout(GD.t);GD.t=setTimeout(guideNext,3000)}
function guideZone(h){const g=$('#guide');if(!g)return;g.hidden=h==='gerbang';GD.q=[];GD.busy=0;g.classList.remove('talk');
 if(h!=='gerbang'&&!GD.seen[h]){GD.seen[h]=1;setTimeout(()=>guideSay(TIPS[h][0],excite()),1800)}}
$('#gbody')&&$('#gbody').addEventListener('click',()=>{const h=document.body.dataset.zone;
 if(trailTip()){window.FX&&FX.sfx&&FX.sfx('pop');return}
 if(innerWidth<1280){const o=$('#rail').classList.toggle('open');$('#railBtn').setAttribute('aria-expanded',o);if(o)return}
 const T=TIPS[h];if(!T)return;GD.tip[h]=(GD.tip[h]+1)%T.length;guideSay(T[GD.tip[h]],excite());window.FX&&FX.sfx&&FX.sfx('pop')});

/* ---------------- jejak kaki penanda baca ---------------- */
let TRK=[];
$$('.page[data-page="hutan"] article.card[id], .page[data-page="savana"] article.card[id]').forEach(a=>{const d=document.createElement('div');d.className='tracks';d.setAttribute('aria-hidden','true');d.innerHTML='<i></i>'.repeat(6);a.append(d)});
function setTracks(h){TRK=$$(`.page[data-page="${h}"] article.card[id]`).map(a=>({a,i:[...a.querySelectorAll('.tracks i')],n:-1}))}
function updTracks(){const vh=innerHeight;for(const t of TRK){const r=t.a.getBoundingClientRect();let n=Math.round(Math.max(0,Math.min(1,(vh*.75-r.top)/r.height))*6);if(S.read.includes(t.a.id))n=6;if(n!==t.n){t.n=n;t.i.forEach((x,k)=>x.classList.toggle('on',k<n))}}}
let trkT=0;

/* ---------------- ikon kartu analogi & figur ---------------- */
$$('.eco-ico').forEach(e=>{const z=e.closest('.page')?.dataset.page;e.innerHTML=stamp(e.dataset.ico,z==='savana'?'st-s':'st-h')});
const VBX={elephant:'-64 -100 156 102',zebra:'-88 -130 142 132',giraffe:'-46 -214 130 216'};
const SPC={a:['elephant','color:#a3a8ae;--ear:#8b9098;--eye:#2a2a2a;--tusk:#fffaf0'],b:['zebra','color:#f7f2e8;--stripe:#262626;--eye:#262626'],c:['giraffe','color:#e9b04a;--spot:#9a5a22;--eye:#2a1a0a']};
function figTile(x,y,ch,kind){
 const inner=kind==='sp'?`<svg x="8" y="4" width="40" height="36" viewBox="${VBX[SPC[ch][0]]}" style="filter:drop-shadow(0 0 1px rgba(40,24,6,.7))"><use href="#${SPC[ch][0]}" style="${SPC[ch][1]}"/></svg>`:`<svg x="14" y="6" width="28" height="28" viewBox="0 0 24 24">${ICO[ch]}</svg>`;
 return `<g transform="translate(${x} ${y})"><rect width="56" height="64" rx="10" style="fill:var(--paper);stroke:#fffaf0;stroke-width:3"/>${inner}<text x="28" y="56" text-anchor="middle" class="fgt">${ch}</text></g>`}
function renderFigs(){
 const X=i=>24+i*70,cx=i=>X(i)+28;
 const f1=$('[data-fig="anbn"]');
 if(f1){let g='';const y1=96;
  [...'aaabbb'].forEach((c,i)=>g+=figTile(X(i),y1,c,'ic'));
  [[0,5,64],[1,4,44],[2,3,24]].forEach(([a,b,h],k)=>g+=`<path d="M${cx(a)} ${y1-4}Q${(cx(a)+cx(b))/2} ${y1-4-2*h} ${cx(b)} ${y1-4}" fill="none" stroke="${['#3f8a52','#e39314','#2b6a8a'][k]}" stroke-width="2.6" stroke-dasharray="${k?'6 4':'none'}"/>`);
  const y2=214;[...'abba'].forEach((c,i)=>g+=figTile(X(i),y2,c,'ic'));
  [[0,3,34],[1,2,16]].forEach(([a,b,h],k)=>g+=`<path d="M${cx(a)} ${y2-4}Q${(cx(a)+cx(b))/2} ${y2-4-2*h} ${cx(b)} ${y2-4}" fill="none" stroke="${['#3f8a52','#e39314'][k]}" stroke-width="2.6"/>`);
  g+=`<path d="M${X(2)-7} ${y2-10}V${y2+72}" stroke="#b9834e" stroke-width="2" stroke-dasharray="4 4"/>`;
  g+=`<text x="470" y="${y1+18}" class="fgt">a³b³ = aaabbb</text><text x="470" y="${y1+38}" class="fgl">buah terakhir dijawab</text><text x="470" y="${y1+56}" class="fgl">kicauan pertama</text><text x="330" y="${y2+18}" class="fgt">abba</text><text x="330" y="${y2+38}" class="fgl">palindrom genap: kicau cermin,</text><text x="330" y="${y2+56}" class="fgl">separuh kedua = cermin separuh pertama</text>`;
  f1.innerHTML=`<svg viewBox="0 0 640 290" aria-hidden="true">${g}</svg>`}
 const f2=$('[data-fig="anbncn"]');
 if(f2){let g='';const y1=20,y2=168,C=['#1f7a45','#e39314'];
  [...'aabbcc'].forEach((c,i)=>g+=figTile(X(i),y1,c,'sp'));
  [[0,2,4],[1,3,5]].forEach((p,k)=>{const yy=y1+80+k*16;g+=`<path d="M${cx(p[0])} ${yy}H${cx(p[2])}" stroke="${C[k]}" stroke-width="3"/>`+p.map(i=>`<circle cx="${cx(i)}" cy="${yy}" r="5" fill="${C[k]}" stroke="#fffaf0" stroke-width="2"/>`).join('')});
  g+=`<text x="470" y="${y1+26}" class="fgt">aabbcc ✓</text><text x="470" y="${y1+46}" class="fgl">putaran 1: trio lengkap</text><text x="470" y="${y1+64}" class="fgl">putaran 2: trio lengkap</text>`;
  [...'aabbc'].forEach((c,i)=>g+=figTile(X(i),y2,c,'sp'));
  g+=`<g transform="translate(${X(5)} ${y2})"><rect width="56" height="64" rx="10" fill="none" stroke="#b3321f" stroke-width="2.5" stroke-dasharray="6 4"/><text x="28" y="40" text-anchor="middle" style="font:700 26px var(--fh);fill:#b3321f">?</text></g>`;
  let yy=y2+80;g+=`<path d="M${cx(0)} ${yy}H${cx(4)}" stroke="${C[0]}" stroke-width="3"/>`+[0,2,4].map(i=>`<circle cx="${cx(i)}" cy="${yy}" r="5" fill="${C[0]}" stroke="#fffaf0" stroke-width="2"/>`).join('');
  yy+=16;g+=`<path d="M${cx(1)} ${yy}H${cx(3)}" stroke="${C[1]}" stroke-width="3"/><path d="M${cx(3)} ${yy}H${cx(5)}" stroke="#b3321f" stroke-width="3" stroke-dasharray="5 5"/>`+[1,3].map(i=>`<circle cx="${cx(i)}" cy="${yy}" r="5" fill="${C[1]}" stroke="#fffaf0" stroke-width="2"/>`).join('');
  g+=`<text x="470" y="${y2+26}" class="fgt" style="fill:#b3321f">aabbc ✗</text><text x="470" y="${y2+46}" class="fgl">putaran 2 tak</text><text x="470" y="${y2+64}" class="fgl">menemukan jerapah</text>`;
  f2.innerHTML=`<svg viewBox="0 0 640 282" aria-hidden="true">${g}</svg>`}
}
renderFigs();

/* ---------------- rute halaman ---------------- */
const PAGES={gerbang:'Kebun Satwa Automata',hutan:'Zona Hutan Tropis · CFL | Kebun Satwa Automata',savana:'Zona Savana · CSL | Kebun Satwa Automata'};
function applyRoute(h){
 $$('.page').forEach(p=>p.classList.toggle('on',p.dataset.page===h));
 $$('.bg').forEach(b=>b.classList.toggle('on',b.dataset.bg===h));
 document.body.dataset.zone=h;document.title=PAGES[h];
 $$('.zones a').forEach(a=>{if(a.dataset.r===h)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(window.FX&&FX.top)FX.top();else window.scrollTo(0,0);LAY=$$(`.bg[data-bg="${h}"] .ly`);
 closeDrawer();ctlP.stop();ctlL.stop();buildRail(h);guideZone(h);setTracks(h);updTracks();TRAIL.area=null;$('#galert').hidden=true;TRAIL.tip=null;
 if(h==='savana')requestAnimationFrame(placeRanger);
 kick();
}
const CUR={gerbang:['#8a3b2c','Gerbang Utama'],hutan:['#2d6a3e','Zona Hutan Tropis'],savana:['#b1501b','Zona Savana']};
let firstRoute=true,rt1=0,rt2=0;
function route(){
 let h=location.hash.slice(1);if(!PAGES[h])h='gerbang';
 if(firstRoute&&$('#loader')&&h!=='gerbang'){h='gerbang';try{history.replaceState(null,'','#gerbang')}catch(e){}}
 if(h==='savana'&&!savOpen()){const cur=document.body.dataset.zone&&document.body.dataset.zone!=='savana'?document.body.dataset.zone:'gerbang';try{history.replaceState(null,'','#'+cur)}catch(e){}showLock();if(!firstRoute)return;h=cur}
 if(firstRoute||reduce){firstRoute=false;applyRoute(h);window.FX&&FX.routed&&FX.routed(h);return}
 if(window.FX&&FX.transition&&FX.transition(h,CUR[h],applyRoute))return;
 const c=$('#curtain');c.style.setProperty('--cc',CUR[h][0]);$('#ctagT').textContent=CUR[h][1];
 clearTimeout(rt1);clearTimeout(rt2);c.classList.add('on');
 rt1=setTimeout(()=>{applyRoute(h);rt2=setTimeout(()=>c.classList.remove('on'),520)},640);
}
addEventListener('hashchange',route);

/* ---------------- mulai ---------------- */
showH(0,false);presetsP();resetP();resetL();renderQuiz();renderDict();renderProg();route();window.FX&&FX.init&&FX.init();
}
