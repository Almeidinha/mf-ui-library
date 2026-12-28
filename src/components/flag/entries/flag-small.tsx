import { forwardRef, memo } from "react";

import type { FlagIconProps } from "../flag";
import { FlagBase } from "../flag-base";
import { FlagSize, getHeightBySize, getWidthBySize } from "../flag-size-flags";
import {
  smallFlagAsset,
  smallFlagPositions,
  smallSheetSize,
} from "../helpers/sprite-small";

export type FlagSmallProps = Omit<FlagIconProps, "small" | "medium" | "large">;

const FlagSmallComponent = forwardRef<HTMLElement, FlagSmallProps>(
  ({ code, ...props }, ref) => (
    <FlagBase
      ref={ref}
      code={code}
      width={`${getWidthBySize(FlagSize.Small)}px`}
      height={`${getHeightBySize(FlagSize.Small)}px`}
      backgroundImage={smallFlagAsset}
      backgroundSize={smallSheetSize}
      backgroundPosition={smallFlagPositions[code]}
      {...props}
    />
  ),
);FlagSmallComponent.displayName = "FlagSmall";


export const FlagSmall = memo(FlagSmallComponent);
FlagSmall.displayName = "FlagSmall";
