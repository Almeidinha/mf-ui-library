import { Icons } from "foundation/colors";
import { LineHeight } from "foundation/typography/constants";
import { forwardRef } from "helpers/generic-types";
import React, { HTMLAttributes, ReactElement } from "react";
import { styled } from "styled-components";

interface IconProperties extends HTMLAttributes<HTMLElement> {
  icon: ReactElement;
  minor?: boolean;
  role?: string;
  "aria-label"?: string;
  viewBox?: string;
  className?: string;
  color?: string;
}

const BoundingBox = styled.i.withConfig({
  shouldForwardProp: (prop) => !["minor"].includes(prop),
})<{
  $color?: string;
}>`
  width: ${LineHeight.b};
  height: ${LineHeight.b};
  position: relative;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  line-height: 0;
  font-style: normal;
  vertical-align: middle;
  color: ${({ $color }) => $color ?? `var(--icon-color, ${Icons.Default})`};
`;

const Svg = styled.svg`
  width: 100%;
  height: 100%;
  display: block;
  fill: none;
`;

const MfUIIcon = forwardRef<HTMLElement, IconProperties>(
  (
    {
      icon,
      color,
      role,
      "aria-label": ariaLabel,
      viewBox = "0 0 20 20",
      ...rest
    },
    ref,
  ) => {
    const resolvedRole = role ?? (ariaLabel ? "img" : undefined);

    return (
      <BoundingBox ref={ref} $color={color} {...rest}>
        <Svg
          role={resolvedRole}
          aria-label={ariaLabel}
          aria-hidden={resolvedRole || ariaLabel ? undefined : true}
          viewBox={viewBox}
        >
          {icon}
        </Svg>
      </BoundingBox>
    );
  },
);

MfUIIcon.displayName = "MfUIIcon";

export function makeIconComponent(icon: ReactElement, minor?: boolean) {
  const Comp = forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
    (props, ref) => <MfUIIcon {...props} ref={ref} icon={icon} minor={minor} />,
  );
  Comp.displayName = "IconComponent";
  return Comp;
}
