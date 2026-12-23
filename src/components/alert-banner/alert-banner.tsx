import { IconMinor } from "components/icon";
import { Button } from "components/molecules/button";
import { CardFrame } from "components/shared-styled-components";
import { Collapse } from "components/transitions";
import { Body } from "components/typography";
import { Focus } from "foundation/colors";
import { Motion } from "foundation/motion";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { If } from "helpers/nothing";
import { is, isNilOrEmpty, safeCallback } from "helpers/safe-navigation";
import { memo } from "react";
import { styled } from "styled-components";

import {
  AlertLevelProps,
  getBackgroundColor,
  getBorderColor,
  getIcon,
} from "./alert-level-flags";

export type AlertBannerProps = AlertLevelProps &
  PropsWithChildren<{
    dismissible?: boolean;
    className?: string;
    open?: boolean;
    primaryButtonLabel?: string;
    secondaryButtonLabel?: string;
    onPrimaryAction?: () => void;
    onSecondaryAction?: () => void;
    onClose?: () => void;
  }>;

const InCardFrame = styled(CardFrame).attrs({ as: "div" })<{
  $background: string;
  $border: string;
}>`
  display: flex;
  padding: ${Padding.m};
  position: relative;
  flex-wrap: wrap;
  background: ${({ $background }) => $background};
  border: 1px solid ${({ $border }) => $border};
`;

const IconContainer = styled.div<{ $iconColor: string }>`
  width: fit-content;
  display: flex;
  svg {
    --icon-color: ${({ $iconColor }) => $iconColor};
    position: initial;
    color: var(--icon-color);
  }
`;

const AlertFooter = styled.footer`
  width: 100%;
  padding: ${Padding.m} ${Padding.xl} ${Padding.none};
  bottom: 0;
  box-sizing: border-box;
  display: flex;
  gap: ${Gap.xs};
`;

const Content = styled(Body)`
  padding-inline-start: ${Padding.xs};
  flex: 1;
  overflow: auto;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 12px;
  inset-inline-end: 12px;
  border-radius: ${Radii.xs};
  background: none;
  border: none;
  padding: ${Padding.xs};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
  }
`;

const AlertBannerImpl: FC<AlertBannerProps> = ({
  open = true,
  dismissible = false,
  primaryButtonLabel,
  secondaryButtonLabel,
  className,
  children,
  onPrimaryAction,
  onSecondaryAction,
  onClose,
  ...rest
}) => {
  const background = getBackgroundColor(rest);
  const border = getBorderColor(rest);

  const { icon: LevelIcon, color: iconColor } = getIcon(rest);

  const handleClose = () => {
    safeCallback(onClose);
  };

  return (
    <Collapse
      in={is(open)}
      appear={false}
      mountOnEnter
      unmountOnExit
      timeout={{ enter: 180, exit: 140 }}
      easing={{
        enter: Motion.easing.decelerate,
        exit: Motion.easing.accelerate,
      }}
    >
      <InCardFrame
        role="alert"
        $background={background}
        $border={border}
        className={className}
      >
        <IconContainer $iconColor={iconColor}>
          <LevelIcon></LevelIcon>
        </IconContainer>
        <Content>{children}</Content>
        <If is={dismissible}>
          <CloseButton aria-label="Close" onClick={handleClose}>
            <IconMinor.Xmark />
          </CloseButton>
        </If>
        <If
          is={
            !isNilOrEmpty(primaryButtonLabel) ||
            !isNilOrEmpty(secondaryButtonLabel)
          }
        >
          <AlertFooter>
            <If is={!isNilOrEmpty(primaryButtonLabel)}>
              <Button
                variant="outline"
                onClick={onPrimaryAction}
                name="alert-banner-primary-button"
              >
                {primaryButtonLabel}
              </Button>
            </If>
            <If is={!isNilOrEmpty(secondaryButtonLabel)}>
              <Button
                variant="plain-subtle"
                onClick={onSecondaryAction}
                name="alert-banner-secondary-button"
              >
                {secondaryButtonLabel}
              </Button>
            </If>
          </AlertFooter>
        </If>
      </InCardFrame>
    </Collapse>
  );
};

export const AlertBanner = memo(AlertBannerImpl);
AlertBanner.displayName = "AlertBanner";
