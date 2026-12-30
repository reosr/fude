"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import RankFrame from "@/components/RankFrame";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import ProfilePicture from "@/components/ProfilePicture";
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  Check,
  Loader2,
  LogIn,
  LogOut,
  UserRound,
  X,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { notifyFudeAuthChanged } from "@/lib/supabase/auth-events";
import { connectAndSyncFudeNow } from "@/lib/supabase/sync-engine";
import { resetFudeLocalAccountData } from "@/lib/supabase/reset-local";
import { signInWithGoogleOneTap } from "@/lib/supabase/google-one-tap";

import {
  DEFAULT_PROFILE,
  getFudeProfile,
  getFudeXp,
  getLevelInfo,
  PROFILE_UPDATED_EVENT,
  saveFudeProfile,
} from "@/lib/gamification";
import { normalizePlayerName } from "@/lib/player-name";

function getSuggestedProfileName(user: User): string | null {
  const metadataName = [
    user.user_metadata?.full_name,
    user.user_metadata?.name,
    user.user_metadata?.given_name,
  ].find(
    (value): value is string =>
      typeof value === "string" && value.trim().length > 0
  );

  let candidate = metadataName?.trim();

  if (!candidate) {
    const emailName = user.email
      ?.split("@", 1)[0]
      ?.split("+", 1)[0]
      ?.trim();

    if (!emailName) return null;

    candidate = emailName
      .replace(/[._-]+/g, " ")
      .replace(/\s+/g, " ")
      .split(" ")
      .filter(Boolean)
      .map(
        (part) =>
          part.charAt(0).toLocaleUpperCase("id-ID") + part.slice(1)
      )
      .join(" ");
  }

  const cleanName = normalizePlayerName(candidate);

  if (
    !cleanName ||
    cleanName.toLocaleLowerCase("id-ID") ===
      DEFAULT_PROFILE.name.toLocaleLowerCase("id-ID")
  ) {
    return null;
  }

  return cleanName;
}

// Ubah ke true untuk mencoba panel akun Google (One Tap) di HP.
// Selama false, HP memakai login lewat halaman Google seperti biasa.
const USE_ONE_TAP = false;

const AUTH_MODAL_CSS = `
@keyframes ga3-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes ga3-sheet { from { transform: translateY(100%); } to { transform: none; } }
@keyframes ga3-pop { from { opacity: 0; transform: translateY(20px) scale(0.97); } to { opacity: 1; transform: none; } }
@keyframes ga3-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@keyframes ga3-spin { to { transform: rotate(360deg); } }
@keyframes ga3-breathe { 0%, 100% { opacity: 0.55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.05); } }
.ga3-back { animation: ga3-fade 0.22s ease-out both; }
.ga3-panel { animation: ga3-sheet 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
@media (min-width: 640px) { .ga3-panel { animation-name: ga3-pop; } }
.ga3-rise { animation: ga3-rise 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--i, 0) * 70ms + 60ms); }
.ga3-crest__ring { animation: ga3-spin 9s linear infinite; }
.ga3-dot { animation: ga3-breathe 1.9s ease-in-out infinite; }
.ga3-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 430px;
  max-height: 92dvh;
  overflow: hidden;
  border-radius: 32px 32px 0 0;
  border: 1px solid rgb(var(--fp-gold) / 0.3);
  border-bottom: 0;
  background: rgb(var(--fp-card-deep));
  box-shadow: 0 -18px 70px rgba(0, 0, 0, 0.45);
  outline: none;
}
@media (min-width: 640px) {
  .ga3-panel { max-height: 88dvh; border-bottom: 1px solid rgb(var(--fp-gold) / 0.3); border-radius: 32px; box-shadow: 0 34px 100px rgba(0, 0, 0, 0.5), 0 0 0 1px rgb(var(--fp-gold) / 0.12); }
}
.ga3-glow {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(75% 42% at 50% 0%, rgb(var(--fp-gold) / 0.16), transparent 70%), radial-gradient(50% 32% at 100% 100%, rgb(var(--fp-accent) / 0.1), transparent 70%);
}
.ga3-enso { position: absolute; border-radius: 50%; pointer-events: none; }
.ga3-enso--a { width: 280px; height: 280px; top: -180px; left: 50%; transform: translateX(-50%); border: 1px solid rgb(var(--fp-gold) / 0.16); }
.ga3-enso--b { width: 360px; height: 360px; top: -220px; left: 50%; transform: translateX(-50%); border: 1px dashed rgb(var(--fp-gold) / 0.12); }
.ga3-grab { position: relative; z-index: 2; display: block; width: 44px; height: 5px; margin: 10px auto 0; border-radius: 999px; background: rgb(var(--fp-line) / 0.22); }
@media (min-width: 640px) { .ga3-grab { display: none; } }
.ga3-close {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  display: grid; place-items: center; width: 38px; height: 38px;
  border-radius: 12px; border: 1px solid rgb(var(--fp-line) / 0.18);
  background: rgb(var(--fp-btn) / 0.7); color: rgb(var(--fp-muted));
  cursor: pointer; transition: transform 0.2s ease, border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}
.ga3-close:hover { transform: rotate(6deg); border-color: rgb(var(--fp-gold) / 0.45); background: rgb(var(--fp-gold) / 0.12); color: rgb(var(--fp-gold-bright)); }
.ga3-close:disabled { opacity: 0.4; cursor: default; }
.ga3-head { position: relative; z-index: 1; flex-shrink: 0; padding: 22px 24px 6px; text-align: center; }
@media (min-width: 640px) { .ga3-head { padding-top: 28px; } }
.ga3-crest { position: relative; display: grid; place-items: center; width: 96px; height: 96px; margin: 0 auto 14px; }
.ga3-crest__ring {
  position: absolute; inset: 0; border-radius: 50%;
  background: conic-gradient(from 0deg, rgb(var(--fp-gold-bright)), rgb(var(--fp-accent)), rgb(var(--fp-gold-bright)) 55%, rgb(var(--fp-gold) / 0.12) 78%, rgb(var(--fp-gold-bright)));
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px));
}
.ga3-crest__core {
  position: relative; display: block; width: 70px; height: 70px; overflow: hidden;
  border-radius: 50%; border: 1px solid rgb(var(--fp-gold) / 0.55);
  background: rgb(var(--fp-card-deep));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.08), 0 0 26px rgb(var(--fp-gold) / 0.18);
}
.ga3-crest__photo {
  display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 50%;
}
.ga3-crest__seal {
  position: absolute; right: -2px; bottom: 2px; display: grid; place-items: center;
  width: 28px; height: 28px; border-radius: 9px; transform: rotate(-6deg);
  background: linear-gradient(145deg, rgb(var(--fp-accent)), rgb(var(--fp-accent-deep)));
  color: rgb(var(--fp-gold-pale)); font-family: ui-serif, Georgia, serif; font-size: 14px; font-weight: 900;
  box-shadow: 0 6px 14px -6px rgb(var(--fp-accent) / 0.8), inset 0 0 0 2px rgb(255 255 255 / 0.2);
}
.ga3-kicker { font-size: 8.5px; font-weight: 900; letter-spacing: 0.28em; color: rgb(var(--fp-gold)); }
.ga3-title { margin-top: 6px; font-size: 25px; font-weight: 900; line-height: 1.08; letter-spacing: -0.02em; color: rgb(var(--fp-text)); }
.ga3-title > span { color: rgb(var(--fp-gold-bright)); }
.ga3-sub { margin: 7px auto 0; max-width: 300px; font-size: 11.5px; line-height: 1.5; color: rgb(var(--fp-muted)); }
.ga3-body { position: relative; z-index: 1; min-height: 0; flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 14px 22px 16px; }
@media (min-width: 640px) { .ga3-body { padding: 16px 26px 18px; } }
.ga3-perks { display: flex; flex-direction: column; gap: 7px; }
.ga3-perks li {
  display: flex; align-items: center; gap: 11px; padding: 9px 12px;
  border-radius: 15px; border: 1px solid rgb(var(--fp-line) / 0.07); background: rgb(var(--fp-inset) / 0.24);
  font-size: 11.5px; font-weight: 600; line-height: 1.35; color: rgb(var(--fp-text));
}
.ga3-perks em {
  display: grid; place-items: center; width: 27px; height: 27px; flex-shrink: 0;
  border-radius: 9px; border: 1px solid rgb(var(--fp-gold) / 0.38); background: rgb(var(--fp-gold) / 0.12);
  font-family: ui-serif, Georgia, serif; font-style: normal; font-size: 13px; font-weight: 900; color: rgb(var(--fp-gold-bright));
}
.ga3-err { display: flex; align-items: flex-start; gap: 8px; margin-top: 11px; border-radius: 13px; border: 1px solid rgb(var(--fp-accent) / 0.35); background: rgb(var(--fp-accent) / 0.1); padding: 9px 11px; font-size: 11.5px; color: rgb(var(--fp-accent)); }
.ga3-cta {
  display: flex; align-items: center; justify-content: center; gap: 11px; width: 100%; margin-top: 13px;
  padding: 13px 18px; border-radius: 18px; border: 1px solid rgb(var(--fp-on-accent) / 0.22);
  background: linear-gradient(135deg, rgb(var(--fp-accent)), rgb(var(--fp-accent-deep)));
  color: rgb(var(--fp-on-accent)); font-size: 14.5px; font-weight: 900; letter-spacing: 0.01em;
  box-shadow: 0 14px 32px -14px rgb(var(--fp-accent) / 0.65), inset 0 1px 0 rgb(255 255 255 / 0.25);
  cursor: pointer; transition: transform 0.2s ease, filter 0.2s ease, box-shadow 0.2s ease;
}
.ga3-cta:hover { transform: translateY(-2px); filter: brightness(1.06); box-shadow: 0 18px 36px -14px rgb(var(--fp-accent) / 0.75), inset 0 1px 0 rgb(255 255 255 / 0.3); }
.ga3-cta:active { transform: translateY(0) scale(0.99); }
.ga3-cta:focus-visible { outline: 2px solid rgb(var(--fp-gold-bright)); outline-offset: 3px; }
.ga3-cta:disabled { opacity: 0.62; pointer-events: none; }
.ga3-cta__mark {
  display: grid; place-items: center; width: 26px; height: 26px; flex-shrink: 0;
  border-radius: 8px; background: rgb(var(--fp-on-accent) / 0.14); color: rgb(var(--fp-on-accent));
  font-family: ui-serif, Georgia, serif; font-size: 15px; line-height: 1;
  box-shadow: inset 0 0 0 1px rgb(var(--fp-on-accent) / 0.3);
}
.ga3-cta__arrow { font-size: 17px; line-height: 1; transition: transform 0.25s ease; }
.ga3-cta:hover .ga3-cta__arrow { transform: translateX(3px); }
.ga3-hint { margin-top: 10px; text-align: center; font-size: 10px; line-height: 1.55; color: rgb(var(--fp-dim)); }
.ga3-alt { display: block; width: 100%; margin-top: 10px; padding: 6px 0; font-size: 11px; font-weight: 600; color: rgb(var(--fp-muted)); text-align: center; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.ga3-alt:hover { color: rgb(var(--fp-text)); }
.ga3-id {
  position: relative; overflow: hidden; border-radius: 20px;
  border: 1px solid rgb(var(--fp-gold) / 0.28);
  background: radial-gradient(90% 80% at 100% 0%, rgb(var(--fp-gold) / 0.14), transparent 60%), linear-gradient(150deg, rgb(var(--fp-card-raised) / 0.92), rgb(var(--fp-card) / 0.92));
  padding: 14px;
  box-shadow: 0 18px 36px -28px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgb(255 255 255 / 0.05);
}
.ga3-id::after { content: "帳"; position: absolute; right: -8px; bottom: -22px; font-family: ui-serif, Georgia, serif; font-size: 88px; line-height: 1; color: rgb(var(--fp-gold) / 0.06); pointer-events: none; }
.ga3-id > * { position: relative; z-index: 1; }
.ga3-id__top { display: flex; align-items: center; gap: 12px; }
.ga3-id__avatar {
  display: grid; place-items: center; width: 50px; height: 50px; flex-shrink: 0;
  border-radius: 16px; border: 1px solid rgb(var(--fp-gold) / 0.5);
  background: linear-gradient(150deg, rgb(var(--fp-gold) / 0.34), rgb(var(--fp-accent) / 0.22));
  font-family: ui-serif, Georgia, serif; font-size: 21px; font-weight: 900; color: rgb(var(--fp-gold-pale));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.18), 0 8px 18px -10px rgb(var(--fp-gold) / 0.6);
}
.ga3-id__name { font-size: 14.5px; font-weight: 900; color: rgb(var(--fp-text)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ga3-id__mail { margin-top: 2px; font-size: 11px; color: rgb(var(--fp-muted)); word-break: break-all; }
.ga3-id__rows { display: flex; flex-direction: column; gap: 7px; margin-top: 12px; padding-top: 12px; border-top: 1px dashed rgb(var(--fp-gold) / 0.22); }
.ga3-id__rows li { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 12px; border: 1px solid rgb(var(--fp-success) / 0.16); background: rgb(var(--fp-success) / 0.06); font-size: 11.5px; font-weight: 600; color: rgb(var(--fp-text)); }
.ga3-id__rows li em { margin-left: auto; font-size: 8.5px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; font-style: normal; color: rgb(var(--fp-success)); }
.ga3-id__tick { display: grid; place-items: center; width: 18px; height: 18px; flex-shrink: 0; border-radius: 50%; background: rgb(var(--fp-success) / 0.16); color: rgb(var(--fp-success)); }
.ga3-out {
  display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; margin-top: 12px;
  padding: 11px 16px; border-radius: 14px; border: 1px solid rgb(var(--fp-line) / 0.18);
  background: rgb(var(--fp-btn) / 0.55); color: rgb(var(--fp-text));
  font-size: 12.5px; font-weight: 800; cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
}
.ga3-out svg { color: rgb(var(--fp-accent)); }
.ga3-out:hover { transform: translateY(-1px); border-color: rgb(var(--fp-accent) / 0.5); background: rgb(var(--fp-accent) / 0.1); }
.ga3-out:disabled { opacity: 0.55; pointer-events: none; }
.ga3-note { margin-top: 12px; text-align: center; font-size: 10.5px; line-height: 1.55; color: rgb(var(--fp-dim)); }
.ga3-foot {
  position: relative; z-index: 1; flex-shrink: 0; margin-top: auto;
  border-top: 1px dashed rgb(var(--fp-gold) / 0.22); background: rgb(var(--fp-card) / 0.5);
  padding: 10px 22px 12px; text-align: center; font-size: 9.5px; line-height: 1.55; color: rgb(var(--fp-dim));
}
.ga3-inline {
  display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%;
  border-radius: 16px; border: 1px solid rgb(var(--fp-on-accent) / 0.22);
  background: linear-gradient(135deg, rgb(var(--fp-accent)), rgb(var(--fp-accent-deep)));
  padding: 13px 18px; font-size: 14px; font-weight: 900; color: rgb(var(--fp-on-accent));
  box-shadow: 0 12px 28px -12px rgb(var(--fp-accent) / 0.55), inset 0 1px 0 rgb(255 255 255 / 0.25);
  cursor: pointer; transition: transform 0.2s ease, filter 0.2s ease;
}
.ga3-inline:hover { transform: translateY(-2px); filter: brightness(1.05); }
.ga3-inline:active { transform: translateY(0) scale(0.99); }
.ga3-inline:disabled { opacity: 0.6; pointer-events: none; }
.ga3-inline__mark {
  display: grid; place-items: center; width: 25px; height: 25px; flex-shrink: 0;
  border-radius: 8px; background: rgb(var(--fp-on-accent) / 0.14); color: rgb(var(--fp-on-accent));
  font-family: ui-serif, Georgia, serif; font-size: 14px; line-height: 1;
}
.tg-chip { display: block; width: 138px; transform-origin: 12% 0; cursor: pointer; }
.tg-chip svg { display: block; width: 100%; overflow: visible; }
.tg-chip:hover, .tg-chip:focus-visible { animation: tg-swing .8s ease-in-out; }
.tg-chip:active .tg-stamp { transform: translateY(3px); }
@keyframes tg-swing { 25% { rotate: 5deg; } 60% { rotate: -3deg; } }
.ga3-panel { overflow-y: auto; }
.ga3-body { flex: none; overflow: visible; }
.tg-gate {
  position: relative; height: 330px; margin-bottom: 14px; overflow: hidden;
  border-radius: 20px; border: 1px solid rgb(var(--fp-gold) / 0.28);
  background: rgb(var(--fp-bg)); perspective: 800px;
  box-shadow: 0 20px 40px -28px rgb(0 0 0 / 0.5), inset 0 1px 0 rgb(var(--fp-line) / 0.08);
}
.tg-sky {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(120% 85% at 50% 0%, rgb(var(--fp-hero-start)) 0%, rgb(var(--fp-card-deep)) 46%, rgb(var(--fp-bg)) 82%);
}
.tg-sun {
  position: absolute; top: 30px; left: 50%; translate: -50% 0;
  width: 220px; height: 220px; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgb(var(--fp-gold-bright) / 0.34), rgb(var(--fp-accent) / 0.16) 44%, transparent 70%);
  filter: blur(2px);
}
.tg-stars {
  position: absolute; inset: 0; pointer-events: none; opacity: 0.5;
  background-image: radial-gradient(1.5px 1.5px at 22% 18%, rgb(var(--fp-gold-bright) / 0.7), transparent), radial-gradient(1.5px 1.5px at 74% 14%, rgb(var(--fp-gold-bright) / 0.55), transparent), radial-gradient(1px 1px at 36% 34%, rgb(var(--fp-gold-bright) / 0.5), transparent), radial-gradient(1px 1px at 86% 38%, rgb(var(--fp-gold-bright) / 0.45), transparent), radial-gradient(1.5px 1.5px at 12% 46%, rgb(var(--fp-gold-bright) / 0.4), transparent);
}
.tg-ridge { position: absolute; left: -6%; right: -6%; bottom: 42px; height: 104px; pointer-events: none; }
.tg-ridge--back { background: linear-gradient(180deg, rgb(var(--fp-accent-deep) / 0.34), rgb(var(--fp-accent-deep) / 0.1)); clip-path: polygon(0 76%, 10% 52%, 22% 66%, 35% 30%, 49% 60%, 62% 42%, 76% 68%, 88% 50%, 100% 72%, 100% 100%, 0 100%); }
.tg-ridge--front { background: linear-gradient(180deg, rgb(var(--fp-accent-deep) / 0.5), rgb(var(--fp-accent-deep) / 0.22)); clip-path: polygon(0 84%, 9% 66%, 19% 78%, 31% 54%, 44% 80%, 57% 62%, 70% 82%, 83% 66%, 93% 80%, 100% 72%, 100% 100%, 0 100%); }
.tg-ground { position: absolute; left: 0; right: 0; bottom: 0; height: 56px; pointer-events: none; background: linear-gradient(180deg, rgb(var(--fp-card-raised)), rgb(var(--fp-bg)) 76%); border-top: 1px solid rgb(var(--fp-gold) / 0.25); }
.tg-embers { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.tg-ember { position: absolute; bottom: 46px; width: 4px; height: 4px; border-radius: 50%; background: rgb(var(--fp-gold-bright)); box-shadow: 0 0 8px 2px rgb(var(--fp-accent) / 0.55); opacity: 0; animation: tg-ember 4.6s ease-in infinite; }
.tg-ember:nth-child(1) { left: 14%; animation-delay: 0.1s; }
.tg-ember:nth-child(2) { left: 28%; animation-delay: 1.5s; animation-duration: 5.2s; }
.tg-ember:nth-child(3) { left: 68%; animation-delay: 0.7s; animation-duration: 4.2s; }
.tg-ember:nth-child(4) { left: 82%; animation-delay: 2.3s; animation-duration: 5.6s; }
.tg-ember:nth-child(5) { left: 52%; animation-delay: 3.1s; animation-duration: 4.8s; }
@keyframes tg-ember {
  0% { opacity: 0; transform: translate3d(0, 0, 0) scale(0.6); }
  12% { opacity: 0.9; }
  100% { opacity: 0; transform: translate3d(16px, -170px, 0) scale(0.2); }
}
.tg-frame { position: absolute; inset: 8px; z-index: 3; border-radius: 14px; border: 1px solid rgb(var(--fp-gold) / 0.18); pointer-events: none; }
.tg-frame::before, .tg-frame::after { content: ""; position: absolute; width: 16px; height: 16px; border: 2px solid rgb(var(--fp-gold-bright) / 0.55); }
.tg-frame::before { top: -1px; left: -1px; border-right: 0; border-bottom: 0; border-top-left-radius: 14px; }
.tg-frame::after { right: -1px; bottom: -1px; border-top: 0; border-left: 0; border-bottom-right-radius: 14px; }
.tg-door { position: absolute; top: 0; bottom: 0; z-index: 5; width: 50%; display: grid; place-items: center; font-family: ui-serif, Georgia, serif; font-size: 64px; color: rgb(var(--fp-gold-bright)); background: repeating-linear-gradient(90deg, rgb(var(--fp-card-raised)) 0 22px, rgb(var(--fp-card-deep)) 22px 24px); box-shadow: inset 0 0 0 1px rgb(var(--fp-gold) / 0.25), inset 0 0 44px rgb(var(--fp-bg) / 0.35); pointer-events: none; animation: tg-open 1s 0.25s cubic-bezier(0.7, 0, 0.2, 1) forwards; }
.tg-door--l { left: 0; --to: -101%; }
.tg-door--r { right: 0; --to: 101%; }
@keyframes tg-open { to { translate: var(--to) 0; } }
.tg-aura { position: absolute; top: 22px; left: 0; right: 0; z-index: 1; display: flex; justify-content: center; }
.tg-aura__halo { position: absolute; top: 2px; left: 50%; translate: -50% 0; width: 172px; height: 172px; border-radius: 50%; pointer-events: none; background: radial-gradient(circle, rgb(var(--fp-gold) / 0.28), rgb(var(--fp-accent) / 0.12) 46%, transparent 70%); filter: blur(3px); }
.tg-aura__ring { position: absolute; top: -8px; left: 50%; translate: -50% 0; width: 152px; height: 152px; border-radius: 50%; border: 1px dashed rgb(var(--fp-gold-bright) / 0.4); pointer-events: none; animation: ga3-spin 26s linear infinite; }
.tg-board { position: absolute; inset: 158px 0 12px; z-index: 2; width: 192px; margin: auto; padding: 0; border: 0; background: transparent; transform-style: preserve-3d; transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); cursor: pointer; -webkit-tap-highlight-color: transparent; }
.tg-board.is-flipped { transform: rotateY(180deg); }
.tg-board:focus-visible { outline: 2px solid rgb(var(--fp-gold-bright)); outline-offset: 4px; border-radius: 18px; }
.tg-face {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; padding: 18px 10px 10px;
  border-radius: 16px 16px 10px 10px; border: 1px solid #e8bd80;
  background: linear-gradient(180deg, rgb(255 242 210 / 0.4), transparent 26%, transparent 72%, rgb(70 30 10 / 0.32)), repeating-linear-gradient(93deg, rgb(74 42 16 / 0.14) 0 1px, transparent 1px 7px), linear-gradient(135deg, #e3b678, #c69255 52%, #a9743d);
  color: #2a180c; text-align: center;
  box-shadow: 0 14px 28px -16px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 245, 220, 0.65), inset 0 0 0 3px rgba(90, 50, 20, 0.25), inset 0 0 0 4px rgba(255, 230, 180, 0.2);
  -webkit-backface-visibility: hidden; backface-visibility: hidden;
}
.tg-face::before { content: ""; position: absolute; top: 6px; left: 50%; translate: -50% 0; width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #6b4423, #2a160a 72%); box-shadow: 0 0 0 2px #e2b475, 0 0 0 3px rgba(90, 50, 20, 0.4); }
.tg-face--back { transform: rotateY(180deg); gap: 6px; padding-top: 14px; }
.tg-face--back::before { display: none; }
.tg-face__kicker { font-size: 8.5px; font-weight: 800; letter-spacing: 0.22em; color: rgb(58 32 14 / 0.8); }
.tg-face__name { max-width: 100%; font-family: ui-serif, Georgia, serif; font-size: 19px; font-weight: 900; line-height: 1.1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tg-face__seal { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9px; background: linear-gradient(145deg, #c63b2c, #8d2017); color: #fbe9c8; font-family: ui-serif, Georgia, serif; font-size: 19px; font-weight: 900; font-style: normal; box-shadow: 0 5px 12px -4px rgba(120, 20, 10, 0.75), inset 0 0 0 1.5px rgba(255, 230, 190, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.2); rotate: -6deg; }
.tg-face__hint { font-size: 8.5px; font-weight: 700; letter-spacing: 0.06em; color: rgb(58 32 14 / 0.68); }
.tg-face--back small { font-size: 8px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; color: rgb(58 32 14 / 0.72); }
.tg-face--back b { display: flex; align-items: center; gap: 6px; font-size: 10.5px; font-weight: 800; line-height: 1.2; }
.tg-face--back b svg { flex-shrink: 0; padding: 1.5px; border-radius: 50%; background: rgb(42 24 12 / 0.85); color: #f2d29c; box-sizing: content-box; }
@media (prefers-reduced-motion: reduce) { .tg-door { display: none; } .tg-board { transition: none; } .tg-ember { display: none; } .tg-aura__ring { animation: none; } .tg-chip:hover { animation: none; } }
@media (prefers-reduced-motion: reduce) {
  .ga3-back, .ga3-panel, .ga3-rise, .ga3-crest__ring, .ga3-dot { animation: none; }
  .ga3-close, .ga3-cta, .ga3-cta__arrow, .ga3-out, .ga3-inline, .ga3-alt { transition: none; }
}
`;

type GoogleAuthButtonProps = {
  /** "card" = kartu akun penuh, "inline" = tombol saja (di dalam modal), "chip" = widget akun di pojok atas halaman. */
  variant?: "card" | "inline" | "chip";
  /** Foto profil untuk avatar di widget akun (opsional). */
  avatarSrc?: string | null;
  /** Teks tombol varian "inline" saat belum login (default: "Masuk ke Fude"). */
  inlineLabel?: string;
};

export default function GoogleAuthButton({
  variant = "card",
  avatarSrc = null,
  inlineLabel = "Masuk ke Fude",
}: GoogleAuthButtonProps) {
  const supabase = useMemo(() => createClient(), []);

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  useBodyScrollLock(modalOpen);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [flipped, setFlipped] = useState(false);

  const popupWatcherRef = useRef<number | null>(null);
  const loginCompletionStartedRef = useRef(false);
  const noticeTimerRef = useRef<number | null>(null);
  const authPanelRef = useRef<HTMLDivElement>(null);
  const pressedOnBackdropRef = useRef(false);

  const stopPopupWatcher = () => {
    if (popupWatcherRef.current !== null) {
      window.clearInterval(popupWatcherRef.current);
      popupWatcherRef.current = null;
    }
  };

  const clearNoticeTimer = () => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
  };

  const mountedRef = useRef(false);

  const completeLogin = useCallback(async () => {
    // postMessage dan popup watcher bisa aktif hampir bersamaan.
    if (loginCompletionStartedRef.current) return;
    loginCompletionStartedRef.current = true;

    let currentUser: User | null = null;

    try {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      currentUser = data.user;

      if (!mountedRef.current) return;
      if (!currentUser) {
        throw new Error("Session belum berhasil dibaca. Coba login kembali.");
      }

      setUser(currentUser);
      setIsAdmin(false);
      setModalOpen(false);
      notifyFudeAuthChanged();

      // Popup desktop tidak selalu memicu event auth pada halaman utama.
      // Pulihkan data secara eksplisit setelah session berhasil dibaca.
      await connectAndSyncFudeNow(currentUser.id);

      // Gunakan identitas Google sebagai nama awal hanya jika profil masih
      // memakai nama default. Nama yang sudah dipilih pengguna tetap dijaga.
      const savedProfileName = getFudeProfile().name.trim();
      if (
        savedProfileName.toLocaleLowerCase("id-ID") ===
        DEFAULT_PROFILE.name.toLocaleLowerCase("id-ID")
      ) {
        const suggestedName = getSuggestedProfileName(currentUser);

        if (suggestedName) {
          saveFudeProfile({ name: suggestedName });

          // Simpan perubahan nama ke cloud; kegagalan sinkronisasi nama tidak
          // membatalkan login karena perubahan lokal tetap masuk antrean sync.
          try {
            await connectAndSyncFudeNow(currentUser.id);
          } catch (profileSyncError) {
            console.warn(
              "Nama profil tersimpan di perangkat, tetapi belum tersinkron ke cloud:",
              profileSyncError
            );
          }
        }
      }

      if (!mountedRef.current) return;
      setBusy(false);
      setError("");
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      setNotice("Akun Google berhasil terhubung.");
      noticeTimerRef.current = window.setTimeout(() => {
        setNotice("");
        noticeTimerRef.current = null;
      }, 3000);
    } catch (err) {
      if (!mountedRef.current) return;

      setBusy(false);
      setNotice("");

      if (currentUser) {
        setUser(currentUser);
        setModalOpen(false);
        setError(
          "Login berhasil, tetapi data belum bisa dimuat. Periksa koneksi lalu coba lagi."
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Login belum dapat diselesaikan. Silakan coba lagi."
        );
      }
    }
  }, [supabase]);

  useEffect(() => {
    let mounted = true;
    mountedRef.current = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      setUser(data.user);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setIsAdmin(false);
      setLoading(false);
    });

    const handleAuthResult = (type: unknown) => {
      if (type === "fude-google-auth-success") {
        stopPopupWatcher();
        void completeLogin();
      }

      if (type === "fude-google-auth-error") {
        stopPopupWatcher();
        setBusy(false);
        setError("Login Google belum berhasil. Silakan coba lagi.");
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      handleAuthResult(event.data?.type);
    };

    // COOP pada alur OAuth lintas domain bisa membuat window.opener terlepas.
    // BroadcastChannel tetap memungkinkan popup mengabari tab Fude utama.
    let authChannel: BroadcastChannel | null = null;
    try {
      authChannel = new BroadcastChannel("fude-google-auth");
      authChannel.onmessage = (event: MessageEvent) => {
        handleAuthResult(event.data?.type);
      };
    } catch {
      authChannel = null;
    }

    window.addEventListener("message", handleMessage);

    return () => {
      mounted = false;
      mountedRef.current = false;
      stopPopupWatcher();
      clearNoticeTimer();
      authChannel?.close();
      subscription.unsubscribe();
      window.removeEventListener("message", handleMessage);
    };
  }, [supabase, completeLogin]);

  // Tampilkan akses admin hanya setelah status akun diverifikasi oleh Supabase.
  useEffect(() => {
    if (!user) return;

    let active = true;

    const checkAdminAccess = async () => {
      try {
        const { data, error: adminError } = await supabase
          .from("fude_analytics_admins")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (active) {
          setIsAdmin(!adminError && Boolean(data));
        }
      } catch {
        if (active) setIsAdmin(false);
      }
    };

    void checkAdminAccess();

    return () => {
      active = false;
    };
  }, [supabase, user]);

  // Login lewat halaman Google biasa (pindah halaman penuh).
  // Google diarahkan langsung oleh aplikasi, bukan lewat domain Supabase.
  const startRedirectLogin = async () => {
    window.location.href = new URL("/api/auth/google/start", window.location.origin).toString();
  };

  // Tombol cadangan di HP: langsung ke halaman Google.
  const handleRedirectLogin = async () => {
    loginCompletionStartedRef.current = false;
    clearNoticeTimer();
    setNotice("");
    setBusy(true);
    setError("");

    try {
      await startRedirectLogin();
    } catch (err) {
      setBusy(false);
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat memulai login Google. Periksa koneksi lalu coba lagi."
      );
    }
  };

  const handleGoogleLogin = async () => {
    loginCompletionStartedRef.current = false;
    clearNoticeTimer();
    setNotice("");
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const isMobile = window.matchMedia(
        "(max-width: 767px)"
      ).matches;

      // HP: coba panel akun Google dari bawah layar (One Tap) dulu.
      // Kalau panel tidak bisa tampil, otomatis pakai halaman Google biasa.
      if (isMobile) {
        if (!USE_ONE_TAP) {
          await startRedirectLogin();
          return;
        }

        const result = await signInWithGoogleOneTap(supabase);

        if (result === "success") {
          await completeLogin();
          return;
        }

        if (result === "cancelled") {
          setBusy(false);
          return;
        }

        await startRedirectLogin();
        return;
      }

      // Buat jendela kosong langsung dari klik pengguna. Setelah itu baru
      // arahkan ke endpoint OAuth; pola ini lebih kompatibel dengan popup blocker.
      const popup = window.open(
        "about:blank",
        "fude-google-login",
        "popup=yes,width=520,height=680"
      );

      // Fallback jika browser tetap menolak jendela baru.
      if (!popup) {
        await startRedirectLogin();
        return;
      }

      popup.focus();
      popup.location.href = new URL(
        "/api/auth/google/start?popup=1",
        window.location.origin
      ).toString();

      // Periksa apabila pengguna menutup popup sendiri.
      popupWatcherRef.current = window.setInterval(() => {
        if (!popup.closed) return;

        stopPopupWatcher();

        void completeLogin();
      }, 500);
    } catch (err) {
      setBusy(false);
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat memulai login Google. Periksa koneksi lalu coba lagi."
      );
    }
  };

  const handleLogout = async () => {
    if (!user) return;

    setBusy(true);
    setError("");

    try {
      // Pastikan perubahan terakhir tersimpan di cloud sebelum cache lokal
      // dikosongkan. Jika sinkronisasi gagal, sesi tetap dipertahankan.
      await connectAndSyncFudeNow(user.id);

      const { error } = await supabase.auth.signOut({ scope: "global" });
      if (error) throw error;

      // Pastikan sesi benar-benar hilang sebelum reset+reload, agar
      // sinkronisasi otomatis tidak menarik ulang data akun.
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const { data } = await supabase.auth.getUser();
        if (!data.user) break;
        await supabase.auth.signOut({ scope: "global" });
        await new Promise((resolve) => window.setTimeout(resolve, 100));
      }

      await resetFudeLocalAccountData();

      // Hapus cookie sesi Supabase secara manual agar tidak ada sisa sesi
      // yang membuat sinkronisasi otomatis menarik ulang data akun.
      try {
        document.cookie.split(";").forEach((cookie) => {
          const name = cookie.split("=")[0].trim();
          if (name) {
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
          }
        });
      } catch {
        // Abaikan kegagalan pembersihan cookie; reload tetap dilakukan.
      }

      // Muat ulang halaman agar semua state React dan cache komponen
      // kembali ke kondisi tamu (data akun sudah aman di cloud).
      window.location.replace("/");
      return;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Belum bisa keluar dari akun. Periksa koneksi lalu coba lagi."
      );
    } finally {
      setBusy(false);
    }
  };

  const [profileName, setProfileName] = useState("");

  useEffect(() => {
    const refreshProfileName = () => {
      setProfileName(getFudeProfile().name.trim());
    };
    refreshProfileName();
    window.addEventListener(PROFILE_UPDATED_EVENT, refreshProfileName);
    return () =>
      window.removeEventListener(PROFILE_UPDATED_EVENT, refreshProfileName);
  }, []);

  const userName = user
    ? profileName ||
      String(
        user.user_metadata?.full_name ??
          user.user_metadata?.name ??
          user.email?.split("@", 1)[0] ??
          "Pelajar"
      ).trim() ||
      "Pelajar"
    : "";
  const userInitial = (userName.trim().charAt(0) || "F").toUpperCase();

  // Fokus ke panel saat modal terbuka, dan kembalikan fokus saat ditutup.
  useEffect(() => {
    if (!modalOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      authPanelRef.current?.focus({ preventScroll: true });
    }, 40);
    return () => {
      window.clearTimeout(focusTimer);
      previous?.focus?.();
    };
  }, [modalOpen]);

  // Tombol Escape menutup modal saat tidak sedang memproses.
  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, busy]);

  // Dibaca hanya saat modal terbuka (di browser).
  const frameLevel = modalOpen ? getLevelInfo(getFudeXp()).level : 1;
  const photo = modalOpen ? getFudeProfile() : DEFAULT_PROFILE;

  return (
    <>
      <style>{AUTH_MODAL_CSS}</style>

      {variant === "chip" ? (
        <div className="prof-acc">
          <button
            type="button"
            onClick={() => {
              setError("");
              setModalOpen(true);
            }}
            aria-label={user ? "Kelola akun Fude" : "Masuk atau daftar akun Fude"}
            className="tg-chip"
          >
            <svg viewBox="0 0 150 56" aria-hidden="true">
              <path d="M16 6H134L146 18V50H4V18Z" fill="#c99a5b" stroke="#6b4423" strokeWidth="3" />
              <path d="M10 30Q60 26 140 32M12 42Q80 46 138 40" fill="none" stroke="#6b4423" opacity=".3" />
              <circle cx="18" cy="20" r="4" fill="#2a1a0e" />
              <path d="M18 20Q4 8 12 0" fill="none" stroke="#b3342b" strokeWidth="3" />
              <rect className="tg-stamp" x="108" y="18" width="28" height="28" rx="4" fill="#b3342b" />
              <text x="122" y="38" textAnchor="middle" fontSize="17" fill="#fbe9c8">{user ? "旅" : "入"}</text>
              <text x="32" y="33" fontSize="17" fontWeight="900" fill="#2a1a0e">{user ? userName.split(" ")[0].slice(0, 7) : "Masuk"}</text>
              <text x="32" y="46" fontSize="9" fill="#4a2f18">{user ? "Tersambung" : "通行手形"}</text>
            </svg>
          </button>

          {notice && (
            <p
              role="status"
              className="prof-acc__note absolute right-0 top-full z-10 mt-2 flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[rgb(var(--fp-success)/0.35)] bg-[rgb(var(--fp-success-card)/0.92)] px-2.5 py-1.5 text-[10px] font-semibold text-[rgb(var(--fp-success))] shadow-lg backdrop-blur-md"
            >
              <Check size={12} />
              {notice}
            </p>
          )}
        </div>
      ) : variant === "inline" ? (
        <>
          {error && !modalOpen && (
            <p
              role="alert"
              className="mb-3 flex items-start gap-2 rounded-xl border border-[rgb(var(--fp-accent)/0.35)] bg-[rgb(var(--fp-accent)/0.1)] px-3 py-2.5 text-xs text-[rgb(var(--fp-accent))]"
            >
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="button"
            onClick={
              user
                ? () => {
                    setError("");
                    setModalOpen(true);
                  }
                : handleGoogleLogin
            }
            disabled={busy}
            className="ga3-inline"
          >
            {busy ? (
              <Loader2 size={18} className="animate-spin" />
            ) : !user ? (
              <span aria-hidden="true" className="ga3-inline__mark">
                入
              </span>
            ) : (
              <UserRound size={17} />
            )}
            {busy
              ? user
                ? "Memproses..."
                : "Menghubungkan..."
              : user
                ? "Kelola Akun"
                : inlineLabel}
          </button>

          {notice && (
            <p
              className="mt-3 text-center text-xs text-[rgb(var(--fp-success))]"
              role="status"
            >
              {notice}
            </p>
          )}
        </>
      ) : (
        <>
          <section className="relative overflow-hidden rounded-3xl border border-[rgb(var(--fp-gold)/0.24)] bg-[linear-gradient(140deg,rgb(var(--fp-card-raised)),rgb(var(--fp-card-deep)))] p-5 shadow-[0_18px_44px_-32px_rgba(0,0,0,0.85),inset_0_1px_0_rgb(255_255_255/0.05)] sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="absolute inset-0 bg-[radial-gradient(110%_120%_at_100%_0%,rgb(var(--fp-gold)/0.12),transparent_55%)]" />
              <span className="font-mincho absolute -right-4 -top-6 select-none text-[130px] leading-none text-[rgb(var(--fp-gold)/0.06)]">
                筆
              </span>
            </div>

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                {user ? (
                  <span className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full border border-[rgb(var(--fp-gold)/0.5)] bg-gradient-to-br from-[rgb(var(--fp-gold)/0.3)] to-[rgb(var(--fp-accent)/0.2)] text-2xl font-black text-[rgb(var(--fp-gold-pale))] shadow-[0_0_26px_rgb(var(--fp-gold)/0.2)]">
                    {userInitial}
                    <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-[rgb(var(--fp-card-deep))] bg-[rgb(var(--fp-success))] text-[rgb(var(--fp-bg))]">
                      <Check size={11} strokeWidth={3.5} />
                    </span>
                  </span>
                ) : (
                  <span className="relative grid h-16 w-16 shrink-0 place-items-center">
                    <span
                      aria-hidden="true"
                      className="fam-glow absolute inset-0 rounded-full bg-[radial-gradient(circle,rgb(var(--fp-gold)/0.3),transparent_70%)]"
                    />
                    <span className="font-mincho relative grid h-14 w-14 place-items-center rounded-2xl border border-[rgb(var(--fp-gold)/0.4)] bg-gradient-to-br from-[rgb(var(--fp-gold)/0.22)] to-[rgb(var(--fp-accent)/0.16)] text-2xl leading-none text-[rgb(var(--fp-gold-bright))] shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]">
                      筆
                    </span>
                  </span>
                )}

                <div className="min-w-0">
                  <p className="text-[10px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
                    AKUN FUDE
                  </p>

                  <h3 className="mt-0.5 text-lg font-black text-[rgb(var(--fp-text))]">
                    {loading
                      ? "Memeriksa akun..."
                      : user
                        ? `Halo, ${userName.split(" ")[0]}!`
                        : "Hubungkan akunmu"}
                  </h3>

                  <p className="mt-0.5 break-all text-xs text-[rgb(var(--fp-muted))]">
                    {loading
                      ? "Memeriksa status login"
                      : user?.email ??
                        "Gunakan Google untuk menyiapkan akun Fude."}
                  </p>

                  {user && !loading && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--fp-success)/0.35)] bg-[rgb(var(--fp-success)/0.1)] px-2.5 py-1 text-[10px] font-bold text-[rgb(var(--fp-success))]">
                        <span className="fam-dot h-1.5 w-1.5 rounded-full bg-[rgb(var(--fp-success))]" />
                        Tersambung ke akun
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn)/0.5)] px-2.5 py-1 text-[10px] font-semibold text-[rgb(var(--fp-muted))]">
                        <Check size={12} />
                        Progres tersimpan di cloud
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setModalOpen(true);
                }}
                disabled={loading}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[rgb(var(--fp-accent))] to-[rgb(var(--fp-accent-deep))] px-5 py-3.5 text-sm font-black text-[rgb(var(--fp-on-accent))] shadow-[0_10px_24px_rgb(var(--fp-accent)/0.3)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55"
              >
                {user ? <UserRound size={16} /> : <LogIn size={16} />}
                {user ? "Kelola Akun" : "Masuk / Daftar"}
              </button>
            </div>

            {notice && (
              <p
                className="relative mt-4 flex items-center gap-2 rounded-xl border border-[rgb(var(--fp-success)/0.35)] bg-[rgb(var(--fp-success)/0.1)] px-3 py-2.5 text-xs text-[rgb(var(--fp-success))]"
                role="status"
              >
                <Check size={14} className="shrink-0" />
                {notice}
              </p>
            )}

            {error && !modalOpen && (
              <p
                className="relative mt-4 flex items-start gap-2 rounded-xl border border-[rgb(var(--fp-accent)/0.35)] bg-[rgb(var(--fp-accent)/0.1)] px-3 py-2.5 text-xs text-[rgb(var(--fp-accent))]"
                role="alert"
              >
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </p>
            )}
          </section>

          {isAdmin && (
            <Link
              href="/admin"
              className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[linear-gradient(120deg,rgb(var(--fp-gold)/0.12),rgb(var(--fp-accent)/0.1))] px-4 py-3 transition duration-200 hover:-translate-y-0.5 hover:border-[rgb(var(--fp-gold)/0.55)] hover:brightness-110 active:translate-y-0"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[rgb(var(--fp-gold)/0.35)] bg-[rgb(var(--fp-gold)/0.12)] text-[rgb(var(--fp-gold-bright))]">
                  <BarChart3 size={19} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[rgb(var(--fp-text))]">
                    Panel Admin
                  </span>
                  <span className="mt-0.5 block text-xs text-[rgb(var(--fp-muted))]">
                    Analitik pengunjung Fude
                  </span>
                </span>
              </span>
              <ArrowUpRight
                size={18}
                className="shrink-0 text-[rgb(var(--fp-gold-bright))]"
              />
            </Link>
          )}
        </>
      )}

      {modalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="ga3-back fixed inset-0 z-[1000] flex items-end justify-center bg-[#07080B]/78 backdrop-blur-lg sm:items-center sm:p-6"
            onPointerDown={(event) => {
              pressedOnBackdropRef.current =
                event.target === event.currentTarget;
            }}
            onClick={(event) => {
              if (
                pressedOnBackdropRef.current &&
                event.target === event.currentTarget &&
                !busy
              ) {
                setModalOpen(false);
              }
              pressedOnBackdropRef.current = false;
            }}
          >
            <style>{AUTH_MODAL_CSS}</style>

            <section
              ref={authPanelRef}
              role="dialog"
              aria-modal="true"
              aria-busy={busy}
              aria-labelledby="fude-auth-title"
              tabIndex={-1}
              className="ga3-panel"
            >
              <span aria-hidden="true" className="ga3-glow" />
              <span aria-hidden="true" className="ga3-enso ga3-enso--a" />
              <span aria-hidden="true" className="ga3-enso ga3-enso--b" />
              <span aria-hidden="true" className="ga3-grab sm:hidden" />

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={busy}
                aria-label="Tutup"
                className="ga3-close"
              >
                <X size={18} />
              </button>

              <header className="ga3-head">
                <div className="tg-gate">
                  <span aria-hidden="true" className="tg-sky" />
                  <span aria-hidden="true" className="tg-sun" />
                  <span aria-hidden="true" className="tg-stars" />
                  <span aria-hidden="true" className="tg-ridge tg-ridge--back" />
                  <span aria-hidden="true" className="tg-ridge tg-ridge--front" />
                  <span aria-hidden="true" className="tg-ground" />
                  <span aria-hidden="true" className="tg-embers">
                    <span className="tg-ember" />
                    <span className="tg-ember" />
                    <span className="tg-ember" />
                    <span className="tg-ember" />
                    <span className="tg-ember" />
                  </span>
                  <span aria-hidden="true" className="tg-door tg-door--l">関</span>
                  <span aria-hidden="true" className="tg-door tg-door--r">所</span>
                  <span aria-hidden="true" className="tg-frame" />
                  <div className="tg-aura">
                    <span aria-hidden="true" className="tg-aura__halo" />
                    <span aria-hidden="true" className="tg-aura__ring" />
                    <RankFrame level={frameLevel} className="h-[112px] w-[112px]" innerBackground="rgb(var(--fp-card-deep))">
                      <div className="flex h-full w-full items-center justify-center">
                        <ProfilePicture
                          photoPositionX={photo.photoPositionX}
                          photoPositionY={photo.photoPositionY}
                          photoZoom={photo.photoZoom}
                          photoSrc={avatarSrc}
                          size={96}
                        />
                      </div>
                    </RankFrame>
                  </div>
                  <button
                    type="button"
                    className={flipped ? "tg-board is-flipped" : "tg-board"}
                    onClick={() => setFlipped(!flipped)}
                    aria-pressed={flipped}
                    aria-label={flipped ? "Lihat sisi depan kartu" : "Lihat rincian yang tersimpan"}
                  >
                    <span className="tg-face" aria-hidden={flipped}>
                      <small className="tg-face__kicker">通行手形</small>
                      <strong className="tg-face__name">{user ? userName.split(" ")[0] : "Pengembara"}</strong>
                      <i className="tg-face__seal">{user ? "旅" : "仮"}</i>
                      <small className="tg-face__hint">Ketuk untuk balik</small>
                    </span>
                    <span className="tg-face tg-face--back" aria-hidden={!flipped}>
                      <small>Yang ikut tersimpan</small>
                      <b><Check size={10} strokeWidth={3.5} /> Progres bab dan JLPT</b>
                      <b><Check size={10} strokeWidth={3.5} /> Token dan bingkai</b>
                      <b><Check size={10} strokeWidth={3.5} /> Foto profil</b>
                    </span>
                  </button>
                </div>
                <p className="ga3-kicker">AKUN FUDE</p>
                <h2 id="fude-auth-title" className="ga3-title">
                  {user ? "Izin jalanmu aktif" : "Berhenti dulu di pos"}
                </h2>
                <p className="ga3-sub">
                  {user
                    ? "Akunmu tersambung dan progres tersimpan di cloud."
                    : "Masuk supaya perjalananmu bisa dilanjutkan di perangkat lain."}
                </p>
              </header>

              <div className="ga3-body">
                {user ? (
                  <>
                    <div
                      className="ga3-id ga3-rise"
                      style={{ "--i": 0 } as CSSProperties}
                    >
                      <div className="ga3-id__top">
                        <span aria-hidden="true" className="ga3-id__avatar">
                          {userInitial}
                        </span>
                        <div className="min-w-0">
                          <p className="ga3-id__name">{userName}</p>
                          <p className="ga3-id__mail">{user.email}</p>
                        </div>
                      </div>
                      <ul className="ga3-id__rows">
                        <li>
                          <span aria-hidden="true" className="ga3-id__tick">
                            <Check size={11} strokeWidth={3.5} />
                          </span>
                          <span>Akun tersambung</span>
                          <em>Aktif</em>
                        </li>
                        <li>
                          <span aria-hidden="true" className="ga3-id__tick">
                            <Check size={11} strokeWidth={3.5} />
                          </span>
                          <span>Progres tersimpan di cloud</span>
                          <em>Sinkron</em>
                        </li>
                      </ul>
                      {error && (
                        <div role="alert" className="ga3-err">
                          <AlertCircle size={14} className="mt-0.5 shrink-0" />
                          <span>{error}</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={busy}
                        className="ga3-out ga3-rise"
                        style={{ "--i": 1 } as CSSProperties}
                      >
                        {busy ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <LogOut size={15} />
                        )}
                        {busy ? "Memproses..." : "Keluar dari akun"}
                      </button>
                    </div>
                    <p
                      className="ga3-note ga3-rise"
                      style={{ "--i": 2 } as CSSProperties}
                    >
                      Progres belajar, token, dan bingkai di perangkat ini
                      tersimpan ke akunmu.
                    </p>
                  </>
                ) : (
                  <>
                    {error && (
                      <div role="alert" className="ga3-err">
                        <AlertCircle size={14} className="mt-0.5 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={busy}
                      className="ga3-cta ga3-rise"
                      style={{ "--i": 1 } as CSSProperties}
                    >
                      {busy ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <span aria-hidden="true" className="ga3-cta__mark">
                          印
                        </span>
                      )}
                      <span>{busy ? "Menghubungkan..." : "Masuk dengan Google"}</span>
                      {!busy && (
                        <span aria-hidden="true" className="ga3-cta__arrow">
                          →
                        </span>
                      )}
                    </button>

                    {USE_ONE_TAP && (
                      <button
                        type="button"
                        onClick={handleRedirectLogin}
                        className="ga3-alt md:hidden"
                      >
                        Panel akun tidak muncul? Lanjut lewat halaman Google
                      </button>
                    )}

                    <p className="ga3-hint">
                      Akun diverifikasi aman lewat Google. Tanpa perlu daftar
                      ulang.
                    </p>
                  </>
                )}
              </div>

              <p className="ga3-foot">
                Setelah login, data akun dimuat otomatis. Saat logout, profil
                perangkat kembali ke awal tanpa menghapus data cloud.
              </p>
            </section>
          </div>,
          document.body
        )}
    </>
  );
}