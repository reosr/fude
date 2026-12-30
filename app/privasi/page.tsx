import type { Metadata } from "next";
import Link from "next/link";
import BackButton from "@/components/BackButton";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi Fude: data yang dikumpulkan, cara pemakaian, dan hak pengguna.",
  path: "/privasi",
});

const CONTACT_EMAIL = "fude.jp@gmail.com";
const UPDATED_AT = "28 Desember 2026";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#33312E] bg-[#1E1D1B] p-5 md:p-6">
      <h2 className="mb-3 text-lg font-bold text-[#EAE6DD]">{title}</h2>
      <div className="space-y-3 text-sm leading-7 text-[#C9C5BD]">{children}</div>
    </section>
  );
}

export default function PrivasiPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-16">
      <BackButton label="Beranda" href="/" />

      <header className="space-y-2 pt-2">
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#B8860B]">
          FUDE • PRIVASI
        </p>
        <h1 className="text-2xl font-black text-[#EAE6DD] md:text-3xl">
          Kebijakan Privasi
        </h1>
        <p className="text-xs text-[#A3A099]">Terakhir diperbarui: {UPDATED_AT}</p>
      </header>

      <Section title="Data yang kami kumpulkan">
        <p>
          Saat kamu masuk dengan Google, kami menerima nama, alamat email, dan foto
          profil Google yang kamu izinkan. Kami tidak menerima atau menyimpan kata
          sandi Google kamu.
        </p>
        <p>
          Saat kamu memakai Fude, kami menyimpan data belajar seperti progres bab,
          XP, token, jawaban kuis, daftar hafalan, dan pengaturan profil. Foto profil
          yang kamu unggah juga disimpan.
        </p>
        <p>
          Kami mencatat data penggunaan terbatas, seperti halaman yang dibuka dan
          informasi perangkat, serta alamat IP untuk keamanan dan pembatasan laju
          permintaan. Sebagian data tamu disimpan di penyimpanan lokal browser kamu.
        </p>
      </Section>

      <Section title="Cara data dipakai">
        <p>
          Data dipakai untuk menyediakan layanan belajar, menyinkronkan progres
          antarperangkat, mencegah penyalahgunaan hadiah dan kuis, memperbaiki bug,
          dan melihat statistik penggunaan secara agregat.
        </p>
      </Section>

      <Section title="Layanan pihak ketiga">
        <p>
          Fude memakai layanan berikut untuk menjalankan aplikasi: Supabase
          (database, login, dan penyimpanan foto), Netlify (hosting), Google (login
          dan iklan AdSense), Adsterra (iklan), serta penyedia AI seperti Groq dan
          Gemini untuk fitur terjemahan dan latihan. Teks yang kamu kirim ke fitur
          AI diproses oleh penyedia tersebut.
        </p>
      </Section>

      <Section title="Iklan dan cookie">
        <p>
          Fude dapat menampilkan iklan dari Google AdSense dan Adsterra agar
          layanan tetap gratis. Google, Adsterra, dan mitranya dapat memakai cookie
          atau pengenal perangkat untuk menampilkan, mengukur, dan menyesuaikan
          iklan berdasarkan kunjungan kamu ke Fude atau situs lain.
        </p>
        <p>
          Kamu bisa mengatur atau menonaktifkan iklan yang dipersonalisasi lewat{" "}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#D9B66D] underline underline-offset-2"
          >
            Setelan Iklan Google
          </a>{" "}
          dan membaca{" "}
          <a
            href="https://policies.google.com/technologies/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#D9B66D] underline underline-offset-2"
          >
            kebijakan iklan Google
          </a>
          . Informasi iklan Adsterra ada di{" "}
          <a
            href="https://adsterra.com/privacy-policy/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#D9B66D] underline underline-offset-2"
          >
            kebijakan privasi Adsterra
          </a>
          . Menghapus data situs di browser juga menghapus data tamu yang tersimpan
          secara lokal.
        </p>
      </Section>

      <Section title="Berbagi data">
        <p>
          Kami tidak menjual data pengguna. Data hanya dibagikan kepada penyedia
          layanan di atas sejauh diperlukan untuk menjalankan Fude, atau jika
          diwajibkan oleh hukum.
        </p>
      </Section>

      <Section title="Penyimpanan dan penghapusan">
        <p>
          Data akun disimpan selama akun masih dipakai. Kamu bisa meminta salinan
          atau penghapusan data akun dengan menghubungi kami. Data tamu di browser
          dapat dihapus dengan membersihkan data situs atau keluar dari akun.
        </p>
      </Section>

      <Section title="Hak kamu">
        <p>
          Kamu berhak meminta akses, perbaikan, atau penghapusan data pribadi yang
          kami simpan. Kamu juga bisa berhenti memakai Fude kapan saja.
        </p>
      </Section>

      <Section title="Kontak">
        <p>
          Ada pertanyaan atau permintaan terkait privasi? Hubungi{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-semibold text-[#D9B66D] underline underline-offset-2"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </Section>

      <p className="text-center text-xs text-[#A3A099]">
        <Link href="/" className="underline underline-offset-2 hover:text-[#EAE6DD]">
          Kembali ke Beranda
        </Link>
      </p>
    </div>
  );
}
