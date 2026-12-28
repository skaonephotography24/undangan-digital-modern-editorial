/**
 * KONFIGURASI UNDANGAN
 * Ubah semua data di sini.
 */
window.CONFIG = {
  couple: {
    short: "Rizky & Nadia",
    groom: {
      name: "Rizky Aditya Pratama, S.T.",
      parents: "Putra pertama dari Bapak Ir. H. Agus Santoso & Ibu Hj. Nur Aini",
      instagram: "https://www.instagram.com/rizkyaditya.p",
      photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80",
    },
    bride: {
      name: "Nadia Putri Maharani, S.H.",
      parents: "Putri kedua dari Bapak Drs. H. Eko Prasetyo, M.M. & Ibu Hj. Sri Wahyuni, S.Pd.",
      instagram: "https://www.instagram.com/nadiaputri.m",
      photo: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=900&q=80",
    },
  },

  // Tanggal acara (ISO). Waktu WIB = +07:00
  eventDateISO: "2027-06-12T08:00:00+07:00",
  dateLabel: "Sabtu, 12 Juni 2027",
  dateLabelShort: "12 . 06 . 2027",

  heroImage: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1600&q=80",
  coverImage: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80",
  closingImage: "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1600&q=80",

  events: {
    akad: {
      title: "Akad Nikah",
      time: "08.00 – 10.00 WIB",
      venue: "Masjid Al-Ikhlas",
      address: "Jl. Pandega Marta No. 12, Caturtunggal, Depok, Sleman, DI Yogyakarta 55281",
      mapsUrl: "https://maps.google.com/?q=Masjid+Al-Ikhlas+Pandega+Marta+Sleman+Yogyakarta",
      mapsEmbed: "https://www.google.com/maps?q=Masjid+Al-Ikhlas+Pandega+Marta+Sleman+Yogyakarta&output=embed",
    },
    resepsi: {
      title: "Resepsi",
      time: "11.00 – 14.00 WIB",
      venue: "The Alana Hotel & Convention Center",
      address: "Jl. Palagan Tentara Pelajar Km 7, Mudal, Sariharjo, Ngaglik, Sleman, DI Yogyakarta 55581",
      mapsUrl: "https://maps.google.com/?q=The+Alana+Hotel+%26+Convention+Center+Yogyakarta",
      mapsEmbed: "https://www.google.com/maps?q=The+Alana+Hotel+%26+Convention+Center+Yogyakarta&output=embed",
    },
  },

  gift: {
    accounts: [
      { bank: "BCA", number: "8720345612", name: "Rizky Aditya Pratama" },
      { bank: "Mandiri", number: "1370019823456", name: "Nadia Putri Maharani" },
    ],
    qrisImage: "assets/images/qris-placeholder.svg",
    qrisNote: "Scan menggunakan aplikasi e-wallet atau mobile banking apa pun",
  },

  gallery: [
    "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80",
  ],

  musicUrl: "", // isi dengan path/URL mp3 jika ada, contoh: "assets/music/background.mp3"

  // Supabase (opsional) untuk RSVP online. Kosongkan untuk mode demo (localStorage).
  supabase: {
    url: "",
    anonKey: "",
  },
};
