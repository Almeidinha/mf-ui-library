import { type Breakpoints, breakpoints } from "foundation/breakpoints";
import { BLUE, GRAY } from "foundation/colors/base-palette";
import {
  darkSemanticColors,
  darkShadows,
  lightSemanticColors,
  lightShadows,
  type SemanticColors,
  type ThemePrimitives,
  type ThemeShadows,
} from "foundation/colors/semantic-colors";
import { usePrefersColorScheme } from "hooks/usePrefersColorScheme";
import {
  createElement,
  type PropsWithChildren,
  type ReactElement,
  type ReactNode,
  useEffect,
  useRef,
} from "react";
import {
  createGlobalStyle,
  ThemeProvider as StyledThemeProvider,
} from "styled-components";

import { Density, DensityProvider } from "./density";

type ThemeMode = "light" | "dark";

interface NestedTokens {
  [key: string]: string | NestedTokens;
}

export type MfUITheme = {
  mode: ThemeMode;
  colors: {
    primary: string;
    secondary: string;
  };
  breakpoints: Breakpoints;
  semanticColors: SemanticColors;
  shadows: ThemeShadows;
  primitives: ThemePrimitives;
};

export type MfUIBreakpoints = Breakpoints;
export type MfUIThemeMode = ThemeMode;

const lightPrimitives: ThemePrimitives = {
  background: GRAY[100],
  foreground: GRAY[800],
};

const darkPrimitives: ThemePrimitives = {
  background: "#0B1220",
  foreground: "#F3F4F6",
};

function createTheme(mode: ThemeMode): MfUITheme {
  const isDark = mode === "dark";

  return {
    mode,
    colors: {
      primary: isDark ? BLUE[400] : "#0070f3",
      secondary: isDark ? BLUE[300] : "#7928ca",
    },
    breakpoints,
    semanticColors: isDark ? darkSemanticColors : lightSemanticColors,
    shadows: isDark ? darkShadows : lightShadows,
    primitives: isDark ? darkPrimitives : lightPrimitives,
  };
}

export const lightTheme = createTheme("light");
export const darkTheme = createTheme("dark");
export const theme = lightTheme;

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends string | number | boolean
    ? T[K]
    : DeepPartial<T[K]>;
};

export type MfUIThemeOverrides = DeepPartial<MfUITheme>;

function mergeDeep(base: unknown, overrides: unknown): unknown {
  if (overrides === undefined) {
    return base;
  }

  if (
    typeof overrides !== "object" ||
    overrides === null ||
    Array.isArray(overrides)
  ) {
    return overrides;
  }

  if (typeof base !== "object" || base === null || Array.isArray(base)) {
    return overrides;
  }

  const merged: Record<string, unknown> = {
    ...(base as Record<string, unknown>),
  };

  for (const [key, value] of Object.entries(
    overrides as Record<string, unknown>,
  )) {
    if (value === undefined) {
      continue;
    }

    merged[key] = mergeDeep(merged[key], value);
  }

  return merged;
}

/**
 * Builds a theme from the light or dark defaults and deep-merges partial
 * overrides on top. Use it to brand the library or adjust individual tokens:
 *
 * ```tsx
 * const brand = createMfUITheme({
 *   colors: { primary: "#7c3aed" },
 *   semanticColors: { Actions: { Primary: { Default: "#7c3aed" } } },
 * });
 * <ThemeProvider theme={brand}>...</ThemeProvider>
 * ```
 */
export function createMfUITheme(overrides: MfUIThemeOverrides = {}): MfUITheme {
  return mergeDeep(resolveTheme(overrides.mode), overrides) as MfUITheme;
}

function toCssVariableName(path: string[]): string {
  return `--mfui-${path.join("-")}`.toLowerCase();
}

function flattenThemeTokens(
  tokens: NestedTokens,
  path: string[] = [],
): Array<[string, string]> {
  const tokenEntries = Object.entries(tokens);

  return tokenEntries.flatMap(([key, value]) => {
    const nextPath = [...path, key];

    if (typeof value === "string") {
      return [[toCssVariableName(nextPath), value]];
    }

    return flattenThemeTokens(value, nextPath);
  });
}

function serializeThemeVariables(themeValue: MfUITheme): string {
  const colorVariables = flattenThemeTokens(
    themeValue.semanticColors as NestedTokens,
    ["color"],
  );
  const shadowVariables = Object.entries(themeValue.shadows).map(
    ([key, value]) => [toCssVariableName(["shadow", key]), value],
  );
  const primitiveVariables = Object.entries(themeValue.primitives).map(
    ([key, value]) => [toCssVariableName(["primitive", key]), value],
  );
  const coreVariables: Array<[string, string]> = [
    [toCssVariableName(["mode"]), themeValue.mode],
    [toCssVariableName(["color", "primary"]), themeValue.colors.primary],
    [toCssVariableName(["color", "secondary"]), themeValue.colors.secondary],
  ];

  return [
    ...colorVariables,
    ...shadowVariables,
    ...primitiveVariables,
    ...coreVariables,
  ]
    .map(([name, value]) => `${name}: ${value};`)
    .join("\n");
}

const ThemeVariables = createGlobalStyle`
  :root {
    ${({ theme: activeTheme }) => serializeThemeVariables(activeTheme)}
    color-scheme: ${({ theme: activeTheme }) => activeTheme.mode};
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;

const ThemeTransitionStyles = createGlobalStyle`
  html.mfui-theme-transition,
  html.mfui-theme-transition *,
  html.mfui-theme-transition *::before,
  html.mfui-theme-transition *::after {
    transition:
      background-color 150ms ease,
      color 150ms ease,
      border-color 150ms ease,
      fill 150ms ease,
      stroke 150ms ease !important;
  }

  @media (prefers-reduced-motion: reduce) {
    html.mfui-theme-transition,
    html.mfui-theme-transition * {
      transition: none !important;
    }
  }
`;

type MfUIThemeProviderProps = PropsWithChildren<{
  theme?: MfUITheme;
  /** Force a mode, or follow the OS setting with "system". */
  mode?: MfUIThemeMode | "system";
  /** Scales spacing tokens for the subtree. */
  density?: Density;
  /** Cross-fades colors for a moment when the theme mode changes. */
  themeTransition?: boolean;
}>;

export function ThemeProvider({
  children,
  theme: activeTheme,
  mode,
  density,
  themeTransition = false,
}: MfUIThemeProviderProps): ReactElement {
  const systemMode = usePrefersColorScheme();
  const resolvedTheme = mode
    ? resolveTheme(mode === "system" ? systemMode : mode)
    : (activeTheme ?? lightTheme);
  const previousModeRef = useRef(resolvedTheme.mode);

  useEffect(() => {
    const previousMode = previousModeRef.current;
    previousModeRef.current = resolvedTheme.mode;

    if (
      !themeTransition ||
      previousMode === resolvedTheme.mode ||
      typeof document === "undefined"
    ) {
      return;
    }

    const root = document.documentElement;
    root.classList.add("mfui-theme-transition");

    const timer = window.setTimeout(() => {
      root.classList.remove("mfui-theme-transition");
    }, 200);

    return () => {
      window.clearTimeout(timer);
      root.classList.remove("mfui-theme-transition");
    };
  }, [resolvedTheme.mode, themeTransition]);

  const content = density
    ? createElement(DensityProvider, { density }, children)
    : children;

  return createElement(
    StyledThemeProvider,
    { theme: resolvedTheme },
    createElement(ThemeVariables),
    themeTransition ? createElement(ThemeTransitionStyles) : null,
    content,
  );
}

export function resolveTheme(mode: ThemeMode = "light"): MfUITheme {
  return mode === "dark" ? darkTheme : lightTheme;
}

export function withThemeProvider(
  children: ReactNode,
  activeTheme: MfUITheme = lightTheme,
): ReactElement {
  return createElement(ThemeProvider, { theme: activeTheme }, children);
}

export * from "./density";
