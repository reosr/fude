// File ini dibuat otomatis. Jangan diedit manual.

import type { StoryDetail } from "./story-types";

type StoryModule = { default: StoryDetail };

const storyLoaders: Record<string, () => Promise<StoryModule>> = {
  "n5-hari-pertama": () => import("./story-details/n5-hari-pertama.json"),
  "n5-alamat-dan-rutinitas": () => import("./story-details/n5-alamat-dan-rutinitas.json"),
  "n5-jalan-jalan-shinjuku": () => import("./story-details/n5-jalan-jalan-shinjuku.json"),
  "n5-belanja-perlengkapan": () => import("./story-details/n5-belanja-perlengkapan.json"),
  "n5-hobi-dan-kamar": () => import("./story-details/n5-hobi-dan-kamar.json"),
  "n5-cuaca-dan-kamera": () => import("./story-details/n5-cuaca-dan-kamera.json"),
  "n5-aturan-kampus": () => import("./story-details/n5-aturan-kampus.json"),
  "n5-kegiatan-baru": () => import("./story-details/n5-kegiatan-baru.json"),
  "n5-opini-teman": () => import("./story-details/n5-opini-teman.json"),
  "n5-dibantu-teman": () => import("./story-details/n5-dibantu-teman.json"),
  "n4-kerja-part-time": () => import("./story-details/n4-kerja-part-time.json"),
  "n4-pindah-kos": () => import("./story-details/n4-pindah-kos.json"),
  "n4-komplain-dan-saran": () => import("./story-details/n4-komplain-dan-saran.json"),
  "n4-kondisi-kerja": () => import("./story-details/n4-kondisi-kerja.json"),
  "n4-presentasi-kantor": () => import("./story-details/n4-presentasi-kantor.json"),
  "n4-mentor-dan-atasan": () => import("./story-details/n4-mentor-dan-atasan.json"),
  "n4-kesalahan-kantor": () => import("./story-details/n4-kesalahan-kantor.json"),
  "n4-bos-dan-tamu": () => import("./story-details/n4-bos-dan-tamu.json"),
  "n3-ingatan-kantor": () => import("./story-details/n3-ingatan-kantor.json"),
  "n3-kesempatan-dan-kebiasaan": () => import("./story-details/n3-kesempatan-dan-kebiasaan.json"),
  "n3-fakta-dan-akibat": () => import("./story-details/n3-fakta-dan-akibat.json"),
  "n3-nasihat-sudut-pandang": () => import("./story-details/n3-nasihat-sudut-pandang.json"),
  "n3-batas-dan-penilaian": () => import("./story-details/n3-batas-dan-penilaian.json"),
  "n3-kesimpulan-waktu": () => import("./story-details/n3-kesimpulan-waktu.json"),
  "n3-penegasan-pengecualian": () => import("./story-details/n3-penegasan-pengecualian.json"),
  "n3-sikap-dan-tekad": () => import("./story-details/n3-sikap-dan-tekad.json"),
  "n3-verba-gabungan": () => import("./story-details/n3-verba-gabungan.json"),
  "n3-syarat-sistem": () => import("./story-details/n3-syarat-sistem.json"),
  "n3-adverbia-partikel": () => import("./story-details/n3-adverbia-partikel.json"),
  "n3-ungkapan-waktu": () => import("./story-details/n3-ungkapan-waktu.json"),
  "n3-kosakata-kehidupan-sosial": () => import("./story-details/n3-kosakata-kehidupan-sosial.json"),
  "n3-kosakata-perjalanan-informasi": () => import("./story-details/n3-kosakata-perjalanan-informasi.json"),
  "n3-kosakata-tubuh-keluarga": () => import("./story-details/n3-kosakata-tubuh-keluarga.json"),
  "n3-kosakata-ekonomi-digital-seni": () => import("./story-details/n3-kosakata-ekonomi-digital-seni.json"),
  "n3-kosakata-produksi-lingkungan": () => import("./story-details/n3-kosakata-produksi-lingkungan.json"),
  "n3-kosakata-publik-layanan": () => import("./story-details/n3-kosakata-publik-layanan.json"),
  "n5-konbini": () => import("./story-details/n5-konbini.json"),
  "n5-ichiba": () => import("./story-details/n5-ichiba.json"),
  "n4-vending-machine": () => import("./story-details/n4-vending-machine.json"),
  "n4-densha": () => import("./story-details/n4-densha.json"),
  "n4-gomi": () => import("./story-details/n4-gomi.json"),
  "n4-pekerjaan": () => import("./story-details/n4-pekerjaan.json"),
  "n4-apotek": () => import("./story-details/n4-apotek.json"),
  "n3-ke-polisi": () => import("./story-details/n3-ke-polisi.json"),
  "n4-perpustakaan": () => import("./story-details/n4-perpustakaan.json"),
  "n3-pindah-rumah": () => import("./story-details/n3-pindah-rumah.json"),
};

export async function loadStory(id: string): Promise<StoryDetail> {
  const loader = storyLoaders[id];

  if (!loader) {
    throw new Error(`Cerita tidak ditemukan: ${id}`);
  }

  const storyModule = await loader();
  return storyModule.default;
}
