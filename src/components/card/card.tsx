import { CardFrame } from "components/shared-styled-components";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { If } from "helpers/nothing";
import { isDefined, isEmpty } from "helpers/safe-navigation";
import { getOtherChildren, getSlot, getSlots } from "helpers/slots";
import { toKebabCase } from "helpers/strings";
import { HTMLAttributes, useId } from "react";

import { CardHeading, CardHeadingText, joinIds } from "./card.shared";
import {
  CardAlertBannerSlot,
  CardControlsSlot,
  CardHeadingActionSlot,
  CardSectionSlot,
} from "./components";

export interface ICardProps
  extends HTMLAttributes<HTMLDivElement>, PropsWithChildren {
  heading?: string;
}

type SubComponents = {
  Section: typeof CardSectionSlot;
  Controls: typeof CardControlsSlot;
  HeadingAction: typeof CardHeadingActionSlot;
  AlertBanner: typeof CardAlertBannerSlot;
};

/**
 * @deprecated Use `CardV2` instead. See MIGRATION.md for the differences.
 */
export const Card: FC<ICardProps, SubComponents> = ({
  children,
  heading,
  "aria-labelledby": ariaLabelledBy,
  ...htmlProps
}) => {
  const reactId = useId();
  const sections = getSlots(CardSectionSlot, children);
  const controls = getSlot(CardControlsSlot, children);
  const headingAction = getSlot(CardHeadingActionSlot, children);
  const alertBanners = getSlots(CardAlertBannerSlot, children);
  const otherChildren = getOtherChildren(children);

  const headingId = isDefined(heading)
    ? `card-${toKebabCase(heading)}-${reactId}`
    : undefined;

  const hasSections = !isEmpty(sections);

  return (
    <CardFrame
      column
      {...htmlProps}
      aria-labelledby={joinIds(ariaLabelledBy, heading ? headingId : undefined)}
    >
      <If is={alertBanners}>{alertBanners}</If>

      <If is={heading}>
        <CardHeading>
          <CardHeadingText id={headingId}>{heading}</CardHeadingText>
          <If is={headingAction}>{headingAction}</If>
        </CardHeading>
      </If>

      {hasSections ? (
        sections
      ) : (
        <CardSectionSlot>{otherChildren}</CardSectionSlot>
      )}

      <If is={controls}>{controls}</If>
    </CardFrame>
  );
};

Card.Section = CardSectionSlot;

Card.Controls = CardControlsSlot;

Card.HeadingAction = CardHeadingActionSlot;

Card.AlertBanner = CardAlertBannerSlot;
