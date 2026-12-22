import { MenuOptionState } from "./types";

export const getOptionState = (
  active?: boolean,
  selected?: boolean,
): MenuOptionState => (active ? "active" : selected ? "selected" : "default");
