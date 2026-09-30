"use client";

import { useId } from "react";

type CafeLogoProps = {
  className?: string;
};

const GOLD = "#E6DC96";
const CUP = "#C4A36A";

export function CafeLogo({ className }: CafeLogoProps) {
  const rawId = useId().replace(/:/g, "");
  const topArcId = `${rawId}-top`;
  const bottomArcId = `${rawId}-bottom`;
  const letter = {
    fontFamily: "var(--font-playfair), Palatino, serif",
    fontWeight: 700,
  } as const;

  return (
    <svg
      viewBox="-160 -160 320 320"
      className={className}
      role="img"
      aria-label="BK Cafe Restaurant, established 1982, premium quality"
    >
      <circle r="154" fill="#F7F6F2" />
      <circle r="138" fill="#050505" />
      <circle r="129" fill="none" stroke="#C8C8C8" strokeWidth="1.2" />

      <defs>
        <path id={topArcId} d="M-93.5,-54 A108,108 0 0,1 93.5,-54" />
        <path id={bottomArcId} d="M-77.1,91.9 A120,120 0 0,0 77.1,91.9" />
      </defs>

      <text fill={GOLD} textLength="214" lengthAdjust="spacing" style={{ ...letter, fontSize: 21 }}>
        <textPath href={`#${topArcId}`} xlinkHref={`#${topArcId}`} startOffset="50%" textAnchor="middle">
          BK CAFE RESTAURANT
        </textPath>
      </text>
      <text fill={GOLD} textLength="156" lengthAdjust="spacing" style={{ ...letter, fontSize: 14.5 }}>
        <textPath
          href={`#${bottomArcId}`}
          xlinkHref={`#${bottomArcId}`}
          startOffset="50%"
          textAnchor="middle"
        >
          PREMIUM QUALITY
        </textPath>
      </text>

      <ellipse cx="0" cy="34" rx="56" ry="8.5" fill="#F4F1EB" />
      <path
        d="M-36,-8 C-38,6 -32,22 -18,28 C-8,32 10,32 20,27 C34,20 36,4 34,-8 Z"
        fill={CUP}
      />
      <ellipse cx="-1" cy="-8" rx="36" ry="5.2" fill="#F6F3EE" />
      <path
        d="M32,-1 C46,0 47,15 33,16"
        fill="none"
        stroke={CUP}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M6,-62 C18,-54 14,-46 2,-44 C-14,-41 -8,-30 6,-22"
        fill="none"
        stroke="#F7F5F2"
        strokeWidth="5.4"
        strokeLinecap="round"
      />

      <Bean x={-104} />
      <Bean x={104} flip />

      <text
        x="0"
        y="62"
        textAnchor="middle"
        fill={GOLD}
        style={{ ...letter, fontSize: 11, letterSpacing: "0.22em" }}
      >
        EST. 1982
      </text>
    </svg>
  );
}

function Bean({ x, flip = false }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 12) scale(${flip ? -1 : 1}, 1)`}>
      <ellipse rx="7.2" ry="10.5" fill="#D7C27A" />
      <path
        d="M-0.4,-6.2 C2.2,-2 2.2,3 -0.2,6.4"
        fill="none"
        stroke="#1A140C"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </g>
  );
}
