import { S_PATH } from "@/constants/brand";

export interface HeroArtColors {
  /** The large disc behind the symbol. */
  readonly disc: string;
  /** The S. */
  readonly symbol: string;
  /** The point ahead of the S. */
  readonly point: string;
  /** The small solid circle, bottom left. */
  readonly dot: string;
  /** The small ring, bottom right. */
  readonly ring: string;
}

/** Hero artwork: the SHRON S, its point, and three shapes. The point drifts once on load. */
export function HeroArt({ disc, symbol, point, dot, ring }: HeroArtColors) {
  return (
    <svg
      viewBox="0 0 520 520"
      role="img"
      aria-label="The SHRON symbol: an S drawn as a climbing path, with a point ahead of it"
      className="h-auto w-full"
    >
      <circle cx="330" cy="170" r="168" fill={disc} />
      <circle
        className="origin-center animate-pulse-once [transform-box:fill-box]"
        cx="64"
        cy="482"
        r="26"
        fill={dot}
      />
      <circle cx="476" cy="476" r="26" fill="none" stroke={ring} strokeWidth="12" />
      <g transform="translate(48,36) scale(3) translate(-35,-35)">
        <path d={S_PATH} fill={symbol} />
        <circle
          className="origin-center animate-drift [transform-box:fill-box]"
          cx="149.5"
          cy="48"
          r="15.5"
          fill={point}
        />
      </g>
    </svg>
  );
}
