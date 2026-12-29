import { ErrorMessage } from "components/molecules/error-message";
import { Body } from "components/typography";
import { Margin } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { If } from "helpers/nothing";
import { isDefined, isEmpty, safeArray } from "helpers/safe-navigation";
import { styled } from "styled-components";

const HTMLLabel = styled.div`
  all: unset;
`;

// A span, not the typography Label (which renders a <label>): this sits
// inside the outer <label> below, and nested labels are invalid/ambiguous.
const LabelText = styled.span`
  ${TypographyStyles.Label};
  margin-bottom: ${Margin.xxs};
`;

const HelpText = styled(Body)`
  margin: ${Margin.xxs} ${Margin.none};
`;

interface ILabeledInputProps extends PropsWithChildren {
  label?: string;
  helpText?: string;
  errors?: { message: string }[];
  className?: string;
  htmlFor?: string;
}

export const LabeledInput: FC<ILabeledInputProps> = ({
  label,
  helpText,
  errors,
  className,
  htmlFor,
  children,
}) => {
  // Only render a real <label> when there is label text: an empty wrapping
  // label still associates with the inner control, giving it two labels
  // when the inner field renders its own.
  const hasLabel = isDefined(label) && !isEmpty(label);
  const content = (
    <>
      <If is={hasLabel}>
        <LabelText>{label}</LabelText>
      </If>
      {children}
    </>
  );

  return (
    <HTMLLabel className={className}>
      {hasLabel ? <label htmlFor={htmlFor}>{content}</label> : content}
      {safeArray(errors).map((e) => (
        <ErrorMessage key={e.message} message={e.message} />
      ))}
      <If is={helpText}>
        <HelpText muted>{helpText}</HelpText>
      </If>
    </HTMLLabel>
  );
};
