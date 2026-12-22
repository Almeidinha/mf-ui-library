import {
  Actions,
  Borders,
  Icons,
  Interactive,
  TextColors,
} from "foundation/colors";
import { Padding } from "foundation/spacing";
import { withDensity } from "helpers/css-helpers";
import { PropsWithChildren, RequireOnlyOne } from "helpers/generic-types";

export const ButtonType = {
  Basic: 1,
  Primary: 2,
  Destructive: 4,
  DestructivePrimary: 6,
  Outline: 8,
  Plain: 16,
  Subtle: 32,
  PlainSubtle: 48,
} as const;
export type ButtonType = (typeof ButtonType)[keyof typeof ButtonType];

const ButtonSizeKind = {
  Default: 1,
  Small: 2,
  Large: 4,
} as const;
type ButtonSizeKind = (typeof ButtonSizeKind)[keyof typeof ButtonSizeKind];

const ButtonDisabledType = {
  Enabled: 1,
  Disabled: 2,
} as const;
type ButtonDisabledType =
  (typeof ButtonDisabledType)[keyof typeof ButtonDisabledType];

/** Visual treatment of a Button. */
export type ButtonVariant =
  | "basic"
  | "primary"
  | "destructive"
  | "destructive-primary"
  | "outline"
  | "plain"
  | "subtle"
  | "plain-subtle";

/** Padding scale of a Button. */
export type ButtonSize = "small" | "medium" | "large";

type ButtonTypeFlags<T> = {
  /** @deprecated Use `variant="basic"` instead. */
  basic?: T;
  /** @deprecated Use `variant="primary"` instead. */
  primary?: T;
  /** @deprecated Use `variant="destructive"` instead. */
  destructive?: T;
  /** @deprecated Use `variant="destructive-primary"` instead. */
  destructivePrimary?: T;
  /** @deprecated Use `variant="outline"` instead. */
  outline?: T;
  /** @deprecated Use `variant="plain"` instead. */
  plain?: T;
  /** @deprecated Use `variant="subtle"` instead. */
  subtle?: T;
  /** @deprecated Use `variant="plain-subtle"` instead. */
  plainSubtle?: T;
};

type ButtonSizeFlags<T> = {
  /** @deprecated Use `size="medium"` instead. */
  default?: T;
  /** @deprecated Use `size="small"` instead. */
  small?: T;
  /** @deprecated Use `size="large"` instead. */
  large?: T;
};

type ButtonDisabledTypeFlags<T> = {
  enabled?: T;
  disabled?: T;
};

export type ButtonTypeProps = Partial<ButtonTypeFlags<boolean>> &
  PropsWithChildren & {
    /** Visual treatment. Takes precedence over the deprecated flags. */
    variant?: ButtonVariant;
  };

export type ButtonSizeProps = Partial<
  RequireOnlyOne<ButtonSizeFlags<boolean>>
> &
  PropsWithChildren & {
    /** Padding scale. Takes precedence over the deprecated flags. */
    size?: ButtonSize;
  };

export type ButtonDisabledTypeProps = Partial<
  RequireOnlyOne<ButtonDisabledTypeFlags<boolean>>
> &
  PropsWithChildren;

const VARIANT_TO_TYPE: Record<ButtonVariant, ButtonType> = {
  basic: ButtonType.Basic,
  primary: ButtonType.Primary,
  destructive: ButtonType.Destructive,
  "destructive-primary": ButtonType.DestructivePrimary,
  outline: ButtonType.Outline,
  plain: ButtonType.Plain,
  subtle: ButtonType.Subtle,
  "plain-subtle": ButtonType.PlainSubtle,
};

const SIZE_TO_KIND: Record<ButtonSize, ButtonSizeKind> = {
  small: ButtonSizeKind.Small,
  medium: ButtonSizeKind.Default,
  large: ButtonSizeKind.Large,
};

function getTypeFromProps(props: ButtonTypeProps): ButtonType {
  if (props.variant) {
    return VARIANT_TO_TYPE[props.variant];
  }

  if ((props.primary && props.destructive) || props.destructivePrimary) {
    return ButtonType.DestructivePrimary;
  }
  if ((props.subtle && props.plain) || props.plainSubtle) {
    return ButtonType.PlainSubtle;
  }
  if (props.basic) {
    return ButtonType.Basic;
  }
  if (props.primary) {
    return ButtonType.Primary;
  }
  if (props.destructive) {
    return ButtonType.Destructive;
  }
  if (props.outline) {
    return ButtonType.Outline;
  }
  if (props.plain) {
    return ButtonType.Plain;
  }
  return ButtonType.Basic;
}

function getSizeFromProps(props: ButtonSizeProps): ButtonSizeKind {
  if (props.size) {
    return SIZE_TO_KIND[props.size];
  }
  if (props.small) {
    return ButtonSizeKind.Small;
  }
  if (props.large) {
    return ButtonSizeKind.Large;
  }
  return ButtonSizeKind.Default;
}

function getDisabledFromProps(
  props: ButtonDisabledTypeProps,
): ButtonDisabledType {
  if (props.enabled) {
    return ButtonDisabledType.Enabled;
  }
  if (props.disabled) {
    return ButtonDisabledType.Disabled;
  }
  return ButtonDisabledType.Enabled;
}

const ButtonBackgroundColorValues = {
  [ButtonType.Basic]: Actions.Secondary.Default,
  [ButtonType.Primary]: Actions.Primary.Default,
  [ButtonType.DestructivePrimary]: Actions.Critical.Default,
  [ButtonType.Destructive]: "none",
  [ButtonType.Outline]: "none",
  [ButtonType.Plain]: "none",
  [ButtonType.Subtle]: "none",
  [ButtonType.PlainSubtle]: "none",
};

const ButtonBackgroundColorDisabledValues = {
  [ButtonType.Basic]: Actions.Secondary.Disabled,
  [ButtonType.Primary]: Actions.Primary.Disabled,
  [ButtonType.DestructivePrimary]: Actions.Critical.Disabled,
  [ButtonType.Destructive]: Actions.Secondary.Disabled,
  [ButtonType.Outline]: "none",
  [ButtonType.Plain]: "none",
  [ButtonType.Subtle]: Actions.Secondary.Disabled,
  [ButtonType.PlainSubtle]: "none",
};

const ButtonBackgroundColorHoverValues = {
  [ButtonType.Basic]: Actions.Secondary.Hover,
  [ButtonType.Primary]: Actions.Primary.Hover,
  [ButtonType.DestructivePrimary]: Actions.Critical.Hover,
  [ButtonType.Destructive]: Actions.Critical.Hover,
  [ButtonType.Outline]: Actions.Secondary.Hover,
  [ButtonType.Plain]: "",
  [ButtonType.Subtle]: Actions.Secondary.Hover,
  [ButtonType.PlainSubtle]: "",
};

const ButtonTextDecorationHoverValues = {
  [ButtonType.Basic]: "",
  [ButtonType.Primary]: "",
  [ButtonType.DestructivePrimary]: "",
  [ButtonType.Destructive]: "",
  [ButtonType.Outline]: "",
  [ButtonType.Plain]: "underline",
  [ButtonType.Subtle]: "",
  [ButtonType.PlainSubtle]: "underline",
};

const ButtonBackgroundColorPressedValues = {
  [ButtonType.Basic]: Actions.Secondary.Pressed,
  [ButtonType.Primary]: Actions.Primary.Pressed,
  [ButtonType.DestructivePrimary]: Actions.Critical.Pressed,
  [ButtonType.Destructive]: Actions.Critical.Pressed,
  [ButtonType.Outline]: Actions.Secondary.Pressed,
  [ButtonType.Plain]: Actions.Secondary.Hover,
  [ButtonType.Subtle]: Actions.Secondary.Pressed,
  [ButtonType.PlainSubtle]: Actions.Secondary.Hover,
};

const ButtonTextColorValues = {
  [ButtonType.Basic]: TextColors.Default,
  [ButtonType.Primary]: TextColors.OnPrimary,
  [ButtonType.DestructivePrimary]: TextColors.OnCritical,
  [ButtonType.Destructive]: TextColors.Default,
  [ButtonType.Outline]: TextColors.Default,
  [ButtonType.Plain]: Interactive.Default.Default,
  [ButtonType.Subtle]: TextColors.Default,
  [ButtonType.PlainSubtle]: Interactive.Subtle.Default,
};

const IconTextColorValues = {
  [ButtonType.Basic]: Icons.Default,
  [ButtonType.Primary]: Icons.OnPrimary,
  [ButtonType.DestructivePrimary]: Icons.OnCritical,
  [ButtonType.Destructive]: Icons.Default,
  [ButtonType.Outline]: Icons.Default,
  [ButtonType.Plain]: Interactive.Default.Default,
  [ButtonType.Subtle]: Icons.Default,
  [ButtonType.PlainSubtle]: Icons.Default,
};

const ButtonTextColorHoverValues = {
  [ButtonType.Basic]: TextColors.Default,
  [ButtonType.Primary]: TextColors.OnPrimary,
  [ButtonType.DestructivePrimary]: TextColors.OnCritical,
  [ButtonType.Destructive]: TextColors.OnCritical,
  [ButtonType.Outline]: TextColors.Default,
  [ButtonType.Plain]: Interactive.Default.Hover,
  [ButtonType.Subtle]: TextColors.Default,
  [ButtonType.PlainSubtle]: Interactive.Subtle.Hover,
};

const IconColorHoverValues = {
  [ButtonType.Basic]: Icons.Default,
  [ButtonType.Primary]: Icons.OnPrimary,
  [ButtonType.DestructivePrimary]: Icons.OnCritical,
  [ButtonType.Destructive]: Icons.OnCritical,
  [ButtonType.Outline]: Icons.Default,
  [ButtonType.Plain]: Interactive.Default.Hover,
  [ButtonType.Subtle]: Icons.Default,
  [ButtonType.PlainSubtle]: Interactive.Subtle.Hover,
};

const ButtonBorderValues = {
  [ButtonType.Basic]: `1px solid ${Borders.Default.Default}`,
  [ButtonType.Primary]: "none",
  [ButtonType.DestructivePrimary]: "none",
  [ButtonType.Destructive]: `1px solid ${Borders.Default.Default}`,
  [ButtonType.Outline]: `1px solid ${Borders.Default.Default}`,
  [ButtonType.Plain]: "none",
  [ButtonType.Subtle]: `1px solid ${Borders.Default.Default}`,
  [ButtonType.PlainSubtle]: "none",
};

const ButtonBorderDisabledValues = {
  [ButtonType.Basic]: `1px solid ${Borders.Default.Muted}`,
  [ButtonType.Primary]: "none",
  [ButtonType.DestructivePrimary]: "none",
  [ButtonType.Destructive]: `1px solid ${Borders.Default.Muted}`,
  [ButtonType.Outline]: `1px solid ${Borders.Default.Default}`,
  [ButtonType.Plain]: "none",
  [ButtonType.Subtle]: `1px solid ${Borders.Default.Muted}`,
  [ButtonType.PlainSubtle]: "none",
};

const ButtonTextColorDisabled = {
  [ButtonDisabledType.Enabled]: "",
  [ButtonDisabledType.Disabled]: TextColors.Disabled,
};

const ButtonCursor = {
  [ButtonDisabledType.Enabled]: "pointer",
  [ButtonDisabledType.Disabled]: "not-allowed",
};

const ButtonSizeValues = {
  [ButtonSizeKind.Small]: `${Padding.xxs} ${Padding.s}`,
  [ButtonSizeKind.Default]: `${Padding.xs} ${Padding.m}`,
  [ButtonSizeKind.Large]: `${Padding.s} ${Padding.l}`,
};

const ButtonSizeValuesByType = {
  [ButtonType.Basic]: "",
  [ButtonType.Primary]: "",
  [ButtonType.DestructivePrimary]: "",
  [ButtonType.Destructive]: "",
  [ButtonType.Outline]: "",
  [ButtonType.Plain]: `${Padding.xxxs} ${Padding.xxs}`,
  [ButtonType.Subtle]: "",
  [ButtonType.PlainSubtle]: `${Padding.xxxs} ${Padding.xxs}`,
};

export const BUTTON_FRAME_BLOCKED_PROPS = new Set([
  "backgroundColor",
  "buttonSize",
  "cursor",
  "backgroundHover",
  "textDecorationHover",
  "backgroundPressed",
  "textColorHover",
  "buttonBorder",
  "isDisabled",
  "iconColor",
  "iconColorHover",
  "subtle",
  "basic",
  "primary",
  "destructive",
  "outline",
  "plain",
  "small",
  "large",
  "variant",
  "size",
]);

export function getBackgroundColorByType(type: ButtonType): string {
  return ButtonBackgroundColorValues[type];
}

export function getBackgroundColorHoverByType(type: ButtonType): string {
  return ButtonBackgroundColorHoverValues[type];
}

export function getTextDecorationHoverByType(type: ButtonType): string {
  return ButtonTextDecorationHoverValues[type];
}

export function getBackgroundColorDisabledByType(type: ButtonType): string {
  return ButtonBackgroundColorDisabledValues[type];
}

export function getBackgroundColorPressedByType(type: ButtonType): string {
  return ButtonBackgroundColorPressedValues[type];
}

export function getTextColorByType(type: ButtonType): string {
  return ButtonTextColorValues[type];
}

export function getIconColorByType(type: ButtonType): string {
  return IconTextColorValues[type];
}

export function getTextColorOnHoverByType(type: ButtonType): string {
  return ButtonTextColorHoverValues[type];
}

export function getIconColorOnHoverByType(type: ButtonType): string {
  return IconColorHoverValues[type];
}

export function getBorderByType(type: ButtonType): string {
  return ButtonBorderValues[type];
}

export function getBorderDisabledByType(type: ButtonType): string {
  return ButtonBorderDisabledValues[type];
}

export function getPaddingBySize(props: ButtonSizeProps): string {
  return withDensity(ButtonSizeValues[getSizeFromProps(props)]);
}

export function getPaddingByType(type: ButtonType): string {
  return withDensity(ButtonSizeValuesByType[type]);
}

export function getTextColorIfDisabled(props: ButtonDisabledTypeProps): string {
  return ButtonTextColorDisabled[getDisabledFromProps(props)];
}

export function getCursor(props: ButtonDisabledTypeProps): string {
  return ButtonCursor[getDisabledFromProps(props)];
}

export function getIsDisabled(props: ButtonDisabledTypeProps): boolean {
  return getDisabledFromProps(props) === ButtonDisabledType.Disabled;
}

export function getButtonType(props: ButtonTypeProps): ButtonType {
  return getTypeFromProps(props);
}
