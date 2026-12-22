import { Breakpoint, breakpoints } from "foundation/breakpoints";
import { Gap } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { ReactNode } from "react";
import { css, RuleSet, styled } from "styled-components";

export type ResponsiveNumber = number | Partial<Record<Breakpoint, number>>;

export type DashboardGridProps = {
  children?: ReactNode;
  /** Column count. Defaults to 12 on every screen. */
  columns?: ResponsiveNumber;
  gap?: string;
  /** Fixed row height in px. Rows size to content by default. */
  rowHeight?: number;
  className?: string;
};

export type DashboardGridItemProps = {
  children?: ReactNode;
  /** Columns taken by the item. Defaults to 1. */
  span?: ResponsiveNumber;
  rowSpan?: number;
  className?: string;
};

function renderResponsiveValue(
  property: string,
  value: ResponsiveNumber,
): RuleSet<object> {
  if (typeof value === "number") {
    return css`
      ${property}: ${value};
    `;
  }

  return css`
    ${breakpoints.keys.map((breakpoint) => {
      const resolved = value[breakpoint];

      if (resolved === undefined) {
        return "";
      }

      if (breakpoint === "xs") {
        return css`
          ${property}: ${resolved};
        `;
      }

      return css`
        ${breakpoints.up(breakpoint)} {
          ${property}: ${resolved};
        }
      `;
    })}
  `;
}

const Root = styled.div<{
  $columns: ResponsiveNumber;
  $gap: string;
  $rowHeight?: number;
}>`
  display: grid;
  width: 100%;
  min-width: 0;
  gap: ${({ $gap }) => $gap};
  grid-template-columns: repeat(var(--dashboard-columns, 12), minmax(0, 1fr));

  ${({ $rowHeight }) =>
    $rowHeight !== undefined &&
    css`
      grid-auto-rows: ${$rowHeight}px;
    `}

  ${({ $columns }) => renderResponsiveValue("--dashboard-columns", $columns)}
`;

const ItemFrame = styled.div<{
  $span: ResponsiveNumber;
  $rowSpan?: number;
}>`
  min-width: 0;
  grid-column: span var(--dashboard-span, 1);

  ${({ $rowSpan }) =>
    $rowSpan !== undefined &&
    css`
      grid-row: span ${$rowSpan};
    `}

  ${({ $span }) => renderResponsiveValue("--dashboard-span", $span)}
`;

const DashboardGridItem: FC<DashboardGridItemProps> = ({
  children,
  span = 1,
  rowSpan,
  className,
}) => {
  return (
    <ItemFrame className={className} $span={span} $rowSpan={rowSpan}>
      {children}
    </ItemFrame>
  );
};

type DashboardGridComponent = FC<DashboardGridProps> & {
  Item: typeof DashboardGridItem;
};

const DashboardGridBase: FC<DashboardGridProps> = ({
  children,
  columns = 12,
  gap = Gap.m,
  rowHeight,
  className,
}) => {
  return (
    <Root
      className={className}
      $columns={columns}
      $gap={gap}
      $rowHeight={rowHeight}
    >
      {children}
    </Root>
  );
};

export const DashboardGrid = DashboardGridBase as DashboardGridComponent;
DashboardGrid.Item = DashboardGridItem;
