// Hand-built SVG clip-art: passport visa stamps, seals and doodles.
import type { CSSProperties } from "react";

type Props = { className?: string; style?: CSSProperties };

export function FreeStamp({ className, style }: Props) {
  return (
    <svg viewBox="0 0 160 160" className={className} style={style} aria-hidden>
      <defs>
        <path id="fs-circle" d="M80,24 a56,56 0 1,1 0,112 a56,56 0 1,1 0,-112" />
      </defs>
      <g fill="none" stroke="#FF6B35" strokeWidth="3">
        <circle cx="80" cy="80" r="74" strokeDasharray="4 5" />
        <circle cx="80" cy="80" r="68" />
        <circle cx="80" cy="80" r="42" />
      </g>
      <text fill="#FF6B35" fontSize="12" fontWeight="800" fontFamily="'Plus Jakarta Sans Variable', sans-serif">
        <textPath href="#fs-circle" startOffset="0" textLength="344" lengthAdjust="spacing">
          FREE FOREVER • NO SIGN-UP • NO WATERMARK •
        </textPath>
      </text>
      <text x="80" y="80" textAnchor="middle" fill="#FF6B35" fontSize="26" fontWeight="900" fontFamily="'Plus Jakarta Sans Variable', sans-serif">100%</text>
      <text x="80" y="99" textAnchor="middle" fill="#FF6B35" fontSize="15" fontWeight="800" letterSpacing="4" fontFamily="'Plus Jakarta Sans Variable', sans-serif">FREE</text>
    </svg>
  );
}

export function PrivacySeal({ className, style }: Props) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 === 0 ? 64 : 57;
    return `${70 + r * Math.cos(a)},${70 + r * Math.sin(a)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 140 140" className={className} style={style} aria-hidden>
      <polygon points={points} fill="#00A86B" />
      <circle cx="70" cy="70" r="48" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="3 3" />
      <path d="M70 38 L92 46 V68 C92 84 82 95 70 100 C58 95 48 84 48 68 V46 Z" fill="#fff" />
      <path d="M60 69 L67 76 L81 60" fill="none" stroke="#00A86B" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="70" y="122" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800" letterSpacing="1.5" fontFamily="'Plus Jakarta Sans Variable', sans-serif">NEVER STORED</text>
    </svg>
  );
}

export function FaceGuide({ className, style }: Props) {
  return (
    <svg viewBox="0 0 120 150" className={className} style={style} aria-hidden>
      <rect x="4" y="4" width="112" height="142" rx="14" fill="#fff" stroke="#0F52BA" strokeWidth="2" />
      <g stroke="#0F52BA" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M18 34 V18 H34" />
        <path d="M86 18 H102 V34" />
        <path d="M102 116 V132 H86" />
        <path d="M34 132 H18 V116" />
      </g>
      <ellipse cx="60" cy="68" rx="26" ry="34" fill="#EFF6FF" stroke="#0F52BA" strokeWidth="2" strokeDasharray="5 4" />
      <path d="M26 132 C30 108 46 102 60 102 C74 102 90 108 94 132" fill="#DBEAFE" />
      <line x1="16" y1="62" x2="104" y2="62" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="50" cy="62" r="3" fill="#0F52BA" />
      <circle cx="70" cy="62" r="3" fill="#0F52BA" />
    </svg>
  );
}

export function ScissorsSticker({ className, style }: Props) {
  return (
    <svg viewBox="0 0 180 110" className={className} style={style} aria-hidden>
      <rect x="6" y="6" width="168" height="98" rx="14" fill="#fff" stroke="#0F172A" strokeWidth="2.5" strokeDasharray="8 6" />
      <g transform="translate(22 30)" stroke="#0F172A" strokeWidth="3" fill="none" strokeLinecap="round">
        <circle cx="10" cy="10" r="8" />
        <circle cx="10" cy="40" r="8" />
        <path d="M16 15 L44 32" />
        <path d="M16 35 L44 18" />
      </g>
      <text x="76" y="50" fill="#0F172A" fontSize="16" fontWeight="900" fontFamily="'Plus Jakarta Sans Variable', sans-serif">4 x 6 in</text>
      <text x="76" y="70" fill="#475569" fontSize="11" fontWeight="700" letterSpacing="1" fontFamily="'Plus Jakarta Sans Variable', sans-serif">PRINT SHEET</text>
    </svg>
  );
}

export function PlaneDoodle({ className, style }: Props) {
  return (
    <svg viewBox="0 0 260 120" className={className} style={style} aria-hidden>
      <path d="M8 100 C60 20 120 120 180 50" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="6 8" strokeLinecap="round" />
      <g transform="translate(184 26) rotate(-28)">
        <path d="M0 18 L56 10 C64 9 68 14 62 18 L40 22 L22 46 L14 46 L24 24 L6 26 L0 34 L-6 34 Z" fill="#0F52BA" />
      </g>
    </svg>
  );
}

export function PassportBook({ className, style }: Props) {
  return (
    <svg viewBox="0 0 120 160" className={className} style={style} aria-hidden>
      <rect x="10" y="8" width="100" height="144" rx="10" fill="#0F52BA" />
      <rect x="10" y="8" width="12" height="144" rx="4" fill="#0D4195" />
      <circle cx="64" cy="70" r="24" fill="none" stroke="#FCD34D" strokeWidth="3" />
      <path d="M40 70 H88 M64 46 V94 M47 54 C58 62 70 62 81 54 M47 86 C58 78 70 78 81 86" stroke="#FCD34D" strokeWidth="2" fill="none" />
      <text x="64" y="122" textAnchor="middle" fill="#FCD34D" fontSize="13" fontWeight="900" letterSpacing="3" fontFamily="'Plus Jakarta Sans Variable', sans-serif">PASSPORT</text>
      <rect x="52" y="132" width="24" height="10" rx="2" fill="none" stroke="#FCD34D" strokeWidth="1.5" />
    </svg>
  );
}

export function VisaStamp({ className, style, label = "APPROVED" }: Props & { label?: string }) {
  return (
    <svg viewBox="0 0 214 96" className={className} style={style} aria-hidden>
      <rect x="5" y="5" width="204" height="86" rx="10" fill="none" stroke="#0F52BA" strokeWidth="3" />
      <rect x="12" y="12" width="190" height="72" rx="6" fill="none" stroke="#0F52BA" strokeWidth="1.5" />
      <text x="107" y="47" textAnchor="middle" fill="#0F52BA" fontSize="20" fontWeight="900" letterSpacing="3" fontFamily="'Plus Jakarta Sans Variable', sans-serif">{label}</text>
      <text x="107" y="70" textAnchor="middle" fill="#0F52BA" fontSize="10" fontWeight="700" letterSpacing="2" fontFamily="'JetBrains Mono Variable', monospace">BIOMETRIC • 300 DPI</text>
    </svg>
  );
}
