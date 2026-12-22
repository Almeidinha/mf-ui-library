import { IconMinor } from "components/icon";
import { InputField } from "components/input-field";
import { Button } from "components/molecules/button";
import { Borders, TextColors } from "foundation/colors";
import { Gap } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import { FocusEvent, ReactElement, useEffect, useRef, useState } from "react";
import { styled } from "styled-components";

export type InlineEditProps = {
  value: string;
  onSave?: (value: string) => void | Promise<void>;
  onCancel?: () => void;
  /** Accessible name for the input and edit action. */
  label?: string;
  placeholder?: string;
  /** Returns an error message to block saving. */
  validate?: (value: string) => string | undefined;
  disabled?: boolean;
  defaultEditing?: boolean;
  editLabel?: string;
  saveLabel?: string;
  cancelLabel?: string;
  className?: string;
};

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${Gap.xxxs};
  min-width: 0;
`;

const ValueText = styled.span<{ $empty: boolean }>`
  ${TypographyStyles.Body};
  color: ${({ $empty }) => ($empty ? TextColors.Soft : TextColors.Default)};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
`;

const ErrorText = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Critical};
  border-inline-start: 2px solid ${Borders.Critical.Default};
  padding-inline-start: 6px;
`;

export const InlineEdit: FC<InlineEditProps> = ({
  value,
  onSave,
  onCancel,
  label = "Edit value",
  placeholder = "Enter a value",
  validate,
  disabled = false,
  defaultEditing = false,
  editLabel,
  saveLabel = "Save",
  cancelLabel = "Cancel",
  className,
}): ReactElement => {
  const [editing, setEditing] = useState(defaultEditing);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const startEditing = () => {
    if (disabled) {
      return;
    }

    setDraft(value);
    setError(undefined);
    setEditing(true);
  };

  const cancel = () => {
    setEditing(false);
    setError(undefined);
    onCancel?.();
  };

  const save = async () => {
    const next = draft.trim();
    const validationError = validate?.(next);

    if (validationError) {
      setError(validationError);
      return;
    }

    if (next === value) {
      setEditing(false);
      return;
    }

    try {
      setSaving(true);
      await onSave?.(next);
      setEditing(false);
      setError(undefined);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Could not save",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      cancel();
    }
  };

  return (
    <Root className={className}>
      {editing ? (
        <Row onBlur={handleBlur}>
          <InputField
            ref={inputRef}
            value={draft}
            placeholder={placeholder}
            disabled={saving}
            invalid={error !== undefined}
            aria-label={label}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void save();
              }

              if (event.key === "Escape") {
                event.preventDefault();
                cancel();
              }
            }}
          />
          <Button
            plain
            subtle
            aria-label={saveLabel}
            disabled={saving}
            IconPrefix={IconMinor.Check}
            onClick={() => void save()}
          />
          <Button
            plain
            subtle
            aria-label={cancelLabel}
            disabled={saving}
            IconPrefix={IconMinor.Xmark}
            onClick={cancel}
          />
        </Row>
      ) : (
        <Row>
          <ValueText $empty={value.length === 0}>
            {value.length > 0 ? value : placeholder}
          </ValueText>
          <Button
            plain
            subtle
            aria-label={editLabel ?? label}
            disabled={disabled}
            IconPrefix={IconMinor.Pen}
            onClick={startEditing}
          />
        </Row>
      )}

      {error ? <ErrorText role="alert">{error}</ErrorText> : null}
    </Root>
  );
};
