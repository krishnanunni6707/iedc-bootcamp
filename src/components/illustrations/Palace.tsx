import type { SVGProps } from "react";

/* Folk-art Rajasthani fort palace. Pure SVG, no raster assets. */

const OUT = "#5a2410";
const SAND = "#EDBD7A";
const SAND_DARK = "#D9964B";
const SAND_SHADE = "#C47A3A";
const DOME = "#F6D592";
const DOME_SHADE = "#E2AE55";
const MAROON = "#800D12";
const TEAL = "#147D78";

function Dome({ x, y, w, h, flag = false }: { x: number; y: number; w: number; h: number; flag?: boolean }) {
  const d = `M ${x - w / 2} ${y} C ${x - w * 0.64} ${y - h * 0.48} ${x - w * 0.12} ${y - h * 0.64} ${x} ${y - h} C ${x + w * 0.12} ${y - h * 0.64} ${x + w * 0.64} ${y - h * 0.48} ${x + w / 2} ${y} Z`;
  const shade = `M ${x} ${y - h} C ${x + w * 0.12} ${y - h * 0.64} ${x + w * 0.64} ${y - h * 0.48} ${x + w / 2} ${y} L ${x + w * 0.12} ${y} C ${x + w * 0.2} ${y - h * 0.4} ${x + w * 0.1} ${y - h * 0.7} ${x} ${y - h} Z`;
  return (
    <g>
      <rect x={x - w / 2 - 3} y={y - 2} width={w + 6} height={7} rx={2} fill={SAND_DARK} stroke={OUT} strokeWidth={1.2} />
      <path d={d} fill={DOME} stroke={OUT} strokeWidth={1.4} />
      <path d={shade} fill={DOME_SHADE} opacity={0.75} />
      {/* petal band at base */}
      <path
        d={`M ${x - w / 2 + 2} ${y - 1} ${Array.from({ length: 6 }, (_, i) => {
          const sx = x - w / 2 + 2 + ((w - 4) / 6) * i;
          const ex = sx + (w - 4) / 6;
          return `Q ${(sx + ex) / 2} ${y - h * 0.14} ${ex} ${y - 1}`;
        }).join(" ")}`}
        fill="none"
        stroke={OUT}
        strokeWidth={0.9}
        opacity={0.6}
      />
      <line x1={x} y1={y - h} x2={x} y2={y - h - 12} stroke="#B9770E" strokeWidth={2} />
      <circle cx={x} cy={y - h - 6} r={2.6} fill="#F9B900" stroke={OUT} strokeWidth={0.8} />
      <circle cx={x} cy={y - h - 12.5} r={1.8} fill="#F9B900" />
      {flag && (
        <g className="animate-sway" style={{ transformOrigin: `${x}px ${y - h - 12}px`, transformBox: "view-box" }}>
          <line x1={x} y1={y - h - 12} x2={x} y2={y - h - 34} stroke={OUT} strokeWidth={1.4} />
          <path d={`M ${x} ${y - h - 34} L ${x + 22} ${y - h - 28} L ${x} ${y - h - 22} Z`} fill={MAROON} stroke={OUT} strokeWidth={0.8} />
        </g>
      )}
    </g>
  );
}

function Arch({ x, y, w, h, fill = MAROON }: { x: number; y: number; w: number; h: number; fill?: string }) {
  const d = `M ${x} ${y + h} V ${y + h * 0.42} C ${x} ${y + h * 0.16} ${x + w * 0.34} ${y + h * 0.12} ${x + w / 2} ${y} C ${x + w * 0.66} ${y + h * 0.12} ${x + w} ${y + h * 0.16} ${x + w} ${y + h * 0.42} V ${y + h} Z`;
  return (
    <g>
      <path d={d} fill={fill} stroke={OUT} strokeWidth={1} />
      <path d={d} fill="none" stroke="#F9B900" strokeWidth={0.8} opacity={0.6} transform={`translate(${x + w / 2} ${y + h}) scale(0.78) translate(${-(x + w / 2)} ${-(y + h)})`} />
    </g>
  );
}

function Chhatri({ x, y, w }: { x: number; y: number; w: number }) {
  // x = centre, y = base of the pillars
  const ph = w * 0.7;
  return (
    <g>
      <rect x={x - w / 2} y={y - 4} width={w} height={6} fill={SAND_DARK} stroke={OUT} strokeWidth={1} />
      {[-0.38, 0, 0.38].map((p) => (
        <rect key={p} x={x + p * w - 2.5} y={y - ph} width={5} height={ph} fill={SAND} stroke={OUT} strokeWidth={0.9} />
      ))}
      <path d={`M ${x - w / 2 - 6} ${y - ph} L ${x + w / 2 + 6} ${y - ph} L ${x + w / 2 - 2} ${y - ph - 7} L ${x - w / 2 + 2} ${y - ph - 7} Z`} fill={SAND_DARK} stroke={OUT} strokeWidth={1} />
      <Dome x={x} y={y - ph - 7} w={w * 0.9} h={w * 0.75} />
    </g>
  );
}

function Battlements({ x, y, w, size = 9 }: { x: number; y: number; w: number; size?: number }) {
  const n = Math.floor(w / (size * 1.8));
  return (
    <g fill={SAND_DARK} stroke={OUT} strokeWidth={1}>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M ${x + i * size * 1.8} ${y} v ${-size * 0.6} q ${size / 2} ${-size * 0.7} ${size} 0 v ${size * 0.6} Z`} />
      ))}
    </g>
  );
}

function Tower({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  // x = left, y = top, slight taper
  return (
    <g>
      <path d={`M ${x - 4} ${y + h} L ${x} ${y} L ${x + w} ${y} L ${x + w + 4} ${y + h} Z`} fill={SAND} stroke={OUT} strokeWidth={1.3} />
      <path d={`M ${x + w * 0.62} ${y} L ${x + w} ${y} L ${x + w + 4} ${y + h} L ${x + w * 0.66} ${y + h} Z`} fill={SAND_SHADE} opacity={0.45} />
      {[0.25, 0.55, 0.8].map((p) => (
        <rect key={p} x={x - 3} y={y + h * p} width={w + 6} height={5} fill={SAND_DARK} stroke={OUT} strokeWidth={0.8} />
      ))}
      <Arch x={x + w * 0.3} y={y + h * 0.32} w={w * 0.4} h={h * 0.16} />
      <Arch x={x + w * 0.3} y={y + h * 0.6} w={w * 0.4} h={h * 0.14} fill={TEAL} />
      <Battlements x={x - 2} y={y} w={w + 6} size={7} />
    </g>
  );
}

function Jharokha({ x, y, w }: { x: number; y: number; w: number }) {
  // projecting balcony; x = centre, y = bottom
  const h = w * 0.9;
  return (
    <g>
      <path d={`M ${x - w / 2} ${y} L ${x + w / 2} ${y} L ${x + w / 2 - 6} ${y + 10} L ${x - w / 2 + 6} ${y + 10} Z`} fill={SAND_DARK} stroke={OUT} strokeWidth={0.9} />
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill={SAND} stroke={OUT} strokeWidth={1} />
      <Arch x={x - w * 0.32} y={y - h + 5} w={w * 0.64} h={h - 8} />
      <path d={`M ${x - w / 2 - 5} ${y - h} L ${x + w / 2 + 5} ${y - h} L ${x + w / 2 - 1} ${y - h - 6} L ${x - w / 2 + 1} ${y - h - 6} Z`} fill={SAND_DARK} stroke={OUT} strokeWidth={0.9} />
      <Dome x={x} y={y - h - 6} w={w * 0.7} h={w * 0.55} />
    </g>
  );
}

export function Palace(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 640 520" fill="none" aria-hidden="true" {...props}>
      {/* rock / hill */}
      <path d="M0 520 L0 470 C 60 440 110 452 160 436 C 240 412 330 430 400 418 C 480 404 560 425 640 410 L640 520 Z" fill="#C98B4E" />
      <path d="M0 520 L0 490 C 80 470 150 482 230 466 C 330 446 420 470 520 456 C 570 450 610 458 640 452 L640 520 Z" fill="#A96A35" />
      <path d="M40 470 l 10 -14 l 8 14 M 520 446 l 9 -12 l 8 12" stroke="#7a4a22" strokeWidth={2} />

      {/* outer fort wall */}
      <rect x={30} y={360} width={580} height={78} fill={SAND} stroke={OUT} strokeWidth={1.4} />
      <rect x={30} y={410} width={580} height={28} fill={SAND_SHADE} opacity={0.35} />
      <Battlements x={30} y={360} w={580} size={10} />
      {/* gate */}
      <path d="M296 438 V 398 C 296 380 316 372 320 366 C 324 372 344 380 344 398 V 438 Z" fill={MAROON} stroke={OUT} strokeWidth={1.4} />
      <path d="M302 438 V 400 C 302 386 316 380 320 375 C 324 380 338 386 338 400 V 438" stroke="#F9B900" strokeWidth={1.4} />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={50 + i * 56 + (i > 4 ? 22 : 0)} y={392} width={10} height={14} rx={5} fill={MAROON} opacity={0.85} />
      ))}

      {/* towers */}
      <Tower x={52} y={260} w={58} h={178} />
      <Chhatri x={81} y={258} w={46} />
      <Tower x={536} y={236} w={62} h={202} />
      <Chhatri x={567} y={234} w={50} />

      {/* main palace body */}
      <rect x={150} y={292} width={340} height={70} fill={SAND} stroke={OUT} strokeWidth={1.4} />
      <rect x={150} y={292} width={340} height={8} fill={SAND_DARK} stroke={OUT} strokeWidth={1} />
      {Array.from({ length: 9 }, (_, i) => (
        <Arch key={i} x={164 + i * 36} y={308} w={24} h={44} fill={i % 2 ? MAROON : "#6b0a10"} />
      ))}
      {/* upper storey */}
      <rect x={185} y={222} width={270} height={72} fill={SAND} stroke={OUT} strokeWidth={1.4} />
      <rect x={380} y={222} width={75} height={72} fill={SAND_SHADE} opacity={0.35} />
      <Jharokha x={225} y={286} w={36} />
      <Jharokha x={415} y={286} w={36} />
      {Array.from({ length: 5 }, (_, i) => (
        <Arch key={i} x={262 + i * 24} y={240} w={16} h={34} fill={i === 2 ? TEAL : MAROON} />
      ))}
      <path d="M178 222 L 462 222 L 452 212 L 188 212 Z" fill={SAND_DARK} stroke={OUT} strokeWidth={1.2} />
      {/* domes */}
      <Dome x={320} y={212} w={118} h={108} flag />
      <Dome x={232} y={212} w={54} h={52} />
      <Dome x={408} y={212} w={54} h={52} />
      <Chhatri x={190} y={292} w={30} />
      <Chhatri x={450} y={292} w={30} />

      {/* garden shrubs */}
      {[18, 132, 500, 622].map((cx, i) => (
        <g key={cx}>
          <ellipse cx={cx} cy={442 - (i % 2) * 4} rx={20} ry={14} fill="#526B35" />
          <ellipse cx={cx - 8} cy={438 - (i % 2) * 4} rx={9} ry={7} fill="#6c8a45" />
        </g>
      ))}
    </svg>
  );
}

/* Simplified skyline used in the footer and section transitions */
export function PalaceSilhouette({ className, color = "currentColor" }: { className?: string; color?: string }) {
  const domes = [
    { x: 80, w: 50, h: 46, base: 120 },
    { x: 210, w: 40, h: 36, base: 104 },
    { x: 330, w: 90, h: 84, base: 86 },
    { x: 450, w: 40, h: 36, base: 104 },
    { x: 580, w: 50, h: 46, base: 120 },
    { x: 760, w: 60, h: 52, base: 110 },
    { x: 900, w: 100, h: 92, base: 80 },
    { x: 1040, w: 60, h: 52, base: 110 },
    { x: 1180, w: 46, h: 42, base: 120 },
  ];
  return (
    <svg viewBox="0 0 1280 200" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <g fill={color}>
        <path d="M0 200 V 150 H 40 V 120 H 130 V 140 H 170 V 104 H 250 V 132 H 280 V 86 H 380 V 132 H 410 V 104 H 490 V 140 H 530 V 120 H 630 V 150 H 700 V 110 H 820 V 126 H 840 V 80 H 960 V 126 H 980 V 110 H 1100 V 140 H 1150 V 120 H 1215 V 150 H 1280 V 200 Z" />
        {domes.map((d) => (
          <g key={d.x}>
            <path
              d={`M ${d.x - d.w / 2} ${d.base} C ${d.x - d.w * 0.64} ${d.base - d.h * 0.48} ${d.x - d.w * 0.12} ${d.base - d.h * 0.64} ${d.x} ${d.base - d.h} C ${d.x + d.w * 0.12} ${d.base - d.h * 0.64} ${d.x + d.w * 0.64} ${d.base - d.h * 0.48} ${d.x + d.w / 2} ${d.base} Z`}
            />
            <rect x={d.x - 1.5} y={d.base - d.h - 14} width={3} height={14} />
            <circle cx={d.x} cy={d.base - d.h - 15} r={3} />
          </g>
        ))}
      </g>
    </svg>
  );
}
