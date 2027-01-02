import { IconMinor } from "components/icon";
import { Icons } from "foundation/colors";
import { is } from "helpers/safe-navigation";
import { forwardRef, HTMLAttributes } from "react";
import { keyframes, styled } from "styled-components";

import {
  getValuesBySize,
  SpinnerSize,
  SpinnerSizeProps,
} from "./spinner-size-flags";

const spinAnimation = keyframes`
  to { transform: rotate(360deg); }
`;

const Spin = styled.div<{
  $size: string;
  $onPrimary: boolean;
  $onCritical: boolean;
}>`
  --icon-color: ${({ $onPrimary, $onCritical }) =>
    $onCritical
      ? Icons.OnCritical
      : $onPrimary
        ? Icons.OnPrimary
        : Icons.Default};
  color: var(--icon-color);

  i,
  svg {
    width: ${({ $size }) => $size};
    height: ${({ $size }) => $size};
  }

  svg {
    transform-origin: 50% 50%;
    animation: ${spinAnimation} 1s linear infinite;
  }

  /* robust: cover more than just path */
  svg path,
  svg circle,
  svg rect,
  svg ellipse,
  svg polygon {
    fill: currentColor;
  }

  @media (prefers-reduced-motion: reduce) {
    svg {
      animation: none;
    }
  }
`;

export type SpinnerProps = HTMLAttributes<HTMLDivElement> &
  SpinnerSizeProps & {
    /**
     * Spinner size. Takes precedence over the deprecated
     * `small`/`medium`/`large` flags when both are given.
     */
    size?: SpinnerSize;
    /**
     * Accessible label announced via `role="status"`. Defaults to
     * "Loading" (or an `aria-label` passed through). An empty string
     * makes the spinner decorative (`aria-hidden`, no role) — use that
     * when surrounding text already conveys the loading state, e.g.
     * inside a button. Passing `aria-hidden` also makes it decorative.
     */
    label?: string;
    /** Contrast for primary surfaces. `onCritical` wins when both are set. */
    onPrimary?: boolean;
    /** Contrast for critical surfaces. Wins over `onPrimary`. */
    onCritical?: boolean;
  };

export const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(
  function Spinner(
    {
      size: sizeProp,
      small,
      medium,
      large,
      onPrimary,
      onCritical,
      label,
      // Accepted for compatibility (SpinnerSizeProps) but not rendered:
      // the spinner face is the icon alone.
      children: _children,
      ...rest
    },
    ref,
  ) {
    const {
      "aria-label": ariaLabelAttr,
      "aria-hidden": ariaHiddenAttr,
      ...divRest
    } = rest;

    const decorative =
      label === "" || ariaHiddenAttr === true || ariaHiddenAttr === "true";
    const resolvedLabel = decorative
      ? undefined
      : (label ?? ariaLabelAttr ?? "Loading");

    const size = getValuesBySize({
      small,
      medium,
      large,
      size: sizeProp,
    });

    return (
      <Spin
        {...divRest}
        ref={ref}
        role={decorative ? undefined : "status"}
        aria-label={resolvedLabel}
        aria-hidden={decorative ? true : undefined}
        $onPrimary={is(onPrimary)}
        $onCritical={is(onCritical)}
        $size={size}
      >
        <IconMinor.Spinner aria-hidden="true" />
      </Spin>
    );
  },
);
