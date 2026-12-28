import { forwardRef, memo } from "react";

import type { FlagIconProps } from "../flag";
import { FlagBase } from "../flag-base";
import { FlagSize, getHeightBySize, getWidthBySize } from "../flag-size-flags";
import {
  largeFlagAsset,
  largeFlagPositions,
  largeSheetSize,
} from "../helpers/sprite-large";

export type FlagLargeProps = Omit<FlagIconProps, "small" | "medium" | "large">;

const FlagLargeComponent = forwardRef<HTMLElement, FlagLargeProps>(
  ({ code, ...props }, ref) => (
    <FlagBase
      ref={ref}
      code={code}
      width={`${getWidthBySize(FlagSize.Large)}px`}
      height={`${getHeightBySize(FlagSize.Large)}px`}
      backgroundImage={largeFlagAsset}
      backgroundSize={largeSheetSize}
      backgroundPosition={largeFlagPositions[code]}
      {...props}
    />
  ),
);FlagLargeComponent.displayName = "FlagLarge";


export const FlagLarge = memo(FlagLargeComponent);
FlagLarge.displayName = "FlagLarge";
