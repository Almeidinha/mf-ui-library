import { Label } from "components/typography";
import { Borders, Focus, Surface } from "foundation/colors";
import { Motion, transition } from "foundation/motion";
import { Margin, Padding } from "foundation/spacing";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { Nothing } from "helpers/nothing";
import { isDefined } from "helpers/safe-navigation";
import { forwardRef, HTMLAttributes } from "react";
import { css, styled } from "styled-components";

export type TabProps = PropsWithChildren<
  HTMLAttributes<HTMLDivElement> & {
    Prefix?: FC<HTMLAttributes<HTMLElement>>;
    selected?: boolean;
    secondary?: boolean;
    disabled?: boolean;
  }
>;

const TabFrame = styled.div<{
  $selected: boolean;
  $secondary: boolean;
  $disabled: boolean;
}>`
  display: flex;
  align-items: center;
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  outline: none; /* rely on focus-visible below */
  user-select: none;

  opacity: ${({ $disabled }) => ($disabled ? 0.55 : 1)};
  pointer-events: ${({ $disabled }) => ($disabled ? "none" : "auto")};
  transition: ${transition(
    ["background-color", "border-color", "color", "opacity"],
    { duration: Motion.duration.fast },
  )};

  ${({ $disabled, $secondary }) =>
    !$disabled &&
    css`
      &:focus-visible {
        outline: 2px solid ${Focus.Default};
        outline-offset: -2px;

        ${!$secondary &&
        css`
          border-start-start-radius: 6px;
          border-start-end-radius: 6px;
        `}
      }
    `}

  ${({ $secondary, $selected, $disabled }) =>
    $secondary
      ? css`
          padding: ${Padding.xs} ${Padding.m};
          /* GRAY[500] border in both states: the previous transparent /
             GRAY[200] borders measured ~1.2:1 against page backgrounds
             (pill boundary invisible), and the GRAY[200] selected fill
             was ~1.18:1 from the white unselected fill — the selected
             state was nearly imperceptible. Pressed (GRAY[400]) fill +
             defined border fixes both; label contrast stays ~5.9:1. */
          border: 1px solid ${Borders.Default.Active};
          background: ${$selected
            ? Surface.Neutral.Pressed
            : Surface.Default.Default};
          border-radius: 18px;

          ${!$disabled &&
          css`
            &:hover {
              background: ${$selected
                ? Surface.Neutral.Pressed
                : Surface.Default.Hover};
            }
          `}
        `
      : css`
          padding: ${Padding.m};
          /* BLUE[500] underline: Highlight.Default (BLUE[200]) measured
             ~1.36:1 against page backgrounds — the selected indicator
             was effectively invisible. */
          border-bottom: 3px solid
            ${$selected ? Borders.Highlight.Active : "transparent"};

          /* extra focus affordance for primary tabs: underline even when not selected */
          &:focus-visible {
            border-bottom-color: ${Borders.Highlight.Active};
          }

          ${!$disabled &&
          css`
            &:hover {
              border-bottom-color: ${$selected
                ? Borders.Highlight.Active
                : Borders.Default.Active};
            }
          `}
        `}
`;

export const Tab = forwardRef<HTMLDivElement, TabProps>((props, ref) => {
  const {
    Prefix,
    selected = false,
    secondary = false,
    disabled = false,
    children,
    ...rest
  } = props;

  return (
    <TabFrame
      {...rest}
      ref={ref}
      role="tab"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      $selected={selected}
      $secondary={secondary}
      $disabled={disabled}
    >
      {isDefined(Prefix) ? (
        <Prefix style={{ marginInlineEnd: Margin.xs }} />
      ) : (
        <Nothing />
      )}

      <Label strong muted={!selected && !secondary}>
        {children}
      </Label>
    </TabFrame>
  );
});

Tab.displayName = "Tab";
