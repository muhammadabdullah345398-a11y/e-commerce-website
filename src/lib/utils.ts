export function formatPrice(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function getDiscountPercent(
  originalPrice: number | string,
  discountedPrice: number | string | null | undefined
): number | null {
  const orig = Number(originalPrice);
  const disc = discountedPrice == null ? null : Number(discountedPrice);
  if (!disc || disc >= orig || orig <= 0) return null;
  return Math.round(((orig - disc) / orig) * 100);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function getColorHex(colorName: string): string {
  const map: Record<string, string> = {
    "obsidian black": "#141413",
    "midnight black": "#111110",
    "washed black": "#2B2B29",
    black: "#141413",
    "black / silver": "#1C1C1B",
    charcoal: "#3A3936",
    "warm grey": "#9E9B95",
    "stone grey": "#8B8780",
    "slate grey": "#5D6268",
    silver: "#C9CBCF",
    "ivory white": "#F7F5F0",
    "pearl ivory": "#F4EFE6",
    "ecru white": "#EDE6DA",
    ivory: "#F5F2EB",
    white: "#FFFFFF",
    "stone beige": "#CFC3B0",
    "warm sand": "#D5C5AE",
    "sand beige": "#CCB99F",
    "champagne beige": "#DFCBB0",
    beige: "#D8CEBE",
    "champagne gold": "#C8AD7E",
    "rose gold": "#C99E8C",
    "espresso / gold": "#4A3628",
    "deep indigo": "#253347",
    "vintage blue": "#6A829D",
  };
  const key = colorName.toLowerCase().trim();
  return map[key] ?? "#C9B99B";
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `AN-${year}-${rand}`;
}

export const SHIPPING_FREE_THRESHOLD = 150;
export const STANDARD_SHIPPING_FEE = 12;

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= SHIPPING_FREE_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}
