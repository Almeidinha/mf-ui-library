import { Flex } from "components/layout";
import { ErrorMessage } from "components/molecules";
import { InputCheckbox } from "components/molecules/input-checkbox";
import { Gap, Margin } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import { If, Nothing } from "helpers/nothing";
import { isDefined, isEmpty } from "helpers/safe-navigation";
import {
  memo,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { styled } from "styled-components";

// A span, not the typography Label (which renders a <label>): this is
// descriptive text referenced by aria-describedby, not a form label.
const HelpMessage = styled.span<{ muted?: boolean }>`
  ${TypographyStyles.Label};
  display: block;
  margin-top: ${Margin.xxs};
  margin-inline-start: ${Margin.xl};
  user-select: none;
`;

const Group = styled(Flex)`
  width: 100%;
  flex-direction: column;
  gap: ${Gap.m};
  padding: ${Margin.s};
`;

export type MultiChoiceOption = {
  value: string;
  label: string;
  helpMessage?: string;
  disabled?: boolean;
  id?: string;
};

type BaseMultiChoiceListProps = {
  options: MultiChoiceOption[];
  className?: string;
  errorMessage?: string;
  name?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

type ControlledProps = {
  value: string[];
  onChange: (next: string[]) => void;
  defaultValue?: never;
};

type UncontrolledProps = {
  defaultValue?: string[];
  value?: never;
  onChange?: (next: string[]) => void; // optional listener
};

export type MultiChoiceListProps = BaseMultiChoiceListProps &
  (ControlledProps | UncontrolledProps);

type MultiChoiceRowProps = {
  id: string;
  value: string;
  label: string;
  helpMessage?: string;
  disabled?: boolean;
  checked: boolean;
  name: string;
  error: boolean;
  describedBy?: string;
  onToggle: (value: string) => void;
};

// Memoized with primitive props only, so toggling one option re-renders
// just that row instead of the whole list.
const MultiChoiceRow = memo(function MultiChoiceRow({
  id,
  value,
  label,
  helpMessage,
  disabled,
  checked,
  name,
  error,
  describedBy,
  onToggle,
}: MultiChoiceRowProps) {
  const helpId = helpMessage ? `${id}-help` : undefined;
  const rowDescribedBy =
    [helpId, describedBy].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <InputCheckbox
        id={id}
        label={label}
        checked={checked}
        disabled={disabled}
        error={error || undefined}
        aria-describedby={rowDescribedBy}
        name={name}
        value={value}
        onChange={() => onToggle(value)}
      />
      <If is={helpMessage}>
        <HelpMessage muted id={helpId}>
          {helpMessage}
        </HelpMessage>
      </If>
    </div>
  );
});

export const MultiChoiceList: FC<MultiChoiceListProps> = ({
  options,
  className = "",
  errorMessage,
  value,
  onChange,
  defaultValue,
  name,
  ...a11y
}) => {
  const controlled = value !== undefined;
  const [internal, setInternal] = useState<string[]>(() => defaultValue ?? []);

  const selected = value ?? internal;
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  // Latest selection/control state for the stable toggle handler, so row
  // memoization is not defeated by a new closure identity on every change.
  const latestRef = useRef({ selected, selectedSet, controlled, onChange });
  useLayoutEffect(() => {
    latestRef.current = { selected, selectedSet, controlled, onChange };
  });

  const toggleValue = useCallback((optValue: string) => {
    const {
      selected: current,
      selectedSet: currentSet,
      controlled: isControlled,
      onChange: onChangeLatest,
    } = latestRef.current;
    const next = currentSet.has(optValue)
      ? current.filter((v) => v !== optValue)
      : [...current, optValue];

    if (!isControlled) {
      setInternal(next);
    }
    onChangeLatest?.(next);
  }, []);

  const uid = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const groupName =
    isDefined(name) && !isEmpty(name) ? name : `multi-choice-${uid}`;
  const hasError = isDefined(errorMessage) && !isEmpty(errorMessage);
  const errorId = hasError ? `${uid}-error` : undefined;

  if (isEmpty(options)) {
    return hasError ? (
      <ErrorMessage id={errorId} message={errorMessage} />
    ) : (
      <Nothing />
    );
  }

  return (
    <Group role="group" className={className} {...a11y}>
      {options.map((opt, index) => {
        const id =
          opt.id ??
          `${uid}-${index}-${opt.value.replace(/[^A-Za-z0-9_-]/g, "-")}`;

        return (
          <MultiChoiceRow
            key={id}
            id={id}
            value={opt.value}
            label={opt.label}
            helpMessage={opt.helpMessage || undefined}
            disabled={opt.disabled}
            checked={selectedSet.has(opt.value)}
            name={groupName}
            error={hasError}
            describedBy={errorId}
            onToggle={toggleValue}
          />
        );
      })}
      <If is={hasError}>
        <ErrorMessage id={errorId} message={errorMessage ?? ""} />
      </If>
    </Group>
  );
};
