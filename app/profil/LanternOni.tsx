/**
 * Oni "Malam Seratus Oni" (dekoratif, aria-hidden) untuk arena Pesta Lentera.
 * Bukan lagi siluet datar: wajah merah gelap, tanduk besar, surai berlapis,
 * cincin energi ungu-emas (nyambung dengan frame aura), bara, dan tato menyala.
 * Warna dan animasi diatur lewat kelas di pesta-lentera.css.
 */
export default function LanternOni({ className }: { className?: string }) {
  // Bagian sisi kiri; dicerminkan untuk sisi kanan.
  const side = (
    <>
      {/* Telinga runcing + anting gelang */}
      <path className="pl-oni__ear" d="M106 130 L64 116 L88 148 Z" />
      <circle className="pl-oni__earring" cx="68" cy="146" r="6" />
      <circle className="pl-oni__bead" cx="68" cy="159" r="2.6" />

      {/* Tanduk besar melengkung ke atas */}
      <path
        className="pl-oni__horn"
        d="M154 80 C120 82 84 70 60 48 C45 35 35 19 37 2 C56 20 80 32 104 40 C122 46 140 52 156 58 Z"
        fill="url(#plHorn)"
      />
      <path className="pl-oni__horn-line" d="M146 66 C118 63 88 53 64 34" />
      <path className="pl-oni__horn-line" d="M134 70 C128 64 122 60 114 58" />
      <path className="pl-oni__horn-line" d="M114 60 C108 54 104 50 98 48" />
      <path className="pl-oni__horn-line" d="M94 50 C88 44 84 40 78 36" />

      {/* Bahu, otot, dan tato menyala */}
      <path className="pl-oni__rim" d="M16 288 C22 250 44 226 82 214" />
      <path className="pl-oni__rim is-soft" d="M30 288 C38 258 54 240 78 230" />
      <path className="pl-oni__tattoo" d="M60 254 C70 238 86 228 104 226" />
      <path className="pl-oni__tattoo" d="M52 268 C64 250 82 240 100 238" />
      <path className="pl-oni__tattoo" d="M74 236 C82 228 92 222 102 219" />
      <path className="pl-oni__muscle" d="M120 232 C132 238 144 242 156 243" />

      {/* Alis tebal, mata menyala, garis tato pipi */}
      <path className="pl-oni__brow" d="M115 121 C130 107 151 109 161 122 L159 132 C146 120 132 118 118 129 Z" />
      <path className="pl-oni__eye" d="M119 131 C132 116 152 118 161 131 C148 141 130 141 119 135 Z" fill="url(#plEye)" />
      <ellipse className="pl-oni__pupil" cx="143" cy="130" rx="2.9" ry="7" />
      <circle className="pl-oni__eye-spark" cx="135" cy="125" r="2" />
      <path className="pl-oni__tattoo is-cheek" d="M111 147 C118 155 123 164 126 173" />
      <path className="pl-oni__tattoo is-cheek" d="M122 139 C129 146 134 154 137 162" />
    </>
  );

  return (
    <svg viewBox="0 0 320 290" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="plAura" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" className="pl-stop-aura-a" />
          <stop offset="0.58" className="pl-stop-aura-b" />
          <stop offset="1" className="pl-stop-aura-c" />
        </radialGradient>
        <linearGradient id="plRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="pl-stop-ring-a" />
          <stop offset="0.5" className="pl-stop-ring-b" />
          <stop offset="1" className="pl-stop-ring-c" />
        </linearGradient>
        <linearGradient id="plFlame" x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" className="pl-stop-flame-a" />
          <stop offset="1" className="pl-stop-flame-b" />
        </linearGradient>
        <linearGradient id="plMane" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0" className="pl-stop-mane-a" />
          <stop offset="1" className="pl-stop-mane-b" />
        </linearGradient>
        <linearGradient id="plHorn" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" className="pl-stop-horn-a" />
          <stop offset="0.55" className="pl-stop-horn-b" />
          <stop offset="1" className="pl-stop-horn-c" />
        </linearGradient>
        <linearGradient id="plBody" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0" className="pl-stop-body-a" />
          <stop offset="1" className="pl-stop-body-b" />
        </linearGradient>
        <linearGradient id="plSkin" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0" className="pl-stop-skin-a" />
          <stop offset="0.55" className="pl-stop-skin-b" />
          <stop offset="1" className="pl-stop-skin-c" />
        </linearGradient>
        <radialGradient id="plEye" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" className="pl-stop-eye-a" />
          <stop offset="0.45" className="pl-stop-eye-b" />
          <stop offset="1" className="pl-stop-eye-c" />
        </radialGradient>
        <radialGradient id="plMaw" cx="0.5" cy="0.72" r="0.68">
          <stop offset="0" className="pl-stop-maw-a" />
          <stop offset="1" className="pl-stop-maw-b" />
        </radialGradient>
      </defs>

      {/* Aura belakang: cincin energi ungu-emas, senada dengan frame aura */}
      <circle className="pl-oni__halo" cx="160" cy="150" r="140" fill="url(#plAura)" />
      <g className="pl-oni__ring">
        <circle cx="160" cy="150" r="138" fill="none" stroke="url(#plRing)" strokeWidth="3.6" strokeDasharray="96 32 20 32" strokeLinecap="round" />
        <circle cx="160" cy="150" r="128" fill="none" stroke="url(#plRing)" strokeWidth="1.3" strokeDasharray="4 10" opacity="0.65" />
      </g>
      <g className="pl-oni__ring is-rev">
        <circle cx="160" cy="150" r="146" fill="none" stroke="url(#plRing)" strokeWidth="1.8" strokeDasharray="2 24 44 24" strokeLinecap="round" opacity="0.85" />
      </g>

      {/* Api energi di punggung */}
      <g className="pl-oni__flames">
        <path d="M54 280 C16 226 20 168 42 128 C46 160 60 174 68 194 C60 150 80 114 104 94 C94 126 104 148 114 164 C106 124 124 92 146 76 C136 110 148 138 152 182 L152 280 Z" fill="url(#plFlame)" />
        <path d="M266 280 C304 226 300 168 278 128 C274 160 260 174 252 194 C260 150 240 114 216 94 C226 126 216 148 206 164 C214 124 196 92 174 76 C184 110 172 138 168 182 L168 280 Z" fill="url(#plFlame)" />
      </g>

      {/* Surai lebat di belakang kepala */}
      <path
        className="pl-oni__mane"
        d="M104 200 C62 182 34 146 22 96 C44 118 64 126 78 120 C58 94 50 62 56 30 C72 56 90 70 104 72 C98 50 104 32 118 20 C124 42 138 58 150 64 C154 46 162 32 172 24 C176 42 184 56 190 64 C202 58 216 42 222 20 C236 32 242 52 236 72 C250 70 268 56 284 30 C290 62 282 94 262 120 C276 126 296 118 306 96 C300 146 276 182 236 200 Z"
        fill="url(#plMane)"
      />
      <path className="pl-oni__mane-line" d="M78 128 C92 148 106 166 120 180" />
      <path className="pl-oni__mane-line" d="M242 128 C228 148 214 166 200 180" />
      <path className="pl-oni__mane-line" d="M62 86 C74 108 88 124 104 136" />
      <path className="pl-oni__mane-line" d="M258 86 C246 108 232 124 216 136" />

      {/* Leher dan badan kekar */}
      <path className="pl-oni__neck" d="M138 168 L136 214 L184 214 L182 168 Z" />
      <path
        className="pl-oni__body"
        d="M8 290 C12 250 34 224 74 210 C96 202 118 200 138 204 L142 218 C148 232 153 238 160 238 C167 238 172 232 178 218 L182 204 C202 200 224 202 246 210 C286 224 308 250 312 290 Z"
        fill="url(#plBody)"
      />
      <path className="pl-oni__body-shade" d="M160 238 C164 252 166 270 166 290 L154 290 C154 270 156 252 160 238 Z" />

      {/* Kepala */}
      <path
        className="pl-oni__head"
        d="M114 90 C118 72 138 62 160 62 C182 62 202 72 206 90 C212 106 210 122 201 138 C196 150 186 162 174 174 C168 181 164 187 160 189 C156 187 152 181 146 174 C134 162 124 150 119 138 C110 122 108 106 114 90 Z"
        fill="url(#plSkin)"
      />
      <path className="pl-oni__head-shade" d="M160 62 C182 62 202 72 206 90 C212 106 210 122 201 138 C196 150 186 162 174 174 C168 181 164 187 160 189 Z" />
      <path className="pl-oni__rim" d="M116 92 C112 108 114 122 120 136" />
      <path className="pl-oni__rim" d="M204 92 C208 108 206 122 200 136" />

      {/* Rambut depan & tanduk (di depan kepala) */}
      <path className="pl-oni__tuft" d="M128 82 C134 70 146 62 160 60 C174 62 186 70 192 82 C184 74 172 70 162 74 C156 68 150 68 144 74 C138 72 132 76 128 82 Z" />
      <g transform="translate(320 0) scale(-1 1)">{side}</g>
      {side}

      {/* Tanda 鬼 di dahi */}
      <text className="pl-oni__mark" x="160" y="107" textAnchor="middle">鬼</text>

      {/* Hidung */}
      <path className="pl-oni__nose" d="M160 116 L149 150 Q160 157 171 150 Z" />
      <path className="pl-oni__nose-hi" d="M156 120 L152 142" />

      {/* Mulut menganga: maw, bara di tenggorokan, taring */}
      <path className="pl-oni__mouth" d="M124 162 C138 153 150 154 160 159 C170 154 182 153 196 162 C193 180 180 190 160 190 C140 190 127 180 124 162 Z" fill="url(#plMaw)" />
      <ellipse className="pl-oni__maw-glow" cx="160" cy="180" rx="15" ry="6" />
      <path className="pl-oni__teeth" d="M132 161 L145 158 L140 176 Z" />
      <path className="pl-oni__teeth" d="M188 161 L175 158 L180 176 Z" />
      <path className="pl-oni__tooth" d="M149 156 L156 156 L152 167 Z" />
      <path className="pl-oni__tooth" d="M171 156 L164 156 L168 167 Z" />
      <path className="pl-oni__teeth" d="M148 188 L154 189 L152 175 Z" />
      <path className="pl-oni__teeth" d="M172 188 L166 189 L168 175 Z" />
      <path className="pl-oni__rim is-soft" d="M134 178 C140 186 150 190 160 191" />

      {/* Bara melayang */}
      <g className="pl-oni__embers">
        <circle className="e1" cx="52" cy="150" r="2.6" />
        <circle className="e2" cx="270" cy="128" r="2.2" />
        <circle className="e3" cx="86" cy="72" r="2" />
        <circle className="e4" cx="240" cy="58" r="2.8" />
        <circle className="e5" cx="30" cy="212" r="2" />
        <circle className="e6" cx="292" cy="196" r="2.4" />
      </g>
    </svg>
  );
}
