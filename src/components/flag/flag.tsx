import { forwardRef, memo } from "react";

import { FlagBase } from "./flag-base";
import {
  FlagProps,
  getFlagSize,
  getHeightBySize,
  getWidthBySize,
} from "./flag-size-flags";
import {
  getFlagAssetByCode,
  getPositionByCode,
  getSheetDimensionByCode,
} from "./helpers";
import { IFlagProperties } from "./types";

export type FlagIconProps = IFlagProperties &
  FlagProps & {
    "aria-label"?: string;
    "aria-hidden"?: boolean;
  };

const FlagComponent = forwardRef<HTMLElement, FlagIconProps>(
  (
    {
      style,
      className,
      code,
      "aria-label": ariaLabel,
      "aria-hidden": ariaHidden,
      ...props
    },
    ref,
  ) => {
    const size = getFlagSize(props);

    return (
      <FlagBase
        ref={ref}
        code={code}
        width={`${getWidthBySize(size)}px`}
        height={`${getHeightBySize(size)}px`}
        backgroundImage={getFlagAssetByCode(size)}
        backgroundSize={getSheetDimensionByCode(size)}
        backgroundPosition={getPositionByCode(size, code)}
        aria-label={ariaLabel}
        aria-hidden={ariaHidden}
        className={className}
        style={style}
      />
    );
  },
);FlagComponent.displayName = "Flag";


// Flags are typically rendered in long lists (country pickers); memoize so
// unrelated parent re-renders don't recompute styles for every flag.
export const Flag = memo(FlagComponent);
Flag.displayName = "Flag";
