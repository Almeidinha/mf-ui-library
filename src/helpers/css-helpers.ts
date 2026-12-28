/**
 * Scales a CSS length by the active DensityProvider scale. It is a no-op
 * (scale 1) outside a provider, and supports shorthand values with spaces.
 */
export function withDensity(value: string): string {
  return value
    .split(" ")
    .map((part) =>
      part ? `calc(${part} * var(--mfui-density-scale, 1))` : part,
    )
    .join(" ");
}

export function toCssSize(
  value?: number | string,
  fallback?: number | string,
): string {
  if (typeof value === "number") {
    return `${value}px`;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    // Bare numeric strings (e.g. from Storybook text controls) are not
    // valid CSS lengths without a unit; treat them as pixel values.
    return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : value;
  }

  if (typeof fallback === "number") {
    return `${fallback}px`;
  }

  return typeof fallback === "string" ? fallback : "auto";
}
