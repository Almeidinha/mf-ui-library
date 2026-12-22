import { IconMinor } from "components/icon";
import { Button } from "components/molecules/button";
import { Caption, Label } from "components/typography";
import { Borders, Focus, Surface, TextColors } from "foundation/colors";
import { Motion, transition } from "foundation/motion";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import { DragEvent, useId, useRef, useState } from "react";
import { styled } from "styled-components";

export type FileRejectionReason = "type" | "size" | "count";

export type FileRejection = {
  file: File;
  reason: FileRejectionReason;
};

export type FileUploadProps = {
  accept?: string;
  multiple?: boolean;
  /** Maximum size per file, in bytes. */
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  value?: File[];
  defaultValue?: File[];
  onChange?: (files: File[]) => void;
  onReject?: (rejections: FileRejection[]) => void;
  label?: string;
  helpText?: string;
  invalid?: boolean;
  errors?: { message: string }[];
  /** Disables drag and drop, leaving only the file picker. */
  disableDrop?: boolean;
  className?: string;
  id?: string;
  name?: string;
  "aria-label"?: string;
};

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xs};
  width: 100%;
  box-sizing: border-box;
`;

const Dropzone = styled.button.attrs({ type: "button" })<{
  $dragging: boolean;
  $invalid: boolean;
  $disabled: boolean;
}>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${Gap.xs};
  width: 100%;
  box-sizing: border-box;
  padding: ${Padding.l};
  text-align: center;
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  border-radius: ${Radii.md};
  border: 1px dashed
    ${({ $invalid }) =>
      $invalid ? Borders.Critical.Default : Borders.Default.Default};
  background: ${({ $dragging }) =>
    $dragging ? Surface.Selected.Soft : Surface.Default.Muted};
  opacity: ${({ $disabled }) => ($disabled ? 0.6 : 1)};
  transition: ${transition(["background-color", "border-color"], {
    duration: Motion.duration.fast,
  })};

  &:hover:not(:disabled) {
    border-color: ${Borders.Default.Dark};
  }

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: -2px;
  }
`;

const DropIcon = styled.span`
  display: inline-flex;
  color: ${TextColors.Muted};
`;

// Spans, because the dropzone is a button and only allows phrasing content.
const DropText = styled.span`
  ${TypographyStyles.Body};
  color: ${TextColors.Default};
`;

const DropHint = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Muted};
`;

const HiddenInput = styled.input`
  display: none;
`;

const FileList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xxs};
  margin: 0;
  padding: 0;
  list-style: none;
`;

const FileRow = styled.li`
  display: flex;
  align-items: center;
  gap: ${Gap.xs};
  padding: ${Padding.xxs} ${Padding.xs};
  border: 1px solid ${Borders.Default.Muted};
  border-radius: ${Radii.sm};
  background: ${Surface.Default.Default};
`;

const FileInfo = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
`;

const FileName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
`;

const ErrorRow = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  color: ${TextColors.Critical};
`;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) {
    return true;
  }

  return accept
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      if (rule.startsWith(".")) {
        return file.name.toLowerCase().endsWith(rule);
      }

      if (rule.endsWith("/*")) {
        return file.type.toLowerCase().startsWith(rule.slice(0, -1));
      }

      return file.type.toLowerCase() === rule;
    });
}

export const FileUpload: FC<FileUploadProps> = ({
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  disabled = false,
  value,
  defaultValue = [],
  onChange,
  onReject,
  label,
  helpText,
  invalid = false,
  errors,
  disableDrop = false,
  className,
  id,
  name,
  "aria-label": ariaLabel,
}) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalFiles, setInternalFiles] = useState<File[]>(defaultValue);
  const [dragging, setDragging] = useState(false);

  const isControlled = value !== undefined;
  const files = isControlled ? value : internalFiles;

  const commit = (next: File[]) => {
    if (!isControlled) {
      setInternalFiles(next);
    }

    onChange?.(next);
  };

  const addFiles = (incoming: File[]) => {
    const candidates = multiple ? incoming : incoming.slice(0, 1);
    const rejections: FileRejection[] = [];
    const accepted: File[] = [];
    const next = multiple ? [...files] : [];

    for (const file of candidates) {
      if (!matchesAccept(file, accept)) {
        rejections.push({ file, reason: "type" });
        continue;
      }

      if (maxSize !== undefined && file.size > maxSize) {
        rejections.push({ file, reason: "size" });
        continue;
      }

      if (maxFiles !== undefined && next.length >= maxFiles) {
        rejections.push({ file, reason: "count" });
        continue;
      }

      if (
        next.some(
          (existing) =>
            existing.name === file.name &&
            existing.size === file.size &&
            existing.lastModified === file.lastModified,
        )
      ) {
        continue;
      }

      next.push(file);
      accepted.push(file);
    }

    if (accepted.length > 0) {
      commit(next);
    }

    if (rejections.length > 0) {
      onReject?.(rejections);
    }
  };

  const removeFile = (file: File) => {
    commit(files.filter((item) => item !== file));
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setDragging(false);

    if (disabled || disableDrop) {
      return;
    }

    addFiles(Array.from(event.dataTransfer.files));
  };

  return (
    <Root className={className}>
      {label ? (
        <Label id={`${inputId}-label`} strong>
          {label}
        </Label>
      ) : null}

      <Dropzone
        type="button"
        disabled={disabled}
        $dragging={dragging}
        $invalid={invalid}
        $disabled={disabled}
        aria-label={ariaLabel}
        aria-labelledby={label ? `${inputId}-label` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={
          helpText || errors?.length ? `${inputId}-help` : undefined
        }
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();

          if (!disabled && !disableDrop) {
            setDragging(true);
          }
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <DropIcon aria-hidden="true">
          <IconMinor.ArrowUpFromLine />
        </DropIcon>
        <DropText>
          {multiple
            ? "Drag files here or browse"
            : "Drag a file here or browse"}
        </DropText>
        {helpText ? <DropHint>{helpText}</DropHint> : null}
      </Dropzone>

      <HiddenInput
        ref={inputRef}
        id={inputId}
        name={name}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => {
          addFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />

      {files.length > 0 ? (
        <FileList>
          {files.map((file) => (
            <FileRow key={`${file.name}-${file.size}-${file.lastModified}`}>
              <FileInfo>
                <FileName title={file.name}>{file.name}</FileName>
                <Caption muted>{formatFileSize(file.size)}</Caption>
              </FileInfo>
              <Button
                plain
                subtle
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                IconPrefix={IconMinor.Xmark}
                onClick={() => removeFile(file)}
              />
            </FileRow>
          ))}
        </FileList>
      ) : null}

      <div id={`${inputId}-help`}>
        {errors?.map((error) => (
          <ErrorRow key={error.message} role="alert">
            <IconMinor.CircleExclamation />
            <Caption>{error.message}</Caption>
          </ErrorRow>
        ))}
      </div>
    </Root>
  );
};
