import { forwardRef, HTMLAttributes } from "react";
import { styled } from "styled-components";

import type { CountryCodes } from "./types";

const FlagIcon = styled.i.attrs<{
  $width: string;
  $height: string;
  $backgroundImage: string;
  $backgroundSize: string;
  $backgroundPosition: string;
}>(
  ({
    $width,
    $height,
    $backgroundImage,
    $backgroundSize,
    $backgroundPosition,
  }) => ({
    style: {
      width: $width,
      height: $height,
      backgroundImage: `url(${$backgroundImage})`,
      backgroundSize: $backgroundSize,
      backgroundPosition: $backgroundPosition,
    },
  }),
)<{
  $width: string;
  $height: string;
  $backgroundImage: string;
  $backgroundSize: string;
  $backgroundPosition: string;
}>`
  flex: none;
  order: 0;
  flex-grow: 0;
  position: relative;
  background-repeat: no-repeat;
`;

export type FlagBaseProps = {
  code: CountryCodes;
  width: string;
  height: string;
  backgroundImage: string;
  backgroundSize: string;
  backgroundPosition: string;
  "aria-label"?: string;
  "aria-hidden"?: boolean;
} & HTMLAttributes<HTMLElement>;

export const FlagBase = forwardRef<HTMLElement, FlagBaseProps>(
  (
    {
      code,
      width,
      height,
      backgroundImage,
      backgroundSize,
      backgroundPosition,
      "aria-label": ariaLabel,
      "aria-hidden": ariaHidden,
      ...rest
    },
    ref,
  ) => (
    <FlagIcon
      ref={ref}
      role="img"
      aria-label={ariaHidden ? undefined : (ariaLabel ?? `${code} flag`)}
      aria-hidden={ariaHidden}
      $width={width}
      $height={height}
      $backgroundImage={backgroundImage}
      $backgroundSize={backgroundSize}
      $backgroundPosition={backgroundPosition}
      {...rest}
    />
  ),
);FlagBase.displayName = "FlagBase";

