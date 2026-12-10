import type { CSSProperties, SVGProps } from "react";

const OUT = "#5a2410";
const GOLD = "#F9B900";
const GOLD_DEEP = "#D58B13";
const MAROON = "#800D12";
const TEAL = "#147D78";
const LEAF = "#526B35";

/* ---------------- Pavilion (chhatri) ---------------- */
export function Pavilion(props: SVGProps<SVGSVGElement>) {
  const arch =
    "M70 300 V 200 C 70 170 96 160 102 150 C 110 156 116 146 130 140 C 144 146 150 156 158 150 C 164 160 190 170 190 200 V 300 Z";
  return (
    <svg viewBox="0 0 260 400" fill="none" aria-hidden="true" {...props}>
      {/* plinth */}
      <rect x={20} y={340} width={220} height={22} fill="#D9964B" stroke={OUT} strokeWidth={1.5} />
      <rect x={34} y={322} width={192} height={20} fill="#EDBD7A" stroke={OUT} strokeWidth={1.5} />
      <rect x={10} y={362} width={240} height={14} fill="#C47A3A" stroke={OUT} strokeWidth={1.5} />
      {/* body */}
      <rect x={44} y={130} width={172} height={192} fill="#F3CD8C" stroke={OUT} strokeWidth={1.5} />
      <path d={arch} fill={MAROON} stroke={OUT} strokeWidth={1.5} transform="translate(0 22)" />
      <path d={arch} fill="none" stroke={GOLD} strokeWidth={2} transform="translate(130 320) scale(0.86) translate(-130 -298)" />
      {/* hanging bell inside arch */}
      <line x1={130} y1={176} x2={130} y2={214} stroke={GOLD_DEEP} strokeWidth={1.5} />
      <path d="M122 226 Q 130 206 138 226 Z" fill={GOLD} stroke={OUT} strokeWidth={1} />
      {/* pillars */}
      {[44, 196].map((x) => (
        <g key={x}>
          <rect x={x} y={150} width={20} height={172} fill="#EDBD7A" stroke={OUT} strokeWidth={1.5} />
          <rect x={x - 3} y={150} width={26} height={10} fill={GOLD_DEEP} stroke={OUT} strokeWidth={1} />
          <rect x={x - 3} y={306} width={26} height={10} fill={GOLD_DEEP} stroke={OUT} strokeWidth={1} />
          <path d={`M ${x + 10} 180 l 6 10 l -6 10 l -6 -10 Z M ${x + 10} 250 l 6 10 l -6 10 l -6 -10 Z`} fill={TEAL} />
        </g>
      ))}
      {/* eave */}
      <path d="M22 130 L 238 130 L 222 110 L 38 110 Z" fill="#D9964B" stroke={OUT} strokeWidth={1.5} />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M ${30 + i * 17.5} 130 q 8.75 10 17.5 0`} fill={MAROON} stroke={OUT} strokeWidth={0.8} />
      ))}
      {/* dome */}
      <path d="M60 110 C 50 60 110 46 130 6 C 150 46 210 60 200 110 Z" fill="#F6D592" stroke={OUT} strokeWidth={1.6} />
      <path d="M130 6 C 150 46 210 60 200 110 L 158 110 C 166 70 150 40 130 6 Z" fill="#E2AE55" opacity={0.7} />
      <path d="M68 104 Q 130 86 192 104" stroke={OUT} strokeWidth={1} opacity={0.5} />
      <line x1={130} y1={6} x2={130} y2={-14} stroke={GOLD_DEEP} strokeWidth={3} />
      <circle cx={130} cy={-16} r={5} fill={GOLD} stroke={OUT} strokeWidth={1} />
      {/* small side domes */}
      {[34, 226].map((x) => (
        <g key={x}>
          <path d={`M ${x - 14} 110 C ${x - 16} 92 ${x - 4} 86 ${x} 72 C ${x + 4} 86 ${x + 16} 92 ${x + 14} 110 Z`} fill="#F6D592" stroke={OUT} strokeWidth={1.2} />
          <circle cx={x} cy={68} r={3} fill={GOLD} />
        </g>
      ))}
    </svg>
  );
}

/* ---------------- Hanging lantern ---------------- */
export function Lantern({ chain = 60, className, style }: { chain?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox={`0 0 60 ${chain + 110}`} className={className} style={style} fill="none" aria-hidden="true">
      <line x1={30} y1={0} x2={30} y2={chain} stroke={GOLD_DEEP} strokeWidth={1.6} strokeDasharray="3 2" />
      <g transform={`translate(0 ${chain})`}>
        <circle cx={30} cy={56} r={34} fill={GOLD} opacity={0.22} className="animate-glow" />
        <path d="M18 14 Q 30 -4 42 14 Z" fill={MAROON} stroke={OUT} strokeWidth={1} />
        <rect x={14} y={14} width={32} height={6} rx={2} fill={GOLD_DEEP} stroke={OUT} strokeWidth={1} />
        <path d="M14 20 L 10 60 Q 30 80 50 60 L 46 20 Z" fill="#FFD66B" stroke={OUT} strokeWidth={1.2} />
        <path d="M22 20 L 20 66 M 30 20 V 72 M 38 20 L 40 66" stroke={MAROON} strokeWidth={1.4} />
        <path d="M10 40 Q 30 48 50 40" stroke={MAROON} strokeWidth={1.4} />
        <path d="M16 68 Q 30 84 44 68 L 38 80 Q 30 86 22 80 Z" fill={MAROON} stroke={OUT} strokeWidth={1} />
        <line x1={30} y1={84} x2={30} y2={96} stroke={GOLD_DEEP} strokeWidth={1.6} />
        <path d="M26 96 L 34 96 L 32 110 L 28 110 Z" fill={MAROON} />
      </g>
    </svg>
  );
}

/* ---------------- Lotus ---------------- */
export function Lotus(props: SVGProps<SVGSVGElement>) {
  const petals = [-60, -38, -18, 0, 18, 38, 60];
  return (
    <svg viewBox="0 0 200 130" fill="none" aria-hidden="true" {...props}>
      <ellipse cx={100} cy={116} rx={92} ry={12} fill={LEAF} />
      <ellipse cx={100} cy={112} rx={74} ry={8} fill="#6c8a45" />
      {petals.map((r, i) => (
        <path
          key={r}
          d="M100 110 C 82 86 86 46 100 24 C 114 46 118 86 100 110 Z"
          fill={i % 2 ? "#E8889A" : "#F2A7B4"}
          stroke="#9b2c46"
          strokeWidth={1.2}
          transform={`rotate(${r} 100 110) ${Math.abs(r) > 40 ? "scale(1 0.9) translate(0 12)" : ""}`}
        />
      ))}
      <path d="M100 110 C 88 90 90 62 100 44 C 110 62 112 90 100 110 Z" fill="#FBD3DA" stroke="#9b2c46" strokeWidth={1} />
      <ellipse cx={100} cy={104} rx={16} ry={6} fill={GOLD} stroke={GOLD_DEEP} />
    </svg>
  );
}

/* ---------------- Marigold cluster ---------------- */
export function Marigolds(props: SVGProps<SVGSVGElement>) {
  const flowers = [
    { x: 60, y: 80, r: 26, c: "#F39C12" },
    { x: 112, y: 64, r: 30, c: "#F9B900" },
    { x: 160, y: 90, r: 24, c: "#E67E22" },
    { x: 90, y: 118, r: 22, c: "#E67E22" },
    { x: 140, y: 126, r: 20, c: "#F9B900" },
  ];
  return (
    <svg viewBox="0 0 220 170" fill="none" aria-hidden="true" {...props}>
      {[
        "M20 150 C 50 120 70 120 96 136",
        "M200 160 C 170 130 150 128 126 140",
        "M10 110 C 40 96 58 102 70 112",
      ].map((d) => (
        <path key={d} d={d} stroke={LEAF} strokeWidth={14} strokeLinecap="round" />
      ))}
      {[
        [26, 140, -30],
        [192, 150, 30],
        [40, 102, -60],
        [178, 112, 50],
      ].map(([x, y, r]) => (
        <path key={`${x}${y}`} d="M0 0 C 14 -10 34 -10 46 0 C 34 10 14 10 0 0 Z" fill="#6c8a45" stroke="#3d4f25" transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      {flowers.map((f) => (
        <g key={`${f.x}${f.y}`}>
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={f.x + Math.cos((i / 14) * Math.PI * 2) * f.r * 0.7} cy={f.y + Math.sin((i / 14) * Math.PI * 2) * f.r * 0.7} r={f.r * 0.36} fill={f.c} stroke="#b35b06" strokeWidth={0.8} />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={f.x + Math.cos((i / 9) * Math.PI * 2) * f.r * 0.36} cy={f.y + Math.sin((i / 9) * Math.PI * 2) * f.r * 0.36} r={f.r * 0.28} fill="#FFC93C" stroke="#b35b06" strokeWidth={0.6} />
          ))}
          <circle cx={f.x} cy={f.y} r={f.r * 0.22} fill="#C0620A" />
        </g>
      ))}
    </svg>
  );
}

/* ---------------- Mandala ---------------- */
export function Mandala({ className, color = GOLD_DEEP, style }: { className?: string; color?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-100 -100 200 200" className={className} style={style} fill="none" aria-hidden="true">
      <g stroke={color} strokeWidth={0.8}>
        <circle r={96} />
        <circle r={90} strokeDasharray="2 3" />
        {Array.from({ length: 24 }, (_, i) => (
          <path key={`a${i}`} d="M0 -88 C 8 -78 8 -68 0 -60 C -8 -68 -8 -78 0 -88 Z" transform={`rotate(${i * 15})`} />
        ))}
        <circle r={58} />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={`b${i}`} d="M0 -56 C 14 -44 14 -30 0 -20 C -14 -30 -14 -44 0 -56 Z" transform={`rotate(${i * 22.5})`} />
        ))}
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={`c${i}`} cx={0} cy={-64} r={2.2} transform={`rotate(${i * 22.5 + 11.25})`} />
        ))}
        <circle r={18} />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={`d${i}`} d="M0 -17 C 5 -12 5 -6 0 -2 C -5 -6 -5 -12 0 -17 Z" transform={`rotate(${i * 45})`} />
        ))}
        <circle r={3} fill={color} />
      </g>
    </svg>
  );
}

/* ---------------- Birds ---------------- */
export function Birds({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 160 70" className={className} style={style} fill="none" aria-hidden="true">
      {[
        [10, 40, 1],
        [44, 22, 0.8],
        [80, 46, 0.9],
        [112, 14, 0.7],
        [136, 36, 0.6],
      ].map(([x, y, s]) => (
        <path key={`${x}`} d="M0 6 Q 7 -2 14 6 Q 21 -2 28 6" stroke="#57050B" strokeWidth={2.2} strokeLinecap="round" transform={`translate(${x} ${y}) scale(${s})`} />
      ))}
    </svg>
  );
}

/* ---------------- Sun ---------------- */
export function Sun({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-120 -120 240 240" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id="sun-g">
          <stop offset="0" stopColor="#FFE9A3" />
          <stop offset="0.6" stopColor="#FFC94A" />
          <stop offset="1" stopColor="#F59E0B" />
        </radialGradient>
      </defs>
      <circle r={118} fill="#FFD36E" opacity={0.25} />
      <g fill="#F9B900" opacity={0.55}>
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d="M-5 -70 L 0 -108 L 5 -70 Z" transform={`rotate(${i * 15})`} />
        ))}
      </g>
      <circle r={66} fill="url(#sun-g)" />
      <circle r={58} fill="none" stroke="#fff3c4" strokeWidth={1.5} opacity={0.6} />
    </svg>
  );
}

/* ---------------- Toran (hanging garland) ---------------- */
export function Toran({ className, count = 24 }: { className?: string; count?: number }) {
  const w = count * 50;
  return (
    <svg viewBox={`0 0 ${w} 110`} preserveAspectRatio="xMidYMin slice" className={className} aria-hidden="true">
      <path d={`M0 10 ${Array.from({ length: count }, (_, i) => `Q ${i * 50 + 25} 30 ${(i + 1) * 50} 10`).join(" ")}`} stroke={MAROON} strokeWidth={4} fill="none" />
      {Array.from({ length: count }, (_, i) => {
        const x = i * 50 + 25;
        const leaf = i % 2 === 0;
        return leaf ? (
          <g key={i} transform={`translate(${x} 20)`}>
            <path d="M0 0 C 14 18 12 50 0 70 C -12 50 -14 18 0 0 Z" fill={LEAF} stroke="#2f3d1a" strokeWidth={1} />
            <path d="M0 4 V 66" stroke="#7c9a52" strokeWidth={1.2} />
          </g>
        ) : (
          <g key={i} transform={`translate(${x} 20)`}>
            <line x1={0} y1={0} x2={0} y2={60} stroke={GOLD_DEEP} strokeWidth={1.4} />
            {[14, 34, 54].map((y, k) => (
              <circle key={y} cy={y} r={9 - k} fill={k === 1 ? "#E67E22" : GOLD} stroke="#b35b06" strokeWidth={0.8} />
            ))}
            <path d="M-3 62 h 6 l -1 12 h -4 Z" fill={MAROON} />
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------- Ornamental wave band (maroon scallops w/ gold trim) ---------------- */
export function ScallopBand({ className, fill = MAROON, flip = false }: { className?: string; fill?: string; flip?: boolean }) {
  const n = 24;
  const w = 1440;
  const step = w / n;
  const scallop = Array.from({ length: n }, (_, i) => `Q ${i * step + step / 2} ${-34} ${(i + 1) * step} 0`).join(" ");
  return (
    <svg viewBox="0 -40 1440 80" preserveAspectRatio="none" className={className} style={flip ? { transform: "scaleY(-1)" } : undefined} aria-hidden="true">
      <path d={`M0 40 V 0 ${scallop} V 40 Z`} fill={fill} />
      <path d={`M0 0 ${scallop}`} fill="none" stroke={GOLD} strokeWidth={3} />
      <path d={`M0 10 ${Array.from({ length: n }, (_, i) => `Q ${i * step + step / 2} ${-22} ${(i + 1) * step} 10`).join(" ")}`} fill="none" stroke={GOLD_DEEP} strokeWidth={1.2} strokeDasharray="1 7" strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={i * step + step / 2} cy={-12} r={3} fill={GOLD} />
      ))}
    </svg>
  );
}

/* ---------------- Sparkle ---------------- */
export function Sparkle({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-10 -10 20 20" className={className} style={style} aria-hidden="true">
      <path d="M0 -10 C 1 -2 2 -1 10 0 C 2 1 1 2 0 10 C -1 2 -2 1 -10 0 C -2 -1 -1 -2 0 -10 Z" fill="#FFF4B8" />
    </svg>
  );
}

/* ---------------- Hills ---------------- */
export function Hills({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 260" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M0 260 V 150 C 160 90 300 120 420 100 C 560 76 680 140 820 120 C 960 100 1080 60 1220 80 C 1320 94 1400 110 1440 104 V 260 Z" fill="#E9B97C" opacity={0.7} />
      <path d="M0 260 V 190 C 140 150 260 176 400 160 C 560 142 700 186 860 170 C 1020 154 1160 130 1300 146 C 1380 156 1420 160 1440 158 V 260 Z" fill="#D99A5B" opacity={0.75} />
    </svg>
  );
}
