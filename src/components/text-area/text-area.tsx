import { ErrorMessage } from "components/molecules/error-message";
import { Label } from "components/typography";
import { Borders, Focus, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { isDefined, isEmpty } from "helpers/safe-navigation";
import { forwardRef, TextareaHTMLAttributes, useId } from "react";
import { styled } from "styled-components";

type TextAreaResize = "none" | "vertical" | "horizontal" | "both";

const resizeMap: Record<TextAreaResize, string> = {
  none: "none",
  vertical: "vertical",
  horizontal: "horizontal",
  both: "both",
};

const TextAreaContainer = styled.div`
  position: relative;
  width: 100%;
`;

const TextAreaFrame = styled.textarea<{
  $isInvalid: boolean;
  $hasLabel: boolean;
  $resize: TextAreaResize;
}>`
  ${TypographyStyles.Body};
  box-sizing: border-box;
  width: 100%;
  min-height: 100px;
  resize: ${({ $resize }) => resizeMap[$resize]};
  border-radius: ${Radii.md};
  border-width: 1px;
  border-style: solid;
  border-color: ${({ $isInvalid }) =>
    $isInvalid ? Borders.Critical.Default : Borders.Default.Default};
  background: ${({ $isInvalid }) =>
    $isInvalid ? Surface.Critical.Muted : "transparent"};
  padding: ${({ $hasLabel }) =>
    $hasLabel
      ? `${Padding.xl} ${Padding.m} ${Padding.s}`
      : `${Padding.s} ${Padding.m}`};

  &:focus {
    outline: 2px solid
      ${({ $isInvalid }) => ($isInvalid ? Focus.Critical : Focus.Default)};
    outline-offset: -2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
    resize: none;
  }
`;

const LabelFrame = styled(Label).attrs({ as: "label" })`
  ${TypographyStyles.Label};
  position: absolute;
  top: ${Padding.s};
  inset-inline-start: ${Padding.m};
  line-height: 16px;
  pointer-events: none;
`;

export type TextAreaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "onChange"
> & {
  label?: string;
  invalid?: boolean;
  /** Validation message rendered below the text area. Implies `invalid`. */
  errorText?: string;
  resize?: TextAreaResize;
  onChange?: (value: string) => void;
};

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (props, ref) => {
    const {
      id,
      label,
      invalid = false,
      errorText,
      resize = "none",
      onChange,
      ...domProps
    } = props;

    const generatedId = useId();
    const textAreaId = id ?? generatedId;
    const hasErrorText = isDefined(errorText) && !isEmpty(errorText);
    const resolvedInvalid = invalid || hasErrorText;
    const errorId = `${textAreaId}-error`;
    const describedBy =
      [domProps["aria-describedby"], hasErrorText ? errorId : undefined]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <TextAreaContainer>
        {isDefined(label) && (
          <LabelFrame htmlFor={textAreaId} muted>
            {label}
          </LabelFrame>
        )}

        <TextAreaFrame
          {...domProps}
          ref={ref}
          id={textAreaId}
          $isInvalid={resolvedInvalid}
          $hasLabel={isDefined(label)}
          $resize={resize}
          aria-invalid={resolvedInvalid ? true : domProps["aria-invalid"]}
          aria-describedby={describedBy}
          aria-errormessage={
            hasErrorText ? errorId : domProps["aria-errormessage"]
          }
          aria-label={!label ? domProps["aria-label"] : undefined}
          onChange={(e) => onChange?.(e.target.value)}
        />
        {hasErrorText ? (
          <ErrorMessage id={errorId} message={errorText ?? ""} />
        ) : null}
      </TextAreaContainer>
    );
  },
);

TextArea.displayName = "TextArea";
