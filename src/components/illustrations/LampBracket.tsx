import { HangingLamp } from "./HangingLamp";

/** Where each lamp hangs: x of its ring on the arm (px), lamp width (px), extra chain (px), sway delay. */
const LAMPS = [
  { x: 84, w: 40, chain: 18, delay: "0s" },
  { x: 146, w: 32, chain: 56, delay: "1s" },
  { x: 206, w: 36, chain: 32, delay: "2s" },
];
const ARM_Y = 13; // centre line of the arm
const RING_Y = 21; // bottom of the hanging rings, where the chains start

/**
 * A brass wall bracket — wall plate, long arm and a curled support — with lamps hanging
 * from rings on the arm, so they read as mounted rather than floating.
 */
export function LampBracket({ className }: { className?: string }) {
  const height = Math.max(...LAMPS.map((l) => RING_Y + l.chain + Math.round(l.w / 0.417))) + 8;
  return (
    <div aria-hidden="true" className={className} style={{ position: "relative", width: 240, height }}>
      <svg viewBox="0 0 240 72" width={240} height={72} className="absolute left-0 top-0 overflow-visible" fill="none">
        <defs>
          <linearGradient id="lamp-bracket-brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3cf7a" />
            <stop offset="0.5" stopColor="#c99335" />
            <stop offset="1" stopColor="#7a5418" />
          </linearGradient>
        </defs>
        {/* curled support from the wall plate up to the arm */}
        <path d="M14 60 C 38 58 56 42 62 16" stroke="url(#lamp-bracket-brass)" strokeWidth={4} strokeLinecap="round" />
        <path d="M14 60 C 30 60 36 48 30 44 C 25 41 21 47 25 50" stroke="#a87526" strokeWidth={2.2} strokeLinecap="round" />
        <path d="M44 38 C 50 34 52 28 47 26 C 43 25 42 30 45 31" stroke="#a87526" strokeWidth={1.8} strokeLinecap="round" />
        {/* arm */}
        <rect x={12} y={ARM_Y - 3.5} width={214} height={7} rx={3.5} fill="url(#lamp-bracket-brass)" stroke="#6b4614" strokeWidth={0.8} />
        {/* end finial */}
        <path d={`M226 ${ARM_Y} c 4 -6 10 -6 12 0 c -2 6 -8 6 -12 0 Z`} fill="url(#lamp-bracket-brass)" stroke="#6b4614" strokeWidth={0.8} />
        <circle cx={238} cy={ARM_Y} r={2} fill="#7a5418" />
        {/* wall plate with rivets */}
        <rect x={1} y={1} width={15} height={68} rx={6} fill="url(#lamp-bracket-brass)" stroke="#6b4614" strokeWidth={0.8} />
        <path d="M8.5 22 L 12 34 L 8.5 46 L 5 34 Z" fill="#800D12" opacity={0.85} />
        <circle cx={8.5} cy={9} r={2.2} fill="#6b4614" />
        <circle cx={8.5} cy={61} r={2.2} fill="#6b4614" />
        {/* hanging rings */}
        {LAMPS.map((l) => (
          <circle key={l.x} cx={l.x} cy={(ARM_Y + RING_Y) / 2 + 1} r={3.6} stroke="#8a5d1c" strokeWidth={1.8} />
        ))}
      </svg>
      {LAMPS.map((l) => (
        <HangingLamp
          key={l.x}
          chain={l.chain}
          delay={l.delay}
          className="absolute"
          style={{ left: l.x - l.w / 2, top: RING_Y, width: l.w }}
        />
      ))}
    </div>
  );
}
