import type { CSSProperties, ReactNode } from "react";

/* Ilustrasi garis editorial per materi: satu warna tinta, satu aksen emas,
   tanpa ekspresi wajah. Adegannya sehari-hari (dua orang mengobrol, menunjuk
   benda, dsb.), bukan ikon.

   Animasi adegan mini (lihat CSS .ls-illus): tokoh masuk dari samping, lengan
   menunjuk-nunjuk benda, benda ikut bergoyang, gelembung tanya muncul lalu
   menguap, dan seterusnya. Semua gerak berulang memakai periode 6s yang sama
   supaya ketukannya jatuh bersamaan. */

type Scene =
  | "intro"
  | "negative"
  | "question"
  | "affiliation"
  | "also"
  | "age"
  | "exist"
  | "place"
  | "time"
  | "past"
  | "want"
  | "describe"
  | "objects"
  | "choice"
  | "direction"
  | "calendar"
  | "transport"
  | "together"
  | "tool"
  | "give"
  | "ability"
  | "opinion"
  | "request"
  | "rule"
  | "prepare"
  | "polite"
  | "spill"
  | "taste"
  | "generic";

const BAB1_SCENES: Scene[] = ["intro", "negative", "question", "affiliation", "also", "age"];

/* Adegan per pola untuk Bab 1–50 (Minna no Nihongo N5 & N4). Setiap larik
   sejajar dengan urutan pola grammar di bab tersebut. Tema adegan mengikuti
   situasi sehari-hari yang biasa dipakai pola itu: menunjuk benda, bertanya
   arah, memberi bingkisan, membaca pengumuman, dan sebagainya. */
const BAB_SCENES: Record<number, Scene[]> = {
  1: BAB1_SCENES,
  2: ["objects", "choice", "objects", "prepare", "objects", "choice"],
  3: ["direction", "direction", "place", "direction", "affiliation", "affiliation", "want"],
  4: ["time", "calendar", "time", "time", "time", "past"],
  5: ["place", "transport", "together", "calendar", "age", "calendar", "transport", "together"],
  6: ["tool", "prepare", "place", "together", "together", "prepare", "negative"],
  7: ["tool", "opinion", "opinion", "give", "give", "past"],
  8: ["describe", "negative", "objects", "describe", "question", "choice", "choice", "also", "choice"],
  9: ["describe", "ability", "ability", "objects", "question"],
  10: ["exist", "exist", "exist", "place", "place", "objects"],
  11: ["objects", "objects", "calendar", "time", "time", "time", "choice"],
  12: ["past", "choice", "negative", "choice", "choice", "past"],
  13: ["want", "want", "place", "question"],
  14: ["tool", "request", "request", "tool", "tool", "request"],
  15: ["request", "rule", "prepare", "tool", "opinion"],
  16: ["prepare", "prepare", "describe", "describe", "opinion"],
  17: ["rule", "rule", "rule", "choice", "calendar", "prepare"],
  18: ["ability", "ability", "ability", "calendar"],
  19: ["past", "past", "tool", "describe"],
  20: ["tool", "describe", "describe", "objects", "opinion"],
  21: ["opinion", "opinion", "opinion", "opinion", "opinion", "describe"],
  22: ["objects", "objects", "tool", "describe", "prepare"],
  23: ["calendar", "calendar", "calendar", "direction"],
  24: ["give", "give", "give", "give", "polite"],
  25: ["direction", "direction", "direction", "spill", "spill"],
  26: ["opinion", "opinion", "opinion", "question", "request", "opinion"],
  27: ["ability", "describe", "tool", "choice"],
  28: ["prepare", "calendar", "opinion", "spill"],
  29: ["prepare", "prepare", "past", "spill", "spill"],
  30: ["prepare", "prepare", "prepare", "prepare", "time"],
  31: ["together", "calendar", "past", "calendar", "calendar", "question"],
  32: ["opinion", "opinion", "opinion", "time"],
  33: ["request", "rule", "tool", "opinion", "opinion"],
  34: ["prepare", "calendar", "tool", "prepare", "tool"],
  35: ["direction", "direction", "direction", "question", "choice"],
  36: ["prepare", "ability", "ability", "request"],
  37: ["spill", "spill", "spill", "prepare", "spill"],
  38: ["opinion", "ability", "spill", "opinion", "opinion"],
  39: ["prepare", "describe", "opinion", "spill", "prepare"],
  40: ["question", "choice", "taste"],
  41: ["polite", "give", "give", "give", "request"],
  42: ["prepare", "prepare", "tool", "tool", "time", "objects"],
  43: ["choice", "taste", "taste"],
  44: ["taste", "tool", "prepare", "choice", "choice"],
  45: ["direction", "spill", "request", "spill"],
  46: ["calendar", "past", "opinion", "negative", "opinion"],
  47: ["opinion", "opinion", "taste", "opinion", "opinion"],
  48: ["polite", "request", "polite"],
  49: ["polite", "polite", "polite", "polite", "request"],
  50: ["polite", "give", "polite", "polite", "give"],
};

const SCENE_LABEL: Record<Scene, string> = {
  intro: "Ilustrasi dua orang berkenalan sambil bertukar papan nama",
  negative: "Ilustrasi seseorang menunjukkan kartu yang disilang kepada temannya",
  question: "Ilustrasi teman menunjuk benda sambil bertanya",
  affiliation: "Ilustrasi dua rekan berbadge di depan gedung kantor",
  also: "Ilustrasi dua teman sama-sama membawa tas yang sama",
  age: "Ilustrasi dua teman merayakan ulang tahun dengan kue berlilin",
  exist: "Ilustrasi seseorang menunjuk barang di atas meja",
  place: "Ilustrasi dua orang berjalan menuju sebuah rumah",
  time: "Ilustrasi seseorang melihat jam",
  past: "Ilustrasi seseorang menandai kalender",
  want: "Ilustrasi seseorang melihat barang di rak toko",
  describe: "Ilustrasi seseorang mengagumi bunga",
  objects: "Ilustrasi dua orang membicarakan barang-barang di atas meja",
  choice: "Ilustrasi dua orang membandingkan dua barang untuk dipilih",
  direction: "Ilustrasi dua orang membaca rambu petunjuk arah",
  calendar: "Ilustrasi seseorang melingkari tanggal di kalender",
  transport: "Ilustrasi seseorang membawa koper menunggu bus",
  together: "Ilustrasi dua orang berjalan bersama di bawah satu payung",
  tool: "Ilustrasi seseorang melukis di kanvas dengan alat lukis",
  give: "Ilustrasi seseorang menyerahkan bingkisan kepada temannya",
  ability: "Ilustrasi seseorang memainkan gitar dengan kilau nada",
  opinion: "Ilustrasi dua orang mengobrol dengan gelembung pendapat",
  request: "Ilustrasi seseorang membungkuk meminta bantuan sambil menunjuk catatan",
  rule: "Ilustrasi papan pemberitahuan dengan tanda larangan dan kewajiban",
  prepare: "Ilustrasi seseorang menata barang di meja sebagai persiapan",
  polite: "Ilustrasi dua orang saling membungkuk dengan sikap hormat",
  spill: "Ilustrasi cangkir tumpah dan seseorang terkejut melihatnya",
  taste: "Ilustrasi seseorang mencicipi masakan dari mangkuk beruap",
  generic: "Ilustrasi dua orang membaca buku bersama",
};

export function pickIllustrationScene(
  bab: number,
  patternIndex: number,
  formula: string[] = [],
  goal = "",
): Scene {
  const mapped = BAB_SCENES[bab]?.[patternIndex];
  if (mapped) return mapped;
  const text = `${goal} ${formula.join(" ")}`;
  if (/[?？]|か$|tanya|apakah/i.test(text)) return "question";
  if (/じゃ|ない|ません|bukan|sangkal/i.test(text)) return "negative";
  if (/ました|past|dulu|kemarin|sudah/i.test(text)) return "past";
  if (/います|あります|ada\b|berapa banyak/i.test(text)) return "exist";
  if (/へ|で|tempat|pergi|ke\b|dari\b/i.test(text)) return "place";
  if (/時|時間|waktu|jam|pukul/i.test(text)) return "time";
  if (/たい|ingin|mau/i.test(text)) return "want";
  if (/形容|sifat|bagus|indah|enak/i.test(text)) return "describe";
  return "generic";
}

/* Orang: kepala + bahu. `enter` membuatnya masuk dari samping saat adegan dimulai. */
function Person({
  x,
  y,
  s = 0.92,
  flip = false,
  enter = "l",
  delay,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  enter?: "l" | "r";
  delay?: string;
}) {
  return (
    <g className={enter === "l" ? "mi-enter-l" : "mi-enter-r"} style={delay ? { animationDelay: delay } : undefined}>
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        <g className="mi-idle">
          <circle className="mi-line" pathLength={100} cx="0" cy="-42" r="11" />
          <path className="mi-line" pathLength={100} d="M-20 0c0-14 9-24 20-24s20 10 20 24" />
        </g>
      </g>
    </g>
  );
}

/* Lengan penunjuk: berangkat dari bahu lalu terangkat dan menusuk ke arah benda
   tiap putaran. `dir` = -1 untuk orang di kiri, +1 untuk orang di kanan
   (keduanya membuat ujung lengan terangkat menjauh lalu kembali menyentuh). */
function Arm({
  from,
  d,
  dir = -1,
  finger,
  delay,
}: {
  from: [number, number];
  d: string;
  dir?: -1 | 1;
  finger?: [number, number];
  delay?: string;
}) {
  const style = {
    transformOrigin: `${from[0]}px ${from[1]}px`,
    "--mi-raise": `${dir * 12}deg`,
    ...(delay ? { animationDelay: delay } : {}),
  } as CSSProperties;
  return (
    <g className="mi-arm" style={style}>
      <path className="mi-line" pathLength={100} d={d} />
      {finger && (
        <circle
          className="mi-dot mi-flick"
          style={delay ? { animationDelay: delay } : undefined}
          cx={finger[0]}
          cy={finger[1]}
          r="2"
        />
      )}
    </g>
  );
}

function Ground({ y = 100, x1 = 10, x2 = 110 }: { y?: number; x1?: number; x2?: number }) {
  return <path className="mi-line mi-accent" pathLength={100} d={`M${x1} ${y}H${x2}`} />;
}

/* Kilau kecil yang berdenyut bergantian. */
function Spark({ x, y, s = 1, delay }: { x: number; y: number; s?: number; delay?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        className="mi-twinkle"
        style={delay ? { animationDelay: delay } : undefined}
        pathLength={100}
        d="M0 -7l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"
      />
    </g>
  );
}

/* Tas yang dibawa kedua teman di adegan "juga". */
function Bag({ x, delay }: { x: number; delay?: string }) {
  return (
    <g className="mi-lift" style={delay ? { animationDelay: delay } : undefined}>
      <rect className="mi-line" pathLength={100} x={x} y="70" width="16" height="15" rx="2" />
      <path className="mi-line" pathLength={100} d={`M${x + 4} 70c0-5 8-5 8 0`} />
    </g>
  );
}

/* Asap kecil di atas lilin. */
function Smoke({ x, y, delay }: { x: number; y: number; delay?: string }) {
  return (
    <path
      className="mi-smoke"
      style={delay ? { animationDelay: delay } : undefined}
      pathLength={100}
      d={`M${x} ${y}c-2-3 2-5 0-8 2-2 0-4-1-6`}
    />
  );
}

function sceneArt(scene: Scene): ReactNode {
  switch (scene) {
    case "intro":
      return (
        <>
          <g className="mi-nod" style={{ transformOrigin: "32px 100px" }}>
            <Person x={32} y={100} s={1} enter="l" />
            <Arm from={[38, 84]} d="M46 84l7-5" finger={[53, 79]} />
          </g>
          <Person x={88} y={100} s={1} flip enter="r" delay="0.45s" />
          <g className="mi-pop-in">
            <g className="mi-float">
              <rect className="mi-line" pathLength={100} x="50" y="69" width="20" height="14" rx="1.5" />
              <path className="mi-line" pathLength={100} d="M54 74h12M54 78h7" />
            </g>
          </g>
          <Spark x={60} y={34} />
          <Spark x={76} y={22} s={0.55} delay="2.3s" />
          <Spark x={44} y={26} s={0.45} delay="2.7s" />
          <Ground />
        </>
      );
    case "negative":
      return (
        <>
          <g className="mi-bob">
            <Person x={28} y={100} s={0.95} enter="l" />
            <Arm from={[38, 82]} d="M40 82c3 0 5-1 7-3" delay="1.9s" />
            <g className="mi-poke" style={{ animationDelay: "1.9s" }}>
              <rect className="mi-line" pathLength={100} x="46" y="58" width="28" height="22" rx="2" />
              <path className="mi-line" pathLength={100} d="M52 65h12M52 70h8" />
              <path className="mi-line mi-accent mi-redraw" pathLength={100} d="M50 62l20 14" />
              <path className="mi-line mi-accent mi-redraw" pathLength={100} d="M70 62l-20 14" />
            </g>
          </g>
          <Person x={94} y={100} s={0.9} flip enter="r" delay="0.45s" />
          <Spark x={106} y={64} s={0.5} delay="2.3s" />
          <Ground />
        </>
      );
    case "question":
      return (
        <>
          <Person x={24} y={100} s={0.9} enter="l" />
          <Arm from={[38, 84]} d="M38 84l11-11" finger={[52, 70]} />
          <path className="mi-line" pathLength={100} d="M46 79h34M52 79v21M74 79v21" />
          <g className="mi-poke">
            <rect className="mi-line" pathLength={100} x="53" y="58" width="20" height="21" rx="2" />
            <path className="mi-line" pathLength={100} d="M63 58v21M53 66h20" />
          </g>
          <Person x={96} y={100} s={0.9} flip enter="r" delay="0.45s" />
          <g className="mi-bubble">
            <rect className="mi-line" pathLength={100} x="87" y="11" width="28" height="25" rx="9" />
            <path className="mi-line" pathLength={100} d="M97 36l-3 8 9-7" />
            <text x="101" y="31" textAnchor="middle" className="mi-q">?</text>
          </g>
          <Spark x={82} y={7} s={0.55} delay="2.2s" />
          <Spark x={118} y={22} s={0.6} delay="2.5s" />
          <Ground x1={8} x2={112} />
        </>
      );
    case "affiliation":
      return (
        <>
          <Person x={22} y={100} s={0.88} enter="l" />
          <g className="mi-bob" style={{ animationDelay: "0.15s" }}>
            <path className="mi-line" pathLength={100} d="M22 66v8" />
            <rect className="mi-line mi-accent" pathLength={100} x="17" y="74" width="10" height="8" rx="1" />
          </g>
          <Person x={58} y={100} s={0.88} enter="l" delay="0.35s" />
          <g className="mi-bob" style={{ animationDelay: "0.6s" }}>
            <path className="mi-line" pathLength={100} d="M58 66v8" />
            <rect className="mi-line mi-accent" pathLength={100} x="53" y="74" width="10" height="8" rx="1" />
          </g>
          <g className="mi-pop-in" style={{ animationDelay: "0.6s" }}>
            <path className="mi-line" pathLength={100} d="M82 58l17-14 17 14" />
            <path className="mi-line" pathLength={100} d="M88 62v36M99 62v36M110 62v36" />
            <path className="mi-line" pathLength={100} d="M82 98h36" />
          </g>
          <g className="mi-flag" style={{ transformOrigin: "99px 44px" }}>
            <path className="mi-line mi-accent" pathLength={100} d="M99 44V28l10 3-10 3" />
          </g>
          <Spark x={116} y={34} s={0.5} delay="2.4s" />
          <Ground x1={6} x2={114} y={104} />
        </>
      );
    case "also":
      return (
        <>
          <Person x={30} y={100} s={0.9} enter="l" />
          <Person x={90} y={100} s={0.9} flip enter="r" delay="0.35s" />
          <Bag x={38} />
          <Bag x={66} delay="1.9s" />
          <Spark x={60} y={34} />
          <Spark x={48} y={46} s={0.5} delay="2.3s" />
          <Spark x={72} y={46} s={0.5} delay="2.7s" />
          <Ground />
        </>
      );
    case "age":
      return (
        <>
          <Person x={24} y={100} s={0.92} enter="l" />
          <Arm from={[39, 84]} d="M39 84l8-8" finger={[47, 76]} />
          <g className="mi-pop-in" style={{ animationDelay: "0.65s" }}>
            <rect className="mi-line" pathLength={100} x="48" y="76" width="30" height="17" rx="2" />
            <path className="mi-line" pathLength={100} d="M48 84h30" />
            <path className="mi-line" pathLength={100} d="M54 76V65M63 76V65M72 76V65" />
          </g>
          <g className="mi-flame" style={{ transformOrigin: "54px 62px" }}>
            <path className="mi-line mi-accent" pathLength={100} d="M54 65c-3-3-2-6 0-9 2 3 3 6 0 9z" />
          </g>
          <g className="mi-flame mi-flame--late" style={{ transformOrigin: "63px 62px" }}>
            <path className="mi-line mi-accent" pathLength={100} d="M63 65c-3-3-2-6 0-9 2 3 3 6 0 9z" />
          </g>
          <g className="mi-flame mi-flame--later" style={{ transformOrigin: "72px 62px" }}>
            <path className="mi-line mi-accent" pathLength={100} d="M72 65c-3-3-2-6 0-9 2 3 3 6 0 9z" />
          </g>
          <Smoke x={54} y={53} />
          <Smoke x={63} y={53} delay="2.15s" />
          <Smoke x={72} y={53} delay="2.3s" />
          <Person x={96} y={100} s={0.9} flip enter="r" delay="0.45s" />
          <Arm from={[80, 84]} d="M80 84l-8-8" dir={1} finger={[72, 76]} />
          <Spark x={38} y={40} s={0.5} delay="2.3s" />
          <Spark x={82} y={40} s={0.5} delay="2.6s" />
          <Ground x1={8} x2={112} />
        </>
      );
    case "exist":
      return (
        <>
          <Person x={24} y={100} s={0.9} enter="l" />
          <Arm from={[38, 84]} d="M38 84l13-12" finger={[54, 70]} />
          <path className="mi-line" pathLength={100} d="M46 78h60M52 78v22M100 78v22" />
          <g className="mi-poke">
            <rect className="mi-line" pathLength={100} x="63" y="54" width="24" height="24" rx="2" />
            <path className="mi-line mi-accent" pathLength={100} d="M63 62h24" />
          </g>
          <Spark x={92} y={46} s={0.5} delay="2.4s" />
          <Ground x1={8} x2={112} />
        </>
      );
    case "place":
      return (
        <>
          <g className="mi-pop-in" style={{ animationDelay: "0.3s" }}>
            <path className="mi-line" pathLength={100} d="M10 100V64l18-14 18 14v36" />
            <path className="mi-line" pathLength={100} d="M22 100V80h11v20" />
          </g>
          <Person x={64} y={100} s={0.82} enter="r" delay="0.15s" />
          <Person x={94} y={100} s={0.78} flip enter="r" delay="0.4s" />
          <path className="mi-line mi-accent mi-dash" pathLength={100} d="M54 84c-8-1-13-5-18-11" />
          <path className="mi-line mi-accent mi-blink" pathLength={100} d="M36 75l1-4-4 1" />
          <Ground x1={6} x2={114} />
        </>
      );
    case "time":
      return (
        <>
          <Person x={26} y={100} s={0.95} enter="l" />
          <Arm from={[41, 84]} d="M41 84l10-12" delay="1.9s" />
          <g className="mi-float">
            <circle className="mi-line" pathLength={100} cx="86" cy="44" r="26" />
            <path className="mi-line" pathLength={100} d="M86 18v5M86 65v5M60 44h5M107 44h5" />
            <path className="mi-line mi-tick" pathLength={100} d="M86 44V28" style={{ transformOrigin: "86px 44px" }} />
            <path className="mi-line mi-accent mi-tick" pathLength={100} d="M86 44l12 7" style={{ transformOrigin: "86px 44px" }} />
            <circle className="mi-dot mi-pulse" cx="86" cy="44" r="2.2" />
          </g>
          <Spark x={62} y={24} s={0.5} delay="2.3s" />
          <Ground x1={8} x2={112} />
        </>
      );
    case "past":
      return (
        <>
          <Person x={26} y={100} s={0.95} enter="l" />
          <Arm from={[41, 84]} d="M41 84l11-11" finger={[53, 72]} />
          <g className="mi-pop-in" style={{ animationDelay: "0.55s" }}>
            <rect className="mi-line" pathLength={100} x="58" y="28" width="46" height="58" rx="3" />
            <path className="mi-line" pathLength={100} d="M58 44h46M70 24v10M92 24v10" />
            <path className="mi-line mi-accent mi-redraw" pathLength={100} d="M70 64l8 8 16-18" />
          </g>
          <Spark x={100} y={22} s={0.5} delay="2.3s" />
          <Ground x1={8} x2={114} />
        </>
      );
    case "want":
      return (
        <>
          <Person x={26} y={100} s={0.92} enter="l" />
          <Arm from={[40, 84]} d="M40 84l17-12" finger={[58, 71]} />
          <path className="mi-line" pathLength={100} d="M62 72h46M62 96h46" />
          <g className="mi-poke">
            <rect className="mi-line" pathLength={100} x="74" y="46" width="24" height="26" rx="2" />
            <path className="mi-line mi-accent" pathLength={100} d="M86 50v12M80 56h12" />
          </g>
          <Spark x={104} y={44} s={0.5} delay="2.3s" />
          <Ground x1={8} x2={112} />
        </>
      );
    case "describe":
      return (
        <>
          <Person x={26} y={100} s={0.92} enter="l" />
          <Arm from={[40, 84]} d="M40 84l11-10" delay="1.9s" />
          <g className="mi-sway" style={{ transformOrigin: "84px 100px" }}>
            <path className="mi-line" pathLength={100} d="M84 100V64" />
            <path className="mi-line" pathLength={100} d="M84 78c-9 0-15-6-15-13 9 0 15 6 15 13z" />
            <path className="mi-line" pathLength={100} d="M84 70c9 0 15-6 15-13-9 0-15 6-15 13z" />
            <path className="mi-line" pathLength={100} d="M84 56c-7-3-9-10-4-15 5 3 8 8 4 15z" />
          </g>
          <Spark x={84} y={34} s={0.9} delay="1.9s" />
          <Spark x={102} y={48} s={0.5} delay="2.5s" />
          <Spark x={66} y={48} s={0.5} delay="2.9s" />
          <Ground x1={8} x2={112} />
        </>
      );
    case "objects":
      return (
        <>
          <Person x={22} y={100} s={0.9} enter="l" />
          <Arm from={[36, 84]} d="M36 84l11-6" finger={[49, 77]} />
          <path className="mi-line" pathLength={100} d="M46 80h46M52 80v20M86 80v20" />
          <g className="mi-poke">
            <rect className="mi-line" pathLength={100} x="54" y="60" width="18" height="20" rx="2" />
            <path className="mi-line mi-accent" pathLength={100} d="M58 66h10" />
          </g>
          <g className="mi-float">
            <rect className="mi-line" pathLength={100} x="76" y="65" width="13" height="15" rx="1.5" />
            <path className="mi-line" pathLength={100} d="M79 69h7" />
          </g>
          <Person x={98} y={100} s={0.86} flip enter="r" delay="0.4s" />
          <Spark x={92} y={50} s={0.5} delay="2.4s" />
          <Ground x1={6} x2={114} />
        </>
      );
    case "choice":
      return (
        <>
          <Person x={20} y={100} s={0.88} enter="l" />
          <Arm from={[32, 84]} d="M32 84l10-7" finger={[44, 76]} delay="1.9s" />
          <path className="mi-line" pathLength={100} d="M44 80h44M48 80v20M84 80v20" />
          <g className="mi-poke">
            <rect className="mi-line" pathLength={100} x="50" y="60" width="14" height="20" rx="2" />
            <path className="mi-line mi-accent" pathLength={100} d="M53 66h8" />
          </g>
          <g className="mi-float">
            <circle className="mi-line" pathLength={100} cx="74" cy="68" r="9" />
            <path className="mi-line" pathLength={100} d="M69 68h10" />
          </g>
          <Person x={100} y={100} s={0.86} flip enter="r" delay="0.4s" />
          <Spark x={57} y={48} />
          <Spark x={88} y={56} s={0.5} delay="2.4s" />
          <Ground x1={6} x2={114} />
        </>
      );
    case "direction":
      return (
        <>
          <g className="mi-pop-in" style={{ animationDelay: "0.25s" }}>
            <path className="mi-line" pathLength={100} d="M60 100V38" />
            <path className="mi-line" pathLength={100} d="M60 46h22l7 6-7 6H60" />
            <path className="mi-line mi-accent" pathLength={100} d="M66 49h12M66 55h7" />
            <path className="mi-line" pathLength={100} d="M60 66H38l-7 6 7 6h22" />
          </g>
          <Person x={24} y={100} s={0.88} enter="l" />
          <Arm from={[35, 84]} d="M35 84l11-10" finger={[47, 71]} />
          <Person x={98} y={100} s={0.86} flip enter="r" delay="0.4s" />
          <path className="mi-line mi-accent mi-dash" pathLength={100} d="M40 96h14" />
          <Spark x={90} y={36} s={0.5} delay="2.3s" />
          <Ground />
        </>
      );
    case "calendar":
      return (
        <>
          <Person x={24} y={100} s={0.92} enter="l" />
          <Arm from={[39, 84]} d="M39 84l12-11" finger={[53, 70]} delay="1.9s" />
          <g className="mi-pop-in" style={{ animationDelay: "0.5s" }}>
            <rect className="mi-line" pathLength={100} x="58" y="28" width="46" height="58" rx="3" />
            <path className="mi-line" pathLength={100} d="M58 44h46M70 24v10M92 24v10" />
            <path className="mi-line" pathLength={100} d="M68 54h6M80 54h6M92 54h4M68 66h6M80 66h6M68 78h6" />
          </g>
          <g className="mi-poke" style={{ transformOrigin: "86px 66px" }}>
            <ellipse className="mi-line mi-accent" pathLength={100} cx="86" cy="66" rx="9" ry="8" />
          </g>
          <Spark x={102} y={20} s={0.5} delay="2.3s" />
          <Ground x1={8} x2={114} />
        </>
      );
    case "transport":
      return (
        <>
          <g className="mi-bob">
            <rect className="mi-line" pathLength={100} x="54" y="56" width="46" height="30" rx="4" />
            <path className="mi-line" pathLength={100} d="M54 72h46M60 56v16M84 56v16" />
            <circle className="mi-line" pathLength={100} cx="66" cy="88" r="5" />
            <circle className="mi-line" pathLength={100} cx="92" cy="88" r="5" />
            <path className="mi-line mi-accent" pathLength={100} d="M88 66h8" />
          </g>
          <Person x={24} y={100} s={0.86} enter="l" />
          <g className="mi-lift">
            <rect className="mi-line" pathLength={100} x="32" y="82" width="14" height="14" rx="1.5" />
            <path className="mi-line" pathLength={100} d="M36 82v-4h6v4" />
          </g>
          <Arm from={[35, 84]} d="M35 84l14-10" finger={[50, 72]} delay="1.9s" />
          <Spark x={104} y={44} s={0.5} delay="2.3s" />
          <Ground />
        </>
      );
    case "together":
      return (
        <>
          <Person x={42} y={100} s={0.86} enter="l" />
          <Person x={78} y={100} s={0.86} flip enter="r" delay="0.35s" />
          <g className="mi-sway" style={{ transformOrigin: "60px 52px" }}>
            <path className="mi-line" pathLength={100} d="M40 52c2-13 10-20 20-20s18 7 20 20" />
            <path className="mi-line" pathLength={100} d="M60 52v20c0 5-7 5-7 0" />
            <path className="mi-line mi-accent" pathLength={100} d="M60 32v-5" />
          </g>
          <path className="mi-line mi-accent mi-dash" pathLength={100} d="M14 97h18" />
          <Spark x={94} y={30} s={0.55} delay="2.3s" />
          <Ground />
        </>
      );
    case "tool":
      return (
        <>
          <Person x={22} y={100} s={0.9} enter="l" />
          <Arm from={[34, 84]} d="M34 84l16-12" finger={[51, 70]} />
          <g className="mi-pop-in" style={{ animationDelay: "0.45s" }}>
            <rect className="mi-line" pathLength={100} x="54" y="38" width="42" height="40" rx="1.5" />
            <path className="mi-line" pathLength={100} d="M64 80l-8 22M90 80l8 22" />
            <path className="mi-line mi-accent mi-redraw" pathLength={100} d="M62 62c8-12 16 6 24-6" />
          </g>
          <Spark x={100} y={28} s={0.5} delay="2.3s" />
          <Ground x1={8} x2={114} />
        </>
      );
    case "give":
      return (
        <>
          <Person x={24} y={100} s={0.9} enter="l" />
          <Person x={96} y={100} s={0.9} flip enter="r" delay="0.4s" />
          <Arm from={[38, 84]} d="M38 84l12-5" finger={[51, 78]} delay="1.9s" />
          <Arm from={[82, 84]} d="M82 84l-12-5" dir={1} finger={[69, 78]} delay="1.9s" />
          <g className="mi-lift">
            <rect className="mi-line" pathLength={100} x="51" y="68" width="18" height="16" rx="1.5" />
            <path className="mi-line mi-accent" pathLength={100} d="M60 68v16M51 77h18" />
            <path className="mi-line" pathLength={100} d="M56 68c0-5 8-5 8 0" />
          </g>
          <Spark x={60} y={46} />
          <Spark x={78} y={36} s={0.55} delay="2.3s" />
          <Ground />
        </>
      );
    case "ability":
      return (
        <>
          <Person x={22} y={100} s={0.9} enter="l" />
          <g className="mi-poke">
            <ellipse className="mi-line" pathLength={100} cx="64" cy="76" rx="16" ry="12.5" />
            <circle className="mi-line" pathLength={100} cx="64" cy="76" r="4.2" />
            <path className="mi-line" pathLength={100} d="M80 73l22-9" />
            <path className="mi-line" pathLength={100} d="M101 63l5-2 2.5 4.5-5 2z" />
            <path className="mi-line" pathLength={100} d="M66 82l32-13M68 85l32-13" />
            <path className="mi-line mi-accent" pathLength={100} d="M76 84c3 0 5-1 7-2" />
          </g>
          <Arm from={[35, 84]} d="M35 84l15-5" finger={[51, 79]} delay="1.9s" />
          <g className="mi-float">
            <ellipse className="mi-dot" cx="92" cy="41" rx="3.2" ry="2.2" transform="rotate(-20 92 41)" />
            <path className="mi-line mi-accent" pathLength={100} d="M94.5 40V28l8-2v11" />
            <ellipse className="mi-dot" cx="102" cy="35.5" rx="2.8" ry="2" transform="rotate(-20 102 35.5)" />
          </g>
          <Spark x={104} y={22} s={0.55} delay="2.2s" />
          <Spark x={78} y={46} s={0.45} delay="2.5s" />
          <Ground />
        </>
      );
    case "opinion":
      return (
        <>
          <Person x={26} y={100} s={0.9} enter="l" />
          <Arm from={[40, 84]} d="M40 84l9-8" delay="1.9s" />
          <Person x={94} y={100} s={0.9} flip enter="r" delay="0.4s" />
          <g className="mi-bubble">
            <rect className="mi-line" pathLength={100} x="44" y="14" width="34" height="24" rx="9" />
            <path className="mi-line" pathLength={100} d="M54 38l-2 8 8-6" />
            <path className="mi-line" pathLength={100} d="M51 23h20M51 29h13" />
            <circle className="mi-dot mi-pulse" cx="70" cy="29" r="1.6" />
          </g>
          <Spark x={86} y={20} s={0.6} delay="2.2s" />
          <Spark x={36} y={26} s={0.45} delay="2.6s" />
          <Ground />
        </>
      );
    case "request":
      return (
        <>
          <g className="mi-nod" style={{ transformOrigin: "24px 100px" }}>
            <Person x={24} y={100} s={0.9} enter="l" />
            <Arm from={[38, 84]} d="M38 84l14-8" finger={[54, 75]} />
          </g>
          <g className="mi-float">
            <rect className="mi-line" pathLength={100} x="58" y="44" width="34" height="30" rx="2" />
            <path className="mi-line" pathLength={100} d="M64 52h22M64 58h22M64 64h13" />
            <path className="mi-line mi-accent mi-redraw" pathLength={100} d="M66 70l5 4 10-10" />
          </g>
          <Person x={98} y={100} s={0.88} flip enter="r" delay="0.4s" />
          <Arm from={[84, 84]} d="M84 84l-8-4" dir={1} delay="1.9s" />
          <Spark x={80} y={34} s={0.5} delay="2.3s" />
          <Ground x1={8} x2={112} />
        </>
      );
    case "rule":
      return (
        <>
          <Person x={24} y={100} s={0.88} enter="l" />
          <Arm from={[35, 84]} d="M35 84l13-9" finger={[50, 73]} />
          <g className="mi-pop-in" style={{ animationDelay: "0.45s" }}>
            <rect className="mi-line" pathLength={100} x="54" y="30" width="42" height="58" rx="3" />
            <path className="mi-line" pathLength={100} d="M54 46h42" />
            <path className="mi-line mi-accent mi-redraw" pathLength={100} d="M64 60l10 10M74 60l-10 10" />
            <path className="mi-line" pathLength={100} d="M64 78l4 4 8-8" />
          </g>
          <Person x={98} y={100} s={0.85} flip enter="r" delay="0.4s" />
          <Spark x={102} y={20} s={0.5} delay="2.4s" />
          <Ground x1={8} x2={114} />
        </>
      );
    case "prepare":
      return (
        <>
          <Person x={24} y={100} s={0.9} enter="l" />
          <Arm from={[38, 84]} d="M38 84l12-9" finger={[50, 74]} delay="1.9s" />
          <path className="mi-line" pathLength={100} d="M48 82h48M54 82v18M96 82v18" />
          <g className="mi-lift">
            <rect className="mi-line" pathLength={100} x="58" y="66" width="16" height="16" rx="1.5" />
            <path className="mi-line" pathLength={100} d="M58 72h16" />
            <path className="mi-line mi-accent" pathLength={100} d="M62 70h8" />
          </g>
          <g className="mi-pop-in" style={{ animationDelay: "0.8s" }}>
            <rect className="mi-line" pathLength={100} x="79" y="68" width="13" height="14" rx="1.5" />
            <path className="mi-line" pathLength={100} d="M82 73h7" />
          </g>
          <Person x={104} y={100} s={0.82} flip enter="r" delay="0.4s" />
          <Spark x={66} y={52} s={0.5} delay="2.3s" />
          <Ground x1={6} x2={116} />
        </>
      );
    case "polite":
      return (
        <>
          <g className="mi-nod" style={{ transformOrigin: "30px 100px" }}>
            <Person x={30} y={100} s={0.9} enter="l" />
            <Arm from={[44, 84]} d="M44 84l9 4" />
          </g>
          <g className="mi-nod" style={{ transformOrigin: "90px 100px", animationDelay: "0.5s" }}>
            <Person x={90} y={100} s={0.9} flip enter="r" delay="0.35s" />
            <Arm from={[76, 84]} d="M76 84l-9 4" dir={1} />
          </g>
          <path className="mi-line mi-accent mi-dash" pathLength={100} d="M48 94h24" />
          <Spark x={60} y={30} s={0.7} delay="2.2s" />
          <Spark x={46} y={48} s={0.45} delay="2.5s" />
          <Spark x={74} y={48} s={0.45} delay="2.8s" />
          <Ground />
        </>
      );
    case "spill":
      return (
        <>
          <Person x={24} y={100} s={0.9} enter="l" />
          <Arm from={[38, 84]} d="M38 84l17-10" finger={[56, 73]} delay="1.9s" />
          <g className="mi-poke">
            <path className="mi-line" pathLength={100} d="M70 78h18l-3 16H73z" />
            <path className="mi-line" pathLength={100} d="M70 78c0-10 18-10 18 0" />
            <path className="mi-line" pathLength={100} d="M78 78v16M90 86c-2-4 0-7 0-9M96 84c-2-4 0-6 0-8" />
          </g>
          <path className="mi-line mi-accent mi-blink" pathLength={100} d="M62 64l-4-4M62 64h-6M62 64l-4 4" />
          <Person x={98} y={100} s={0.88} flip enter="r" delay="0.4s" />
          <Spark x={100} y={40} s={0.5} delay="2.3s" />
          <Ground x1={8} x2={114} />
        </>
      );
    case "taste":
      return (
        <>
          <Person x={24} y={100} s={0.92} enter="l" />
          <Arm from={[38, 84]} d="M38 84l12-8" finger={[52, 74]} delay="1.9s" />
          <g className="mi-pop-in" style={{ animationDelay: "0.45s" }}>
            <path className="mi-line" pathLength={100} d="M52 74h34c0 12-8 18-17 18s-17-6-17-18z" />
            <path className="mi-line" pathLength={100} d="M66 92h10" />
            <path className="mi-line mi-accent" pathLength={100} d="M56 74c4-3 8-3 12 0M74 74c3-2 6-2 9 0" />
          </g>
          <path className="mi-line" pathLength={100} d="M62 70l14-12" />
          <Smoke x={62} y={62} />
          <Smoke x={72} y={60} delay="2.2s" />
          <Spark x={96} y={46} s={0.55} delay="2.3s" />
          <Ground x1={8} x2={112} />
        </>
      );
    default:
      return (
        <>
          <Person x={26} y={100} s={0.9} enter="l" />
          <Person x={94} y={100} s={0.9} flip enter="r" delay="0.35s" />
          <g className="mi-pop-in" style={{ animationDelay: "0.6s" }}>
            <g className="mi-float">
              <path
                className="mi-line"
                pathLength={100}
                d="M60 52c-8-7-18-7-28-4v40c10-3 20-3 28 4 8-7 18-7 28-4V48c-10-3-20-3-28 4z"
              />
              <path className="mi-line" pathLength={100} d="M60 52v40M40 61c4-1 8-1 12 1M68 62c4-2 8-2 12-1" />
              <path className="mi-line mi-accent mi-redraw" pathLength={100} d="M60 52v40" />
            </g>
          </g>
          <Spark x={60} y={34} />
          <Ground />
        </>
      );
  }
}

export default function MateriIllustration({
  bab,
  patternIndex,
  formula,
  goal,
  className = "",
}: {
  bab: number;
  patternIndex: number;
  formula?: string[];
  goal?: string;
  className?: string;
}) {
  const scene = pickIllustrationScene(bab, patternIndex, formula, goal);
  return (
    <svg
      key={`${bab}-${patternIndex}-${scene}`}
      viewBox="0 0 120 120"
      className={`ls-illus ${className}`.trim()}
      role="img"
      aria-label={SCENE_LABEL[scene]}
    >
      {sceneArt(scene)}
    </svg>
  );
}
