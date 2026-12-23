import { IconMinor } from "components/icon";
import { DirectionalIcon } from "components/shared-styled-components";
import { Focus, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { Fragment, ReactNode } from "react";
import { styled } from "styled-components";

export type BreadcrumbItem = {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
  icon?: ReactNode;
};

export type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  separator?: ReactNode;
  /** Collapses the middle items when there are more than this many. */
  maxItems?: number;
  className?: string;
  "aria-label"?: string;
};

const Nav = styled.nav`
  min-width: 0;
`;

const List = styled.ol`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: ${Gap.xxxs};
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Item = styled.li`
  display: inline-flex;
  align-items: center;
  min-width: 0;
`;

const Separator = styled.span`
  display: inline-flex;
  align-items: center;
  color: ${TextColors.Soft};
  margin: 0 ${Padding.xxxs};
  flex: none;
`;

const crumbStyles = `
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-height: 32px;
  box-sizing: border-box;
  padding: 2px 4px;
  border: 0;
  border-radius: ${Radii.xs};
  background: transparent;
  font: inherit;
  color: ${TextColors.Muted};
  text-decoration: none;
  cursor: pointer;

  &:hover {
    color: ${TextColors.Default};
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: 1px;
  }
`;

const CrumbLink = styled.a`
  ${crumbStyles}
`;

const CrumbButton = styled.button.attrs({ type: "button" })`
  ${crumbStyles}
`;

const Current = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-height: 32px;
  box-sizing: border-box;
  padding: 2px 4px;
  color: ${TextColors.Default};
  font-weight: 600;
`;

const Ellipsis = styled.span`
  padding: 2px 4px;
  color: ${TextColors.Muted};
`;

type Entry =
  | { type: "item"; item: BreadcrumbItem; isLast: boolean }
  | { type: "ellipsis" };

function getEntries(items: BreadcrumbItem[], maxItems?: number): Entry[] {
  const shouldCollapse =
    maxItems !== undefined && maxItems > 2 && items.length > maxItems;

  if (!shouldCollapse) {
    return items.map((item, index) => ({
      type: "item",
      item,
      isLast: index === items.length - 1,
    }));
  }

  const tailCount = maxItems - 2;
  const head = items[0];
  const tail = items.slice(items.length - tailCount);

  return [
    { type: "item", item: head, isLast: false },
    { type: "ellipsis" },
    ...tail.map((item, index) => ({
      type: "item" as const,
      item,
      isLast: index === tail.length - 1,
    })),
  ];
}

function getEntryKey(entry: Entry, position: number): string {
  if (entry.type === "ellipsis") {
    return "ellipsis";
  }

  const { item } = entry;

  if (item.href) {
    return item.href;
  }

  if (typeof item.label === "string") {
    return item.label;
  }

  return `crumb-${position}`;
}

function CrumbContent({ item }: { item: BreadcrumbItem }) {
  return (
    <>
      {item.icon}
      {item.label}
    </>
  );
}

export const Breadcrumbs: FC<BreadcrumbsProps> = ({
  items,
  separator,
  maxItems,
  className,
  "aria-label": ariaLabel = "Breadcrumb",
}) => {
  const entries = getEntries(items, maxItems);
  const resolvedSeparator = separator ?? (
    <DirectionalIcon>
      <IconMinor.ChevronRightSolid />
    </DirectionalIcon>
  );

  return (
    <Nav className={className} aria-label={ariaLabel}>
      <List>
        {entries.map((entry, position) => (
          <Fragment key={getEntryKey(entry, position)}>
            {position > 0 ? (
              <Separator aria-hidden="true">{resolvedSeparator}</Separator>
            ) : null}

            <Item>
              {entry.type === "ellipsis" ? (
                <Ellipsis aria-hidden="true">…</Ellipsis>
              ) : entry.isLast ? (
                <Current aria-current="page">
                  <CrumbContent item={entry.item} />
                </Current>
              ) : entry.item.href ? (
                <CrumbLink href={entry.item.href}>
                  <CrumbContent item={entry.item} />
                </CrumbLink>
              ) : entry.item.onClick ? (
                <CrumbButton onClick={entry.item.onClick}>
                  <CrumbContent item={entry.item} />
                </CrumbButton>
              ) : (
                <Current>
                  <CrumbContent item={entry.item} />
                </Current>
              )}
            </Item>
          </Fragment>
        ))}
      </List>
    </Nav>
  );
};
