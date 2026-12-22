import portrait from "@/assets/images/madhu.jpg";
import { BRAND, S_PATH } from "@/constants/brand";
import { AUTHOR } from "@/constants/site";
import { FallbackImage } from "./FallbackImage";

/** Madhu's photograph, over brand artwork that shows if the photograph cannot load. */
export function Portrait() {
  return (
    <div className="relative aspect-square w-full max-w-[460px] overflow-hidden rounded-card bg-orange">
      <svg viewBox="0 0 400 500" aria-hidden="true" className="absolute inset-0 size-full">
        <rect width="400" height="500" fill={BRAND.orange} />
        <circle cx="290" cy="150" r="130" fill={BRAND.marigold} />
        <g transform="translate(70,150) scale(2.1) translate(-35,-35)">
          <path d={S_PATH} fill={BRAND.ink} />
          <circle cx="149.5" cy="48" r="15.5" fill={BRAND.white} />
        </g>
      </svg>
      <FallbackImage src={portrait} alt={AUTHOR} className="absolute inset-0 size-full object-cover" />
    </div>
  );
}
