import flagsMedium from "../assets/flags-medium-32.png";
import { FlagSize } from "../flag-size-flags";
import { buildFlagPositions } from "./sprite-codes";

export const mediumFlagAsset = flagsMedium;
export const mediumFlagPositions = buildFlagPositions(FlagSize.Medium);
export const mediumSheetSize = "209px 545px";
