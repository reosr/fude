"use client";

import { Brush } from "lucide-react";
import BackButton from "@/components/BackButton";
import KuasPad from "./KuasPad";
import "../profil/fude-profile-themes.css";
import "./latihan-kuas.css";

export default function LatihanKuasPage() {
  return (
    <div className="kuas-page relative mx-auto max-w-4xl pb-10">
      <BackButton label="Beranda" href="/" />

      <header className="kuas-hero">
        <span aria-hidden="true" className="kuas-hero__seal">
          <Brush size={32} strokeWidth={1.7} />
        </span>
        <div className="kuas-hero__text">
          <p className="kuas-kicker">LATIHAN MENULIS • 漢字</p>
          <h1>Latihan kuas</h1>
          <p>
            Tulis kanji langsung di kanvas. Pilih kanji dari daftar kosakata
            yang mau kamu latih, atau gambar kanji yang kamu lihat untuk mencari
            tahu arti dan cara bacanya.
          </p>
        </div>
      </header>

      <KuasPad />

      <p className="kuas-foot">
        Sumber data goresan kanji: @k1low/hanzi-writer-data-jp
      </p>
    </div>
  );
}
