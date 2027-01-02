"use client";

import { Languages } from "lucide-react";
import BackButton from "@/components/BackButton";
import TranslationPractice from "./TranslationPractice";
import "../profil/fude-profile-themes.css";
import "./latihan-terjemahan.css";

export default function LatihanTerjemahanPage() {
  return (
    <div className="tp-page relative mx-auto max-w-4xl pb-10">
      <BackButton label="Beranda" href="/" />

      <header className="tp-hero">
        <span aria-hidden="true" className="tp-hero__seal">
          <Languages size={32} strokeWidth={1.7} />
        </span>
        <div className="tp-hero__text">
          <p className="tp-kicker">LATIHAN TERJEMAHAN • 翻訳</p>
          <h1>Latihan terjemahan</h1>
        </div>
      </header>

      <TranslationPractice />
    </div>
  );
}