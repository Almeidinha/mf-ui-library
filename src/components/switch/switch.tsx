import { Body } from "components/typography";
import { Borders, Focus, Surface, TextColors } from "foundation/colors";
import { Motion, transition } from "foundation/motion";
import { Radii } from "foundation/radii";
import { Margin } from "foundation/spacing";
import { If } from "helpers/nothing";
import { isDefined } from "helpers/safe-navigation";
import React, { forwardRef, InputHTMLAttributes, useId } from "react";
import { styled } from "styled-components";

const Container = styled.label`
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
`;

const TextContainer = styled.div<{ $disabled?: boolean }>`
  min-width: 0;
  flex: 1;
  opacity: ${({ $disabled }) => ($disabled ? 0.6 : 1)};
`;

const SwitchControl = styled.span`
  position: relative;
  display: inline-flex;
  width: 34px;
  height: 20px;
  flex-shrink: 0;
`;

const HiddenInput = styled.input`
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  margin: 0;
  pointer-events: none;

  &:checked + span {
    /* GREEN[700]: Surface.Success.Active (GREEN[500]) measured only
       ~2.4:1 against page backgrounds and ~2.5:1 under the white thumb,
       below the 3:1 graphical-object threshold. */
    background-color: ${TextColors.Success};
    border-color: transparent;
  }

  &:checked + span::before {
    background-color: ${Surface.Default.Default};
    /* 12px (was 14px): the 1px track border now lives inside the 34px
       border-box track, so 2px inset + 1px border + 12px travel + 16px
       thumb leaves a symmetric 3px gap on both sides. */
    transform: translateX(12px);
  }

  &:disabled + span {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:focus-visible + span {
    outline: 2px solid ${Focus.Default};
    outline-offset: 2px;
  }
`;

const Slider = styled.span`
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  cursor: pointer;
  /* GRAY[200] fill alone was ~1.2:1 against page backgrounds (track
     boundary invisible); the GRAY[500] border defines it at ~4.8:1 and
     turns transparent when checked (see HiddenInput). */
  border: 1px solid ${Borders.Default.Active};
  background-color: ${Surface.Neutral.Default};
  transition: ${transition("background-color", {
    duration: Motion.duration.fast,
  })};
  border-radius: ${Radii.pill};

  &::before {
    content: "";
    position: absolute;
    inset-inline-start: ${Margin.xxxs};
    /* 1px less than the side inset: compensates the track border so the
       thumb keeps a symmetric 2px visual gap top/bottom (border-box). */
    bottom: calc(${Margin.xxxs} - 1px);
    width: 16px;
    height: 16px;
    border-radius: ${Radii.circle};
    /* GRAY[500] thumb on the GRAY[200] track (~3.9:1); a white thumb was
       ~1.2:1 against the off track. Checked state overrides to white. */
    background-color: ${Borders.Default.Active};
    transform: translateX(0);
    transition: ${transition("transform", {
      duration: Motion.duration.base,
      easing: Motion.easing.emphasized,
    })};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &::before {
      transition: none;
    }
  }
`;

const HelpTextContainer = styled(Body)`
  margin-top: ${Margin.xxs};
`;

export type SwitchProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange"
> & {
  label?: string;
  helpText?: string;
  onChange?: (
    checked: boolean,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => void;
};

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    id,
    disabled = false,
    label,
    helpText,
    checked,
    onChange,
    "aria-describedby": ariaDescribedBy,
    ...inputProps
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helpTextId = isDefined(helpText) ? `${inputId}-help` : undefined;
  const describedBy =
    [ariaDescribedBy, helpTextId].filter(Boolean).join(" ") || undefined;

  const handleToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.target.checked, event);
  };

  const hasText = isDefined(label) || isDefined(helpText);

  return (
    <Container htmlFor={inputId}>
      <If is={hasText}>
        <TextContainer $disabled={disabled}>
          {isDefined(label) && <Body>{label}</Body>}
          {isDefined(helpText) && (
            <HelpTextContainer muted id={helpTextId}>
              {helpText}
            </HelpTextContainer>
          )}
        </TextContainer>
      </If>

      <SwitchControl>
        <HiddenInput
          {...inputProps}
          ref={ref}
          id={inputId}
          role="switch"
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-describedby={describedBy}
          onChange={handleToggle}
        />
        <Slider aria-hidden="true" />
      </SwitchControl>
    </Container>
  );
});
