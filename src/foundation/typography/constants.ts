export const FontWeight = {
  Regular: "400",
  Medium: "500",
  SemiBold: "600",
} as const;
export type FontWeight = (typeof FontWeight)[keyof typeof FontWeight];

export const FontSize = {
  a: "13px",
  b: "14px",
  c: "16px",
  d: "18px",
  e: "20px",
  f: "28px",
  g: "36px",
} as const;

export const FontSizeMobile = {
  a: "12px",
  b: "13px",
  c: "14px",
  d: "16px",
  e: "18px",
  f: "24px",
  g: "32px",
} as const;

export const LineHeight = {
  a: "16px",
  b: "20px",
  c: "24px",
  d: "28px",
  e: "32px",
  f: "44px",
} as const;

export const LineHeightMobile = {
  a: "16px",
  b: "20px",
  c: "24px",
  d: "28px",
  e: "32px",
  f: "40px",
} as const;
