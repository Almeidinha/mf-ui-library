import { FlagSize } from "../flag-size-flags";
import type { CountryCodes } from "../types";
import {
  largeFlagAsset,
  largeFlagPositions,
  largeSheetSize,
} from "./sprite-large";
import {
  mediumFlagAsset,
  mediumFlagPositions,
  mediumSheetSize,
} from "./sprite-medium";
import {
  smallFlagAsset,
  smallFlagPositions,
  smallSheetSize,
} from "./sprite-small";

export function getSheetDimensionByCode(size: FlagSize) {
  switch (size) {
    case FlagSize.Small:
      return smallSheetSize;
    case FlagSize.Medium:
      return mediumSheetSize;
    case FlagSize.Large:
      return largeSheetSize;
    default:
      return smallSheetSize;
  }
}

export function getFlagAssetByCode(size: FlagSize) {
  switch (size) {
    case FlagSize.Small:
      return smallFlagAsset;
    case FlagSize.Medium:
      return mediumFlagAsset;
    case FlagSize.Large:
      return largeFlagAsset;
    default:
      return smallFlagAsset;
  }
}

export function getPositionByCode(size: FlagSize, code: CountryCodes) {
  switch (size) {
    case FlagSize.Small:
      return smallFlagPositions[code];
    case FlagSize.Medium:
      return mediumFlagPositions[code];
    case FlagSize.Large:
      return largeFlagPositions[code];
    default:
      return smallFlagPositions[code];
  }
}
