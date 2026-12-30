import { IconMinor } from "components/icon";
import { InputNumber } from "components/input-field";
import { Flex } from "components/layout";
import { Button } from "components/molecules/button";
import { Select } from "components/select";
import { DirectionalIcon } from "components/shared-styled-components";
import { Body } from "components/typography";
import { Borders, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { If } from "helpers/nothing";
import { clamp } from "helpers/numbers";
import { isNil } from "helpers/safe-navigation";
import { KeyboardEvent, memo, useId, useMemo, useState } from "react";
import { styled } from "styled-components";

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 10;
const FIRST_PAGE = 1;

export interface IPaginationProps {
  page: number;
  totalPages: number;
  onChange?: (page: number) => void;
  showPageInfo?: boolean;
  previousLabel?: string;
  nextLabel?: string;

  pageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  showPageSizeSelector?: boolean;
  pageSizeOptions?: readonly number[];
  pageSizeMenuPosition?: "top" | "bottom";
}

const CONTROL_HEIGHT = "38px";

const PaginationInput = styled(InputNumber)`
  width: 60px;
  height: ${CONTROL_HEIGHT};
  align-items: center;
  border-radius: ${Radii.none};
  border-inline-start: 0;
  border-inline-end: 0;
`;

const StaticBox = styled(Flex)`
  height: ${CONTROL_HEIGHT};
  box-sizing: border-box;
  align-items: center;
  padding: 0 12px;
  border: 1px solid ${Borders.Default.Default};
  border-radius: ${Radii.md};
  background-color: ${Surface.Neutral.Default};
  ${TypographyStyles.Body};
`;

const LeftInputText = styled(StaticBox)`
  border-start-end-radius: 0;
  border-end-end-radius: 0;
`;

const RightInputText = styled(StaticBox)`
  border-start-start-radius: 0;
  border-end-start-radius: 0;
`;

const LeftArrowButton = styled(Button)`
  height: ${CONTROL_HEIGHT};
  border-start-start-radius: 6px;
  border-end-start-radius: 6px;
  border-start-end-radius: 0;
  border-end-end-radius: 0;
  border-inline-end: 0;
`;

const RightArrowButton = styled(Button).attrs({
  type: "button",
  subtle: true,
})`
  height: ${CONTROL_HEIGHT};
  border-start-end-radius: 6px;
  border-end-end-radius: 6px;
  border-start-start-radius: 0;
  border-end-start-radius: 0;
`;

const PreviousPageIcon = () => (
  <DirectionalIcon>
    <IconMinor.ChevronLeftSolid />
  </DirectionalIcon>
);

const NextPageIcon = () => (
  <DirectionalIcon>
    <IconMinor.ChevronRightSolid />
  </DirectionalIcon>
);

const PageSizeContainer = styled(Flex)`
  align-items: center;
`;

const PageSelectorContainer = styled(Select)`
  width: 70px;
  & .select-value {
    border-start-start-radius: 6px;
    border-end-start-radius: 6px;
    border-start-end-radius: 0;
    border-end-end-radius: 0;
    border-inline-end: 0;
  }
`;

const PaginationImpl = ({
  page = FIRST_PAGE,
  totalPages: total,
  onChange,
  showPageInfo = true,
  previousLabel,
  nextLabel,
  pageSize = DEFAULT_PAGE_SIZE,
  onPageSizeChange,
  showPageSizeSelector = false,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  pageSizeMenuPosition = "top",
}: IPaginationProps) => {
  const safeTotal = Math.max(
    Number.isFinite(total) ? Math.trunc(total) : 0,
    FIRST_PAGE,
  );
  const clampedPage = clamp(page, FIRST_PAGE, safeTotal);

  const [inputValue, setInputValue] = useState<number | undefined>(clampedPage);
  // True while the input holds a typed-but-uncommitted value.
  const [isDirty, setIsDirty] = useState(false);

  // Adjust state during render (React's recommended pattern) instead of
  // syncing clampedPage in an effect: the input reflects external page
  // changes in the same commit, with no one-frame stale display.
  const [prevClampedPage, setPrevClampedPage] = useState(clampedPage);
  if (clampedPage !== prevClampedPage) {
    setPrevClampedPage(clampedPage);
    setInputValue(clampedPage);
    setIsDirty(false);
  }

  const selectId = useId();
  const pageSizeSelectOptions = useMemo(
    () =>
      pageSizeOptions.map((option) => ({
        label: String(option),
        value: option,
      })),
    [pageSizeOptions],
  );

  const commit = (raw?: number) => {
    setIsDirty(false);
    if (isNil(raw) || Number.isNaN(raw)) {
      setInputValue(clampedPage);
      return;
    }

    const next = clamp(Math.trunc(raw), FIRST_PAGE, safeTotal);
    setInputValue(next);

    if (next !== clampedPage) {
      onChange?.(next);
    }
  };

  const handlePageInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      // Prevent implicit form submission when paginating inside a form.
      e.preventDefault();
      commit(inputValue);
    }
    if (e.key === "Escape") {
      setIsDirty(false);
      setInputValue(clampedPage);
    }
  };

  // The page the user has typed but not yet committed (blur/Enter), so
  // stepping with the arrows continues from what they typed instead of
  // firing a blur-commit for the typed value and then stepping from the
  // stale prop page. Once committed, stepping is relative to the prop
  // page again (the parent may transform or reject the committed value).
  const getPendingPage = () =>
    !isDirty || isNil(inputValue) || !Number.isFinite(inputValue)
      ? clampedPage
      : clamp(Math.trunc(inputValue), FIRST_PAGE, safeTotal);

  const handlePrevious = () => {
    const next = clamp(getPendingPage() - 1, FIRST_PAGE, safeTotal);
    setIsDirty(false);
    setInputValue(next);
    if (next !== clampedPage) {
      onChange?.(next);
    }
  };

  const handleNext = () => {
    const next = clamp(getPendingPage() + 1, FIRST_PAGE, safeTotal);
    setIsDirty(false);
    setInputValue(next);
    if (next !== clampedPage) {
      onChange?.(next);
    }
  };

  const handlePageSizeChange = (value: number) => {
    const nextSize = value;

    if (!Number.isFinite(nextSize) || nextSize <= 0) {
      return;
    }

    onPageSizeChange?.(nextSize);
  };

  const showTextPrev = Boolean(previousLabel);
  const showTextNext = Boolean(nextLabel);

  return (
    <Flex align="center" gap={Gap.l} style={{ flexWrap: "wrap" }}>
      <If is={showPageInfo}>
        <Body>
          <Flex align="center">
            <LeftInputText>Page</LeftInputText>
            <PaginationInput
              aria-label="Current page"
              value={inputValue}
              min={FIRST_PAGE}
              max={safeTotal}
              step={1}
              onChange={(v) => {
                setInputValue(v);
                setIsDirty(true);
              }}
              onBlur={() => commit(inputValue)}
              onKeyDown={handlePageInputKeyDown}
            />
            <RightInputText>{`/${safeTotal}`}</RightInputText>
          </Flex>
        </Body>
      </If>

      <Flex>
        <LeftArrowButton
          aria-label="Previous page"
          IconPrefix={PreviousPageIcon}
          onClick={handlePrevious}
          // Keep focus in the page input so blur doesn't commit the typed
          // value before the step is computed from it (see getPendingPage).
          onMouseDown={(e) => e.preventDefault()}
          disabled={clampedPage <= FIRST_PAGE}
          type="button"
        >
          {showTextPrev ? previousLabel : null}
        </LeftArrowButton>
        <RightArrowButton
          aria-label="Next page"
          IconSuffix={NextPageIcon}
          onClick={handleNext}
          onMouseDown={(e) => e.preventDefault()}
          disabled={clampedPage >= safeTotal}
          type="button"
        >
          {showTextNext ? nextLabel : null}
        </RightArrowButton>
      </Flex>

      <If is={showPageSizeSelector}>
        <PageSizeContainer>
          <PageSelectorContainer
            ariaLabel="Items per page"
            id={selectId}
            // Portal the menu like Menu/Popover do: inline menus get
            // clipped by overflow ancestors (cards, tables, canvases),
            // and the portal route is what enables CSS anchor following.
            disablePortal={false}
            menuPosition={pageSizeMenuPosition}
            value={pageSize}
            options={pageSizeSelectOptions}
            onChange={(value) => handlePageSizeChange(Number(value))}
          />
          <RightInputText>/Page</RightInputText>
        </PageSizeContainer>
      </If>
    </Flex>
  );
};

export const Pagination = memo(PaginationImpl);

Pagination.displayName = "Pagination";
