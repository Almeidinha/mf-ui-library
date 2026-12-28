import flagsLarge from "../assets/flags-large-32.png";
import { FlagSize } from "../flag-size-flags";
import { buildFlagPositions } from "./sprite-codes";

export const largeFlagAsset = flagsLarge;
export const largeFlagPositions = buildFlagPositions(FlagSize.Large);
export const largeSheetSize = "329px 649px";
