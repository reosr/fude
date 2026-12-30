export type PracticalCategory = {
  id: string;
  title: string;
  description: string;
};

export const PRACTICAL_CATEGORIES: PracticalCategory[] = [
  {
    id: "salam-perkenalan",
    title: "Salam dan Perkenalan",
    description:
      "Menyapa, memperkenalkan diri dan orang lain, serta membuka percakapan.",
  },
  {
    id: "belanja-minimarket",
    title: "Belanja dan Minimarket",
    description:
      "Bertanya barang, ukuran, harga, pembayaran, dan bantuan pegawai.",
  },
  {
    id: "restoran-makanan",
    title: "Restoran dan Makanan",
    description: "Reservasi, memilih menu, memesan hidangan, dan membayar.",
  },
  {
    id: "transportasi-perjalanan",
    title: "Transportasi dan Perjalanan",
    description:
      "Tiket, peron, pindah kereta, bus, jadwal, dan kendala perjalanan.",
  },
  {
    id: "tempat-tinggal-sehari-hari",
    title: "Tempat Tinggal dan Kehidupan Sehari-hari",
    description:
      "Masalah rumah, tetangga, aturan sampah, paket, dan fasilitas gedung.",
  },
  {
    id: "kesehatan-keadaan-darurat",
    title: "Kesehatan dan Keadaan Darurat",
    description:
      "Mendaftar di klinik, menjelaskan gejala, bertanya tentang obat, dan meminta bantuan darurat.",
  },
  {
    id: "sekolah-pendidikan",
    title: "Sekolah dan Pendidikan",
    description:
      "Bertanya kepada guru, meminta izin, mengurus tugas, dan kerja kelompok.",
  },
  {
    id: "pekerjaan-kantor",
    title: "Pekerjaan dan Lingkungan Kantor",
    description:
      "Komunikasi dengan atasan, instruksi kerja, laporan, rapat, dan izin.",
  },
  {
    id: "hotel-akomodasi",
    title: "Hotel dan Akomodasi",
    description: "Reservasi, check-in, fasilitas kamar, bantuan, dan check-out.",
  },
  {
    id: "komunikasi-hubungan-sosial",
    title: "Komunikasi dan Hubungan Sosial",
    description:
      "Telepon, pesan, ajakan, penolakan sopan, dan menyampaikan pendapat.",
  },
];
