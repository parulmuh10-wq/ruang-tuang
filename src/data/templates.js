// Nomor WhatsApp admin tertaut (format internasional 628...).
export const WHATSAPP_ADMIN_NUMBER = '6283172383537'
export const PROMO_DEMO_CODE = 'TERTAUT'
export const PROMO_DEMO_DISCOUNT = 10000

export const CATEGORIES = ['Anniversary', 'Wedding', 'Ulang Tahun', 'Wisuda', 'Confess', 'Apresiasi']

export const MOOD_THEMES = [
  {
    id: 'rose-gold-maroon',
    name: 'Rose Gold Marun',
    swatch: '#F2A2A2',
    surface: '#240A13',
    accent: '#F2A2A2',
    accentSoft: '#F7C5B8',
    text: '#FFF7F5',
    muted: '#E2C6CC',
    cardBg: 'rgba(78, 22, 44, 0.48)',
    border: 'rgba(242, 162, 162, 0.34)',
    isLight: false,
    glow: 'radial-gradient(70% 60% at 85% 12%, rgba(125, 41, 72, 0.72), transparent 72%), radial-gradient(50% 50% at 12% 88%, rgba(78, 22, 44, 0.55), transparent 72%)',
  },
  {
    id: 'sunset-ember',
    name: 'Sunset Ember',
    swatch: '#FF6B2B',
    surface: '#120D0A',
    accent: '#FF6B2B',
    accentSoft: '#FF9B66',
    text: '#FFF8F3',
    muted: '#C9B2A4',
    cardBg: 'rgba(255, 255, 255, 0.06)',
    border: 'rgba(255, 138, 76, 0.28)',
    isLight: false,
    glow: 'radial-gradient(65% 55% at 80% 10%, rgba(255, 107, 43, 0.42), transparent 72%), radial-gradient(50% 50% at 10% 90%, rgba(201, 68, 18, 0.28), transparent 70%)',
  },
  {
    id: 'ivory-paper',
    name: 'Ivory Editorial',
    swatch: '#F6F1EA',
    surface: '#F6F1EA',
    accent: '#B84010',
    accentSoft: '#9C340B',
    text: '#161311',
    muted: '#5E534B',
    cardBg: 'rgba(255, 255, 255, 0.72)',
    border: 'rgba(22, 19, 17, 0.14)',
    isLight: true,
    glow: 'radial-gradient(65% 60% at 85% 15%, rgba(255, 140, 66, 0.18), transparent 70%), radial-gradient(50% 50% at 12% 85%, rgba(201, 74, 22, 0.12), transparent 70%)',
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidian Gold',
    swatch: '#D4A85A',
    surface: '#0C0C0C',
    accent: '#E2B665',
    accentSoft: '#F1D08D',
    text: '#F7F3EB',
    muted: '#B8B0A2',
    cardBg: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(226, 182, 101, 0.28)',
    isLight: false,
    glow: 'radial-gradient(60% 55% at 75% 12%, rgba(226, 182, 101, 0.26), transparent 70%), radial-gradient(55% 45% at 15% 88%, rgba(120, 88, 32, 0.22), transparent 72%)',
  },
  {
    id: 'midnight-rose',
    name: 'Midnight Rose',
    swatch: '#E26D7A',
    surface: '#140C10',
    accent: '#EE7B87',
    accentSoft: '#F7AAB2',
    text: '#FFF4F6',
    muted: '#CBAAB1',
    cardBg: 'rgba(255, 255, 255, 0.06)',
    border: 'rgba(238, 123, 135, 0.26)',
    isLight: false,
    glow: 'radial-gradient(62% 58% at 82% 14%, rgba(226, 109, 122, 0.34), transparent 72%), radial-gradient(48% 48% at 14% 88%, rgba(140, 44, 62, 0.28), transparent 70%)',
  },
  {
    id: 'amber-cinema',
    name: 'Amber Cinema',
    swatch: '#FF8C42',
    surface: '#17110C',
    accent: '#FF984F',
    accentSoft: '#FFC08A',
    text: '#FFF6EC',
    muted: '#C8B4A0',
    cardBg: 'rgba(255, 232, 208, 0.06)',
    border: 'rgba(255, 152, 79, 0.26)',
    isLight: false,
    glow: 'radial-gradient(70% 60% at 50% 0%, rgba(255, 140, 66, 0.32), transparent 70%), radial-gradient(50% 45% at 85% 92%, rgba(180, 92, 34, 0.24), transparent 70%)',
  },
  {
    id: 'sage-quiet',
    name: 'Sage Quiet',
    swatch: '#8BA894',
    surface: '#0E1411',
    accent: '#9CC0A7',
    accentSoft: '#BDD8C4',
    text: '#F2F7F3',
    muted: '#A6BAA9',
    cardBg: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(156, 192, 167, 0.26)',
    isLight: false,
    glow: 'radial-gradient(62% 55% at 78% 15%, rgba(139, 168, 148, 0.28), transparent 72%), radial-gradient(50% 50% at 15% 88%, rgba(62, 92, 74, 0.28), transparent 72%)',
  },
  {
    id: 'spotify-dark',
    name: 'Spotify Green',
    swatch: '#1DB954',
    surface: '#121212',
    accent: '#1DB954',
    accentSoft: '#6EE294',
    text: '#FFFFFF',
    muted: '#B3B3B3',
    cardBg: 'rgba(255, 255, 255, 0.07)',
    border: 'rgba(255, 255, 255, 0.12)',
    isLight: false,
    glow: 'radial-gradient(68% 58% at 50% 0%, rgba(29, 185, 84, 0.34), transparent 72%), radial-gradient(50% 45% at 88% 95%, rgba(18, 92, 46, 0.24), transparent 70%)',
  },
]

export const MUSIC_TRACKS = [
  {
    id: 'custom',
    name: 'Upload MP3 / Audio Sendiri',
    mood: 'Upload file MP3/M4A/WAV langsung',
    bpm: 0,
    durationLabel: 'Upload Langsung',
  },
]

export const TEMPLATES = [
  {
    id: 'our-soundtrack-spotify',
    name: 'Gaya Spotify Wrapped',
    shortName: 'Spotify Wrapped',
    category: 'Anniversary',
    onlyCategories: ['Anniversary'],
    surface: 'dark',
    layout: 'spotify',
    price: 15000,
    tag: 'Khusus Anniversary · 6 Slide Story',
    summary:
      'Khusus momen Anniversary: pengalaman story interaktif ala Spotify Wrapped — hitung hari jadian, Soundtrack & lirik, Top 4 momen & foto, Audio Aura, klaim Voucher Kencan, plus Kartu Balasan.',
    image: './images/tpl-anniversary.jpg',
    defaults: {
      sender: 'Raka',
      recipient: 'Nadia',
      title: 'Ucapan Utama',
      date: '2025-02-14',
      dateLabel: '2026',
      coverNote:
        'Pasang earphone, tekan Putar Soundtrack, dan jelajahi 4 track pesan serta voucher spesial buat kamu.',
      closingQuote: 'Kalau hidup adalah playlist, kamu adalah lagu yang selalu ku-repeat.',
      photoCaption: 'Our Story — Playlist Khusus',
      message:
        'Sejak pertama kali kita ngobrol sampai larut malam\nEntah kenapa semua lagu pelan mendadak terasa pas\nKamu hadir tanpa suara berisik\nTapi mengubah suasana hari yang paling ramai\nTerima kasih sudah selalu pulang ke sisiku\nPutar ulang terus ya, sampai tua nanti.',
      themeId: 'spotify-dark',
      musicId: 'custom',
      customMusicName: '',
      photoUrl: './images/tpl-anniversary.jpg',
      extra: {
        artistName: '',
        albumLabel: '',
        playlistTitle: 'Our Story',
        playlistDesc:
          'Empat track kecil berisi cerita, terima kasih, dan hal-hal sederhana yang paling aku jaga tentang kita.',
        sinceDate: '2025-02-14',
        whatsappNumber: '',
        topMood: 'Tenang & Nyaman',
        topActivity: 'Ngobrol Random Tengah Malam',
        introEyebrow: 'Special Wrapped • 2026',
        introTitle: 'Happy Anniversary',
        introSubtitle: 'Sudah siap lihat Wrapped & playlist spesial kita?',
        tracks: [
          {
            id: 't1',
            title: 'Ucapan Utama',
            durationSec: 48,
            cover: './images/tpl-anniversary.jpg',
            musicId: 'custom',
            ambientFrom: '#1d523d',
            ambientMid: '#132920',
            lyricsBg: '#1b5e43',
            lyrics:
              'Selamat merayakan hari spesial kita lagi\nSejak pertama kali kita ngobrol sampai larut malam\nSemua lagu pelan mendadak terasa paling pas\nKamu hadir tanpa suara yang berisik\nTapi mengubah suasana hari yang paling ramai\nTerima kasih sudah selalu menjadi rumahku\nPutar ulang terus cerita ini, sampai tua nanti.',
          },
          {
            id: 't2',
            title: 'Hal-Hal Kecil yang Aku Suka',
            durationSec: 52,
            cover: './images/tpl-apresiasi.jpg',
            musicId: 'custom',
            ambientFrom: '#243b6b',
            ambientMid: '#141d31',
            lyricsBg: '#27447c',
            lyrics:
              'Caramu tertawa kecil pas dengar lelucon garing\nCaramu selalu inget pesan minuman kesukaanku\nObrolan random tentang rencana liburan impian\nPesan singkat "hati-hati di jalan" tiap sore\nTatapan hangat saat dunia lagi terlalu sibuk\nSemua hal sederhana itu yang bikin aku jatuh cinta lagi\nBerkali-kali, pada orang yang sama.',
          },
          {
            id: 't3',
            title: 'Terima Kasih Sudah Bertahan',
            durationSec: 50,
            cover: './images/tpl-confess.jpg',
            musicId: 'custom',
            ambientFrom: '#694121',
            ambientMid: '#2b1c11',
            lyricsBg: '#7d4c23',
            lyrics:
              'Maaf kalau aku kadang masih sulit dimengerti\nAtau terlalu diam saat kepala lagi penuh pikiran\nTerima kasih sudah memilih duduk di sebelahku\nTidak pernah lelah mendengarkan cerita berulangku\nTerima kasih sudah ikut merayakan kemenangan kecilku\nDan menggenggam erat saat hari sedang mendung\nKamu adalah anugerah yang paling aku syukuri.',
          },
          {
            id: 't4',
            title: 'Harapan Kita ke Depan',
            durationSec: 54,
            cover: './images/hero-envelope.jpg',
            musicId: 'custom',
            ambientFrom: '#5b294c',
            ambientMid: '#261422',
            lyricsBg: '#6d305b',
            lyrics:
              'Semoga kita selalu diberi sehat dan hati yang lapang\nBiar makin banyak kota baru yang bisa kita datangi\nMakin banyak kedai kopi yang jadi saksi obrolan panjang\nSemoga impian besarmu satu per satu terwujud\nDan aku tetap ada di barisan paling depan buat mendukung\nJangan pernah bosan bertumbuh bersamaku ya\nBab-bab terbaik kita masih menunggu di depan.',
          },
        ],
        vouchers: [
          {
            id: 'v1',
            tag: 'Sweet Treat',
            title: 'Traktir Kopi / Matcha',
            desc: 'Berlaku kapan saja saat kamu butuh teman ngobrol atau mood booster sore.',
          },
          {
            id: 'v2',
            tag: 'Cozy Night',
            title: 'Movie Night Bebas Pilih',
            desc: 'Kamu pegang remote penuh, bebas pilih film tanpa protes + cemilan lengkap.',
          },
          {
            id: 'v3',
            tag: 'Quality Time',
            title: 'Jalan Sore & Makan Bebas Pilih',
            desc: 'Tunjuk satu tempat makan atau rute sore favoritmu, kita berangkat bareng.',
          },
        ],
      },
    },
  },
  {
    id: 'surat-elegan',
    name: 'Gaya Surat & Undangan Elegan',
    shortName: 'Surat Elegan',
    category: 'Semua Momen',
    surface: 'light',
    layout: 'editorial',
    price: 15000,
    tag: 'Klasik · Wedding & Formal',
    summary:
      'Kartu ucapan berbingkai editorial dengan sampul pembuka interaktif, tipografi serif mewah, foto utama, dan lagu MP3 latar.',
    image: './images/tpl-wedding.jpg',
    defaults: {
      sender: 'Keluarga & Sahabat',
      recipient: 'Raka & Nadia',
      title: 'Selamat Menempuh Hidup Baru',
      date: '2026-12-24',
      dateLabel: 'Wedding & Doa Hangat',
      coverNote: 'Ada sepucuk surat doa & ucapan hangat yang dikirim khusus untuk hari bahagiamu.',
      closingQuote: 'Semoga cinta, tawa, dan keberkahan selalu menemani langkah kalian berdua.',
      photoCaption: 'Bab Baru yang Indah Dimulai',
      message:
        'Selamat menempuh hidup baru.\n\nSemoga pernikahan ini menjadi awal perjalanan yang tenang, saling menguatkan dalam setiap musim, dan dipenuhi tawa kecil di meja makan setiap pagi.\n\nTerima kasih sudah mengundang kami untuk menjadi saksi kebahagiaan kalian hari ini.',
      themeId: 'obsidian-gold',
      musicId: 'custom',
      customMusicName: '',
      photoUrl: './images/tpl-wedding.jpg',
    },
  },
  {
    id: 'memory-scrapbook',
    name: 'Gaya Scrapbook Polaroid',
    shortName: 'Scrapbook',
    category: 'Semua Momen',
    surface: 'cream',
    layout: 'scrapbook',
    price: 15000,
    tag: 'Hangat · Polaroid & Notes',
    summary:
      'Nuansa buku catatan kotak-kotak hangat lengkap dengan bingkai Polaroid berselotip, sticky note kutipan, dan pemutar musik MP3.',
    image: './images/tpl-confess.jpg',
    defaults: {
      sender: 'Aku',
      recipient: 'Kamu',
      title: 'Catatan Kecil Untukmu',
      date: '2026-12-24',
      dateLabel: 'Memory Scrapbook',
      coverNote: 'Buka lembaran scrapbook kecil ini sambil memutar lagu favoritmu.',
      closingQuote: 'Momen sederhana selalu terasa mahal kalau dijalani bareng kamu.',
      photoCaption: 'Potret yang selalu bikin senyum',
      message:
        'Terima kasih sudah mengisi hari-hari belakangan ini dengan cerita yang hangat.\n\nSemoga catatan kecil dan foto ini jadi pengingat manis kalau ada seseorang yang selalu bersyukur mengenalmu.',
      themeId: 'ivory-paper',
      musicId: 'custom',
      customMusicName: '',
      photoUrl: './images/tpl-confess.jpg',
    },
  },
  {
    id: 'ojol-delivery',
    name: 'Gaya Undangan Diantar Gojek',
    shortName: 'Diantar Gojek',
    category: 'Semua Momen',
    surface: 'light',
    layout: 'ojol',
    price: 15000,
    tag: 'Baru · Cerita Driver Ojol',
    summary:
      'Cerita seru saat undangan atau ucapanmu dititipkan lewat abang driver Gojek—ada notifikasi paket tiba, chat driver kocak, bintang 5, foto bukti pengiriman, musik MP3 & RSVP WhatsApp.',
    image: './images/tpl-wedding.jpg',
    defaults: {
      sender: 'Raka & Nadia',
      recipient: 'Kamu & Partner',
      title: 'Undangan Spesial Untukmu',
      date: '2026-12-24',
      dateLabel: 'Titipan GoSend • Spesial',
      coverNote:
        'Permisi Kak, ini ada titipan amplop penting dari pengirim. Buka paketnya sekarang ya!',
      closingQuote: 'Kehadiran dan doa hangatmu jadi kado paling berharga buat kami.',
      photoCaption: 'Foto Bukti Paket & Undangan Sudah Tiba',
      message:
        'Halo!\n\nKarena saking spesialnya acara ini, undangannya sengaja kami titipin ke Bang Jek biar langsung mendarat ke HP kamu tanpa nyasar.\n\nJangan lupa hadir atau kirim doa terbaikmu lewat tombol konfirmasi di bawah ya!',
      themeId: 'ivory-paper',
      musicId: 'custom',
      customMusicName: '',
      photoUrl: './images/tpl-wedding.jpg',
      extra: {
        driverName: 'Bang Jek',
        driverPlate: 'B 2026 LUV',
        driverChat1:
          'Permisi Kak, saya udah di depan rumah nih 👋 Bawa titipan amplop undangan resmi!',
        driverChat2:
          'Kata pengirimnya wajib banget dibuka sekarang, nggak boleh lupa datang ya Kak 🛵💌',
        deliveryFeeNote: 'Gratis Ongkir · Dibayar Doa',
        eventLocation: 'Sabtu, 24 Des 2026 · Pukul 10.00 WIB',
        whatsappNumber: '',
      },
    },
  },
]

export const OJOL_PRESETS = {
  Anniversary: {
    driverName: 'Bang Jek',
    driverPlate: 'B 1402 LUV',
    driverChat1:
      'Permisi Kak, ada kiriman paket Anniversary & kenangan manis yang barusan nyampe depan pagar! 🛵',
    driverChat2:
      'Kata pengirimnya tolong dibuka pelan-pelan sambil dengerin lagunya, dan kasih bintang 5 ya! 💚',
    deliveryFeeNote: 'Gratis Ongkir · Dibayar Rindu',
    eventLocation: 'Hari Jadi Kita · 2026',
  },
  Wedding: {
    driverName: 'Bang Jek',
    driverPlate: 'B 2026 NKH',
    driverChat1:
      'Permisi Kak, saya udah di depan rumah ya 👋 Bawa titipan UNDANGAN PERNIKAHAN resmi!',
    driverChat2:
      'Kata mempelai jangan lupa datang & doain biar sakinah, mawaddah, warahmah ya Kak 🛵💍',
    deliveryFeeNote: 'Gratis Ongkir · Titipan Mempelai',
    eventLocation: 'Akad & Resepsi · Pukul 10.00 WIB',
  },
  'Ulang Tahun': {
    driverName: 'Bang Jek',
    driverPlate: 'B 0001 HBD',
    driverChat1:
      'Halo Kak! Ada paket kejutan Ulang Tahun nih, barusan langsung saya pickup dari pengirim 🎂🛵',
    driverChat2:
      'Katanya awas senyum-senyum sendiri pas buka paketnya, selamat bertambah usia ya Kak!',
    deliveryFeeNote: 'Gratis Ongkir · Paket Kejutan',
    eventLocation: 'Edisi Spesial Hari Ulang Tahunmu',
  },
  Wisuda: {
    driverName: 'Bang Jek',
    driverPlate: 'B 2026 GRD',
    driverChat1:
      'Selamat siang Kak! Ada paket apresiasi kelulusan nih, mendarat mulus tanpa nyasar 🎓🛵',
    driverChat2:
      'Pengirimnya nitip salam bangga banget sama semua perjuangan Kakak sampai hari ini!',
    deliveryFeeNote: 'Gratis Ongkir · Paket Kebanggaan',
    eventLocation: 'Selebrasi Kelulusan · 2026',
  },
  Confess: {
    driverName: 'Bang Jek',
    driverPlate: 'B 0999 LVU',
    driverChat1:
      'Permisi Kak, saya disuruh antar surat rahasia diam-diam ke halaman Kakak 🤫🛵',
    driverChat2:
      'Pengirimnya grogi kalau ngasih langsung, jadi nitip GoSend Cinta dulu katanya 😅💚',
    deliveryFeeNote: 'Ongkir: 100% Keberanian Pengirim',
    eventLocation: 'Catatan Rahasia Untukmu',
  },
  Apresiasi: {
    driverName: 'Bang Jek',
    driverPlate: 'B 5555 THX',
    driverChat1:
      'Permisi Kak, ada kiriman paket terima kasih & mood booster buat hari ini! 🙌🛵',
    driverChat2:
      'Pengirimnya nitip pesan jangan lupa istirahat & tetap sehat selalu ya Kak!',
    deliveryFeeNote: 'Gratis Ongkir · Salam Hangat',
    eventLocation: 'Apresiasi Spesial · 2026',
  },
}

export const MESSAGE_INSPIRATIONS = {
  Anniversary: [
    {
      title: 'Satu Tahun Lebih Tenang',
      coverNote: 'Ada banyak hal yang berubah setahun ini, tapi rasa syukurku padamu tetap paling besar.',
      message:
        'Sayang,\n\nTerima kasih sudah menjadikan satu tahun terakhir penuh warna yang tidak pernah membosankan. Bersamamu, aku belajar bahwa cinta bukan cuma tentang kejutan besar, melainkan cara kita tetap saling mendengar saat hari terasa berat.\n\nMari terus merawat hal-hal kecil ini — kopi pagi, cerita receh di jalan, dan janji untuk selalu pulang ke satu sama lain.',
      closingQuote: 'Semoga setiap bab berikutnya selalu menulis nama kita berdua.',
    },
    {
      title: 'Masih Kamu, Tetap Kamu',
      coverNote: 'Di antara begitu banyak kemungkinan, aku selalu bersyukur jalan kita bertemu.',
      message:
        'Kalau waktu bisa diputar ulang, aku tetap akan memilih detik pertama kita mulai akrab — lengkap dengan segala canggung dan tawa kecilnya.\n\nTerima kasih sudah bertumbuh bersamaku, menerima kurangku tanpa membuatku merasa kecil, dan selalu percaya pada mimpi-mimpiku bahkan ketika aku sendiri ragu.\n\nSelamat merayakan hari jadi kita. Aku cinta kamu.',
      closingQuote: 'Kamu adalah keputusan terbaik yang paling mudah kujalani.',
    },
  ],
  Wedding: [
    {
      title: 'Selamat Menempuh Hidup Baru',
      coverNote: 'Doa tulus untuk babak pernikahan indah yang baru saja kalian mulai.',
      message:
        'Selamat berbahagia di hari pernikahan kalian!\n\nSemoga rumah tangga yang baru dimulai ini selalu dipenuhi ketenangan, saling pengertian saat badai datang, dan tawa hangat setiap hari.\n\nSelamat berjalan bersama menua dengan penuh cinta dan keberkahan.',
      closingQuote: 'Dua hati, satu tujuan, dan doa baik yang selalu menyertai kalian.',
    },
    {
      title: 'Happy Wedding Day, Sahabat!',
      coverNote: 'Dari teman-teman dekat yang paling bangga melihat kalian sampai di pelaminan.',
      message:
        'Akhirnya hari yang ditunggu tiba juga!\n\nSemoga kalian selalu jadi partner terbaik untuk satu sama lain — tetap seru seperti masa pacaran, tapi makin dewasa menghadapi hari-hari ke depan.\n\nBahagia terus untuk kalian berdua!',
      closingQuote: 'Semoga langgeng sampai akhir hayat.',
    },
  ],
  'Ulang Tahun': [
    {
      title: 'Rayakan Dirimu Hari Ini',
      coverNote: 'Satu tahun lagi berhasil kamu lalui dengan sangat baik. Hari ini giliranmu dirayakan.',
      message:
        'Selamat ulang tahun!\n\nAku berharap tahun barumu membawa tidur yang nyenyak, rezeki yang lapang, tawa yang tulus, dan orang-orang baik yang selalu menjaga energimu.\n\nTerima kasih sudah terus berjalan meski ada hari-hari yang tidak mudah. Aku selalu ada di barisan paling depan untuk mendoakan setiap mimpimu.',
      closingQuote: 'Semoga semesta selalu berpihak pada langkahmu.',
    },
    {
      title: 'Bab Baru yang Lebih Cerah',
      coverNote: 'Bukan cuma bertambah usia, tapi juga bertambah cerita indah yang menunggu di depan.',
      message:
        'Hari ini dunia ikut merayakan kehadiranmu.\n\nTetaplah jadi sosok yang hangat, lucu, dan apa adanya seperti yang kukenal. Kalau nanti ada rencana yang belum berjalan mulus, ingat saja: semua hal terbaik memang butuh waktunya sendiri.\n\nSelamat berbahagia, hari ini dan sepanjang tahun ke depan.',
      closingQuote: 'Terus bersinar dengan caramu sendiri.',
    },
  ],
  Confess: [
    {
      title: 'Boleh Aku Jujur Sebentar?',
      coverNote: 'Ini cuma satu pesan kecil yang sudah lama kutulis ulang di kepala.',
      message:
        'Aku tidak pandai merangkai kalimat romantis, jadi biar kutulis apa adanya saja.\n\nEntah sejak kapan, hal paling sederhana jadi terasa istimewa setiap kali ada kamu di dalamnya. Kamu bikin aku ingin mendengarkan lebih lama dan tertawa lebih lepas.\n\nAku suka kamu — bukan cuma sebatas kagum sesaat, tapi benar-benar ingin mengenalmu lebih dekat. Kalau kamu merasa hal yang sama, boleh kita lanjut ngobrol sambil jalan sore suatu hari nanti?',
      closingQuote: 'Apa pun jawabanmu nanti, aku tetap bersyukur pernah mengenalmu.',
    },
    {
      title: 'Satu Rahasia Kecil',
      coverNote: 'Sebelum tahun ini berakhir, aku tidak ingin menyesal karena diam saja.',
      message:
        'Hai,\n\nSelama ini aku selalu mencari alasan kecil cuma supaya bisa menyapamu duluan. Dan belakangan aku sadar, aku tidak lagi butuh alasan — aku memang selalu senang saat bisa bicara denganmu.\n\nAku menyukaimu dengan tenang, tanpa ingin membuatmu tidak nyaman. Terima kasih sudah membaca sampai baris ini.',
      closingQuote: 'Biar waktu dan perasaan yang menjawab pelan-pelan.',
    },
  ],
  Wisuda: [
    {
      title: 'Selamat Atas Gelar & Perjuanganmu',
      coverNote: 'Satu bab penuh usaha keras resmi selesai dengan sangat manis.',
      message:
        'Selamat wisuda!\n\nMelihatmu sampai di titik ini bikin siapa pun yang mengenalmu ikut bangga. Semua lelah, revisi tengah malam, dan rasa cemas kini berubah jadi bukti nyata bahwa kamu mampu melewati masa tersulit sekali pun.\n\nNikmati selebrasi ini tanpa rasa bersalah. Bab berikutnya sudah menunggu langkah besarmu.',
      closingQuote: 'Kamu pantas mendapatkan tepuk tangan paling hangat hari ini.',
    },
    {
      title: 'Akhirnya Toga Itu Milikmu',
      coverNote: 'Bukti bahwa konsistensi dan doa tidak pernah mengkhianati hasil.',
      message:
        'Selamat telah menyelesaikan perjalanan akademikmu!\n\nIlmu dan ketangguhan yang kamu kumpulkan selama ini adalah bekal terbaik untuk melangkah lebih jauh. Semoga pintu-pintu kesempatan terbaik terbuka lebar untukmu, dan kamu tetap rendah hati serta bahagia di setiap prosesnya.\n\nKami selalu mendukungmu.',
      closingQuote: 'Langit masih luas untuk kamu jelajahi.',
    },
  ],
  Apresiasi: [
    {
      title: 'Untukmu yang Selalu Ada',
      coverNote: 'Bukan momen ulang tahun atau perayaan besar — cuma ingin bilang terima kasih.',
      message:
        'Terima kasih sudah hadir sebagai bagian yang sangat berarti dalam perjalananku.\n\nKebaikanmu mungkin terlihat sederhana buatmu, tapi buatku itu adalah penopang yang sangat besar di saat-saat paling melelahkan. Aku bersyukur sekali hidup mempertemukan kita.\n\nJangan lupa jaga kesehatan dan beri ruang istirahat untuk dirimu sendiri juga, ya.',
      closingQuote: 'Terima kasih telah membuat hidup terasa lebih hangat.',
    },
    {
      title: 'Kamu Sangat Berarti',
      coverNote: 'Pesan singkat ini sebagai pengingat bahwa segala kebaikanmu selalu terasa.',
      message:
        'Di tengah kesibukan yang sering bikin kita lupa berhenti sejenak, aku cuma mau mengirimkan apresiasi kecil ini.\n\nTerima kasih sudah sabar, tulus, dan selalu jadi energi positif di sekitarku. Semoga kamu selalu dikelilingi orang-orang yang memperlakukanmu sebaik kamu memperlakukan orang lain.',
      closingQuote: 'Kehadiranmu benar-benar layak dirayakan.',
    },
  ],
  'Lucu / Meme': [
    {
      title: 'Laporan Resmi: Kamu Keren Banget',
      coverNote: 'Awas, isi pesan ini mengandung kadar kerecehan tinggi dan nol pengembalian dana.',
      message:
        'PENGUMUMAN PENTING:\n\nSetelah melewati proses evaluasi ketat selama 365 hari, tim juri (yaitu aku sendiri) memutuskan kamu resmi jadi juara bertahan untuk kategori Orang Paling Nyebelin Tapi Paling Ngangenin.\n\nSilakan tekan tombol di bawah untuk mengonfirmasi perpanjangan kontrak!',
      closingQuote: 'Syarat & ketentuan berlaku: minimal traktir dimsum sebulan sekali.',
    },
    {
      title: 'Sertifikat Anti-Ghosting & Full Sabar',
      coverNote: 'Buka dengan hati lapang dan siapkan jari buat ngejar tombol yang nggak mau diem.',
      message:
        'Selamat! Kamu baru saja mendapatkan voucher kebahagiaan tak terbatas bersama aku.\n\nFitur unggulan: teman ngeluh jam 11 malam, partner scroll TikTok tanpa arah, dan penyedia pujian dadakan tanpa syarat. Terima kasih sudah tetap stay meski aku sering random!',
      closingQuote: 'Pembelian final. Barang yang sudah bucin tidak dapat ditukar.',
    },
  ],
}

export const MOMENT_CARDS = [
  {
    id: 'Anniversary',
    label: 'Anniversary',
    subtitle: '4 Gaya · Spotify Wrapped & Lainnya',
    image: './images/tpl-anniversary.jpg',
    eyebrow: 'Happy Anniversary • 2026',
    introTitle: 'Happy Anniversary',
    playlistTitle: 'Our Story',
    recommendedTheme: 'spotify-dark',
  },
  {
    id: 'Wedding',
    label: 'Wedding',
    subtitle: '3 Gaya · Gojek, Surat & Scrapbook',
    image: './images/tpl-wedding.jpg',
    eyebrow: 'Happy Wedding • 2026',
    introTitle: 'Selamat Menempuh Hidup Baru',
    playlistTitle: 'Our Wedding Chapter',
    recommendedTheme: 'obsidian-gold',
  },
  {
    id: 'Ulang Tahun',
    label: 'Ulang Tahun',
    subtitle: '3 Gaya · Gojek, Surat & Scrapbook',
    image: './images/tpl-birthday.jpg',
    eyebrow: 'Happy Birthday • 2026',
    introTitle: 'Selamat Ulang Tahun',
    playlistTitle: 'Birthday Soundtrack',
    recommendedTheme: 'obsidian-gold',
  },
  {
    id: 'Wisuda',
    label: 'Wisuda',
    subtitle: '3 Gaya · Gojek, Surat & Scrapbook',
    image: './images/tpl-graduation.jpg',
    eyebrow: 'Happy Graduation • 2026',
    introTitle: 'Selamat Wisuda!',
    playlistTitle: 'Graduation Day',
    recommendedTheme: 'obsidian-gold',
  },
  {
    id: 'Confess',
    label: 'Confess',
    subtitle: '3 Gaya · Gojek, Surat & Scrapbook',
    image: './images/tpl-confess.jpg',
    eyebrow: 'Buat Kamu • 2026',
    introTitle: 'Ada yang Mau Kusampaikan',
    playlistTitle: 'Untuk Kamu',
    recommendedTheme: 'midnight-rose',
  },
  {
    id: 'Apresiasi',
    label: 'Apresiasi',
    subtitle: '3 Gaya · Gojek, Surat & Scrapbook',
    image: './images/tpl-apresiasi.jpg',
    eyebrow: 'Terima Kasih • 2026',
    introTitle: 'Untukmu yang Selalu Ada',
    playlistTitle: 'Little Notes',
    recommendedTheme: 'sage-quiet',
  },
]

export function getTemplatesForCategory(categoryId = 'Anniversary') {
  return TEMPLATES.filter(
    (tpl) => !Array.isArray(tpl.onlyCategories) || tpl.onlyCategories.includes(categoryId)
  )
}

export function buildCardDataForCategoryAndStyle(categoryCard, template) {
  const spotifyDefaults = TEMPLATES[0].defaults
  const baseDefaults = template?.defaults || spotifyDefaults
  const insp = MESSAGE_INSPIRATIONS[categoryCard?.id]?.[0]
  const ojolPreset = OJOL_PRESETS[categoryCard?.id] || OJOL_PRESETS.Wedding
  const baseExtra = spotifyDefaults.extra

  const clonedTracks = Array.isArray(baseExtra.tracks)
    ? baseExtra.tracks.map((tr, idx) =>
        idx === 0
          ? {
              ...tr,
              title: insp?.title || tr.title,
              cover: categoryCard?.image || tr.cover,
              lyrics: insp?.message || tr.lyrics,
            }
          : { ...tr }
      )
    : []

  const clonedVouchers = Array.isArray(baseExtra.vouchers)
    ? baseExtra.vouchers.map((vc) => ({ ...vc }))
    : []

  const layout = template?.layout || 'spotify'
  const themeId =
    layout === 'editorial'
      ? categoryCard?.recommendedTheme === 'ivory-paper'
        ? 'ivory-paper'
        : 'obsidian-gold'
      : layout === 'scrapbook' || layout === 'ojol'
        ? 'ivory-paper'
        : baseDefaults.themeId || 'spotify-dark'

  return {
    ...spotifyDefaults,
    ...baseDefaults,
    templateId: template?.id || TEMPLATES[0].id,
    photoUrl: categoryCard?.image || baseDefaults.photoUrl,
    photoCaption: `${categoryCard?.label || 'Momen Spesial'} — tertaut`,
    dateLabel: categoryCard?.label ? `${categoryCard.label} · 2026` : baseDefaults.dateLabel,
    ...(insp
      ? {
          title: insp.title,
          coverNote: insp.coverNote,
          message: insp.message,
          closingQuote: insp.closingQuote,
        }
      : {}),
    themeId,
    musicId: 'custom',
    customMusicUrl: '',
    customMusicName: '',
    extra: {
      ...baseExtra,
      ...ojolPreset,
      playlistTitle: categoryCard?.playlistTitle || baseExtra.playlistTitle,
      introEyebrow: categoryCard?.eyebrow || baseExtra.introEyebrow,
      introTitle: categoryCard?.introTitle || baseExtra.introTitle,
      tracks: clonedTracks,
      vouchers: clonedVouchers,
    },
  }
}

export const HERO_STATS = [
  { value: '500+', label: 'Ucapan Terkirim', surface: 'white' },
  { value: '98%', label: 'Pasangan Terharu', surface: 'glass' },
]

export const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Pilih Template Our Soundtrack',
    desc: 'Mulai dari edisi Spotify 3-tab lengkap dengan 4 track pesan, lirik tersinkronisasi, 3 voucher kencan, dan rangkuman Wrapped.',
  },
  {
    step: '2',
    title: 'Tulis Kata & Lagu',
    desc: 'Edit nama, pesan, foto kenangan, mood warna, hingga musik latar langsung di Editor tertaut dengan live preview.',
  },
  {
    step: '3',
    title: 'Bagikan Link Rahasia',
    desc: 'Selesaikan pesanan & dapatkan link unik. Saat dibuka penerima, amplop interaktif muncul layar penuh tanpa tampilan toko.',
  },
]

export const FAQS = [
  {
    q: 'Apakah penerima harus mengunduh aplikasi untuk membuka kartu?',
    a: 'Tidak sama sekali. Kartu ucapan terbuka langsung di browser ponsel maupun laptop dalam mode layar penuh yang halus dan responsif.',
  },
  {
    q: 'Bagaimana musik latar bisa langsung berbunyi di ponsel penerima?',
    a: 'Kami menyertakan gerbang amplop interaktif ("Buka Surat"). Saat penerima mengetuk tombol tersebut, browser mengizinkan musik langsung berputar otomatis dengan jernih.',
  },
  {
    q: 'Apakah foto yang saya unggah ikut terkirim ke link unik?',
    a: 'Foto yang diunggah dikompresi otomatis di perangkat Anda. Foto berukuran ringkas ikut tertanam langsung di link unik; untuk galeri beresolusi tinggi, Anda juga dapat memakai tautan gambar langsung.',
  },
  {
    q: 'Berapa lama link kartu ucapan ini dapat diakses?',
    a: 'Karena data ucapan tersimpan langsung di dalam tautan unik (#card=...), tautan tersebut dapat dibuka kembali kapan saja selama browser mendukungnya — tanpa khawatir server kehabisan masa aktif.',
  },
]
