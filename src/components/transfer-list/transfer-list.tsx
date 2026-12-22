import { Checkbox } from "components/checkbox";
import { IconMinor } from "components/icon";
import { InputField } from "components/input-field";
import { Button } from "components/molecules/button";
import { Label } from "components/typography";
import { Borders, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import { ReactNode, useMemo, useState } from "react";
import { css, styled } from "styled-components";

export type TransferListItem = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type TransferListMoveMeta = {
  moved: string[];
  direction: "toTarget" | "toSource";
};

export type TransferListProps = {
  items: TransferListItem[];
  /** Values in the target list. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (targetValues: string[], meta: TransferListMoveMeta) => void;
  sourceTitle?: string;
  targetTitle?: string;
  searchable?: boolean;
  disabled?: boolean;
  showCounts?: boolean;
  /** Height of each list body in px. */
  height?: number;
  className?: string;
  "aria-label"?: string;
};

const Root = styled.div`
  display: flex;
  align-items: stretch;
  gap: ${Gap.s};
  width: 100%;
  box-sizing: border-box;

  @media (max-width: 640px) {
    flex-direction: column;
  }
`;

const ListFrame = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xxs};
  flex: 1 1 0;
  min-width: 0;
  padding: ${Padding.xs};
  box-sizing: border-box;
  border: 1px solid ${Borders.Default.Default};
  border-radius: ${Radii.md};
  background: ${Surface.Default.Default};
`;

const ListHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${Gap.xs};
`;

const Count = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Muted};
`;

const ListBody = styled.ul<{ $height: number }>`
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
  height: ${({ $height }) => $height}px;
  overflow-y: auto;
`;

const rowStyles = css`
  display: flex;
  align-items: center;
  gap: ${Gap.xxs};
  padding: 2px 4px;
  border-radius: ${Radii.xs};

  &:hover {
    background: ${Surface.Default.Hover};
  }
`;

const ItemRow = styled.li`
  ${rowStyles}
`;

const SelectAllRow = styled.div`
  ${rowStyles}
`;

const ItemLabel = styled.label`
  display: flex;
  align-items: center;
  gap: ${Gap.xxs};
  ${TypographyStyles.Body};
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
`;

const EmptyText = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Muted};
  padding: ${Padding.xxs};
`;

const Actions = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: ${Gap.xxs};

  @media (max-width: 640px) {
    flex-direction: row;
    justify-content: center;
  }
`;

export const TransferList: FC<TransferListProps> = ({
  items,
  value,
  defaultValue = [],
  onChange,
  sourceTitle = "Available",
  targetTitle = "Selected",
  searchable = false,
  disabled = false,
  showCounts = true,
  height = 220,
  className,
  "aria-label": ariaLabel = "Transfer list",
}) => {
  const [internalValue, setInternalValue] = useState<string[]>(defaultValue);
  const [checkedSource, setCheckedSource] = useState<string[]>([]);
  const [checkedTarget, setCheckedTarget] = useState<string[]>([]);
  const [sourceQuery, setSourceQuery] = useState("");
  const [targetQuery, setTargetQuery] = useState("");

  const isControlled = value !== undefined;
  const targetValues = isControlled ? value : internalValue;

  const targetSet = useMemo(() => new Set(targetValues), [targetValues]);

  const availableItems = useMemo(
    () =>
      items.filter(
        (item) =>
          !targetSet.has(item.value) &&
          (typeof item.label !== "string" ||
            item.label.toLowerCase().includes(sourceQuery.toLowerCase())),
      ),
    [items, sourceQuery, targetSet],
  );

  const selectedItems = useMemo(
    () =>
      items.filter(
        (item) =>
          targetSet.has(item.value) &&
          (typeof item.label !== "string" ||
            item.label.toLowerCase().includes(targetQuery.toLowerCase())),
      ),
    [items, targetQuery, targetSet],
  );

  const commit = (next: string[], meta: TransferListMoveMeta) => {
    if (!isControlled) {
      setInternalValue(next);
    }

    onChange?.(next, meta);
  };

  const moveToTarget = (values: string[]) => {
    if (disabled || values.length === 0) {
      return;
    }

    commit([...targetValues, ...values], {
      moved: values,
      direction: "toTarget",
    });
    setCheckedSource([]);
  };

  const moveToSource = (values: string[]) => {
    if (disabled || values.length === 0) {
      return;
    }

    const removed = new Set(values);
    commit(
      targetValues.filter((item) => !removed.has(item)),
      { moved: values, direction: "toSource" },
    );
    setCheckedTarget([]);
  };

  const toggle = (
    list: "source" | "target",
    itemValue: string,
    checked: boolean,
  ) => {
    const update = (current: string[]) =>
      checked
        ? [...new Set([...current, itemValue])]
        : current.filter((item) => item !== itemValue);

    if (list === "source") {
      setCheckedSource(update);
    } else {
      setCheckedTarget(update);
    }
  };

  const toggleAll = (
    list: "source" | "target",
    visible: TransferListItem[],
    checked: boolean,
  ) => {
    const enabled = visible
      .filter((item) => !item.disabled)
      .map((item) => item.value);

    if (list === "source") {
      setCheckedSource(checked ? enabled : []);
    } else {
      setCheckedTarget(checked ? enabled : []);
    }
  };

  const renderList = (
    list: "source" | "target",
    title: string,
    listItems: TransferListItem[],
    checked: string[],
    query: string,
    onQueryChange: (next: string) => void,
  ) => {
    const allChecked =
      listItems.length > 0 &&
      listItems.every((item) => item.disabled || checked.includes(item.value));

    return (
      <ListFrame>
        <ListHeader>
          <Label strong>{title}</Label>
          {showCounts ? <Count>{listItems.length}</Count> : null}
        </ListHeader>

        {searchable ? (
          <InputField
            value={query}
            placeholder={`Search ${title.toLowerCase()}`}
            aria-label={`Search ${title.toLowerCase()}`}
            disabled={disabled}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        ) : null}

        <SelectAllRow>
          <ItemLabel>
            <Checkbox
              checked={allChecked}
              disabled={disabled || listItems.length === 0}
              aria-label={`Select all ${title.toLowerCase()}`}
              onChange={(next) => toggleAll(list, listItems, Boolean(next))}
            />
            Select all
          </ItemLabel>
        </SelectAllRow>

        <ListBody $height={height} aria-label={title}>
          {listItems.length === 0 ? (
            <li>
              <EmptyText>No items</EmptyText>
            </li>
          ) : (
            listItems.map((item) => (
              <ItemRow key={item.value}>
                <ItemLabel
                  onDoubleClick={() =>
                    list === "source"
                      ? moveToTarget([item.value])
                      : moveToSource([item.value])
                  }
                >
                  <Checkbox
                    checked={checked.includes(item.value)}
                    disabled={disabled || item.disabled}
                    onChange={(next) => toggle(list, item.value, Boolean(next))}
                  />
                  {item.label}
                </ItemLabel>
              </ItemRow>
            ))
          )}
        </ListBody>
      </ListFrame>
    );
  };

  return (
    <Root className={className} aria-label={ariaLabel}>
      {renderList(
        "source",
        sourceTitle,
        availableItems,
        checkedSource,
        sourceQuery,
        setSourceQuery,
      )}

      <Actions>
        <Button
          type="button"
          aria-label="Move selected to selected list"
          IconPrefix={IconMinor.ChevronRightSolid}
          disabled={disabled || checkedSource.length === 0}
          onClick={() => moveToTarget(checkedSource)}
        />
        <Button
          type="button"
          aria-label="Move selected to available list"
          IconPrefix={IconMinor.ChevronLeftSolid}
          disabled={disabled || checkedTarget.length === 0}
          onClick={() => moveToSource(checkedTarget)}
        />
      </Actions>

      {renderList(
        "target",
        targetTitle,
        selectedItems,
        checkedTarget,
        targetQuery,
        setTargetQuery,
      )}
    </Root>
  );
};
