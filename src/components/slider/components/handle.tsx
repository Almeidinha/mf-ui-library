import { Actions } from "foundation/colors";
import { Radii } from "foundation/radii";
import { FC } from "helpers/generic-types";
import { HTMLAttributes, memo } from "react";
import { styled } from "styled-components";

type SliderItem = {
  id: string;
  value: number;
  percent: number;
};

type GetHandleProps = (id: string) => HTMLAttributes<HTMLDivElement>;

const HandleContainer = styled.div<{ $left: number; $thumbHeight: number }>`
  width: 32px;
  height: 32px;
  margin-inline-start: -16px;
  margin-top: ${({ $thumbHeight }) =>
    `${($thumbHeight - 4) / -2 - (32 - $thumbHeight) / 2}px`};
  border: 0;
  white-space: nowrap;
  position: absolute;
  z-index: 2;
  cursor: pointer;
  left: ${({ $left }) => `${$left}%`};
  background: transparent;

  &::before {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: ${({ $thumbHeight }) => $thumbHeight}px;
    height: ${({ $thumbHeight }) => $thumbHeight}px;
    border-radius: ${Radii.circle};
    background-color: ${Actions.Primary.Default};
  }

  &:hover::before {
    background-color: ${Actions.Primary.Hover};
  }

  &:focus {
    outline: none;
  }

  /* Ring follows the thumb circle itself, not the 32px hit box. */
  &:focus-visible::before {
    outline: 2px solid ${Actions.Primary.Default};
    outline-offset: 2px;
  }
`;

interface IHandleComponent {
  domain: readonly [number, number];
  handle: SliderItem;
  thumbHeight: number;
  getHandleProps: GetHandleProps;
  ariaLabel?: string;
  ariaValueText?: string;
}

const HandleComponentBase: FC<IHandleComponent> = ({
  domain,
  handle,
  thumbHeight,
  getHandleProps,
  ariaLabel,
  ariaValueText,
}) => {
  const [min, max] = domain;

  return (
    <HandleContainer
      $left={handle.percent}
      $thumbHeight={thumbHeight}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={handle.value}
      aria-valuetext={ariaValueText}
      {...getHandleProps(handle.id)}
    />
  );
};

export const HandleComponent = memo<IHandleComponent>(HandleComponentBase);

HandleComponent.displayName = "HandleComponent";
