export const Motion = {
  duration: {
    instant: "0ms",
    fast: "120ms",
    base: "180ms",
    slow: "280ms",
  },
  easing: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    emphasized: "cubic-bezier(0.16, 1, 0.3, 1)",
    decelerate: "cubic-bezier(0, 0, 0.2, 1)",
    accelerate: "cubic-bezier(0.4, 0, 1, 1)",
    /* Symmetric ease-in-out (matches the Transition/Slide default). */
    easeInOut: "cubic-bezier(0.42, 0, 0.58, 1)",
    linear: "linear",
  },
} as const;

type TransitionOptions = {
  duration?: string;
  easing?: string;
};

/**
 * Builds a CSS `transition` value from the motion tokens.
 *
 * @example
 * transition(["background-color", "color"], { duration: Motion.duration.fast })
 */
export function transition(
  properties: string | readonly string[],
  {
    duration = Motion.duration.base,
    easing = Motion.easing.standard,
  }: TransitionOptions = {},
): string {
  const list = typeof properties === "string" ? [properties] : properties;

  return list.map((property) => `${property} ${duration} ${easing}`).join(", ");
}

/** Media query for users who asked their OS to reduce motion. */
export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
