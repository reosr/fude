/**
 * Posisi kursor bersama untuk semua aura dan orb. Hanya satu pendengar untuk seluruh halaman.
 *
 * Hanya aktif di perangkat dengan mouse (hover + pointer halus) dan kalau pengguna tidak memilih
 * "kurangi gerakan". Di HP / tablet selalu mengembalikan false, jadi tidak ada biaya sama sekali.
 */
const st = { x: 0, y: 0, on: false };
let ready = false;
let supported = false;

function setup() {
  if (ready || typeof window === "undefined") return;
  ready = true;
  supported =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!supported) return;
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      st.x = e.clientX;
      st.y = e.clientY;
      st.on = true;
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => { st.on = false; });
  window.addEventListener("blur", () => { st.on = false; });
}

/**
 * Isi `out` dengan posisi kursor relatif terhadap pusat elemen (px CSS, y ke bawah).
 * Mengembalikan false bila kursor tidak tersedia / sedang di luar jendela.
 */
export function readPointer(el: Element, out: { x: number; y: number }): boolean {
  setup();
  if (!supported || !st.on) return false;
  const r = el.getBoundingClientRect();
  out.x = st.x - (r.left + r.width / 2);
  out.y = st.y - (r.top + r.height / 2);
  return true;
}
