import flagsSmall from "../assets/flags-small-32.png";
import { FlagSize } from "../flag-size-flags";
import { buildFlagPositions } from "./sprite-codes";

export const smallFlagAsset = flagsSmall;
export const smallFlagPositions = buildFlagPositions(FlagSize.Small);
export const smallSheetSize = "209px 545px";
