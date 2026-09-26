import { photoUrl } from "@/lib/photoUrl";

const SIZES = {
  sm: "h-10 w-10 text-sm",
  md: "h-14 w-14 text-lg",
  lg: "h-20 w-20 text-2xl",
  xl: "h-28 w-28 text-4xl",
} as const;

// Stable per-name tint so a master without a photo still gets a distinct,
// recognisable avatar — all drawn from the brand/ink families.
const TINTS = [
  "bg-brand-100 text-brand-800",
  "bg-brand-200 text-brand-900",
  "bg-ink-200 text-ink-800",
  "bg-brand-50 text-brand-700",
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

function tintFor(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return TINTS[Math.abs(h) % TINTS.length];
}

export default function Avatar({
  name,
  photoId,
  size = "md",
  className = "",
}: {
  name: string;
  photoId?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const base = `${SIZES[size]} shrink-0 rounded-full ${className}`;
  if (photoId) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- already resized on upload and served with immutable caching; next/image would only add a second resize pass against Vercel's optimisation quota
      <img src={photoUrl(photoId)} alt={name} className={`${base} object-cover ring-1 ring-ink-100`} />
    );
  }
  return (
    <span aria-hidden className={`${base} flex items-center justify-center font-display font-bold ${tintFor(name)}`}>
      {initials(name)}
    </span>
  );
}
