import { IconMinor } from "components/icon";
import { InputField } from "components/input-field";
import { Flex } from "components/layout";
import { Button } from "components/molecules/button";
import { Popover } from "components/popover";
import { NativeSelect } from "components/shared-styled-components";
import { Actions } from "foundation/colors";
import { Gap } from "foundation/spacing";
import { useState } from "react";
import { styled } from "styled-components";

import {
  DATA_TABLE_COLUMN_FILTER_OPTIONS,
  isColumnFilterValueRequired,
} from "./dataTableColumnFilters.shared";
import type {
  DataTableColumnFilter,
  DataTableColumnFilterOperator,
} from "./types";

export type DataTableColumnFilterProps = {
  field: string;
  label: string;
  operators?: DataTableColumnFilterOperator[];
  filter?: DataTableColumnFilter;
  onChange: (filter: DataTableColumnFilter) => void;
  onClear: () => void;
};

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xs};
  min-width: 240px;
`;

const TriggerWrap = styled.span`
  display: inline-flex;
`;

export function DataTableColumnFilter({
  field,
  label,
  operators,
  filter,
  onChange,
  onClear,
}: DataTableColumnFilterProps) {
  const [open, setOpen] = useState(false);
  const [operator, setOperator] = useState<DataTableColumnFilterOperator>(
    filter?.operator ?? "contains",
  );
  const [value, setValue] = useState(filter?.value ?? "");

  const options = DATA_TABLE_COLUMN_FILTER_OPTIONS.filter(
    (option) => !operators || operators.includes(option.value),
  );

  const handleOpenChange = (next: boolean) => {
    setOpen(next);

    if (next) {
      setOperator(filter?.operator ?? options[0]?.value ?? "contains");
      setValue(filter?.value ?? "");
    }
  };

  const apply = () => {
    onChange({ field, operator, value });
    setOpen(false);
  };

  return (
    <TriggerWrap
      onClick={(event) => {
        // The header itself can be a sort button.
        event.stopPropagation();
      }}
    >
      <Popover
        open={open}
        onOpenChange={handleOpenChange}
        placement="bottom-end"
        offset={4}
        aria-label={`Filter ${label}`}
        trigger={
          <Button
            plain
            subtle
            aria-label={`Filter ${label}`}
            IconPrefix={IconMinor.BarsFilter}
            style={filter ? { color: Actions.Primary.Default } : undefined}
          />
        }
        content={
          <Panel>
            <NativeSelect
              value={operator}
              aria-label={`Filter operator for ${label}`}
              onChange={(event) =>
                setOperator(event.target.value as DataTableColumnFilterOperator)
              }
            >
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>

            {isColumnFilterValueRequired(operator) ? (
              <InputField
                value={value}
                aria-label={`Filter value for ${label}`}
                placeholder="Filter value"
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    apply();
                  }
                }}
              />
            ) : null}

            <Flex justify="flex-end" gap={Gap.xxs}>
              <Button
                type="button"
                size="small"
                variant="outline"
                onClick={() => {
                  onClear();
                  setOpen(false);
                }}
              >
                Clear
              </Button>
              <Button
                type="button"
                size="small"
                variant="primary"
                onClick={apply}
              >
                Apply
              </Button>
            </Flex>
          </Panel>
        }
      />
    </TriggerWrap>
  );
}
