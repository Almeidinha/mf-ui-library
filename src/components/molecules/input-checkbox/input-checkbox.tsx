import { forwardRef, isDefined, isEmpty, Nothing } from "@helpers";
import type { CheckboxProps } from "components/checkbox";
import { Checkbox } from "components/checkbox";
import { ErrorMessage } from "components/molecules/error-message";
import { Gap, Margin } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import React from "react";
import { styled } from "styled-components";

const Root = styled.div<{ $fullWidth: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xxs};
  width: ${({ $fullWidth }) => ($fullWidth ? "100%" : "fit-content")};
  max-width: 100%;
`;

// A span, not the typography Label (which renders a <label>): this sits
// inside the Wrapper <label>, and nested labels are invalid/ambiguous.
const Text = styled.span`
  ${TypographyStyles.Label};
  margin-inline-start: ${Margin.xs};
  user-select: none;
  flex: 1;
`;

const Wrapper = styled.label<{ $fullWidth: boolean }>`
  display: flex;
  width: ${({ $fullWidth }) => ($fullWidth ? "100%" : "auto")};
  align-items: center;
`;

export type InputCheckboxProps = CheckboxProps & {
  label: string;
  fullWidth?: boolean;
};

const InputCheckboxImpl = (
  {
    label = "",
    fullWidth = true,
    name,
    id,
    error,
    errorText,
    "aria-describedby": ariaDescribedBy,
    "aria-errormessage": ariaErrorMessage,
    ...rest
  }: InputCheckboxProps,
  ref: React.Ref<HTMLInputElement>,
) => {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;

  if (isEmpty(label)) {
    return <Nothing />;
  }

  const hasErrorText = isDefined(errorText) && !isEmpty(errorText);
  const errorId = `${inputId}-error`;
  const describedBy =
    [ariaDescribedBy, hasErrorText ? errorId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <Root $fullWidth={fullWidth}>
      <Wrapper $fullWidth={fullWidth}>
        <Checkbox
          {...rest}
          ref={ref}
          id={inputId}
          name={isDefined(name) ? name : label}
          error={error || hasErrorText}
          aria-describedby={describedBy}
          aria-errormessage={hasErrorText ? errorId : ariaErrorMessage}
        />
        <Text>{label}</Text>
      </Wrapper>
      {hasErrorText ? (
        <ErrorMessage id={errorId} message={errorText ?? ""} />
      ) : null}
    </Root>
  );
};

export const InputCheckbox = forwardRef<HTMLInputElement, InputCheckboxProps>(
  InputCheckboxImpl,
);

InputCheckbox.displayName = "InputCheckbox";
