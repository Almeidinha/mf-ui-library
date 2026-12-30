import { Flex } from "components/layout";
import { ErrorMessage } from "components/molecules/error-message";
import { RadioButton as RadioButtonBase } from "components/radio-button";
import { Gap, Padding } from "foundation/spacing";
import { isDefined, isEmpty } from "helpers/safe-navigation";
import React, { memo, useCallback, useId } from "react";
import { styled } from "styled-components";

export interface IRadioOption {
  value: string;
  disabled?: boolean;
  label: string | React.ReactNode;
  [key: string]: unknown;
}

const Container = styled(Flex)`
  padding: ${Padding.s};
`;

const RadioButton = styled(RadioButtonBase)``;

export interface IOptionGroup {
  selected: unknown;
  direction?: "horizontal" | "vertical";
  className?: string;
  options: IRadioOption[];
  onChange: (value: string) => void;
  name?: string;
  /** Applies error styling to every radio in the group. */
  error?: boolean;
  /**
   * Group-level validation message rendered below the list (not per
   * option). Implies `error` and wires aria-invalid/aria-describedby
   * on every radio in the group.
   */
  errorText?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

interface IRadioGroupProps {
  options: IRadioOption[];
  selected: unknown;
  name?: string;
  idPrefix: string;
  error?: boolean;
  describedBy?: string;
  handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const RadioGroupImpl = ({
  options,
  name,
  idPrefix,
  selected,
  error,
  describedBy,
  handleChange,
}: IRadioGroupProps) => {
  return (
    <>
      {options.map((option: IRadioOption, index: number) => {
        const optionId = `${idPrefix}-option-${index}`;

        return (
          <RadioButton
            value={option.value}
            label={option.label}
            key={optionId}
            id={optionId}
            name={name}
            disabled={option.disabled}
            checked={option.value === selected}
            error={error}
            aria-describedby={describedBy}
            onChange={handleChange}
          />
        );
      })}
    </>
  );
};

const RadioGroup = memo(RadioGroupImpl);

const ChoiceListImpl = ({
  options,
  selected,
  name,
  className,
  direction = "vertical",
  onChange,
  error,
  errorText,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
}: IOptionGroup) => {
  const uid = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const hasErrorText = isDefined(errorText) && !isEmpty(errorText);
  const resolvedError = Boolean(error) || hasErrorText;
  const errorId = `${uid}-error`;
  const describedBy =
    [ariaDescribedBy, hasErrorText ? errorId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChange(event.target.value);
    },
    [onChange],
  );

  return (
    <>
      <Container
        gap={Gap.s}
        column={direction === "vertical"}
        className={className}
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
      >
        <RadioGroup
          options={options}
          selected={selected}
          name={name}
          idPrefix={uid}
          error={resolvedError || undefined}
          describedBy={describedBy}
          handleChange={handleChange}
        />
      </Container>
      {hasErrorText ? (
        <ErrorMessage id={errorId} message={errorText ?? ""} />
      ) : null}
    </>
  );
};

export const ChoiceList = memo(ChoiceListImpl);

ChoiceList.displayName = "ChoiceList";
