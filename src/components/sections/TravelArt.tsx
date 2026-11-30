import type { SceneKind } from "@/server/seed-data";
import { cn } from "@/lib/cn";

/**
 * Векторные иллюстрации направлений. Фон — те же градиенты, что в макете Figma
 * (оранжевый Стамбул, бирюзовый Дубай, голубой Тбилиси, зелёный Алматы, розовый Баку),
 * поверх — силуэты узнаваемых мест. SVG весит пару килобайт и одинаково чёткий на любом экране.
 */

const DARK = "rgba(6,30,32,0.28)";
const DARKER = "rgba(6,30,32,0.42)";
const LIGHT = "rgba(255,255,255,0.22)";
const LIGHTER = "rgba(255,255,255,0.38)";

function Gulls({ x = 70, y = 70 }: { x?: number; y?: number }) {
  return (
    <g stroke="rgba(255,255,255,0.75)" strokeWidth="2" fill="none" strokeLinecap="round">
      <path d={`M${x} ${y} q6 -7 12 0 q6 -7 12 0`} />
      <path d={`M${x + 34} ${y - 16} q4 -5 9 0 q4 -5 9 0`} />
    </g>
  );
}

function Water({ y = 236, tone = LIGHT }: { y?: number; tone?: string }) {
  return (
    <g>
      <rect x="0" y={y} width="400" height={300 - y} fill={tone} />
      <g stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round">
        <path d={`M40 ${y + 18} h40 M150 ${y + 30} h60 M270 ${y + 16} h50 M90 ${y + 46} h30 M300 ${y + 44} h40`} />
      </g>
    </g>
  );
}

const scenes: Record<SceneKind, React.ReactNode> = {
  istanbul: (
    <>
      <circle cx="312" cy="78" r="36" fill="rgba(255,240,210,0.55)" />
      <Gulls x={60} y={72} />
      <path d="M0 214 Q100 196 200 210 T400 206 V240 H0Z" fill={LIGHT} />
      <g fill={DARKER}>
        <rect x="118" y="198" width="164" height="38" />
        <path d="M150 200 A50 50 0 0 1 250 200Z" />
        <path d="M118 202 A24 24 0 0 1 166 202Z" />
        <path d="M234 202 A24 24 0 0 1 282 202Z" />
        <rect x="198.5" y="134" width="3" height="18" />
        {[96, 128, 266, 298].map((x, i) => (
          <g key={x}>
            <rect x={x} y={i === 0 || i === 3 ? 112 : 140} width="6" height={i === 0 || i === 3 ? 124 : 96} />
            <path d={`M${x - 2} ${i === 0 || i === 3 ? 114 : 142} L${x + 3} ${i === 0 || i === 3 ? 86 : 118} L${x + 8} ${i === 0 || i === 3 ? 114 : 142}Z`} />
          </g>
        ))}
      </g>
      <Water y={236} />
    </>
  ),
  dubai: (
    <>
      <circle cx="90" cy="70" r="30" fill="rgba(255,255,255,0.3)" />
      <g fill={LIGHT}>
        <rect x="40" y="150" width="26" height="90" rx="2" />
        <rect x="120" y="128" width="22" height="112" rx="2" />
        <rect x="262" y="140" width="28" height="100" rx="2" />
        <rect x="356" y="160" width="30" height="80" rx="2" />
      </g>
      <g fill={DARKER}>
        <rect x="72" y="170" width="30" height="70" rx="2" />
        <rect x="148" y="150" width="24" height="90" rx="2" />
        <path d="M200 240V150h4v-40h3V70h2l1-42 1 42h2v40h3v40h4v90Z" />
        <rect x="232" y="164" width="22" height="76" rx="2" />
        <path d="M304 240V118 Q346 146 340 240Z" />
        <rect x="296" y="236" width="52" height="4" />
      </g>
      <Water y={240} tone="rgba(255,255,255,0.18)" />
    </>
  ),
  tbilisi: (
    <>
      <circle cx="320" cy="70" r="26" fill="rgba(255,255,255,0.35)" />
      <path d="M0 176 Q70 120 150 150 T300 150 T400 160 V300 H0Z" fill={LIGHT} />
      <g fill={DARK}>
        <path d="M40 150h12v-8h8v8h12v-14h10v14h12v-8h8v8h14v20H40Z" />
        <rect x="96" y="118" width="14" height="22" />
        <path d="M94 120h18l-9-12Z" />
      </g>
      <g fill={DARKER}>
        <rect x="262" y="168" width="64" height="70" />
        <rect x="284" y="138" width="20" height="30" />
        <path d="M280 140h28l-14-30Z" />
        <rect x="292.5" y="96" width="3" height="16" />
        <rect x="288" y="101" width="12" height="3" />
      </g>
      <g fill={DARKER}>
        {[
          [10, 206, 44, 40], [58, 196, 40, 50], [102, 210, 46, 36], [152, 200, 38, 46], [194, 212, 50, 34], [334, 204, 56, 42],
        ].map(([x, y, w, h]) => (
          <g key={x}>
            <rect x={x} y={y} width={w} height={h} />
            <path d={`M${x - 4} ${y + 2} L${x + w / 2} ${y - 14} L${x + w + 4} ${y + 2}Z`} />
          </g>
        ))}
      </g>
      <g fill="rgba(255,255,255,0.5)">
        <rect x="62" y="214" width="32" height="4" /><rect x="156" y="218" width="30" height="4" /><rect x="340" y="222" width="44" height="4" />
      </g>
      <Water y={248} />
    </>
  ),
  almaty: (
    <>
      <circle cx="300" cy="64" r="24" fill="rgba(255,255,255,0.4)" />
      <path d="M0 190 L60 110 L100 150 L160 70 L220 140 L270 96 L330 150 L370 120 L400 140 V300 H0Z" fill={LIGHTER} />
      <g fill="rgba(255,255,255,0.85)">
        <path d="M160 70 L146 89 L156 86 L162 94 L172 86Z" />
        <path d="M60 110 L51 122 L58 120 L64 126 L69 118Z" />
        <path d="M270 96 L260 110 L268 108 L274 114 L280 108Z" />
      </g>
      <path d="M0 210 L90 160 L150 196 L230 150 L310 198 L400 170 V300 H0Z" fill={DARK} />
      <ellipse cx="200" cy="262" rx="190" ry="26" fill="rgba(255,255,255,0.3)" />
      <g fill={DARKER}>
        {[24, 52, 330, 360, 384].map((x, i) => {
          const h = [60, 80, 70, 90, 64][i];
          return <path key={x} d={`M${x} ${250 - h} L${x - 14} ${250 - h * 0.45} h8 L${x - 18} 250 h36 L${x + 10} ${250 - h * 0.45} h8Z`} />;
        })}
      </g>
    </>
  ),
  baku: (
    <>
      <circle cx="90" cy="80" r="30" fill="rgba(255,235,225,0.45)" />
      <path d="M0 200 Q120 180 220 196 T400 186 V250 H0Z" fill={LIGHT} />
      <g fill={LIGHTER}>
        <path d="M222 236 C214 180 226 140 244 104 C262 140 270 190 262 236Z" />
        <path d="M262 236 C254 170 270 120 292 84 C312 128 318 190 306 236Z" />
        <path d="M304 236 C300 186 312 150 330 118 C346 154 350 200 342 236Z" />
      </g>
      <g fill={DARKER}>
        <path d="M0 236V214h10v-8h10v8h14v-8h10v8h14v-8h10v8h14v22Z" />
        <rect x="102" y="164" width="34" height="72" rx="4" />
        <path d="M98 168 a21 10 0 0 1 42 0Z" />
        <path d="M136 236V214h10v-8h10v8h14v-8h10v8h14v22Z" />
      </g>
      <Water y={236} />
    </>
  ),
  antalya: (
    <>
      <circle cx="270" cy="96" r="44" fill="rgba(255,236,190,0.7)" />
      <rect x="0" y="170" width="400" height="80" fill="rgba(255,255,255,0.2)" />
      <g stroke="rgba(255,255,255,0.55)" strokeWidth="2" strokeLinecap="round">
        <path d="M210 186h120M240 200h70M60 196h60M140 214h80M300 222h60" />
      </g>
      <path d="M120 176 L136 150 L136 176Z" fill="rgba(255,255,255,0.75)" />
      <path d="M112 178 h30 l-4 6 h-22Z" fill={DARKER} />
      <path d="M0 236 Q140 214 260 230 T400 224 V300 H0Z" fill="rgba(255,230,180,0.55)" />
      <g stroke={DARKER} strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M60 280 Q66 220 84 168" />
        <path d="M340 286 Q330 230 316 188" />
      </g>
      <g fill={DARKER}>
        <path d="M84 168 q-40 -6 -56 14 q30 -10 56 -6Z" /><path d="M84 168 q34 -20 60 -6 q-34 -2 -60 10Z" />
        <path d="M84 168 q-14 -30 -40 -36 q24 16 36 40Z" /><path d="M84 168 q20 -30 46 -30 q-26 10 -42 34Z" />
        <path d="M316 188 q-40 -4 -60 14 q32 -8 60 -6Z" /><path d="M316 188 q34 -18 62 -4 q-34 0 -62 10Z" />
        <path d="M316 188 q-16 -28 -42 -32 q24 14 38 36Z" /><path d="M316 188 q22 -28 48 -26 q-28 8 -44 30Z" />
      </g>
    </>
  ),
  samarkand: (
    <>
      <circle cx="320" cy="66" r="28" fill="rgba(255,248,225,0.6)" />
      <path d="M0 236 Q200 222 400 236 V300 H0Z" fill="rgba(255,240,210,0.35)" />
      <g fill="rgba(31,111,139,0.75)">
        <path d="M88 160 a30 34 0 0 1 60 0Z" />
        <path d="M252 160 a30 34 0 0 1 60 0Z" />
      </g>
      <g stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" fill="none">
        <path d="M100 160 q18 -40 36 0 M110 160 q8 -36 16 0" /><path d="M264 160 q18 -40 36 0 M274 160 q8 -36 16 0" />
      </g>
      <g fill={DARKER}>
        <rect x="84" y="160" width="68" height="76" />
        <rect x="248" y="160" width="68" height="76" />
        <rect x="160" y="112" width="80" height="124" />
        <rect x="64" y="110" width="10" height="126" /><rect x="326" y="110" width="10" height="126" />
        <rect x="62" y="104" width="14" height="8" /><rect x="324" y="104" width="14" height="8" />
      </g>
      <g fill="rgba(255,255,255,0.35)">
        <path d="M178 236 V160 a22 26 0 0 1 44 0 V236Z" />
        <path d="M100 236 V196 a12 14 0 0 1 24 0 V236Z" /><path d="M276 236 V196 a12 14 0 0 1 24 0 V236Z" />
      </g>
      <g fill="rgba(31,111,139,0.8)">
        <rect x="160" y="120" width="80" height="6" /><rect x="84" y="166" width="68" height="4" /><rect x="248" y="166" width="68" height="4" />
      </g>
    </>
  ),
  issykkul: (
    <>
      <circle cx="80" cy="64" r="22" fill="rgba(255,255,255,0.4)" />
      <path d="M0 176 L50 120 L96 150 L150 84 L210 140 L260 100 L320 150 L370 112 L400 130 V200 H0Z" fill={LIGHTER} />
      <g fill="rgba(255,255,255,0.9)">
        <path d="M150 84 L136 102 L146 99 L152 106 L163 98Z" />
        <path d="M260 100 L249 114 L257 112 L263 118 L271 110Z" />
        <path d="M370 112 L361 124 L368 122 L373 128 L379 121Z" />
      </g>
      <rect x="0" y="190" width="400" height="56" fill="rgba(255,255,255,0.28)" />
      <g stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round">
        <path d="M30 206h50M160 216h80M290 204h60M110 232h40" />
      </g>
      <path d="M0 246 Q200 232 400 248 V300 H0Z" fill={DARK} />
      <g fill={DARKER}>
        <path d="M262 266 V244 Q300 212 338 244 V266Z" />
      </g>
      <path d="M292 266 v-14 a8 8 0 0 1 16 0 v14Z" fill="rgba(255,255,255,0.45)" />
      <path d="M266 244 Q300 220 334 244" stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" />
    </>
  ),
};

export function TravelArt({
  scene, gradient, className, label,
}: { scene: SceneKind; gradient: [string, string]; className?: string; label?: string }) {
  const id = `g-${scene}-${gradient[0].slice(1)}`;
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={cn("block h-full w-full", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={id} x1="0.22" y1="0" x2="0.78" y2="1">
          <stop offset="0.085" stopColor={gradient[0]} />
          <stop offset="0.915" stopColor={gradient[1]} />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${id})`} />
      {scenes[scene]}
    </svg>
  );
}
