import { forwardRef, memo } from "react";

import type { FlagIconProps } from "../flag";
import { FlagBase } from "../flag-base";
import { FlagSize, getHeightBySize, getWidthBySize } from "../flag-size-flags";
import {
  mediumFlagAsset,
  mediumFlagPositions,
  mediumSheetSize,
} from "../helpers/sprite-medium";

export type FlagMediumProps = Omit<FlagIconProps, "small" | "medium" | "large">;

const FlagMediumComponent = forwardRef<HTMLElement, FlagMediumProps>(
  ({ code, ...props }, ref) => (
    <FlagBase
      ref={ref}
      code={code}
      width={`${getWidthBySize(FlagSize.Medium)}px`}
      height={`${getHeightBySize(FlagSize.Medium)}px`}
      backgroundImage={mediumFlagAsset}
      backgroundSize={mediumSheetSize}
      backgroundPosition={mediumFlagPositions[code]}
      {...props}
    />
  ),
);FlagMediumComponent.displayName = "FlagMedium";


export const FlagMedium = memo(FlagMediumComponent);
FlagMedium.displayName = "FlagMedium";
