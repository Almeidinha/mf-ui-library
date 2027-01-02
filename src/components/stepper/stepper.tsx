import { Flex } from "components/layout";
import { Borders, Focus, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { clamp } from "helpers/numbers";
import { safeArray } from "helpers/safe-navigation";
import React, { forwardRef, HTMLAttributes } from "react";
import { css, styled } from "styled-components";

type StepStatus = "inactive" | "active" | "completed" | "error";
export type StepperOrientation = "horizontal" | "vertical";

export type StepItem = {
  label: React.ReactNode;
  description?: React.ReactNode;
  optional?: React.ReactNode;
  completed?: boolean;
  disabled?: boolean;
  error?: boolean;
  content?: React.ReactNode;
  icon?: React.ReactNode;
};

export type StepperProps = HTMLAttributes<HTMLDivElement> & {
  steps: StepItem[];
  /**
   * Zero-based index of the current step. Pass `steps.length` to mark
   * the flow complete: every step renders completed and none is current.
   */
  activeStep: number;
  orientation?: StepperOrientation;
  alternativeLabel?: boolean;
  nonLinear?: boolean;
  onStepClick?: (stepIndex: number) => void;
  "aria-label"?: string;
};

const Root = styled(Flex)<{
  $orientation: StepperOrientation;
  $alternativeLabel: boolean;
}>`
  width: 100%;
  padding: ${Padding.none} ${Padding.m};

  ${({ $orientation, $alternativeLabel }) =>
    $orientation === "horizontal"
      ? css`
          flex-direction: row;
          align-items: ${$alternativeLabel ? "flex-start" : "center"};
          gap: ${Gap.none};
        `
      : css`
          flex-direction: column;
          align-items: stretch;
          gap: ${Gap.xs};
        `}
`;

const StepRoot = styled(Flex)<{
  $orientation: StepperOrientation;
}>`
  position: relative;
  min-width: 0;

  ${({ $orientation }) =>
    $orientation === "horizontal"
      ? css`
          flex: 1 1 0;
          flex-direction: column;
          align-items: stretch;
        `
      : css`
          flex-direction: row;
          align-items: flex-start;
        `}
`;

const HorizontalHeader = styled(Flex)<{
  $alternativeLabel: boolean;
}>`
  width: 100%;
  min-width: 0;
  align-items: center;

  ${({ $alternativeLabel }) =>
    $alternativeLabel
      ? css`
          justify-content: center;
        `
      : css`
          justify-content: flex-start;
        `}
`;

const VerticalHeader = styled(Flex)`
  align-items: flex-start;
  min-width: 0;
`;

const StepTrigger = styled.button<{
  $clickable: boolean;
  $disabled: boolean;
  $alternativeLabel: boolean;
}>`
  appearance: none;
  background: transparent;
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
  color: inherit;
  text-align: inherit;
  cursor: ${({ $clickable, $disabled }) =>
    $clickable && !$disabled ? "pointer" : "default"};
  pointer-events: ${({ $disabled }) => ($disabled ? "none" : "auto")};
  opacity: ${({ $disabled }) => ($disabled ? 0.5 : 1)};
  display: flex;

  ${({ $alternativeLabel }) =>
    $alternativeLabel
      ? css`
          width: 100%;
          flex: 1 1 auto;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
        `
      : css`
          width: 100%;
          min-width: 0;
          flex: 1 1 auto;
          flex-direction: row;
          align-items: center;
          justify-content: flex-start;
        `}

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: 4px;
    border-radius: ${Radii.lg};
  }
`;

const HorizontalVisual = styled(Flex)`
  width: auto;
  align-items: center;
  gap: 8px;
`;

const AlternativeVisualRow = styled(Flex)`
  width: 100%;
  align-items: center;
  min-width: 0;
`;

const AlternativeConnector = styled.div<{
  $completed: boolean;
  $hidden?: boolean;
}>`
  flex: 1 1 0;
  min-width: 0;
  height: 2px;
  visibility: ${({ $hidden }) => ($hidden ? "hidden" : "visible")};
  /* Connector fills at surface tints were ~1.2:1 against page
     backgrounds — completed vs pending was indistinguishable. Use
     text-strength tokens (GREEN[700] / GRAY[500], both >4.5:1). */
  background: ${({ $completed }) =>
    $completed ? TextColors.Success : Borders.Default.Active};
`;

const AlternativeIconWrap = styled(Flex)`
  flex: 0 0 auto;
  padding: 0 12px;
  align-items: center;
  justify-content: center;
`;

const VerticalVisual = styled(Flex)`
  align-items: center;
  flex-shrink: 0;
  margin-inline-end: 12px;
`;

const IconCircle = styled.div<{
  $status: StepStatus;
}>`
  width: 32px;
  height: 32px;
  border-radius: ${Radii.pill};
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid;
  font-size: 14px;
  font-weight: 700;

  ${({ $status }) => {
    switch ($status) {
      case "completed":
        return css`
          background: ${Surface.Success.Default};
          /* GREEN[700]: the success border token (GREEN[500]) is only
             ~2.4:1 against page backgrounds, below the 3:1 needed for
             the circle edge to read as a graphical object. */
          border-color: ${TextColors.Success};
          color: ${TextColors.Default};
        `;
      case "active":
        return css`
          background: ${Surface.Selected.Default};
          border-color: ${Borders.Highlight.Active};
          color: ${TextColors.Default};
        `;
      case "error":
        return css`
          background: ${Surface.Critical.Default};
          border-color: ${Borders.Critical.Default};
          color: ${TextColors.Default};
        `;
      default:
        return css`
          background: ${Surface.Default.Default};
          /* GRAY[500] border + muted number: GRAY[300] was ~1.4:1 against
             page backgrounds (circle nearly invisible) and the dark
             number made upcoming steps compete with the active one. */
          border-color: ${Borders.Default.Active};
          color: ${TextColors.Muted};
        `;
    }
  }}
`;

const HorizontalConnector = styled.div<{
  $completed: boolean;
}>`
  flex: 1 1 0;
  min-width: 24px;
  align-self: center;
  height: 2px;
  margin: 0 12px;
  /* Connector fills at surface tints were ~1.2:1 against page
     backgrounds — completed vs pending was indistinguishable. Use
     text-strength tokens (GREEN[700] / GRAY[500], both >4.5:1). */
  background: ${({ $completed }) =>
    $completed ? TextColors.Success : Borders.Default.Active};
`;

const VerticalConnector = styled.div<{
  $completed: boolean;
}>`
  width: 2px;
  min-height: 32px;
  margin-top: 8px;
  /* Connector fills at surface tints were ~1.2:1 against page
     backgrounds — completed vs pending was indistinguishable. Use
     text-strength tokens (GREEN[700] / GRAY[500], both >4.5:1). */
  background: ${({ $completed }) =>
    $completed ? TextColors.Success : Borders.Default.Active};
`;

const LabelBlock = styled(Flex)<{
  $alternativeLabel: boolean;
  $orientation: StepperOrientation;
}>`
  min-width: 0;

  ${({ $orientation, $alternativeLabel }) =>
    $orientation === "horizontal"
      ? css`
          margin-top: ${$alternativeLabel ? "12px" : "0"};
          align-items: ${$alternativeLabel ? "center" : "flex-start"};
          text-align: ${$alternativeLabel ? "center" : "left"};
          width: ${$alternativeLabel ? "100%" : "auto"};
        `
      : css`
          align-items: flex-start;
          text-align: start;
          padding-bottom: 16px;
        `}
`;

const Label = styled.span<{
  $status: StepStatus;
}>`
  ${TypographyStyles.Label};
  min-width: 0;
  overflow-wrap: anywhere;
  font-weight: ${({ $status }) => ($status === "active" ? 700 : 600)};
  color: ${({ $status }) =>
    $status === "error"
      ? TextColors.Critical
      : $status === "inactive"
        ? TextColors.Muted
        : TextColors.Default};
`;

const OptionalText = styled.span`
  min-width: 0;
  overflow-wrap: anywhere;
  margin-top: 2px;
  font-size: 12px;
  line-height: 1.4;
  color: ${TextColors.Muted};
`;

const Description = styled.span`
  min-width: 0;
  overflow-wrap: anywhere;
  ${TypographyStyles.Caption};
  color: ${TextColors.Muted};
`;

const VerticalContent = styled.div`
  margin-inline-start: 44px;
  margin-top: -4px;
  padding: 0 0 20px 0;
`;

function getStepStatus(
  step: StepItem,
  index: number,
  activeStep: number,
): StepStatus {
  if (step.error) {
    return "error";
  }
  // Steps before the active one count as completed even without the
  // explicit flag, matching the connector coloring (which is
  // index-based) — otherwise the icon shows a number on a "done" segment.
  if (step.completed || index < activeStep) {
    return "completed";
  }
  if (index === activeStep) {
    return "active";
  }
  return "inactive";
}

function isStepDisabled(
  step: StepItem,
  index: number,
  activeStep: number,
  nonLinear: boolean,
) {
  if (step.disabled) {
    return true;
  }
  if (nonLinear) {
    return false;
  }
  return index > activeStep;
}

function getStepKey(index: number) {
  // Index-based: label-derived keys collide when labels repeat or change.
  return `step-${index}`;
}

function DefaultStepIcon({
  index,
  status,
}: {
  index: number;
  status: StepStatus;
}) {
  if (status === "completed") {
    return <span aria-hidden="true">✓</span>;
  }
  if (status === "error") {
    return <span aria-hidden="true">!</span>;
  }
  return <span aria-hidden="true">{index + 1}</span>;
}

export const Stepper = forwardRef<HTMLDivElement, StepperProps>(
  function Stepper(
    {
      steps,
      activeStep,
      orientation = "horizontal",
      alternativeLabel = false,
      nonLinear = false,
      onStepClick,
      className,
      "aria-label": ariaLabel = "Progress",
      ...rest
    },
    ref,
  ) {
    const safeSteps = safeArray(steps).filter(Boolean);
    const safeOrientation: StepperOrientation =
      orientation === "vertical" ? "vertical" : "horizontal";
    // Upper bound is steps.length (not length - 1): activeStep ===
    // steps.length is the completed-flow state (all steps done, none
    // current), mirroring the MUI convention.
    const safeActiveStep = clamp(activeStep, 0, Math.max(safeSteps.length, 0));

    return (
      <Root
        {...rest}
        ref={ref}
        className={className}
        $orientation={safeOrientation}
        $alternativeLabel={alternativeLabel}
        aria-label={ariaLabel}
        role="list"
      >
        {safeSteps.map((step, index) => {
          const status = getStepStatus(step, index, safeActiveStep);
          const disabled = isStepDisabled(
            step,
            index,
            safeActiveStep,
            nonLinear,
          );
          const clickable = typeof onStepClick === "function";
          const isLast = index === safeSteps.length - 1;
          const showVerticalContent =
            safeOrientation === "vertical" &&
            index === safeActiveStep &&
            step.content;

          // Steps are only real buttons when the consumer handles clicks.
          // Without onStepClick they render as plain divs so keyboard users
          // don't tab through dead controls (aria-current still applies).
          const triggerProps = {
            ...(clickable
              ? {
                  type: "button" as const,
                  onClick: () => {
                    if (!disabled && onStepClick) {
                      onStepClick(index);
                    }
                  },
                  "aria-disabled": disabled || undefined,
                  tabIndex: disabled ? -1 : 0,
                }
              : {}),
            "aria-current":
              index === safeActiveStep ? ("step" as const) : undefined,
          };

          const stepKey = getStepKey(index);

          const stepNode = (
            <StepRoot $orientation={safeOrientation} role="listitem">
              {safeOrientation === "horizontal" ? (
                alternativeLabel ? (
                  <HorizontalHeader $alternativeLabel>
                    <StepTrigger
                      {...triggerProps}
                      as={clickable ? undefined : "div"}
                      $clickable={clickable}
                      $disabled={disabled}
                      $alternativeLabel
                    >
                      <AlternativeVisualRow>
                        <AlternativeConnector
                          $hidden={index === 0}
                          $completed={index <= safeActiveStep - 1}
                        />

                        <AlternativeIconWrap>
                          <IconCircle $status={status}>
                            {step.icon ?? (
                              <DefaultStepIcon index={index} status={status} />
                            )}
                          </IconCircle>
                        </AlternativeIconWrap>

                        <AlternativeConnector
                          $hidden={isLast}
                          $completed={Boolean(
                            step.completed || index < safeActiveStep,
                          )}
                        />
                      </AlternativeVisualRow>

                      <LabelBlock
                        column
                        $alternativeLabel
                        $orientation="horizontal"
                      >
                        <Label $status={status}>{step.label}</Label>
                        {step.optional ? (
                          <OptionalText>{step.optional}</OptionalText>
                        ) : null}
                        {step.description ? (
                          <Description>{step.description}</Description>
                        ) : null}
                      </LabelBlock>
                    </StepTrigger>
                  </HorizontalHeader>
                ) : (
                  <HorizontalHeader $alternativeLabel={false}>
                    <StepTrigger
                      {...triggerProps}
                      as={clickable ? undefined : "div"}
                      $clickable={clickable}
                      $disabled={disabled}
                      $alternativeLabel={false}
                    >
                      <HorizontalVisual>
                        <IconCircle $status={status}>
                          {step.icon ?? (
                            <DefaultStepIcon index={index} status={status} />
                          )}
                        </IconCircle>

                        <LabelBlock
                          column
                          $alternativeLabel={false}
                          $orientation="horizontal"
                        >
                          <Label $status={status}>{step.label}</Label>
                          {step.optional ? (
                            <OptionalText>{step.optional}</OptionalText>
                          ) : null}
                          {step.description ? (
                            <Description>{step.description}</Description>
                          ) : null}
                        </LabelBlock>
                      </HorizontalVisual>
                    </StepTrigger>
                  </HorizontalHeader>
                )
              ) : (
                <VerticalHeader>
                  <StepTrigger
                    {...triggerProps}
                    as={clickable ? undefined : "div"}
                    $clickable={clickable}
                    $disabled={disabled}
                    $alternativeLabel={false}
                  >
                    <VerticalVisual column>
                      <IconCircle $status={status}>
                        {step.icon ?? (
                          <DefaultStepIcon index={index} status={status} />
                        )}
                      </IconCircle>

                      {!isLast ? (
                        <VerticalConnector
                          $completed={Boolean(
                            step.completed || index < safeActiveStep,
                          )}
                        />
                      ) : null}
                    </VerticalVisual>

                    <LabelBlock
                      column
                      $alternativeLabel={false}
                      $orientation="vertical"
                    >
                      <Label $status={status}>{step.label}</Label>
                      {step.optional ? (
                        <OptionalText>{step.optional}</OptionalText>
                      ) : null}
                      {step.description ? (
                        <Description>{step.description}</Description>
                      ) : null}
                    </LabelBlock>
                  </StepTrigger>
                </VerticalHeader>
              )}

              {showVerticalContent ? (
                <VerticalContent>{step.content}</VerticalContent>
              ) : null}
            </StepRoot>
          );

          if (
            safeOrientation === "horizontal" &&
            !alternativeLabel &&
            !isLast
          ) {
            return (
              <React.Fragment key={stepKey}>
                {stepNode}
                <HorizontalConnector
                  $completed={Boolean(
                    safeSteps[index + 1]?.completed || index < safeActiveStep,
                  )}
                />
              </React.Fragment>
            );
          }

          return React.cloneElement(stepNode, { key: stepKey });
        })}
      </Root>
    );
  },
);
