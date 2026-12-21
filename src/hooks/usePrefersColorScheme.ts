import { useMediaQuery } from "./useMediaQuery";

export type ColorScheme = "light" | "dark";

/**
 * Tracks the user's `prefers-color-scheme` setting. SSR-safe: the default
 * scheme is used until the browser value is available.
 */
export function usePrefersColorScheme(
  defaultScheme: ColorScheme = "light",
): ColorScheme {
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)", {
    defaultMatches: defaultScheme === "dark",
  });

  return prefersDark ? "dark" : "light";
}
