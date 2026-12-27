# Info Kajian — Changelog

---

## v1.20.0 — Menu Kiblat dihapus, titik masjid dibetulkan
> Diperbarui dari v1.19.1 (Desember 2026)

**Untuk pengguna**
- Menu Arah Kiblat dihapus dari Beranda, Profil, dan Semua Menu. Tempatnya di Beranda diisi pintasan Adzan.
- Masjid Terdekat: titik peta 48 masjid dibetulkan, jadi urutan dan jaraknya sesuai lokasi Anda.

**Teknis**
- Layar `qibla`, kompas, dan `qiblaBearing` dihapus. Label `qibla` di analitik admin dipertahankan untuk data lama.
- Koordinat dibetulkan di koleksi `mosques` (data, bukan kode), dicocokkan dengan nama dan alamat di Google Maps.

---

## v1.19.1 — Catatan error hanya dari aplikasi sendiri
> Diperbarui dari v1.19.0 (Desember 2026)

**Untuk admin**
- Tab Masukan tidak lagi mencatat error dari skrip titipan browser dalam aplikasi (Facebook, Instagram) atau ekstensi browser. Error dari Info Kajian sendiri tetap tercatat.

---

## v1.19.0 — Notifikasi adzan dan pilihan suara
> Diperbarui dari v1.18.0 (Desember 2026)

**Untuk pengguna**
- Layar baru "Notifikasi Adzan" (dari Sholat, Langganan, atau Semua Menu): pilih sholat yang diberi tahu dan suara adzannya. Tersedia Mishary Rashid Alafasy (2 versi), Ahmad al-Nafees, Hafiz Mustafa Özcan, Mansour Al-Zahrani, dan adzan Subuh dari Doha. Semua bisa dicoba dulu.
- Aplikasi terbuka: adzan pilihan diputar penuh, dengan doa sesudah adzan. Aplikasi tertutup: notifikasi dengan nada HP, adzan diputar setelah diketuk (browser belum mengizinkan suara khusus pada push).
- Notifikasi saat aplikasi tertutup perlu login dan izin notifikasi. Bawaannya mati.

**Teknis**
- `adzan.js` (layar, pemutar, kartu), `scripts/kirim-adzan.cjs` (pengirim, tiap 3 menit, menunggu sampai menitnya tiba), cabang `adzan` di service worker.
- Pengaturan di `userData/{uid}.adzan`: pilihan, nomor kota Kemenag atau koordinat dibulatkan ±11 km, dan zona waktu.
- Rekaman di `audio/adzan/`: Islamic Network (boleh dipakai di aplikasi gratis) dan Internet Archive, item adhan.recordings.from.doha.qatar (Public Domain Mark). Dipotong dan disamakan kerasnya.

---

## v1.18.0 — Analitik gaya insight dan aktivitas terbaru
> Diperbarui dari v1.17.1 (Desember 2026)

**Untuk admin**
- Tab Analitik dirombak: langsung termuat, tombol 7/30 hari, grafik pengunjung yang bisa disentuh, donat perangkat dan tamu/login, kajian dan halaman favorit, jam ramai, dan perbandingan dengan rentang sebelumnya. Tabel lengkap dan Ekspor CSV ada di "Data lengkap".
- "Aktivitas terbaru" dalam kalimat biasa, mis. "Asep mengaktifkan pengingat untuk Fiqih Sholat". Nama hanya untuk tindakan tertentu dari pengguna login; kunjungan biasa tetap tanpa nama.
- Data pengelola tidak dihitung: akun admin, akun yang ditandai "Ini aku", dan perangkat yang dipakai membuka panel. Bisa dikembalikan.

**Untuk pengguna**
- Keterangan pencatatan di Profil menyebut tindakan apa saja yang terlihat bersama nama akun.

**Teknis**
- Koleksi baru `aktivitas` (dibuat pemilik akun, satu catatan per akun, tindakan, dan sasaran; dibaca admin) dan `adminSettings` (admin saja).

---

## v1.17.1 — Persentase notifikasi dibuka
> Diperbarui dari v1.17.0 (Desember 2026)

- Admin > Analitik: bagian "Notifikasi dibuka" (dibuka, terkirim, persen) untuk pengingat, kajian baru, dan status kiriman. Ikut di Ekspor CSV.
- Pengirim pengingat dan Cloud Functions menyimpan jumlah terkirim di `pushStats` (angka saja, tanpa identitas, admin tidak dihitung). Hanya admin yang bisa membaca, hanya server yang bisa menulis.
- Perbaikan: ketukan notifikasi saat yang terbuka hanya /pasang atau link yang dibagikan kini tetap membuka kajiannya.

---

## v1.17.0 — Analitik tamu, pencarian tanpa hasil, dan kotak Masukan
> Diperbarui dari v1.16.2 (Desember 2026)

**Untuk pengguna**
- "Saran / Lapor Masalah" di Profil (tamu juga bisa) dan "Jadwal ini salah? Laporkan" di detail kajian. Terkirim tanpa nama.
- Keterangan di Profil tentang apa yang dicatat.

**Untuk admin**
- Analitik kini mencakup tamu: perjalanan dari kunjungan sampai pasang, halaman dan tombol terbanyak, kata yang dicari tapi tidak ada, hambatan izin, kembali lagi, kecepatan, dan sumber. Bisa disaring 7/30 hari dan Android/iPhone/komputer.
- Tab Masukan: laporan pengguna dengan status, dan error aplikasi yang digabung per pesan.
- /pasang dan link kajian/ustadz/masjid yang dibagikan ikut tercatat.

**Teknis**
- Satu kunjungan ditulis sebagai satu dokumen (`appVisits`), dikirim saat aplikasi ditutup atau tiap 5 menit. Admin, robot, dan alamat uji tidak dicatat.
- Aturan Firestore baru: `appVisits`, `appErrors`, `feedback` hanya bisa dibuat dengan bentuk dan ukuran tertentu, dan hanya admin yang bisa membaca.
- Perbaikan: catatan sumber, pasang, dan izin notifikasi sejak v1.9.0 selalu ditolak server karena aturannya belum diterbitkan.

---

## v1.16.2 — Tombol kembali tidak lagi tertutup bilah status
> Diperbarui dari v1.16.1 (Desember 2026)

- Detail kajian, Waktu Sholat, Arah Kiblat, dan Masuk: tombol kembali turun ke bawah jam/baterai HP berponi beserta zona kaburnya.
- Nama kota yang panjang di Waktu Sholat dan Arah Kiblat tidak lagi menimpa tombol kembali.
- Layar sangat sempit: kepala halaman tetap menjaga jarak dari bilah status.

---

## v1.16.1 — Menu Tasbih dan Zakat dihapus
> Diperbarui dari v1.16.0 (Desember 2026)

- Menu, layar, dan kode Tasbih serta Kalkulator Zakat dihapus dari beranda, Semua Menu, dan tautan langsung.
- Pintasan beranda kini 10 menu dalam dua baris berisi lima.

---

## v1.16.0 — Keterangan kajian terupdate, menu ibadah, dan audit fungsi
> Diperbarui dari v1.15.0 (Desember 2026)

**Keterangan terupdate**
- Beranda menampilkan "Kajian terupdate … lalu" beserta hari, tanggal, dan jam WIB tepat di atas daftar kajian, plus jumlah kajian baru dalam 24 jam. Halaman Kajian juga menampilkannya.
- Dihitung dari cap waktu asli: kajian dibuat, disetujui admin, atau diubah. Kiriman yang masih menunggu atau ditolak tidak dihitung. Penghapusan tidak tercatat.
- Tanda "Baru" untuk kajian 24 jam terakhir dan "Sudah mulai" untuk yang sedang berjalan.

**Menu baru**
- Dzikir pagi, petang, dan setelah sholat (penghitung per bacaan), kumpulan doa, tasbih, kalender hijriah dengan puasa sunnah dan catatan utang puasa, kalkulator zakat, serta halaman Semua Menu.
- Jadwal sholat satu bulan dan tanda sholat lima waktu.
- Data dzikir dan doa: fitrahive/dua-dhikr (MIT); daftar doa lengkap dari equran.id.

**Perbaikan dari audit**
- Jadwal sholat memakai jadwal resmi Kemenag per kota. Sebelumnya hitungan tanpa pengaman membuat Maghrib tampil 3–4 menit lebih awal. Cadangan Aladhan kini diberi ihtiyat.
- Kompas kiblat: rata-rata arah benar saat melewati utara; sensor yang tidak mengacu ke utara diabaikan.
- Tombol kembali HP mundur satu layar, tidak langsung menutup aplikasi.
- Kajian yang baru mulai tetap tampil 2 jam; "di sekitarmu" mengurutkan sepekan ke depan dari yang terdekat.
- Pencarian mencakup ustadz, masjid, dan kota, tanpa kiriman yang belum disetujui.
- Admin: pesan berhasil hanya muncul bila server menerima; gagal simpan atau hapus mengembalikan data.
- Ekspor kalender aman untuk kajian tanpa jam; masjid baru tidak lagi diberi koordinat acak.
- Gambar menyerupai QR di halaman Donasi dihapus.
- Banner pasang aplikasi pindah ke atas menu bawah dan hanya di beranda, tidak lagi menutupi tombol kembali.

---

## v1.15.0 — Lukisan gouache untuk seluruh 114 surat
> Diperbarui dari v1.14.0 (Desember 2026)

- Surat 41–114 kini memakai lukisan gouache, sehingga seluruh 114 surat bergaya sama.
- Semua lukisan diperiksa satu per satu: tanpa makhluk bernyawa, tanpa tulisan.
- Bingkai kertas dipotong pada 40 gambar; ukuran rata-rata ±28 KB per gambar (WebP 960×540).
- Tanpa kedipan gambar lama: saat surat dibuka tampil latar polos lalu lukisan; ilustrasi lama hanya cadangan bila lukisan gagal dimuat (mis. offline).

---

## v1.14.0 — Setoran mendeteksi salah harakat
> Diperbarui dari v1.13.0 (Desember 2026)

- Salah harakat (mis. *māliki* dibaca *māliku*, *an'amta* dibaca *an'amtu*) kini selalu dicek, juga tanpa mode tajwid, dan dihitung sebagai catatan hafalan **"Harakat keliru"**.
- Diuji pada 25 bacaan benar (5 qari, 5 surat) tanpa tanda palsu; 3 dari 4 contoh salah harakat tertangkap.
- Batasan: tukar huruf bebas (mis. *māliki* → *bāliki*) belum bisa dideteksi andal karena model pendengar cenderung "mengoreksi" ke teks Qur'an. Hanya pasangan makhraj yang sering tertukar (ق/ك, ص/س, ض/د, ط/ت, ح/ه, ع/ء, ذ/ز, ث/س, ظ/ذ, خ/ح/غ, ش/س) yang dicek, saat opsi tajwid aktif.
- Teks opsi tajwid diperjelas: "Cek tajwid juga (latihan)".

---

## v1.13.0 — Layar Qur'an tetap menyala & setoran lebih peka
> Diperbarui dari v1.12.1 (Desember 2026)

- Selama membuka atau membaca Al-Qur'an, layar tidak lagi mati sendiri (Screen Wake Lock). Kembali normal saat keluar dari menu Qur'an.
- Setoran: kata yang diragukan mesin kini ditandai kuning **"Cek · Mungkin kata keliru"**, bukan disembunyikan. Ini menangkap dua kasus yang sebelumnya lolos:
  - kata diganti bacaan lain sehingga posisi bacaan sempat hilang;
  - salah di kata terakhir lalu langsung menekan Selesai.
- Ringkasan menampilkan jumlah "perlu dicek" terpisah dari catatan hafalan yang pasti.
- Diuji pada 25 bacaan benar (5 qari, 5 surat) tanpa satu pun tanda palsu.

---

## v1.12.1 — Label catatan tajwid setoran
> Diperbarui dari v1.12.0 (Desember 2026)

- Catatan panjang-pendek vokal (`long_vowel`, `vowel_length`) kini berlabel dan dihitung sebagai tajwid, bukan hafalan.
- Jenis catatan lain yang belum dikenal juga masuk kelompok tajwid (latihan), bukan hafalan.

---

## v1.12.0 — Setoran hafalan dengan Tilawa
> Diperbarui dari v1.11.1 (Desember 2026)

- Tombol baru **🎙️ Setoran** di pembaca Al-Qur'an: baca surat dari ayat pilihan, aplikasi mengikuti kata demi kata lewat mikrofon dan menandai kata terlewat, tertukar, atau salah ucap.
- Opsi **cek tajwid (latihan)**: menandai mad, ghunnah, makhraj, dll. dengan garis oranye. Masih mode latihan, bisa keliru.
- Ringkasan di akhir: rentang ayat yang dibaca, jumlah catatan hafalan/tajwid, daftar kata yang bisa diketuk untuk melompat.
- Suara diproses di perangkat (tidak diunggah), telemetri dimatikan. Unduhan pertama ±31 MB, lalu tersimpan di cache.
- Mesin: [Tilawa](https://github.com/yazinsai/tilawa) 2.5.1 (MIT, riwayat Hafs), dibundel di `vendor/tilawa/` (lihat `scripts/build-tilawa.sh`).
- Pemetaan kata Tilawa ↔ teks QPC, termasuk 3 ayat yang pemenggalannya berbeda (15:7, 27:20, 36:22).

---

## v1.11.1 — Lukisan surat tanpa kedipan ilustrasi lama
> Diperbarui dari v1.11.0 (Desember 2026)

- Surat yang sudah punya lukisan tidak lagi menggambar ilustrasi SVG lama lebih dulu; selama lukisan dimuat tampil latar polos senada.
- Lukisan mulai diunduh begitu surat dibuka (paralel dengan data ayat), dan langsung tampil tanpa animasi bila sudah siap.
- Bila lukisan gagal dimuat (mis. offline), ilustrasi SVG dipakai sebagai cadangan.

---

## v1.11.0 — Lukisan gouache untuk header surat 1–40
> Diperbarui dari v1.10.1 (Desember 2026)

- Header surat Al-Fatihah (1) sampai Ghafir (40) kini memakai lukisan gouache naif (`img/surat/001.webp`–`040.webp`, 960×540).
- Semua lukisan sudah diperiksa: tanpa makhluk bernyawa dan tanpa tulisan; bingkai kertas di tepi dipotong.
- Surat 41–114 tetap memakai ilustrasi SVG sampai lukisannya siap (atur lewat `IK_Q_GOUACHE_MAX`).

---

## v1.10.1 — Header surat tanpa keterangan
> Diperbarui dari v1.10.0 (Desember 2026)

- Baris "Ilustrasi: …" di bawah nama surat dihapus.
- Ilustrasi An-Nisa diganti: rumah-rumah berlampu → taman berpagar dengan air mancur.
- Disiapkan pemuat lukisan gouache per surat (`img/surat/NNN.webp`, aktif lewat `IK_Q_GOUACHE`); bila gambar gagal dimuat, ilustrasi SVG tetap tampil.

---

## v1.10.0 — Jurnal: Cari Surat Pakai Nama & Ilustrasi Tiap Surat
> Diperbarui dari v1.9.0 (Desember 2026)

### 📖 Jurnal: sisipkan ayat lebih mudah
- Tombol **Ayat** (ikon mushaf) kini berada paling depan di toolbar editor catatan.
- Kolom surat menerima **nama surat**, tidak perlu hafal nomor. Saran muncul saat mengetik (nomor, nama Latin, arti, nama Arab), bisa dipilih dengan klik atau panah + Enter.
- Pencarian toleran ejaan lokal: "baqoroh", "yaasiin", "thoha", "ikhlash", "ar rohman", "al kahfi", juga arti ("sapi" → Al-Baqarah) dan nomor ("18").
- Kolom ayat dipisah: "Ayat" dan "Sampai ayat (opsional)", maksimal 10 ayat. Format lama "2:255" / "2:1-5" tetap bisa.
- Validasi jumlah ayat per surat dengan pesan berbahasa Indonesia.

### 🎨 Pembaca Al-Qur'an: ilustrasi sesuai nama/isi surat
- Header surat yang tadinya biru polos berbintang kini berupa ilustrasi SVG untuk ke-114 surat (`quran-ilustrasi.js`, digambar kode, tanpa file gambar tambahan), lengkap dengan keterangan singkat.
- Kaidah yang dijaga: tidak ada makhluk bernyawa (manusia/hewan), tidak ada wajah, tidak ada teks ayat sebagai hiasan. Surat bernama hewan digambarkan lewat simbol (mis. Al-Baqarah → Ka'bah/kiblat, An-Nahl → sarang madu, Al-'Ankabut → jaring saja, Al-Fil → Ka'bah di malam hari).
- Rujukan ayat di keterangan hanya dicantumkan bila gambarnya memang merujuk ayat itu.

---

## v1.9.0 — Siap Dipromosikan: SEO, Pratinjau Link & Halaman /pasang
> Diperbarui dari v1.8.0 (Desember 2026)

### 🔎 Google & pratinjau link
- Halaman utama punya judul lengkap, meta description, tag share (og:title, og:image 1200×630, Twitter card), canonical, dan data terstruktur `WebApplication`. Link yang dibagikan di WhatsApp/Instagram kini tampil dengan gambar dan deskripsi.
- Halaman publik baru yang dirender server (Vercel Function `api/halaman.js`, data publik Firestore, cache CDN 15 menit):
  - `/kajian/<id>`: detail kajian + data terstruktur `Event` (bisa muncul di hasil acara Google), tombol "Ingatkan saya di aplikasi" dan "Rute".
  - `/ustadz/<id>` dan `/masjid/<id>`: profil + jadwal mendatang & sebelumnya (`Person` / `Mosque` + `Event`).
  - Pengunjung yang sudah pernah memakai aplikasi di browser yang sama langsung diarahkan ke layar aplikasi yang sesuai.
- Tombol Bagikan kajian, poster, dan profil ustadz/masjid kini memakai link baru tersebut (link lama `?kajian=`, `?ustadz=`, `?masjid=` tetap berfungsi).
- `/sitemap.xml` (dinamis: profil yang punya kajian + kajian mendatang) dan `/robots.txt`.

### 📲 Halaman /pasang
- Panduan pasang satu halaman untuk semua ajakan (link bio, QR masjid, outro klip):
  - Dibuka dari Instagram/TikTok/Facebook/Threads: petunjuk keluar ke browser, tombol "Buka di Chrome" (Android), dan "Salin link".
  - iPhone: 3 langkah Bagikan → Tambah ke Layar Utama → Tambah (petunjuk khusus Chrome iPhone).
  - Android: tombol "Pasang aplikasi" bawaan Chrome, plus langkah manual (termasuk Samsung Internet).
  - Komputer: QR code untuk dibuka di HP.
- Sudah terpasang → langsung masuk aplikasi.

### 📊 Atribusi & funnel
- Parameter `?src=` (mis. `/pasang?src=ig-bio`, `?src=qr-masjid-12`, `?src=klip-3`) disimpan sebagai sumber pertama di perangkat lalu dicatat sekali saat pengguna login.
- Event baru `install` (PWA terpasang: `appinstalled` atau pembukaan pertama dalam mode layar utama) dan `notif` (izin notifikasi diberikan), dicatat sekali per perangkat.
- Panel Analitik admin: Interaksi kini menampilkan Pasang aplikasi & Notif diizinkan (angka Simpan dihapus karena fiturnya sudah tidak ada), plus tabel "Sumber pengguna (?src=)".
- `firestore.rules`: jenis event `install`, `notif`, `src` diizinkan (perlu `firebase deploy --only firestore:rules`).
- Catatan: di iPhone, penyimpanan Safari dan aplikasi terpasang terpisah, jadi sumber dari Safari tidak ikut terbawa bila pengguna baru login setelah memasang. Angka sumber adalah angka minimum.

---

## v1.8.0 — Pengingat Terbaru di Atas, Fitur Simpan Dihapus, Notifikasi Diperbaiki
> Diperbarui dari v1.7.1 (Desember 2026)

- Daftar Pengingat diurutkan terbaru dulu: pengingat yang paling akhir diaktifkan tampil paling atas.
- Fitur "Simpan kajian" dihapus: ikon simpan di kartu, tombol Simpan di detail, layar & menu "Kajian Tersimpan", angka SIMPAN di profil, badge "Kolektor Ilmu" (diganti "Siap Hadir": 5 pengingat). Pintasan Tersimpan diganti Langganan. Penanda ayat Al-Qur'an tetap ada. Data lama pengguna tidak dihapus.
- Pengingat kajian kini dikirim server walau aplikasi tertutup: `scripts/kirim-pengingat.cjs` dijalankan tiap 10 menit oleh routine OpenBot, mengirim push "Kajian mulai X menit lagi" ±1 jam sebelum mulai, sekali per kajian (dikunci di koleksi `reminderSent`). Workflow GitHub Actions `pengingat.yml` disiapkan sebagai cadangan tapi dinonaktifkan, karena akun GitHub sedang terkunci soal billing.
- Cadangan di aplikasi memakai ID yang sama dengan server (`rem_<id>_<tanggal>_1h`) sehingga inbox tidak dobel, dan menampilkan notifikasi lewat service worker (sebelumnya `new Notification()` yang tidak jalan di Android & PWA iPhone).
- Izin notifikasi diminta langsung saat pengguna mengetuk (iOS menolak permintaan yang ditunda). Di iPhone tanpa instalasi muncul petunjuk "Tambah ke Layar Utama".
- Cloud Functions terbaru dideploy (notif kajian baru data-only tanpa dobel, notif admin untuk kajian pending & pendaftaran baru, notif disetujui/ditolak). Runtime `firebase.json` diseragamkan ke Node.js 22.

---

## v1.7.1 — Latar Header Mengikuti Waktu Salat
> Diperbarui dari v1.7.0 (Desember 2026)

- Header biru di Beranda kini memakai foto masjid yang berganti sesuai waktu: malam (Isya sampai Subuh), subuh (Subuh sampai Terbit), pagi, siang (Dzuhur sampai Ashar), sore (Ashar sampai Maghrib), dan maghrib.
- Pergantian mengikuti jadwal salat di lokasi pengguna; bila jadwal belum ada, memakai perkiraan jam.
- Foto ringan (WebP, sekitar 30–45 KB, hanya satu yang dimuat). Lapisan gelap tipis dan bayangan teks menjaga tulisan tetap terbaca.

---

## v1.7.0 — Beranda Baru yang Lebih Ringkas
> Diperbarui dari v1.6.1 (Desember 2026)

- Jam besar di header diganti sapaan "Assalamualaikum, {nama}" (jam sudah ada di status bar ponsel).
- Hitung mundur salat pindah ke header biru dengan format kata: "Subuh · 4 jam 30 menit lagi" + jam azan, tidak lagi "04:30:22" yang mirip jam. Kartu hitung mundur terpisah dihapus.
- Form pencarian jadi satu kolom. Lokasi dan tanggal pindah ke panel Filter (tombol di sebelah kolom cari, ada titik merah bila filter aktif). Enter langsung mencari.
- Pintasan digabung jadi satu baris ikon bulat: Kiblat, Masjid, Tersimpan, Jurnal, Pengingat, Kehadiran. Peringkat & Badge tetap ada di menu Profil.
- Kartu "lanjut baca" Al-Qur'an dan kajian terakhir digabung ke satu baris "Lanjutkan" yang bisa digeser; disembunyikan bila kosong.
- Daftar kajian terdekat kini sudah terlihat di layar pertama.

---

## v1.6.1 — Lanjut Otomatis & Ikon Kajian Baru
> Diperbarui dari v1.6.0 (Desember 2026)

- Membuka surat kini langsung melompat ke ayat terakhir yang dibaca di surat itu (tiap surat diingat sendiri-sendiri), dengan pemberitahuan "Lanjut dari ayat N". Berlaku di mode ayat maupun mushaf.
- Ikon tab Kajian di menu bawah diganti ikon kalender (jadwal) supaya tidak mirip ikon Al-Qur'an.

---

## v1.6.0 — Mode Mushaf, Sorotan Murottal & Penanda
> Diperbarui dari v1.5.0 (Desember 2026)

### 📖 Al-Qur'an
- **Mode Mushaf**: tombol "📖 Mushaf" menampilkan teks Arab bersambung per halaman Mushaf Madinah (nama surat, juz, dan nomor halaman). Ketuk ayat untuk melihat terjemahan, memutar dari ayat itu, menandai, atau membagikan.
- **Sorotan saat murottal**: ayat yang sedang dibacakan diberi warna emas, baik di mode ayat maupun mushaf, dan layar ikut bergulir.
- **Penanda (bookmark)**: tandai ayat lewat ikon penanda; daftar lengkap ada di tab "Penanda" pada halaman Al-Qur'an (bisa dibuka atau dihapus).
- **Terakhir dibaca otomatis**: posisi tersimpan saat surat dibuka, saat menggulir, saat keluar dari halaman baca, dan saat aplikasi ditutup/diminimalkan. Ayatnya diberi label "Terakhir dibaca", surat ditandai di daftar, dan ada kartu "Lanjut baca Al-Qur'an" di Beranda.

### 🐛 Perbaikan
- Judul header di iPhone tidak lagi buram/tertutup efek status bar: isi header diturunkan sedikit dari area jam.

---

## v1.5.0 — Tab Al-Qur'an Menggantikan Notifikasi
> Diperbarui dari v1.4.0 (Desember 2026)

### 📖 Al-Qur'an di menu bawah
- Tab "Notifikasi" di menu bawah diganti tab "Qur'an". Notifikasi tetap bisa dibuka lewat ikon lonceng di pojok kanan atas Beranda.
- 114 surat dengan pencarian (nama latin, arti, atau nomor surat).
- Teks Arab rasm Utsmani (KFGQPC Hafs, data quran.com) dengan nomor ayat berornamen, transliterasi latin, dan terjemahan Kemenag (data equran.id).
- Audio per ayat dari 6 qari, lanjut otomatis ke ayat berikutnya, dengan tombol putar seluruh surat. Audio berhenti saat keluar dari halaman baca.
- "Terakhir dibaca" tersimpan otomatis saat menggulir atau memutar audio.
- Pengaturan: sembunyikan latin/terjemahan, ukuran huruf Arab (A−/A+), pilihan qari.
- Bagikan atau salin ayat. Surat yang sudah dibuka tersimpan untuk dibaca offline.
- Surat panjang (Al-Baqarah) tampil cepat: ayat digambar bertahap.

### 🐛 Perbaikan
- "Tempel Ayat" di Catatan kini memakai teks QPC Hafs sehingga tanda waqaf/mad tidak lagi tampil sebagai lingkaran putus-putus.

---

## v1.4.0 — Menu Bawah Lebih Mulus & Peran Disederhanakan
> Diperbarui dari v1.3.0 (Desember 2026)

### ✨ Menu bawah lebih mulus
- Menu bawah dibangun sekali saja; sebelumnya dibangun ulang dari nol di 17 tempat setiap layar digambar ulang, sehingga pil biru meloncat dan animasinya terulang.
- Pil biru dan tombol kini bergeser dengan `transform` (diproses GPU), label memudar silang tanpa tumpang-tindih.
- Respons ketukan langsung (±10 ms, diuji dengan CPU diperlambat 4x): pil bergerak dulu, isi layar digambar di frame berikutnya.
- Pergantian layar memakai animasi masuk ringan (memudar + naik 10px). Ketuk tab yang sedang aktif untuk menggulir ke atas.
- Menghormati pengaturan "kurangi gerakan" di perangkat.

### 👥 Peran disederhanakan: hanya Admin & Pengguna
- Peran Kontributor dihapus: dashboard kontributor, formulir "Jadi Kontributor", kartu ajakan di profil, peringkat "Top Kontributor", lencana kontributor, dan bagian kontributor di Langganan.
- Menambah, mengedit, dan menghapus kajian kini khusus admin (aplikasi dan aturan Firestore). Kajian lama kiriman kontributor tetap tampil.
- Akun kontributor yang ada dipindahkan menjadi pengguna biasa.

---

## v1.3.0 — Logo Baru, Tema Biru & Nav Melayang
> Diperbarui dari v1.2.0 (Desember 2026)

### 🎨 Tampilan
- Logo kaligrafi "Info Kajian" baru untuk ikon aplikasi (semua ukuran + versi *maskable* Android), favicon, ikon notifikasi (`badge-72.png`, sebelumnya hilang), layar login, dan banner pasang aplikasi. Logo dibuat lebih besar di ikon supaya tulisannya terbaca.
- Layar pembuka (splash) iOS saat aplikasi terpasang dibuka: latar putih + logo, untuk 11 ukuran iPhone.
- Tema warna diganti ke biru `#1A6A9F` dengan latar putih (header, tombol, kartu streak, poster, QR, manifest `theme_color`).
- Menu bawah kini berupa pil gelap melayang ala *Dynamic Island*: tab aktif melebar biru dengan label, tab lain cukup ikon.

### 🐞 Perbaikan
- Aplikasi tidak lagi meminta izin lokasi setiap dibuka: lokasi terakhir disimpan di perangkat, GPS hanya diperbarui otomatis bila izin sudah "diizinkan" dan data lokasi lebih dari 6 jam. Ketuk teks lokasi di beranda untuk memperbarui manual.
- Tanda merah notifikasi tidak muncul lagi setelah notifikasi dibuka (status baca selalu diterapkan sebelum menghitung, termasuk saat data dari server masuk). Angka di ikon aplikasi ikut dibersihkan (App Badging API).

---

## v1.2.0 — Audit Menyeluruh & Fitur Jamaah
> Diperbarui dari v1.1.0 (Desember 2026)

### 🔒 Keamanan
- Akun demo bawaan beserta **password admin dalam teks biasa** dihapus dari `index.html` (password lama tetap ada di riwayat git, jadi sebaiknya diganti).
- Penyaring data katalog: judul/tema/nama dari kiriman pengguna tidak bisa lagi menyisipkan HTML/skrip (stored XSS); URL foto/peta/streaming hanya `https`; record ber-ID aneh dibuang.
- `firestore.rules`: pengirim boleh mengedit/menghapus kajian miliknya sendiri tanpa bisa mengubah status/pemilik (perlu `firebase deploy --only firestore:rules`).
- Email & token notifikasi pengguna tidak lagi bisa dibaca publik: koleksi `users` hanya untuk pemilik dan admin; nama, peran, dan foto disalin ke koleksi publik baru `profiles` (peran dikunci sama dengan `users`).
- Simpan kajian sekarang menunggu jawaban server; bila ditolak muncul pesan gagal, bukan "berhasil" palsu.

### ✨ Fitur Baru
- **Filter waktu**: Hari ini, Besok, 7 hari, Akhir pekan, Live/Online, Rutin pekanan.
- **Chip tema** hanya menampilkan tema yang ada jadwalnya + jumlahnya (memperbaiki chip ber-apostrof seperti "Khutbah Jum'at" yang rusak).
- Pencarian ikut mencari nama masjid, kota, kecamatan, dan tema.
- **Profil Ustadz** & **Profil Masjid**: jadwal mendatang, kajian sebelumnya, tombol Ikuti, Rute, Bagikan; tautan `?ustadz=ID` dan `?masjid=ID`.
- **Kajian rutin pekanan**: centang "Kajian rutin setiap pekan" (+ batas tanggal opsional); jadwal otomatis maju ke pekan berikutnya, ikut diekspor ke kalender (RRULE).
- Lencana "Rutin" / "Live" di kartu & detail; tautan di deskripsi bisa diklik; doa kafaratul majelis di halaman detail.

### 🐛 Perbaikan
- Deskripsi file `.ics` menampilkan `\n` mentah → sekarang baris baru asli + tautan kajian.
- Export feed .ics massal memakai format waktu tidak valid → sekarang UTC.
- Shortcut aplikasi (manifest `#/prayer`, `#/kajian`, dll.) sebelumnya tidak membuka layar apa pun → sekarang berfungsi.
- Dua tes lama yang usang diperbarui; tes browser baru `tests/fitur-profil-rutin-xss.cjs`.

---

## v1.1.0 — Fitur Baru & Design Refresh
> Diperbarui dari v1.0.0

---

### ✨ Fitur Baru

#### 1. Export Kalender (iCal / Google Calendar)
- Tombol **"Google Calendar"** dan **"Unduh .ics"** ditambahkan di halaman detail setiap kajian
- **Google Calendar**: membuka langsung URL GCal dengan semua field terisi (judul, waktu WIB, lokasi, pembicara, deskripsi). Durasi kajian otomatis 90 menit.
- **Unduh .ics**: generate file `.ics` yang kompatibel dengan Apple Calendar, Outlook, dan kalender apapun yang mendukung iCalendar format
- **Export bulk .ics** di Admin Dashboard: tombol "Export Feed .ics (GitHub Actions)" menghasilkan satu file berisi semua kajian approved — dipakai sebagai feed statis untuk deployment via GitHub Pages + GitHub Actions (`webcal://` subscribe)
- Encoding menggunakan `base64` data URI (`btoa` + `unescape(encodeURIComponent())`) agar kompatibel di semua browser tanpa error CSP

#### 2. Badge System (11 Badge)
- Screen baru: **Badge & Streak** (accessible dari menu Profil)
- 11 badge terbagi dalam 5 kategori dengan tier **Bronze / Silver / Gold**:

| Badge | Kategori | Syarat | Tier |
|---|---|---|---|
| 🌱 Langkah Pertama | Kehadiran | Hadir 1 kajian | Bronze |
| 📖 Penuntut Ilmu | Kehadiran | Hadir 5 kajian | Silver |
| 🏛️ Thaalib | Kehadiran | Hadir 10 kajian | Gold |
| 🌟 Rajin Hadir | Kehadiran | Hadir 25 kajian | Gold |
| 🔥 Api Semangat | Streak | Streak 3 minggu | Bronze |
| ⚡ Istiqomah | Streak | Streak 8 minggu | Silver |
| 🔖 Kolektor Ilmu | Bookmark | 5 kajian disimpan | Bronze |
| 🗺️ Musafir Ilmu | Kota | Kajian di 3 kota berbeda | Silver |
| ✍️ Pena Kontributor | Kontributor | Submit kajian pertama | Bronze |
| 📢 Penyebar Ilmu | Kontributor | Submit 5 kajian approved | Silver |
| 🤝 Anggota Ummah | Membership | Bergabung ke komunitas | Bronze |

- Badge yang belum earned ditampilkan greyed-out dengan syarat perolehannya
- Tap badge yang sudah earned → muncul toast nama + deskripsi badge

#### 3. Streak Mingguan
- Dihitung otomatis dari riwayat kehadiran (`state.attendances`)
- Streak = minggu berturut-turut dengan minimal 1 kehadiran
- Ditampilkan di halaman Badge dengan visual card gradient hijau + api 🔥
- Juga ditampilkan di profil header (stats mini: Hadir / Simpan / Streak / Badge)

#### 4. Papan Peringkat (Leaderboard)
- Screen baru: **Papan Peringkat** (accessible dari menu Profil, tanpa perlu login)
- **Top Kontributor**: diranking berdasarkan jumlah kajian yang sudah approved
- **Top Pengguna Aktif**: diranking berdasarkan jumlah kehadiran
- Medali 🥇🥈🥉 untuk rank 1–3
- Highlight biru untuk baris "Anda" jika user sudah login
- Stats mini user di atas leaderboard (Kehadiran, Badge, Streak)

#### 5. RSS / iCal Feed via GitHub Actions
- Fitur infrastruktur: Admin dapat export file `.ics` berisi semua kajian approved
- File ini di-commit ke GitHub Pages → user subscribe sekali via `webcal://` URL
- Setiap ada kajian baru di-approve, admin export ulang → semua subscriber kalender otomatis dapat update tanpa action tambahan

---

### 🎨 Design & UX

#### 6. Ornamen Geometri Islam
- Pattern bintang 12 sudut (girih) ditambahkan sebagai background dekoratif di:
  - Hero beranda (opacity 7%)
  - Hero detail kajian (opacity 5%)
- Menggunakan CSS `::before` pseudo-element + SVG data URI — zero performance cost

#### 7. Staggered Card Animation
- Kajian cards (`.kcard`) muncul dengan animasi fade+slide bertahap (delay 30ms per card, hingga card ke-5)
- Memberikan kesan UI yang lebih "hidup" saat pertama kali load

#### 8. Ripple Effect
- Tap effect pada `.btn-p` dan `.kcard` menampilkan ripple lingkaran transparan
- Diimplementasikan via event delegation `pointerdown` — tidak ada event listener per-elemen
- Elemen ripple dihapus otomatis setelah animasi selesai (600ms)

#### 9. Profile Hero Upgrade (logged-in)
- Header profil berubah dari flat hijau → gradient dengan ornamen Islam
- Ditambahkan **4 stats mini** langsung di hero: Hadir, Simpan, Streak 🔥, Badge
- Avatar lebih besar dengan border putih transparan

#### 10. Profile Menu — Illustrated Icons
Setiap menu item di halaman profil kini memiliki icon bergradient warna dengan ilustrasi SVG yang lebih visual:

| Menu | Icon Style |
|---|---|
| Kajian Tersimpan | Bookmark solid emas di gradient kuning |
| Pengingat Kajian | Lonceng fill biru + dot notif di gradient biru |
| Riwayat Kehadiran | Circle hijau solid + centang putih tebal |
| Langganan Notifikasi | Lonceng merah fill di gradient pink |
| Badge & Streak | Emoji 🏅 di gradient oranye hangat |
| Papan Peringkat | Emoji 🏆 di gradient kuning-oranye |
| Donasi | Hati solid merah di gradient pink |
| Waktu Sholat | Circle biru + jarum jam putih |
| Arah Kiblat | Compass needle emas di circle hijau |
| Keluar | Arrow keluar merah di gradient merah muda |

#### 11. Login Value Props (Guest Profile)
- Halaman profil untuk guest yang belum login berubah dari sekedar "Belum Login" → menampilkan **4 value prop cards** (Bookmark Sync, Badge & Streak, Notif Personal, Leaderboard) sebelum tombol login
- Tujuan: menjelaskan alasan konkret kenapa perlu login

#### 12. Contextual Login Nudge
- Tap tombol **Simpan** atau **Pengingat** tanpa login → muncul bottom sheet modal dengan 4 value prop cards + CTA login
- Lebih informatif vs sebelumnya yang hanya menampilkan toast singkat

---

### 🐛 Bug Fixes

| # | Bug | Fix |
|---|---|---|
| 1 | `TypeError: Cannot set property currentTarget` saat klik kajian card | Fungsi ripple diubah — element dikirim sebagai parameter terpisah, tidak di-assign ke read-only getter `Event.currentTarget` |
| 2 | Papan Peringkat & Badge screen kosong, nav naik ke atas | Screen `scr-leaderboard` dan `scr-badges` berada di luar `#app` div. Dipindahkan ke posisi yang benar: sebelum `#gnav`, di dalam `#app` |
| 3 | Unduh .ics: "This content is blocked" | `blob:` URL diblokir CSP. Diganti ke `data:text/calendar;base64,...` |
| 4 | Unduh .ics: `InvalidCharacterError: atob failed` | Data URI dengan `charset=utf-8` + `encodeURIComponent` diinterpretasikan sebagai base64 oleh beberapa browser. Fix: eksplisit gunakan `base64` + `btoa(unescape(encodeURIComponent()))` |

---

### 📁 File Stats

| | v1.0.0 | v1.1.0 |
|---|---|---|
| Total baris | 3.480 | ~3.980 |
| Screen baru | — | `scr-leaderboard`, `scr-badges` |
| Modal baru | — | `modal-login-nudge` |
| Fungsi JS baru | — | `exportToICal`, `exportAllICS`, `addToGCal`, `buildICSEvent`, `escapeICS`, `renderBadges`, `renderLeaderboard`, `calcStreak`, `getBadgesEarned`, `getMyKajianCount`, `getDistinctCities`, `showICSSaveModal` |
| CSS class baru | — | `.ornament-bg`, `.badge-*`, `.streak-card`, `.lb-row`, `.lb-rank`, `.cal-btn`, `.vp-grid`, `.gamif-header`, `.ripple` |
