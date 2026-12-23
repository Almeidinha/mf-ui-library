import { Label } from "components/typography";
import { Radii } from "foundation/radii";
import { Padding } from "foundation/spacing";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { styled } from "styled-components";

import { BadgeTypeProps, getColor } from "./badge-type-flags";

export type BadgeShape = "pill" | "square";

const BadgeFrame = styled(Label).attrs({ as: "span" })<{
  $color: string;
  $shape: BadgeShape;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
  max-width: fit-content;
  height: fit-content;
  white-space: nowrap;
  padding: ${Padding.xxxs} ${Padding.xs};
  border-radius: ${({ $shape }) => ($shape === "square" ? Radii.sm : Radii.xl)};
  background: ${({ $color }) => $color};
`;

type IBadgeProps = BadgeTypeProps &
  PropsWithChildren<{
    className?: string;
    shape?: BadgeShape;
    "aria-label"?: string;
    "aria-hidden"?: boolean;
    title?: string;
    id?: string;
  }>;

export const Badge: FC<IBadgeProps> = ({
  className,
  children,
  shape = "pill",
  ...rest
}) => {
  const color = getColor(rest);

  return (
    <BadgeFrame
      className={className}
      $color={color}
      $shape={shape}
      aria-label={rest["aria-label"]}
      aria-hidden={rest["aria-hidden"]}
      title={rest.title}
      id={rest.id}
    >
      {children}
    </BadgeFrame>
  );
};
