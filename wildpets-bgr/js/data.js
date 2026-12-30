// Default seed data for wildpets.bgr. Owners can edit or replace every entry in /admin.
window.WILDPETS_DEFAULT_DATA = {
  profile: {
    brandName: "wildpets.bgr",
    tagline: "Meet Your Exotic Pet",
    heroHeadline: "Sahabat eksotis captive-bred terpercaya di Bogor",
    heroSubheadline: "Koleksi satwa eksotis legal hasil penangkaran, lengkap dengan panduan perawatan terstruktur dan bantuan konsultasi 24 jam lewat minPets.",
    announcement: "Area COD Bogor dan pengiriman khusus hewan berizin",
    aboutTitle: "Kenalan dengan wildpets.bgr",
    aboutParagraph1: "wildpets.bgr berawal dari kebiasaan merawat dan mempelajari satwa eksotis rumahan di Bogor. Setiap individu yang kami lepas adalah captive-bred yang sudah melewati masa adaptasi kandang, terpantau nafsu makannya, dan kami sertai panduan perawatan sesuai spesies.",
    aboutParagraph2: "Kami tidak mengejar volume penjualan cepat. Sebelum hewan berpindah tangan, calon pemilik bisa bertanya sepuasnya soal ukuran kandang, pakan harian, dan kesiapan ruangan agar hewan tetap nyaman di rumah baru.",
    shippingInfo: "COD dan pengantaran instan tersedia untuk area Kota dan Kabupaten Bogor. Untuk luar kota, pengiriman menggunakan jalur kereta atau ekspedisi khusus hewan yang sesuai rute dan cuaca.",
    whatsappNumber: "6281200000000",
    whatsappDisplay: "0812-0000-0000 (placeholder, ganti di Admin)",
    instagramHandle: "@wildpets.bgr",
    instagramUrl: "https://instagram.com/wildpets.bgr",
    address: "Bogor Utara, Kota Bogor, Jawa Barat [lengkapi alamat di Admin]",
    operationalHours: "Senin sampai Minggu, 09.00 - 20.00 WIB"
  },

  categories: ["Semua", "Mamalia", "Gliridae", "Reptil", "Rodentia", "Aves", "Amfibi"],

  highlights: {
    title: "Kenapa mulai adopsi lewat wildpets.bgr",
    subtitle: "Mulai dari kesiapan kandang sampai pendampingan pakan harian.",
    cards: [
      {
        id: "highlight-captive-bred",
        icon: "leaf",
        title: "Captive-bred & terpantau makan",
        description: "Semua individu berasal dari penangkaran legal dan melewati masa adaptasi kandang. Kami pastikan makan lancar dan aktif sebelum serah terima di Bogor.",
        buttonLabel: "Cek Stok Tersedia",
        buttonUrl: "#katalog",
        variant: "gold"
      },
      {
        id: "highlight-caresheet",
        icon: "book",
        title: "Panduan caresheet lengkap",
        description: "Ukuran minimal kandang, suhu ruangan, racikan pakan, pantangan, sampai tanda hewan sehat atau sakit disusun rapi per spesies.",
        buttonLabel: "Buka Panduan",
        buttonUrl: "#caresheet",
        variant: "light"
      },
      {
        id: "highlight-minpets",
        icon: "chat",
        title: "Konsultasi minPets 24 jam",
        description: "Butuh cek ketersediaan Sugar Glider atau setup kandang Dormice malam-malam? Tanyakan langsung lewat widget chat atau lanjut ke WhatsApp admin.",
        buttonLabel: "Mulai Chat",
        buttonUrl: "#chat",
        variant: "light"
      }
    ]
  },

  animals: [
    {
      id: "sg-classic-01",
      name: "Sugar Glider",
      scientificName: "Petaurus breviceps",
      category: "Mamalia",
      morph: "Classic Grey (Joey)",
      age: "2,5 bulan",
      gender: "Betina",
      price: 450000,
      status: "Tersedia",
      image: "assets/images/sugar-glider.jpg",
      caresheetId: "cs-sugar-glider",
      description: "Joey captive-bred sudah mandiri makan bubur buah dan serangga kering. Aktif di malam hari, terbiasa mendengar suara manusia di sekitar kandang, dan cocok untuk pemilik yang siap meluangkan waktu bonding rutin setiap sore atau malam."
    },
    {
      id: "dormouse-classic-01",
      name: "African Pygmy Dormouse",
      scientificName: "Graphiurus murinus",
      category: "Gliridae",
      morph: "Wild / Classic",
      age: "3 bulan",
      gender: "Jantan",
      price: 550000,
      status: "Tersedia",
      image: "assets/images/dormouse.jpg",
      caresheetId: "cs-dormouse",
      description: "Anggota keluarga Gliridae berukuran mungil dengan ekor berbulu lebat. Lincah memanjat cabang dan suka bersembunyi di kantong tidur. Lebih cocok sebagai hewan observasi daripada dipegang lama, ideal di kandang tinggi dengan banyak ranting."
    },
    {
      id: "hedgehog-sp-01",
      name: "Landak Mini",
      scientificName: "Atelerix albiventris",
      category: "Mamalia",
      morph: "Salt and Pepper",
      age: "3 bulan",
      gender: "Jantan",
      price: 350000,
      status: "Booked",
      image: "assets/images/landak-mini.jpg",
      caresheetId: "cs-hedgehog",
      description: "Tubuh padat, duri bersih, dan nafsu makan pelet serta ulat hongkong kering stabil. Sudah terbiasa ditaruh di pangkuan dengan alas kain tipis. Status saat ini masih dalam proses booking dari calon adopter."
    },
    {
      id: "gecko-tangerine-01",
      name: "Leopard Gecko",
      scientificName: "Eublepharis macularius",
      category: "Reptil",
      morph: "Tangerine Tremper Albino",
      age: "6 bulan",
      gender: "Betina",
      price: 650000,
      status: "Tersedia",
      image: "assets/images/leopard-gecko.svg",
      caresheetId: "cs-leopard-gecko",
      description: "Warna oranye hangat merata dengan ekor gemuk sehat. Makan jangkrik dan kecoa dubia lahap memakai pinset, shedding terakhir bersih tanpa sisa kulit di jari. Pilihan yang ramah bagi pemula reptil di iklim Bogor."
    },
    {
      id: "bp-banana-01",
      name: "Ball Python",
      scientificName: "Python regius",
      category: "Reptil",
      morph: "Banana Pastel",
      age: "5 bulan",
      gender: "Jantan",
      price: 2400000,
      status: "Tersedia",
      image: "assets/images/ball-python.jpg",
      caresheetId: "cs-ball-python",
      description: "Corak kuning krem lembut khas Banana Pastel dengan karakter tenang saat diangkat perlahan. Sudah terbiasa makan mencit beku yang dihangatkan (frozen/thawed) seminggu sekali sehingga lebih aman dan praktis."
    },
    {
      id: "hamster-syrian-01",
      name: "Syrian Hamster",
      scientificName: "Mesocricetus auratus",
      category: "Rodentia",
      morph: "Cream Longhair",
      age: "2 bulan",
      gender: "Jantan",
      price: 120000,
      status: "Terjual",
      image: "assets/images/syrian-hamster.jpg",
      caresheetId: "cs-syrian-hamster",
      description: "Bulu krem panjang lembut, sifat soliter sehingga wajib dipelihara satu ekor per kandang. Aktif menggali alas aspen dan berlari di roda ukuran besar pada malam hari. Individu ini sudah pulang ke rumah barunya."
    },
    {
      id: "cockatiel-lutino-01",
      name: "Cockatiel (Parkit Falk)",
      scientificName: "Nymphicus hollandicus",
      category: "Aves",
      morph: "Lutino Pearl",
      age: "4 bulan",
      gender: "Betina",
      price: 850000,
      status: "Tersedia",
      image: "assets/images/cockatiel.svg",
      caresheetId: "cs-cockatiel",
      description: "Hasil handfed jinak, mau bertengger di jari tanpa panik. Bulu kuning cerah dengan corak mutiara tipis di sayap dan pipi merah muda sehat. Cocok untuk ruangan dengan interaksi harian rutin."
    },
    {
      id: "frog-whites-01",
      name: "White's Tree Frog",
      scientificName: "Ranoidea caerulea",
      category: "Amfibi",
      morph: "Dumpy Green",
      age: "4 bulan",
      gender: "Unsex",
      price: 275000,
      status: "Tersedia",
      image: "assets/images/tree-frog.jpg",
      caresheetId: "cs-tree-frog",
      description: "Katak pohon bertubuh bulat dengan kulit hijau zamrud bersih dan nafsu makan jangkrik aktif. Cukup mudah dirawat di terarium vertikal dengan ventilasi baik dan air bebas klorin untuk berendam."
    }
  ],

  caresheets: [
    {
      id: "cs-sugar-glider",
      speciesName: "Sugar Glider",
      scientificName: "Petaurus breviceps",
      category: "Mamalia",
      difficulty: "Menengah",
      image: "assets/images/sugar-glider.jpg",
      summary: "Marsupial nokturnal yang sosial dan suka memanjat. Membutuhkan kandang tinggi, pakan tinggi protein-buah seimbang, serta jadwal bonding konsisten.",
      setup: {
        minSize: "Minimal 60 x 45 x 90 cm per 1 sampai 2 ekor (lebih tinggi lebih baik).",
        substrate: "Baki bawah berjaring dengan koran polos atau fleece liner agar mudah dicuci setiap hari.",
        temperature: "22 sampai 27 derajat Celsius, hindari embusan AC langsung dan angin malam kencang.",
        humidity: "50 sampai 70 persen dengan sirkulasi udara ruangan yang baik.",
        lightingAndAccessories: "Pencahayaan ruangan alami siang-malam tanpa lampu panas. Sediakan sleeping pouch berbahan fleece tanpa benang terurai, roda lari khusus tertutup tanpa celah jeruji, serta ranting kayu aman atau tali gantung."
      },
      makanan: {
        mainDiet: "Campuran bubur buah segar, sumber protein rebus atau serangga ternak, serta formula khusus glider yang seimbang (rasio kalsium lebih tinggi dari fosfor).",
        treats: "Ulat hongkong secukupnya, potongan apel tanpa biji, pepaya matang, atau buah pir.",
        supplements: "Bubuk kalsium tanpa fosfor sesuai takaran panduan mingguan, diberikan teratur agar tulang tidak lemah.",
        schedule: "Beri makan sore menjelang magrib atau malam hari, lalu angkat sisa buah segar pagi hari supaya tidak asam.",
        avoid: "Cokelat, bawang merah dan bawang putih, alpukat, biji buah, makanan bergula tinggi, produk susu sapi, dan kafein."
      },
      perawatan: {
        daily: "Ganti air minum matang, bersihkan sisa makanan dan kotoran di baki bawah, serta cek kondisi mata dan hidung.",
        weekly: "Cuci sleeping pouch dengan deterjen ringan tanpa pewangi tajam, bilas bersih dan jemur sampai kering total. Lap jeruji kandang dengan kain hangat.",
        handling: "Bangun kedekatan dengan meletakkan potongan kain berbau pemilik di sekitar pouch. Pakai bonding pouch saat sore hari tanpa gerakan tiba-tiba.",
        healthySigns: "Mata jernih bulat, bulu rapi tidak lengket, hidung agak lembap bersih, nafsu makan stabil, dan aktif melompat saat malam.",
        sickSigns: "Lemas terus di dasar kandang, mata berair atau menyipit, mencret berbau tajam, nafas berbunyi, atau kaki belakang tampak kaku."
      },
      tips: [
        "Pertimbangkan waktu luang malam hari karena hewan ini mulai aktif ketika rumah sudah tenang.",
        "Jangan pernah memandikan Sugar Glider dengan air mengalir karena memicu stres berat dan penurunan suhu tubuh.",
        "Jika memelihara satu ekor saja, interaksi harian dengan pemilik harus lebih rutin dibanding saat berpasangan."
      ]
    },
    {
      id: "cs-dormouse",
      speciesName: "African Pygmy Dormouse",
      scientificName: "Graphiurus murinus",
      category: "Gliridae",
      difficulty: "Pemula - Menengah",
      image: "assets/images/dormouse.jpg",
      summary: "Hewan kecil nokturnal asal Afrika dari keluarga Gliridae yang lincah memanjat. Sangat baik diamati di terarium atau kandang rapat bernuansa alami.",
      setup: {
        minSize: "Minimal 45 x 45 x 60 cm dengan kawat atau mesh super rapat (maksimal celah 5 mm agar tidak kabur).",
        substrate: "Serutan kayu aspen bebas debu, coco husk kering, atau paper bedding tebal sekitar 5 sampai 8 cm.",
        temperature: "22 sampai 26 derajat Celsius. Di Bogor saat malam dingin atau hujan deras, jauhkan kandang dari jendela terbuka.",
        humidity: "45 sampai 60 persen dengan ventilasi atas atau samping yang tetap aman dari pelarian.",
        lightingAndAccessories: "Tidak butuh lampu UVB khusus. Tambahkan cabang cork bark, jembatan tali rami, kantong tidur fleece kecil, dan mangkuk keramik berat agar tidak tumpah."
      },
      makanan: {
        mainDiet: "Campuran biji-bijian kecil berkualitas, pelet omnivora mini, dan buah lunak segar seperti apel, pir, atau pisang dalam porsi kecil.",
        treats: "Jangkrik kecil, ulat hongkong kering, atau madu murni setetes sangat jarang.",
        supplements: "Taburan kalsium tipis pada serangga pakan dua kali seminggu.",
        schedule: "Isi pakan segar menjelang malam dan bersihkan sisa buah keesokan pagi.",
        avoid: "Cokelat, bawang, buah jeruk terlalu asam, makanan asin, serta air minum dalam wadah terlalu dalam."
      },
      perawatan: {
        daily: "Cek ketersediaan air minum matang dan bersihkan sisa buah basah dari dasar kandang.",
        weekly: "Ganti sebagian alas kandang yang lembap, bersihkan cabang dari kotoran, dan cuci kantong tidur.",
        handling: "Sifatnya cepat melompat dan ekornya rapuh. Jangan pernah menarik ekornya. Gunakan gelas kecil atau pouch jika perlu memindahkan individu.",
        healthySigns: "Gerakan sigap, bulu halus tanpa botak, mata hitam berkilau, serta berat badan terlihat proporsional.",
        sickSigns: "Tubuh dingin dan diam terlalu lama saat suhu kamar hangat, bulu mengembang kusam, atau enggan keluar makan berhari-hari."
      },
      tips: [
        "Pastikan setiap celah pintu kandang terkunci rapat karena ukuran tubuhnya sangat lentur.",
        "Ruangan yang sedikit redup saat malam membantu Dormouse merasa aman untuk keluar makan dan bermain.",
        "Sediakan lebih dari satu tempat sembunyi bila memelihara dalam kelompok kecil agar tidak berebut."
      ]
    },
    {
      id: "cs-hedgehog",
      speciesName: "Landak Mini",
      scientificName: "Atelerix albiventris",
      category: "Mamalia",
      difficulty: "Pemula",
      image: "assets/images/landak-mini.jpg",
      summary: "Hewan soliter bertubuh mungil yang tenang di siang hari dan mulai menjelajah pada malam hari. Wajib dipelihara satu ekor per kandang.",
      setup: {
        minSize: "Minimal 60 x 40 x 35 cm dengan dinding cukup tinggi agar tidak memanjat keluar.",
        substrate: "Fleece liner yang mudah dicuci atau serutan kayu aspen bebas debu dan bebas aroma pinus atau cedar.",
        temperature: "23 sampai 27 derajat Celsius agar tidak masuk fase lesu akibat kedinginan.",
        humidity: "40 sampai 60 persen di area kering yang tidak terkena tampias hujan.",
        lightingAndAccessories: "Cukup cahaya ruangan normal. Wajib sediakan rumah sembunyi (hide box), mangkuk keramik pendek, dan roda lari permukaan padat diameter minimal 28 cm."
      },
      makanan: {
        mainDiet: "Pelet khusus landak mini atau pelet kucing dewasa tinggi protein rendah lemak tanpa biji terlalu keras.",
        treats: "Jangkrik, ulat hongkong kering, ulat jerman seperlunya, atau potongan daging ayam rebus tanpa bumbu.",
        supplements: "Taburan kalsium ringan pada serangga pakan sekali seminggu.",
        schedule: "Beri satu porsi terukur setiap malam dan buang sisa yang lembap di pagi hari.",
        avoid: "Produk susu, anggur, kismis, bawang, makanan manis atau berbumbu garam, serta kacang keras utuh."
      },
      perawatan: {
        daily: "Bersihkan kotoran dari roda lari dan area sudut kandang, lalu ganti air minum dengan air matang.",
        weekly: "Ganti dan cuci alas fleece atau alas aspen, periksa panjang kuku secara berkala agar tidak melengkung.",
        handling: "Angkat dari bawah perut dengan tangan rileks, hindari menyodorkan tangan tiba-tiba dari atas punggung.",
        healthySigns: "Hidung agak lembap, duri mengilap rata, kaki bersih, dan nafsu makan stabil setiap malam.",
        sickSigns: "Duri rontok berlebihan disertai kulit berkerak, kotoran hijau berlendir, lesu, atau telapak kaki bengkak."
      },
      tips: [
        "Wajib pisahkan kandang per individu dewasa karena landak mini bersifat teritorial.",
        "Jaga alas roda lari tetap bersih setiap pagi agar tidak menempel pada telapak kaki.",
        "Kenalkan bau pemilik dengan kaus katun bekas pakai yang bersih di dalam kandang saat minggu pertama adaptasi."
      ]
    },
    {
      id: "cs-leopard-gecko",
      speciesName: "Leopard Gecko",
      scientificName: "Eublepharis macularius",
      category: "Reptil",
      difficulty: "Pemula",
      image: "assets/images/leopard-gecko.svg",
      summary: "Tokek darat bertempramen tenang, tidak bersuara keras, dan hemat ruang. Sangat cocok sebagai reptil pertama di rumah.",
      setup: {
        minSize: "Minimal 45 x 30 x 30 cm untuk individu dewasa (atau container terrarium berventilasi baik).",
        substrate: "Tisu dapur bersih, paper towel, atau batu slate rata untuk meminimalkan risiko tertelan pasir.",
        temperature: "Sisi hangat 30 sampai 32 derajat Celsius (under-tank heat mat atau thermostat), sisi sejuk 24 sampai 26 derajat Celsius.",
        humidity: "30 sampai 40 persen di area umum, ditambah satu moist hide lembap sekitar 70 persen saat ganti kulit.",
        lightingAndAccessories: "Tidak wajib lampu panas atas terang. Wajib tiga hide: warm hide, cool hide, dan moist hide berisi lumut lembap atau tisu basah. Sediakan wadah air dangkal dan tutup botol kecil berisi kalsium murni."
      },
      makanan: {
        mainDiet: "Serangga hidup atau hasil ternak seperti jangkrik, kecoa dubia, atau ulat hongkong sesuai ukuran lebar kepala gecko.",
        treats: "Ulat jerman atau waxworm sesekali saja karena kandungan lemaknya cukup tinggi.",
        supplements: "Taburi pakan dengan kalsium tanpa D3 hampir tiap pemberian dan multivitamin + D3 satu kali seminggu.",
        schedule: "Anakan makan tiap hari atau dua hari sekali; dewasa cukup 2 sampai 3 kali seminggu.",
        avoid: "Serangga tangkapan liar yang rawan pestisida, buah-buahan, serta makanan yang ukurannya melebihi lebar kepala."
      },
      perawatan: {
        daily: "Cek suhu sisi hangat dan sejuk, isi ulang air minum bersih, dan angkat kotoran dari sudut pembuangan.",
        weekly: "Ganti tisu alas, cuci wadah minum dengan air hangat, dan pastikan moist hide tetap lembap tidak berjamur.",
        handling: "Biarkan gecko naik sendiri ke telapak tangan, tahan lembut dari bawah tubuh, dan jangan memegang ekornya karena bisa lepas.",
        healthySigns: "Ekor berisi padat, mata cerah terbuka saat aktif, warna kulit tegas, dan kulit lepas bersih utuh saat shedding.",
        sickSigns: "Ekor menyusut tipis, sisa kulit menumpuk di jari kaki, benjolan rahang lunak, atau menolak makan terus menerus."
      },
      tips: [
        "Gunakan termometer digital untuk mengecek suhu lantai sisi hangat, bukan sekadar menebak dari sentuhan tangan.",
        "Jangan langsung mengganggu gecko selama 3 sampai 5 hari pertama setelah tiba di rumah agar cepat beradaptasi.",
        "Berikan air bersih setiap hari dan bantu rendam kaki dengan air hangat dangkal jika ada sisa kulit membandel."
      ]
    },
    {
      id: "cs-ball-python",
      speciesName: "Ball Python",
      scientificName: "Python regius",
      category: "Reptil",
      difficulty: "Pemula - Menengah",
      image: "assets/images/ball-python.jpg",
      summary: "Ular tidak berbisa asal Afrika Barat yang tenang dan cenderung menggulung seperti bola saat merasa canggung. Membutuhkan suhu hangat stabil dan dua tempat persembunyian.",
      setup: {
        minSize: "Baby sampai juvenile cukup 60 x 40 x 35 cm; dewasa nyaman di 90 sampai 120 cm panjang.",
        substrate: "Coco husk lembap tipis, cypress mulch, atau tisu dapur bersih untuk pemantauan kotoran mudah.",
        temperature: "Basking spot atau sisi hangat 31 sampai 33 derajat Celsius, sisi sejuk 25 sampai 27 derajat Celsius.",
        humidity: "55 sampai 65 persen harian, naikkan ke sekitar 70 persen saat mata mulai keruh (blue phase) menjelang ganti kulit.",
        lightingAndAccessories: "Wajib pengatur suhu (thermostat) bila memakai heat mat. Sediakan dua hide dengan ukuran pas (satu di sisi hangat, satu di sisi sejuk) serta wadah air minum cukup besar untuk berendam."
      },
      makanan: {
        mainDiet: "Mencit atau tikus ternak ukuran sesuai lebar bagian tengah tubuh ular, diutamakan frozen/thawed yang sudah dihangatkan.",
        treats: "Tidak memerlukan camilan di luar jadwal makan utamanya.",
        supplements: "Tidak perlu taburan kalsium tambahan karena pakan utuh sudah mencukupi kebutuhan tulangnya.",
        schedule: "Juvenile 1 kali setiap 5 sampai 7 hari; dewasa 1 kali setiap 10 sampai 14 hari.",
        avoid: "Membiarkan tikus hidup terlalu lama di dalam kandang tanpa pengawasan karena dapat menggigit kulit ular."
      },
      perawatan: {
        daily: "Cek suhu, kelembapan, serta ganti air minum dengan air bersih bebas bau kaporit.",
        weekly: "Bersihkan kotoran segera setelah terlihat dan ganti alas menyeluruh sebulan sekali.",
        handling: "Angkat perlahan di bagian tengah badan dengan menopang tubuhnya. Hindari handling selama 48 jam setelah makan dan saat mata sedang keruh ganti kulit.",
        healthySigns: "Kulit mulus tanpa tungau hitam kecil, lidah menjulur tegas, napas sunyi, dan shedding terkelupas utuh satu lembar.",
        sickSigns: "Napas berbunyi seperti mengi, lendir di mulut, bintik hitam bergerak di sela sisik, atau kulit kusut kering."
      },
      tips: [
        "Siapkan kunci kait pengaman di pintu kandang karena Ball Python cukup kuat mendorong celah kaca atau tutup kotak.",
        "Gunakan pinset panjang saat memberi makan agar tangan tidak disangka sebagai mangsa.",
        "Jika sesekali mogok makan namun bobot tubuh tetap stabil, periksa ulang suhu dan ketenangan kandang sebelum panik."
      ]
    },
    {
      id: "cs-syrian-hamster",
      speciesName: "Syrian Hamster",
      scientificName: "Mesocricetus auratus",
      category: "Rodentia",
      difficulty: "Pemula",
      image: "assets/images/syrian-hamster.jpg",
      summary: "Hamster bertubuh besar dan ramah yang sangat senang menggali. Wajib dipelihara sendiri dalam satu kandang luas dengan alas tebal.",
      setup: {
        minSize: "Minimal 80 x 50 cm luas lantai dasar tanpa sambungan jeruji sempit.",
        substrate: "Paper bedding bebas debu atau serutan kayu aspen setebal minimal 15 cm agar bisa membuat terowongan.",
        temperature: "20 sampai 25 derajat Celsius di ruang teduh yang tidak terkena matahari langsung.",
        humidity: "40 sampai 60 persen dengan ventilasi silang yang baik.",
        lightingAndAccessories: "Cahaya alami siang-malam. Wajib roda lari tertutup diameter 28 cm supaya punggung tidak melengkung, hide kayu, tempat mandi pasir bebas debu, dan mainan gigit kayu aman."
      },
      makanan: {
        mainDiet: "Campuran biji-bijian khusus hamster ditambah pelet seimbang tinggi serat dan protein wajar.",
        treats: "Sayuran segar porsi kecil seperti timun atau brokoli, serta ulat hongkong kering.",
        supplements: "Tidak perlu suplemen buatan jika pakan biji dan pelet sudah lengkap.",
        schedule: "Sebarkan satu sendok makan pakan di alas kandang setiap sore agar merangsang naluri mencari makan.",
        avoid: "Bawang, cokelat, makanan manis/asin, buah sitrus asam, serta pasir mandi beraroma parfum."
      },
      perawatan: {
        daily: "Ganti air minum di botol atau mangkuk keramik kecil, angkat sisa sayur basah dan sudut pipis yang basah.",
        weekly: "Ganti sebagian alas kotor tanpa membuang seluruh alas lama supaya aromanya tetap familier. Sisir bulu panjang perlahan bila ada serutan menempel.",
        handling: "Dekatkan telapak tangan dengan biji di atasnya. Hindari membangunkan hamster mendadak saat siang hari.",
        healthySigns: "Mata jernih, hidung bersih, gigi tidak terlalu panjang atau miring, serta area belakang ekor kering bersih.",
        sickSigns: "Ekor basah dan lengket (wet tail), berat badan turun cepat, mata belekan, atau kulit memerah gatal."
      },
      tips: [
        "Jangan pernah menggabungkan dua Syrian Hamster dalam satu kandang setelah usia 6 minggu.",
        "Jauhkan dari kapas sintetik sebagai alas sarang karena benangnya berisiko melilit kaki atau tertelan.",
        "Gunakan roda ukuran besar agar lari malam tetap nyaman tanpa membebani tulang belakang."
      ]
    },
    {
      id: "cs-cockatiel",
      speciesName: "Cockatiel (Parkit Falk)",
      scientificName: "Nymphicus hollandicus",
      category: "Aves",
      difficulty: "Pemula - Menengah",
      image: "assets/images/cockatiel.svg",
      summary: "Burung paruh bengkok sosial yang mudah akrab bila diajak interaksi rutin. Menghasilkan debu bulu halus sehingga butuh ventilasi ruangan yang baik.",
      setup: {
        minSize: "Minimal 60 x 50 x 60 cm dengan jarak jeruji maksimal 1,5 cm (lebih lebar lebih nyaman untuk merentangkan sayap).",
        substrate: "Baki alas koran polos di bawah jeruji dasar agar kotoran mudah diganti dan dipantau bentuknya.",
        temperature: "20 sampai 27 derajat Celsius, jauh dari asap dapur, semprotan nyamuk, dan angin AC langsung.",
        humidity: "45 sampai 65 persen di ruangan terang dengan udara segar.",
        lightingAndAccessories: "Pencahayaan alami pagi (jemur lembut 10 sampai 15 menit sambil tetap tersedia sisi teduh). Sediakan tenggeran kayu alami berbeda diameter dan mainan kunyah kayu atau kertas aman."
      },
      makanan: {
        mainDiet: "Kombinasi pelet burung paruh bengkok kualitas baik dan campuran biji-bijian khusus cockatiel secukupnya.",
        treats: "Millet tangkai saat sesi latihan jinak, potongan sayur hijau seperti kangkung atau sawi dicuci bersih.",
        supplements: "Tulang sotong atau blok mineral aman di dalam kandang untuk asupan kalsium dan merapikan paruh.",
        schedule: "Beri pakan segar pagi hari dan ganti air minum dua kali sehari bila kotor.",
        avoid: "Alpukat, cokelat, bawang, kafein, makanan berminyak/bergaram, dan asap wajan anti-lengket panas di dekat kandang."
      },
      perawatan: {
        daily: "Ganti koran alas, cuci mangkuk air dan pakan, lalu ajak interaksi ringan di luar kandang bila ruangan tertutup aman.",
        weekly: "Cuci jeruji, tenggeran, dan mainan dengan air hangat tanpa sabun wangi kuat. Sediakan waktu mandi semprot halus (mist) saat cuaca hangat.",
        handling: "Latih perintah naik jari (step up) dengan millet sebagai hadiah. Hindari mengelus bagian punggung terlalu sering.",
        healthySigns: "Bulu rapi mengilap, mata cerah, kotoran padat teratur (padatan, putih, sedikit cairan), dan suara ceria aktif.",
        sickSigns: "Duduk mengembangkan bulu terus di dasar kandang, mata sayu, keluar cairan dari lubang hidung, atau kotoran cair berhari-hari."
      },
      tips: [
        "Tutup jendela dan matikan kipas angin berdaun terbuka sebelum mengeluarkan burung untuk bermain.",
        "Sediakan 10 sampai 12 jam waktu tidur tenang di malam hari dengan kain penutup kandang tipis yang bernapas.",
        "Hentikan penggunaan pewangi ruangan semprot atau lilin aromaterapi di sekitar kandang karena sistem pernapasan burung sangat peka."
      ]
    },
    {
      id: "cs-tree-frog",
      speciesName: "White's Tree Frog",
      scientificName: "Ranoidea caerulea",
      category: "Amfibi",
      difficulty: "Pemula",
      image: "assets/images/tree-frog.jpg",
      summary: "Katak pohon bertubuh gemuk dari Australia dan Papua yang tenang dan cocok untuk terarium vertikal bertanaman aman.",
      setup: {
        minSize: "Minimal 30 x 30 x 45 cm vertikal untuk 1 ekor (atau 45 x 45 x 60 cm untuk 2 ekor).",
        substrate: "Coco fiber lembap tertutup daun kering bersih, atau tisu dapur basah khusus fase karantina awal.",
        temperature: "24 sampai 28 derajat Celsius di siang hari dan turun alami sekitar 21 sampai 23 derajat Celsius malam hari.",
        humidity: "50 sampai 70 persen. Jangan terlalu becek tanpa ventilasi karena rawan infeksi kulit.",
        lightingAndAccessories: "Lampu ruangan siang-malam cukup, atau UVB lemah untuk membantu metabolisme tulang. Sediakan batang kayu miring, tanaman hidup tahan kelembapan (seperti pothos), dan wadah rendam air dangkal."
      },
      makanan: {
        mainDiet: "Jangkrik atau kecoa dubia hasil ternak dengan ukuran selebar jarak antar mata katak.",
        treats: "Ulat hongkong sangat jarang karena kulit luarnya agak keras dicerna.",
        supplements: "Taburan kalsium tanpa D3 hampir tiap kali makan dan vitamin khusus amfibi seminggu sekali.",
        schedule: "Anakan makan setiap dua hari; dewasa cukup 2 sampai 3 kali seminggu pada malam hari.",
        avoid: "Serangga liar, makanan terlalu besar, dan air keran berklorin langsung untuk berendam atau menyemprot."
      },
      perawatan: {
        daily: "Ganti air di wadah rendam dengan air matang atau air yang sudah dideklorinasi. Semprot ringan jika kelembapan turun di bawah batas.",
        weekly: "Bersihkan kaca terarium dari bercak, bilas wadah rendam, dan angkat kotoran dari daun atau alas.",
        handling: "Kulit amfibi menyerap cairan dari tangan kita. Usahakan tidak sering disentuh; bila perlu memindahkan, gunakan sarung tangan nitril bebas bedak atau basahi tangan dengan air bebas klorin.",
        healthySigns: "Kulit mulus tanpa bintik kusam, mata bening responsif, tubuh bulat seimbang, dan aktif menempel di kaca atau cabang malam hari.",
        sickSigns: "Warna kulit mendadak kusam bernoda putih/cokelat, mata cekung atau tertutup, dan tampak lesu terlalu kering."
      },
      tips: [
        "Pastikan ventilasi bagian atas terarium luas agar udara tetap segar meski disemprot harian.",
        "Jaga agar badan tidak tampak kegemukan ekstrem (lipatan tebal menutupi telinga) dengan mengatur porsi makan dewasa.",
        "Gunakan air galon mineral atau air sumur teruji bebas kaporit untuk seluruh kebutuhan semprot dan rendam."
      ]
    }
  ],

  faqs: [
    {
      id: "faq-cod",
      keywords: ["cod", "lokasi", "alamat", "bogor", "kirim", "pengiriman", "ongkir", "ambil"],
      question: "Apakah bisa COD atau kirim ke luar Bogor?",
      answer: "Untuk area Kota dan Kabupaten Bogor kami melayani COD dan pengantaran kurir instan sesuai jam operasional. Untuk luar kota, pengiriman menggunakan jalur kereta atau ekspedisi khusus hewan yang sesuai rute dan kondisi cuaca. Hubungi WhatsApp admin untuk cek rute dan jadwal kirim."
    },
    {
      id: "faq-booking",
      keywords: ["booking", "dp", "pesan", "beli", "order", "cara pesan", "bayar", "transfer"],
      question: "Bagaimana cara memesan atau booking hewan?",
      answer: "Pilih hewan yang berstatus Tersedia di katalog lalu klik tombol Tanya via WhatsApp. Admin akan mengirimkan foto/video terbaru serta konfirmasi ketersediaan, ongkir, dan rincian pembayaran sebelum status hewan diubah menjadi Booked."
    },
    {
      id: "faq-health",
      keywords: ["sehat", "sakit", "garansi", "adaptasi", "captive", "legal"],
      question: "Apakah semua hewan di wildpets.bgr captive-bred?",
      answer: "Ya, katalog kami fokus pada satwa eksotis legal hasil penangkaran (captive-bred) yang sudah melewati masa adaptasi kandang dan terpantau makan lancar sebelum dilepas ke pemilik baru."
    },
    {
      id: "faq-pemula",
      keywords: ["pemula", "rekomendasi", "mudah", "gampang", "pertama", "paling mudah"],
      question: "Hewan apa yang cocok untuk pemula?",
      answer: "Untuk pemula reptil, Leopard Gecko sangat ramah karena tenang dan tidak butuh lampu rumit. Untuk mamalia, Landak Mini relatif simpel jika ruangan hangat. Untuk amfibi, White's Tree Frog mudah dirawat selama memakai air bebas klorin. Baca dulu caresheet masing-masing sebelum memilih."
    }
  ]
};
