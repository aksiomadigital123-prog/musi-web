import type {
  Article,
  ArticleReactionType,
  Banner,
  Comment,
  Complaint,
  Profile,
  SiteSettingsMap,
  Submission,
} from "@/types/database.types";

export const DUMMY_PROFILES: Profile[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    email: "redaktur@musijurnal.org",
    full_name: "M. Alfarizi Pratama",
    role: "admin",
    affiliation: "Pemimpin Redaksi Musi Jurnal KEMASS Mesir",
    avatar_url: null,
    is_active: true,
    created_at: "2026-09-01T08:00:00.000Z",
    updated_at: "2026-11-01T08:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    email: "staff@musijurnal.org",
    full_name: "Siti Rahmah Palembang",
    role: "staff",
    affiliation: "Reporter & Kurator Naskah Divisi Jurnalistik KEMASS",
    avatar_url: null,
    is_active: true,
    created_at: "2026-09-10T08:00:00.000Z",
    updated_at: "2026-11-01T08:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    email: "reporter@musijurnal.org",
    full_name: "Hafizh Rizqullah",
    role: "staff",
    affiliation: "Koresponden Lapangan Wilayah Darrasah",
    avatar_url: null,
    is_active: true,
    created_at: "2026-09-15T08:00:00.000Z",
    updated_at: "2026-11-01T08:00:00.000Z",
  },
];

export const DUMMY_SETTINGS: SiteSettingsMap = {
  musi_archive_url: "https://archive.kemassmesir.org",
  instagram_embed_url: "https://www.instagram.com/musijurnal/",
  tiktok_embed_url: "https://www.tiktok.com/@musijurnal",
  editorial_email: "redaksi@musijurnal.org",
  whatsapp_hotline: "+201023456789",
  popup_active: "false",
  popup_title: "Kajian Akbar KEMASS Mesir",
  popup_image_url: "",
  popup_target_url: "/kabar",
  popup_show_once_per_day: "true",
};

export const DUMMY_BANNERS: Banner[] = [
  {
    id: "ban-hero-01",
    slot: "hero_bottom",
    title: "Pekan Literasi Nusantara & Bedah Kitab Turots Ulama Palembang",
    subtitle:
      "Kirim esai terbaikmu ke rubrik Musi Opinion atau ikuti kelas penulisan jurnalistik bersama Divisi Jurnalistik KEMASS Mesir.",
    image_url: "/images/banner-songket-literasi.jpg",
    target_url: "/layanan/kirim-tulisan",
    is_active: true,
    sort_order: 1,
    created_at: "2026-11-01T09:00:00.000Z",
    updated_at: "2026-11-01T09:00:00.000Z",
  },
  {
    id: "ban-mid-01",
    slot: "article_mid",
    title: "Butuh Pendampingan Akademik, Visa, atau Hunian di Kairo?",
    subtitle:
      "Sampaikan laporan resmi melalui Layanan Pengaduan Warga KEMASS Mesir dengan opsi pelaporan anonim yang terlindungi.",
    image_url: "/images/info-cairo-nile.jpg",
    target_url: "/layanan/pengaduan",
    is_active: true,
    sort_order: 1,
    created_at: "2026-11-02T09:00:00.000Z",
    updated_at: "2026-11-02T09:00:00.000Z",
  },
  {
    id: "ban-info-01",
    slot: "info_top",
    title: "Direktori Terpadu Masisir Sumatera Selatan Tahun Akademik 2026/2027",
    subtitle:
      "Himpunan informasi resmi seputar muadalah Al-Azhar, beasiswa daerah, perlombaan ilmiah, dan panduan hidup di Mesir.",
    image_url: "/images/hero-al-azhar.jpg",
    target_url: "/info",
    is_active: true,
    sort_order: 1,
    created_at: "2026-11-03T09:00:00.000Z",
    updated_at: "2026-11-03T09:00:00.000Z",
  },
];

export const DUMMY_ARTICLES: Article[] = [
  {
    id: "art-001",
    slug: "konsolidasi-akademik-dan-warta-pelajar-sumsels-di-hay-asyir",
    title:
      "Di Balik Riuh Rihlah Ilmiah dan Konsolidasi Akademik Warga KEMASS di Hay Asyir",
    excerpt:
      "Ratusan mahasiswa asal Sumatera Selatan berkumpul di Aula Wisma KEMASS untuk menyusun peta jalan studi turots sekaligus membenahi layanan advokasi warga jelang ujian termin Al-Azhar.",
    content: `## Suasana Pagi di Sudut Hay Asyir

Pagi itu, udara bulan November di kawasan Hay Asyir, Nasr City, terasa lebih dingin dari pekan sebelumnya. Sejak pukul delapan waktu Kairo, halaman Wisma KEMASS Mesir telah dipenuhi mahasiswa dari berbagai distrik, mulai dari Tabah, Zahro, hingga Darrasah.

Pertemuan lintas angkatan ini tidak sekadar menjadi ajang silaturahmi bulanan, melainkan forum kerja terbuka untuk merapikan sistem pendampingan akademik mahasiswa tingkat satu hingga tingkat akhir di Universitas Al-Azhar.

[arab]طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ، وَإِنَّ طَالِبَ الْعِلْمِ يَسْتَغْفِرُ لَهُ كُلُّ شَيْءٍ حَتَّى الْحِيتَانُ فِي الْبَحْرِ[/arab]

### Menguatkan Tradisi Talaqqi dan Riset Tulisan

Dalam sesi diskusi panel, Koordinator Pendidikan dan Keilmuan menekankan bahwa kekhasan pelajar Sumatera Selatan di Mesir terletak pada kemampuan menjaga dua tradisi secara beriringan: ketekunan *talaqqi* di Masjid Al-Azhar dan kedisiplinan mendokumentasikan gagasan dalam bahasa Indonesia yang jernih.

> "Kita tidak ingin ilmu yang dipelajari bertahun-tahun di pelataran riwaq berhenti di catatan pribadi. Musi Jurnal hadir agar gagasan warga KEMASS terbaca, terarsipkan, dan memberi manfaat pulang kampung."

### Poin Prioritas Layanan Warga

Beberapa keputusan operasional yang disahkan untuk kuartal mendatang antara lain:

1. Pembukaan klinik konsultasi berkas izin tinggal (iqamah) dua kali sepekan di sekretariat.
2. Penerbitan direktori terpadu Musi Info mengenai daftar muqarrar dan jadwal bimbingan ujian.
3. Aktivasi kanal pengaduan warga dengan nomor tiket terpantau untuk kasus darurat kesehatan dan hunian.`,
    section: "kabar",
    rubric: "report",
    cover_image_url: "/images/hero-al-azhar.jpg",
    cover_caption:
      "Pelataran Masjid Al-Azhar saat jam pergantian halaqah pagi di Kairo. Dokumentasi Musi Jurnal.",
    author_id: "11111111-1111-4111-8111-111111111111",
    author_display_name: "M. Alfarizi Pratama",
    author_affiliation: "Pemimpin Redaksi Musi Jurnal",
    reading_time_minutes: 4,
    is_featured: true,
    is_breaking: true,
    status: "published",
    published_at: "2026-11-09T09:30:00.000Z",
    created_at: "2026-11-09T08:00:00.000Z",
    updated_at: "2026-11-09T09:30:00.000Z",
  },
  {
    id: "art-002",
    slug: "kemass-mesir-buka-posko-verifikasi-berkas-mahasiswa-baru-al-azhar",
    title:
      "KEMASS Mesir Buka Posko Verifikasi Berkas dan Pendampingan Mahasiswa Baru Al-Azhar",
    excerpt:
      "Tim Advokasi dan Kesejahteraan Mahasiswa membuka meja layanan harian guna membantu proses tasdiq berkas, pencarian asrama, dan pengenalan lingkungan Kairo bagi pendatang baru.",
    content: `## Layanan Terpadu di Pekan Awal Kedatangan

Gelombang kedatangan mahasiswa baru asal Sumatera Selatan ke Kairo kembali meningkat sepanjang awal November. Untuk mencegah kendala administrasi di loket imigrasi maupun kampus, Pengurus KEMASS Mesir mengoperasikan posko verifikasi berkas setiap hari Senin hingga Kamis.

Mahasiswa yang baru tiba dapat membawa salinan paspor, ijazah aliyah atau muadalah, serta surat keterangan domisili sementara untuk diperiksa kelengkapannya sebelum dibawa ke Kantor Urusan Mahasiswa Asing (*Bu'uts*).

### Pembagian Gugus Wilayah

Pendampingan dibagi ke dalam empat gugus hunian utama yaitu Nasr City, Darrasah, Abbasiah, dan Gamaliah. Setiap gugus didampingi dua mahasiswa senior yang telah memahami prosedur medis, pengurusan kartu transportasi Metro, hingga pembukaan rekening perbankan pelajar.`,
    section: "kabar",
    rubric: "news",
    cover_image_url: "/images/report-cairo-study.jpg",
    cover_caption:
      "Suasana pendampingan administrasi dan diskusi akademik warga KEMASS di ruang baca.",
    author_id: "22222222-2222-4222-8222-222222222222",
    author_display_name: "Siti Rahmah Palembang",
    author_affiliation: "Reporter Divisi Jurnalistik KEMASS",
    reading_time_minutes: 3,
    is_featured: true,
    is_breaking: true,
    status: "published",
    published_at: "2026-11-08T14:15:00.000Z",
    created_at: "2026-11-08T12:00:00.000Z",
    updated_at: "2026-11-08T14:15:00.000Z",
  },
  {
    id: "art-003",
    slug: "menelisik-denyut-dapur-bersama-dan-ketahanan-pangan-warga-darrasah",
    title:
      "Menelisik Denyut Dapur Bersama dan Soliditas Warga di Sekitar Darrasah",
    excerpt:
      "Di lorong-lorong tua dekat gerbang Husain, komunitas mahasiswa Sumatera Selatan merawat kebiasaan berbagi hidangan pindang dan sambal tempoyak di sela padatnya jam kuliah.",
    content: `## Aroma Nusantara di Lorong Batu Kairo

Menjelang asar di salah satu apartemen mahasiswa kawasan Darrasah, aroma serai dan kunyit kerap menyeruak dari dapur lantai tiga. Sekelompok mahasiswa dari Ogan Ilir dan Musi Banyuasin bergantian menyiapkan bahan masakan untuk berbuka puasa sunnah bersama.

Kegiatan swadaya ini lahir dari kesadaran sederhana: menjaga kesehatan fisik selama menempuh studi di negeri orang berawal dari keteraturan makan dan kehangatan komunitas.

### Dari Patungan Mingguan ke Arsip Resep Masisir

Setiap akhir pekan, mereka mendata bahan pokok yang mudah ditemukan di pasar Ataba maupun pasar lokal Syari' Al-Azhar. Catatan bahan pengganti khas Mesir tersebut kini mulai dikumpulkan agar mahasiswa angkatan baru tidak kesulitan memasak hidangan rumah sendiri.`,
    section: "kabar",
    rubric: "report",
    cover_image_url: "/images/info-cairo-nile.jpg",
    cover_caption:
      "Pemandangan senja kota Kairo di kawasan bersejarah tempat mayoritas warga bermukim.",
    author_id: "33333333-3333-4333-8333-333333333333",
    author_display_name: "Hafizh Rizqullah",
    author_affiliation: "Koresponden Wilayah Darrasah",
    reading_time_minutes: 4,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-11-06T11:00:00.000Z",
    created_at: "2026-11-06T10:00:00.000Z",
    updated_at: "2026-11-06T11:00:00.000Z",
  },
  {
    id: "art-004",
    slug: "pelantikan-redaksi-musi-jurnal-periode-2026-2027",
    title:
      "Pelantikan Redaksi Musi Jurnal 2026/2027: Mengawal Jurnalisme Warga di Tanah Kinanah",
    excerpt:
      "Divisi Jurnalistik KEMASS Mesir meresmikan kanal digital terpadu beserta meja kurasi tulisan agar karya tulis mahasiswa Sumatera Selatan lebih terstruktur dan mudah diakses.",
    content: `## Babak Baru Dokumentasi Komunitas

Bertempat di Auditorium Utama Wisma Nusantara, Divisi Jurnalistik KEMASS Mesir meluncurkan platform digital terbaru bernama Musi Jurnal. Platform ini memadukan laporan berita komunitas, esai wacana ilmiah, direktori informasi studi, dan layanan pengaduan warga dalam satu ruang redaksi.

Pemimpin Redaksi menegaskan bahwa setiap anggota yang mengirimkan naskah akan mendapatkan pendampingan penyuntingan sebelum terbit di rubrik resmi maupun diarsipkan dalam katalog Musi Archive.`,
    section: "kabar",
    rubric: "news",
    cover_image_url: "/images/banner-songket-literasi.jpg",
    cover_caption:
      "Meja kerja redaksi dan simbol wastra songket yang menginspirasi identitas visual Musi Jurnal.",
    author_id: "22222222-2222-4222-8222-222222222222",
    author_display_name: "Siti Rahmah Palembang",
    author_affiliation: "Reporter Divisi Jurnalistik KEMASS",
    reading_time_minutes: 3,
    is_featured: false,
    is_breaking: true,
    status: "published",
    published_at: "2026-11-04T15:00:00.000Z",
    created_at: "2026-11-04T14:00:00.000Z",
    updated_at: "2026-11-04T15:00:00.000Z",
  },
  {
    id: "art-005",
    slug: "membaca-kembali-adab-thalib-al-ilmi-dalam-tadzkiratus-sami",
    title:
      "Membaca Kembali Adab Thalib Al-Ilmi dalam Kitab Tadzkiratus Sami' wal Mutakallim",
    excerpt:
      "Refleksi atas nasihat Ibnu Jama'ah mengenai kebersihan niat, adab bermajelis di hadapan masyaikh, dan relevansinya bagi mahasiswa Indonesia di era serba cepat.",
    content: `## Menjaga Niat Sebelum Membalik Halaman Kitab

Di tengah riuhnya jadwal kuliah, catatan diktat digital, dan tuntutan organisasi kemahasiswaan di Kairo, para pelajar kerap menghadapi kelelahan batin yang diam-diam menggerus semangat belajar. Dalam situasi semacam inilah karya klasik Imam Badruddin Ibnu Jama'ah al-Kinani (w. 733 H), *Tadzkiratus Sami' wal Mutakallim fi Adabil 'Alim wal Muta'allim*, kembali terasa mendesak untuk dibaca ulang.

Ibnu Jama'ah membuka pembahasannya tentang etika seorang penuntut ilmu dengan menekankan kejujuran hati dan pembersihan niat sebelum melangkah menuju majelis ilmu:

[arab]أَنْ يُطَهِّرَ قَلْبَهُ مِنْ كُلِّ غِشٍّ وَدَنَسٍ وَغِلٍّ وَحَسَدٍ وَسُوءِ عَقِيدَةٍ وَخُلُقٍ، لِيَصْلُحَ بِذَلِكَ لِقَبُولِ الْعِلْمِ وَحِفْظِهِ وَالِاطِّلَاعِ عَلَى دَقَائِقِ مَعَانِيهِ وَحَقَائِقِ غَوَامِضِهِ[/arab]

### Ilmu sebagai Amanah, Bukan Sekadar Gelar

Pesan utama dalam kutipan *turots* tersebut sangat jernih: kecerdasan logika semata tidak akan mampu menangkap kedalaman makna ilmu apabila wadah batin seorang penuntut ilmu dipenuhi kesombongan atau keinginan pamer.

[arab]وَأَنْ يَقْصِدَ بِتَعَلُّمِهِ وَجْهَ اللَّهِ تَعَالَى وَالْعَمَلَ بِهِ وَإِحْيَاءَ الشَّرِيعَةِ وَتَنْوِيرَ قَلْبِهِ وَتَحْلِيَةَ بَاطِنِهِ[/arab]

### Relevansi Bagi Masisir Sumatera Selatan

Belajar di Mesir adalah kesempatan langka bertemu langsung dengan sanad keilmuan para masyaikh di Masjid Al-Azhar. Dengan merawat adab bermajelis, menghormati waktu belajar, dan menulis ulang faedah majelis secara tertib, seorang mahasiswa bukan hanya lulus ujian, melainkan pulang membawa keteladanan ke Bumi Sriwijaya.`,
    section: "wacana",
    rubric: "opinion",
    cover_image_url: "/images/wacana-turots.jpg",
    cover_caption:
      "Naskah turots klasik berjilid kulit merah marun di meja kajian ilmiah mahasiswa.",
    author_id: "11111111-1111-4111-8111-111111111111",
    author_display_name: "Ust. Ahmad Fauzan, Lc.",
    author_affiliation: "Alumni Fakultas Syariah Wal Qanun Al-Azhar",
    reading_time_minutes: 6,
    is_featured: true,
    is_breaking: false,
    status: "published",
    published_at: "2026-11-08T07:00:00.000Z",
    created_at: "2026-11-08T06:00:00.000Z",
    updated_at: "2026-11-08T07:00:00.000Z",
  },
  {
    id: "art-006",
    slug: "secangkir-syai-bil-nana-di-sudut-khan-el-khalili-catatan-dari-musi",
    title:
      "Secangkir Syai bil Na'na' di Sudut Khan El-Khalili: Catatan Rindu dari Tepian Musi",
    excerpt:
      "Esai naratif tentang bagaimana aroma daun mint dan senja Kairo mempertemukan kenangan Sungai Musi dengan perjalanan intelektual mahasiswa perantauan.",
    content: `## Pertemuan Dua Sungai dalam Ingatan

Ada satu waktu di Kairo ketika langit berubah tembaga dan suara azan bersahutan dari ratusan menara batu kapur. Di sudut kedai teh kecil dekat Khan El-Khalili, gelas-gelas kaca berisi teh panas dan tangkai daun mint segar diletakkan di atas nampan kuningan.

Bagi anak muda yang tumbuh besar di tepian Sungai Musi, Sungai Nil pada jam-jam seperti itu sering kali bekerja seperti cermin. Lebar airnya yang tenang, perahu kayu yang melintas perlahan, serta percakapan hangat tentang kampung halaman selalu menemukan jalannya sendiri.

### Merantau untuk Mengenal Diri

Merantau ke Mesir mengajarkan kesabaran dalam bentuk yang paling konkret: beradaptasi dengan bahasa amiyah di pasar tradisional, menyusun anggaran bulanan dengan cermat, dan menata harapan keluarga yang dititipkan dari Palembang, Prabumulih, hingga Lubuklinggau.`,
    section: "wacana",
    rubric: "feature",
    cover_image_url: "/images/info-cairo-nile.jpg",
    cover_caption:
      "Lanskap senja Kairo yang tenang di tepian Nil menjelang malam.",
    author_id: "22222222-2222-4222-8222-222222222222",
    author_display_name: "Siti Rahmah Palembang",
    author_affiliation: "Mahasiswi Fakultas Ushuluddin Al-Azhar",
    reading_time_minutes: 5,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-11-07T10:00:00.000Z",
    created_at: "2026-11-07T09:00:00.000Z",
    updated_at: "2026-11-07T10:00:00.000Z",
  },
  {
    id: "art-007",
    slug: "jejak-ulama-palembang-dalam-khazanah-riwaq-jawi-al-azhar",
    title:
      "Jejak Ulama Palembang dan Rantai Keilmuan Nusantara di Khazanah Riwaq Jawi Al-Azhar",
    excerpt:
      "Menelusuri kembali kontribusi Syekh Abdus Shamad al-Palimbani dan jaringan kitab jawi yang menjembatani tradisi intelektual Mesir dan Sumatera Selatan.",
    content: `## Jembatan Intelektual Abad ke-18

Nama Palembang bukan nama asing dalam sejarah jaringan ulama Nusantara di Timur Tengah. Sejak abad kedelapan belas, karya-karya Syekh Abdus Shamad al-Palimbani seperti *Siyarus Salikin* dan *Hidayatus Salikin* menjadi pegangan utama transmisi tasawuf sunni dari Haramain dan Al-Azhar ke Nusantara.

[arab]وَالْعُلَمَاءُ وَرَثَةُ الْأَنْبِيَاءِ، إِنَّ الْأَنْبِيَاءَ لَمْ يُوَرِّثُوا دِينَارًا وَلَا دِرْهَمًا إِنَّمَا وَرَّثُوا الْعِلْمَ[/arab]

### Menggali Kembali Warisan Literasi

Mahasiswa asal Sumatera Selatan hari ini memiliki tanggung jawab historis untuk melanjutkan tradisi penulisan, penerjemahan, dan riset naskah agar rantai keilmuan tersebut tidak terputus di generasi kita.`,
    section: "wacana",
    rubric: "feature",
    cover_image_url: "/images/wacana-turots.jpg",
    cover_caption:
      "Koleksi kitab klasik rujukan mahasiswa di ruang studi riwaq.",
    author_id: "33333333-3333-4333-8333-333333333333",
    author_display_name: "Hafizh Rizqullah",
    author_affiliation: "Peneliti Muda Kajian Turots KEMASS",
    reading_time_minutes: 5,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-11-05T13:20:00.000Z",
    created_at: "2026-11-05T12:00:00.000Z",
    updated_at: "2026-11-05T13:20:00.000Z",
  },
  {
    id: "art-008",
    slug: "jurnalisme-komunitas-dan-pentingnya-arsip-sejarah-pelajar",
    title:
      "Jurnalisme Komunitas: Mengapa Arsip Kisah Pelajar di Perantauan Tidak Boleh Hilang",
    excerpt:
      "Media mahasiswa bukan sekadar papan pengumuman kegiatan, melainkan catatan sejarah sosial yang menjaga memori kolektif lintas generasi.",
    content: `## Melampaui Sekadar Dokumentasi Acara

Sering kali laporan kegiatan organisasi mahasiswa hanya berhenti pada foto seremonial dan daftar susunan acara. Padahal, di balik setiap kepengurusan terdapat pergulatan ekonomi, dinamika adaptasi bahasa, hingga pencapaian akademik yang berharga bagi adik kelas sepuluh tahun mendatang.

Melalui kanal Musi Archive yang terintegrasi dengan portal Musi Jurnal, setiap liputan berita dan opini warga disimpan sebagai rekaman utuh perjalanan keluarga besar Sumatera Selatan di Mesir.`,
    section: "wacana",
    rubric: "opinion",
    cover_image_url: "/images/report-cairo-study.jpg",
    cover_caption:
      "Diskusi penyuntingan naskah oleh tim kurasi jurnalistik.",
    author_id: "11111111-1111-4111-8111-111111111111",
    author_display_name: "M. Alfarizi Pratama",
    author_affiliation: "Pemimpin Redaksi Musi Jurnal",
    reading_time_minutes: 4,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-11-03T08:40:00.000Z",
    created_at: "2026-11-03T07:00:00.000Z",
    updated_at: "2026-11-03T08:40:00.000Z",
  },
  {
    id: "art-009",
    slug: "panduan-seleksi-beasiswa-pemprov-sumsel-dan-baznas-2026",
    title:
      "Panduan Seleksi Beasiswa Pemprov Sumsel & Baznas untuk Mahasiswa Al-Azhar 2026",
    excerpt:
      "Rincian dokumen persyaratan, jadwal pengumpulan transkrip nilai (bayan darajat), serta tips wawancara seleksi bantuan pendidikan daerah.",
    content: `## Ringkasan Persyaratan Administrasi

Program dukungan biaya studi bagi putra-putri daerah Sumatera Selatan yang sedang menempuh jenjang S1 maupun S2 di Universitas Al-Azhar kembali dibuka untuk periode anggaran tahun ini.

### Dokumen Wajib yang Harus Disiapkan

1. Surat keterangan aktif kuliah (*Ifadah*) resmi dari fakultas dan terjemahan tersumpah.
2. Transkrip nilai tahun terakhir (*Bayan Darajat*) dengan predikat minimal *Jayyid*.
3. Kartu Tanda Penduduk Sumatera Selatan dan Kartu Keluarga terbaru.
4. Surat rekomendasi resmi dari Pengurus KEMASS Mesir yang telah diverifikasi.`,
    section: "info",
    rubric: "beasiswa",
    cover_image_url: "/images/hero-al-azhar.jpg",
    cover_caption:
      "Informasi resmi beasiswa studi bagi warga Sumatera Selatan di Kairo.",
    author_id: "22222222-2222-4222-8222-222222222222",
    author_display_name: "Divisi Pendidikan KEMASS",
    author_affiliation: "KEMASS Mesir",
    reading_time_minutes: 4,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-11-08T10:00:00.000Z",
    created_at: "2026-11-08T09:00:00.000Z",
    updated_at: "2026-11-08T10:00:00.000Z",
  },
  {
    id: "art-010",
    slug: "pekan-karya-tulis-ilmiah-turots-dan-esai-kemass-cup-2026",
    title:
      "Pekan Karya Tulis Ilmiah Turots & Esai Kebangsaan KEMASS Cup 2026",
    excerpt:
      "Kompetisi penulisan ilmiah berbahasa Arab dan Indonesia terbuka bagi seluruh Masisir dengan total hadiah pembinaan literasi dan penerbitan antologi.",
    content: `## Kategori Lomba yang Dipertandingkan

Dalam rangka menyemarakkan Festival Keilmuan Sumatera Selatan di Mesir, panitia membuka tiga cabang perlombaan utama:

1. **Musabaqah Qira'atul Kutub (MQK)** cabang Fiqh Syafi'i dan Tafsir.
2. **Lomba Esai Gagasan Kebangsaan** berbahasa Indonesia (1.200 hingga 1.800 kata).
3. **Karya Tulis Ilmiah Berbahasa Arab Fusha** mengenai moderasi beragama (*Wasathiyyah Al-Azhar*).

Batas pengumpulan karya final jatuh pada 25 November 2026 melalui sekretariat panitia atau unggahan portal resmi.`,
    section: "info",
    rubric: "lomba",
    cover_image_url: "/images/report-cairo-study.jpg",
    cover_caption:
      "Poster dan ketentuan kompetisi ilmiah tahunan warga KEMASS Mesir.",
    author_id: "33333333-3333-4333-8333-333333333333",
    author_display_name: "Panitia Festival Keilmuan",
    author_affiliation: "KEMASS Mesir",
    reading_time_minutes: 3,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-11-07T08:00:00.000Z",
    created_at: "2026-11-07T07:00:00.000Z",
    updated_at: "2026-11-07T08:00:00.000Z",
  },
  {
    id: "art-011",
    slug: "alur-lengkap-penyusunan-muadalah-dan-registrasi-fakultas-al-azhar",
    title:
      "Alur Lengkap Pengurusan Mu'adalah, Tasdiq Ijazah, dan Daftar Ulang Fakultas Al-Azhar",
    excerpt:
      "Panduan langkah demi langkah mulai dari legalisir KBRI Kairo, kantor Syuun Ta'lim Bu'uts, hingga pencetakan karneh mahasiswa aktif.",
    content: `## Tahapan Administrasi Akademik

Setiap mahasiswa baru maupun mahasiswa pindahan yang mengurus penyetaraan ijazah (*Mu'adalah*) wajib memastikan urutan stempel legalisasi tidak terlewat.

[arab]إِدَارَةُ الْبُعُوثِ الْإِسْلَامِيَّةِ — مَكْتَبُ شُؤُونِ الطُّلَّابِ الْوَافِدِينَ[/arab]

### Urutan Loket yang Harus Dikunjungi

1. Legalisasi terjemahan ijazah dan akta kelahiran di KBRI Kairo (Zamalek).
2. Verifikasi berkas di Kantor Urusan Mahasiswa Asing (*Markaz Tatwir Ta'lim at-Thullab al-Wafidin*) di kawasan Nasr City.
3. Penyerahan surat pengantar jurusan (*Tarsyih*) ke bagian kemahasiswaan fakultas masing-masing (Syariah, Ushuluddin, atau Lughah Arabiyah) di Madinat Nasr maupun Darrasah.`,
    section: "info",
    rubric: "akademik",
    cover_image_url: "/images/wacana-turots.jpg",
    cover_caption:
      "Panduan administrasi fakultas dan pusat layanan mahasiswa asing Al-Azhar.",
    author_id: "11111111-1111-4111-8111-111111111111",
    author_display_name: "Tim Akademik KEMASS",
    author_affiliation: "KEMASS Mesir",
    reading_time_minutes: 5,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-11-05T09:00:00.000Z",
    created_at: "2026-11-05T08:00:00.000Z",
    updated_at: "2026-11-05T09:00:00.000Z",
  },
  {
    id: "art-012",
    slug: "panduan-hidup-masisir-kairo-transportasi-hunian-dan-nomor-darurat",
    title:
      "Panduan Hidup Masisir di Kairo: Peta Transportasi, Sewa Apartemen, & Kontak Darurat",
    excerpt:
      "Bekal praktis bagi warga baru KEMASS mengenai jalur Metro Line 3, rute bus Mwasalat Misr menuju Darrasah, dan etika kontrak sewa sakan.",
    content: `## Mobilitas Harian di Kairo

Berpindah antar distrik mahasiswa seperti Hay Asyir, Tabah, dan kampus Darrasah menjadi jauh lebih hemat apabila memahami jalur transportasi umum resmi.

### Jalur Utama yang Sering Digunakan

1. **Metro Kairo Line 3 (Adly Mansour – Kit Kat):** Menghubungkan kawasan Abbasiyah dan Ataba yang dekat dengan jalan menuju Masjid Al-Azhar.
2. **Bus Mwasalat Misr (M5 & M6):** Bus ber-AC dengan tarif tetap menuju kawasan Madinat Nasr, Ramses, dan Tahrir.

### Tips Kontrak Sewa Apartemen (Sakan)

Pastikan setiap penyewaan kamar atau apartemen dilengkapi perjanjian tertulis (*Aqd Ijar*) yang mencantumkan nominal uang jaminan (*Ta'min*), tagihan listrik prabayar (*Kahraba*), serta batas waktu masa sewa agar terhindar dari sengketa dengan pemilik gedung (*Bawwab* atau *Shahibul Bait*).`,
    section: "info",
    rubric: "panduan",
    cover_image_url: "/images/info-cairo-nile.jpg",
    cover_caption:
      "Peta mobilitas harian dan panduan tinggal di ibu kota Kairo.",
    author_id: "22222222-2222-4222-8222-222222222222",
    author_display_name: "Tim Advokasi KEMASS",
    author_affiliation: "KEMASS Mesir",
    reading_time_minutes: 4,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-11-04T07:30:00.000Z",
    created_at: "2026-11-04T06:30:00.000Z",
    updated_at: "2026-11-04T07:30:00.000Z",
  },
];

export const DUMMY_COMMENTS: Comment[] = [
  {
    id: "com-001",
    article_id: "art-001",
    author_name: "M. Ridho Al-Farabi",
    affiliation_tag: "Ushuluddin Tk. 3 — Hay Asyir",
    content:
      "Liputan yang sangat jernih! Semoga posko verifikasi berkas ini juga menjangkau teman-teman yang tinggal di kawasan Zahro.",
    is_approved: true,
    created_at: "2026-11-09T11:20:00.000Z",
  },
  {
    id: "com-002",
    article_id: "art-001",
    author_name: "Aisyah Nabila",
    affiliation_tag: "Putri KEMASS — Nasr City",
    content:
      "Terima kasih tim Musi Jurnal sudah merangkum poin-poin konsolidasi dengan rapi. Sangat membantu untuk dibaca ulang.",
    is_approved: true,
    created_at: "2026-11-09T13:05:00.000Z",
  },
  {
    id: "com-003",
    article_id: "art-005",
    author_name: "Zaki Mubarak",
    affiliation_tag: "Syariah Islamiyah — Darrasah",
    content:
      "Tampilan teks Arab turots-nya sangat nyaman dibaca di layar. Kutipan Tadzkiratus Sami' ini tepat sekali sebagai pengingat jelang imtihan.",
    is_approved: true,
    created_at: "2026-11-08T16:40:00.000Z",
  },
  {
    id: "com-004",
    article_id: "art-005",
    author_name: "Nadia Rahma",
    affiliation_tag: "Alumni Palembang",
    content: "MasyaAllah, teruskan kajian kitab klasik seperti ini.",
    is_approved: false,
    created_at: "2026-11-09T18:10:00.000Z",
  },
];

export const DUMMY_SUBMISSIONS: Submission[] = [
  {
    id: "sub-001",
    sender_name: "Ahmad Zulfikar",
    whatsapp_number: "+201098765432",
    target_rubric: "opinion",
    title: "Urgensi Literasi Keuangan Syariah Bagi Mahasiswa Indonesia di Kairo",
    content_text:
      "Mahasiswa perantauan perlu memahami manajemen kurs pound Mesir dan perencanaan dana darurat agar studi di Al-Azhar berjalan tenang tanpa tekanan finansial.",
    file_path: null,
    file_name: "literasi-keuangan-masisir.docx",
    status: "pending",
    curator_notes: null,
    converted_article_id: null,
    created_at: "2026-11-09T10:00:00.000Z",
    updated_at: "2026-11-09T10:00:00.000Z",
  },
  {
    id: "sub-002",
    sender_name: "Fatimah Azzahra",
    whatsapp_number: "+6281271112233",
    target_rubric: "feature",
    title: "Catatan Harian Dari Perpustakaan Markaz Syekh Zayed",
    content_text:
      "Menyusuri lorong tenang pusat bahasa Arab sebelum kelas muhadatsah dimulai membawa pengalaman belajar yang tak tergantikan.",
    file_path: null,
    file_name: "catatan-markaz-zayed.pdf",
    status: "reviewing",
    curator_notes: "Naskah bagus, perlu penajaman paragraf pembuka.",
    converted_article_id: null,
    created_at: "2026-11-07T14:20:00.000Z",
    updated_at: "2026-11-08T09:15:00.000Z",
  },
];

export const DUMMY_COMPLAINTS: Complaint[] = [
  {
    id: "cmp-001",
    ticket_number: "MJ-ADU-20261108-7K2M",
    category: "Keimigrasian & Visa",
    urgency: "emergency",
    description:
      "Paspor dan berkas perpanjangan iqamah tertahan lebih dari tiga minggu tanpa kejelasan jadwal sidik jari di Mogamma Baru. Mohon pendampingan tim advokasi secepatnya karena izin tinggal hampir habis.",
    proof_path: null,
    is_anonymous: false,
    reporter_name: "Bagus Prakoso",
    reporter_contact: "+201122334455",
    status: "investigating",
    investigation_notes:
      "Tim Advokasi sudah menghubungi bagian konsuler dan menjadwalkan pendampingan Senin pagi.",
    created_at: "2026-11-08T11:30:00.000Z",
    updated_at: "2026-11-09T08:00:00.000Z",
  },
  {
    id: "cmp-002",
    ticket_number: "MJ-ADU-20261109-4P9X",
    category: "Hunian & Asrama",
    urgency: "medium",
    description:
      "Pemilik bangunan di blok 7 memotong uang deposit (ta'min) secara sepihak tanpa daftar kerusakan yang jelas saat serah terima kunci.",
    proof_path: null,
    is_anonymous: true,
    reporter_name: null,
    reporter_contact: null,
    status: "open",
    investigation_notes: null,
    created_at: "2026-11-09T16:45:00.000Z",
    updated_at: "2026-11-09T16:45:00.000Z",
  },
];

export interface DummyReactionRecord {
  article_id: string;
  reaction_type: ArticleReactionType;
  client_fingerprint: string;
}

export const DUMMY_REACTIONS: DummyReactionRecord[] = [
  { article_id: "art-001", reaction_type: "proud", client_fingerprint: "seed-1" },
  { article_id: "art-001", reaction_type: "proud", client_fingerprint: "seed-2" },
  { article_id: "art-001", reaction_type: "insightful", client_fingerprint: "seed-3" },
  { article_id: "art-001", reaction_type: "love", client_fingerprint: "seed-4" },
  { article_id: "art-005", reaction_type: "insightful", client_fingerprint: "seed-5" },
  { article_id: "art-005", reaction_type: "insightful", client_fingerprint: "seed-6" },
  { article_id: "art-005", reaction_type: "love", client_fingerprint: "seed-7" },
  { article_id: "art-009", reaction_type: "insightful", client_fingerprint: "seed-8" },
  { article_id: "art-009", reaction_type: "proud", client_fingerprint: "seed-9" },
];
