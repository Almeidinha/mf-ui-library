import { ErrorMessage } from "components/molecules/error-message";
import { Label } from "components/typography";
import { Borders, Focus, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { isDefined } from "helpers/safe-navigation";
import { forwardRef, TextareaHTMLAttributes, useId } from "react";
import { styled } from "styled-components";

type TextAreaResize = "none" | "vertical" | "horizontal" | "both";

const RESIZE_VALUES: readonly TextAreaResize[] = [
  "none",
  "vertical",
  "horizontal",
  "both",
];

const TextAreaContainer = styled.div`
  width: 100%;
`;

const TextAreaFrame = styled.textarea<{
  $isInvalid: boolean;
  $autoHeight: boolean;
  $resize: TextAreaResize;
}>`
  ${TypographyStyles.Body};
  box-sizing: border-box;
  width: 100%;
  /* rows sets an explicit height; don't let the 100px floor override it */
  min-height: ${({ $autoHeight }) => ($autoHeight ? "auto" : "100px")};
  resize: ${({ $resize }) => $resize};
  border-radius: ${Radii.md};
  border-width: 1px;
  border-style: solid;
  border-color: ${({ $isInvalid }) =>
    $isInvalid ? Borders.Critical.Default : Borders.Default.Default};
  background: ${({ $isInvalid }) =>
    $isInvalid ? Surface.Critical.Muted : "transparent"};
  padding: ${Padding.s} ${Padding.m};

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

// Static label above the field (like InputField labelPosition="top").
// The previous absolutely-positioned in-field label overlapped scrolled
// text: textarea content scrolls under it and the two garble together.
const LabelFrame = styled(Label).attrs({ as: "label" })`
  ${TypographyStyles.Label};
  display: block;
  margin-bottom: ${Padding.xs};
  line-height: 16px;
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
      rows,
      onChange,
      ...domProps
    } = props;

    const generatedId = useId();
    const textAreaId = id ?? generatedId;
    const hasLabel = isDefined(label) && label.trim() !== "";
    const hasErrorText = isDefined(errorText) && errorText.trim() !== "";
    const resolvedInvalid = invalid || hasErrorText;
    const resolvedResize = RESIZE_VALUES.includes(resize) ? resize : "none";
    const errorId = `${textAreaId}-error`;
    const describedBy =
      [domProps["aria-describedby"], hasErrorText ? errorId : undefined]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <TextAreaContainer>
        {hasLabel ? (
          <LabelFrame htmlFor={textAreaId} muted>
            {label}
          </LabelFrame>
        ) : null}

        <TextAreaFrame
          {...domProps}
          ref={ref}
          id={textAreaId}
          rows={rows}
          $isInvalid={resolvedInvalid}
          $autoHeight={isDefined(rows)}
          $resize={resolvedResize}
          aria-invalid={resolvedInvalid ? true : domProps["aria-invalid"]}
          aria-describedby={describedBy}
          aria-errormessage={
            hasErrorText ? errorId : domProps["aria-errormessage"]
          }
          aria-label={!hasLabel ? domProps["aria-label"] : undefined}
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
