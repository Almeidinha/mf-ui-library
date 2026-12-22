import { lightSemanticColors } from "../semantic-colors";

type ColorVariables<T> = {
  [K in keyof T]: T[K] extends string ? string : ColorVariables<T[K]>;
};

function colorVar(...path: string[]): string {
  return `var(--mfui-color-${path.join("-").toLowerCase()})`;
}

/**
 * Turns a token tree into a matching tree of CSS variable references, so the
 * variable names always follow the token names.
 */
function toColorVariables<T extends Record<string, unknown>>(
  tokens: T,
  path: string[] = [],
): ColorVariables<T> {
  return Object.fromEntries(
    Object.entries(tokens).map(([key, value]) => [
      key,
      typeof value === "string"
        ? colorVar(...path, key)
        : toColorVariables(value as Record<string, unknown>, [...path, key]),
    ]),
  ) as ColorVariables<T>;
}

const ColorTokens = toColorVariables(lightSemanticColors);

export const Background = ColorTokens.Background;
export const Surface = ColorTokens.Surface;
export const Borders = ColorTokens.Borders;
export const Focus = ColorTokens.Focus;
export const TextColors = ColorTokens.Text;
export const Icons = ColorTokens.Icons;
export const Interactive = ColorTokens.Interactive;
export const Actions = ColorTokens.Actions;
