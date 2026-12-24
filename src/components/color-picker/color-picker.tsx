import { InputField } from "components/input-field";
import { Popover } from "components/popover";
import { Label } from "components/typography";
import { Borders, Focus, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { Placement } from "helpers/portal-position";
import { useId, useState } from "react";
import { styled } from "styled-components";

const HEX_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export const DEFAULT_COLOR_PRESETS = [
  "#0792D4",
  "#2563EB",
  "#7C3AED",
  "#0891B2",
  "#059669",
  "#C2410C",
  "#DC2626",
  "#6B7280",
] as const;

export type ColorPickerProps = {
  value?: string;
  defaultValue?: string;
  onChange?: (color: string) => void;
  presets?: readonly string[];
  disabled?: boolean;
  label?: string;
  /** Where the label sits relative to the swatch. Defaults to "top". */
  labelPosition?: "top" | "side";
  /** Preferred placement of the popover relative to the swatch. */
  placement?: Placement;
  /** Offset in pixels between the swatch and the popover. */
  offset?: number;
  className?: string;
  "aria-label"?: string;
};

/** Expands 3-digit hex and uppercases; other input is returned trimmed. */
export function normalizeHex(value: string): string {
  const hex = value.trim().toUpperCase();

  if (/^#[0-9A-F]{3}$/.test(hex)) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }

  return hex;
}

export function isValidHex(value: string): boolean {
  return HEX_PATTERN.test(value.trim());
}

const Swatch = styled.button.attrs({ type: "button" })<{ $color: string }>`
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: ${Radii.sm};
  border: 1px solid ${Borders.Default.Default};
  background: ${({ $color }) => $color};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xs};
  min-width: 220px;
`;

const NativeInput = styled.input`
  width: 100%;
  height: 32px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
`;

const PresetGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 4px;
`;

const Preset = styled.button.attrs({ type: "button" })<{
  $color: string;
  $active: boolean;
}>`
  width: 20px;
  height: 20px;
  padding: 0;
  border-radius: ${Radii.xs};
  background: ${({ $color }) => $color};
  cursor: pointer;
  border: ${({ $active }) =>
    $active
      ? `2px solid ${TextColors.Default}`
      : `1px solid ${Borders.Default.Default}`};

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: 1px;
  }
`;

const Root = styled.div<{ $labelPosition?: "top" | "side" }>`
  display: flex;
  flex-direction: ${({ $labelPosition }) =>
    $labelPosition === "side" ? "row" : "column"};
  align-items: ${({ $labelPosition }) =>
    $labelPosition === "side" ? "center" : "flex-start"};
  gap: ${({ $labelPosition }) =>
    $labelPosition === "side" ? Gap.xs : Gap.xxs};
`;

const PickerLabel = styled(Label).attrs({ as: "label" })`
  cursor: pointer;
`;

export const ColorPicker: FC<ColorPickerProps> = ({
  value,
  defaultValue = DEFAULT_COLOR_PRESETS[0],
  onChange,
  presets = DEFAULT_COLOR_PRESETS,
  disabled = false,
  label,
  labelPosition = "top",
  placement = "bottom-start",
  offset = 4,
  className,
  "aria-label": ariaLabel,
}) => {
  const swatchId = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value ?? defaultValue);

  const isControlled = value !== undefined;
  const color = isControlled ? value : internalValue;

  const commit = (next: string) => {
    const normalized = normalizeHex(next);

    if (!isControlled) {
      setInternalValue(normalized);
    }

    onChange?.(normalized);
  };

  const handleDraftChange = (next: string) => {
    setDraft(next);

    if (isValidHex(next)) {
      commit(next);
    }
  };

  const nativeValue = isValidHex(color) ? normalizeHex(color) : "#000000";

  return (
    <Root className={className} $labelPosition={labelPosition}>
      {label ? (
        <PickerLabel htmlFor={swatchId} muted>
          {label}
        </PickerLabel>
      ) : null}
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);

          if (next) {
            setDraft(color);
          }
        }}
        disabled={disabled}
        placement={placement}
        offset={offset}
        aria-label="Color picker"
        trigger={
          <Swatch
            id={swatchId}
            $color={color}
            disabled={disabled}
            aria-label={ariaLabel ?? label ?? "Pick a color"}
            title={label}
          />
        }
        content={
          <Panel>
            <NativeInput
              type="color"
              value={nativeValue}
              aria-label="Color"
              onChange={(event) => {
                commit(event.target.value);
                setDraft(event.target.value);
              }}
            />

            <InputField
              value={draft}
              aria-label="Hex color"
              placeholder="#000000"
              invalid={!isValidHex(draft)}
              onChange={(event) => handleDraftChange(event.target.value)}
              onBlur={() => {
                if (!isValidHex(draft)) {
                  setDraft(color);
                }
              }}
            />

            <PresetGrid role="group" aria-label="Preset colors">
              {presets.map((preset) => (
                <Preset
                  key={preset}
                  $color={preset}
                  $active={normalizeHex(preset) === normalizeHex(color)}
                  aria-label={`Use ${preset}`}
                  onClick={() => {
                    commit(preset);
                    setDraft(preset);
                  }}
                />
              ))}
            </PresetGrid>
          </Panel>
        }
      />
    </Root>
  );
};
