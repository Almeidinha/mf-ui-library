import { PropsWithChildren, RequireOnlyOne } from "@helpers";

export type SpinnerSize = "small" | "medium" | "large";

type SpinnerSizeFlags<T> = {
  /** @deprecated Use the `size` prop instead. */
  small?: T;
  /** @deprecated Use the `size` prop instead. */
  medium?: T;
  /** @deprecated Use the `size` prop instead. */
  large?: T;
};

export type SpinnerSizeProps = Partial<
  RequireOnlyOne<SpinnerSizeFlags<boolean>>
> &
  PropsWithChildren;

const SpinnerValues: Record<SpinnerSize, string> = {
  small: "18px",
  medium: "40px",
  large: "60px",
};

export function getValuesBySize(props: {
  small?: boolean;
  medium?: boolean;
  large?: boolean;
  size?: SpinnerSize;
}): string {
  if (props.size && props.size in SpinnerValues) {
    return SpinnerValues[props.size];
  }

  if (props.small) {
    return SpinnerValues.small;
  }

  if (props.large) {
    return SpinnerValues.large;
  }

  return SpinnerValues.medium;
}
