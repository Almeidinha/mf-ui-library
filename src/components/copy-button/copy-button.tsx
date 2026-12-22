import { IconMinor } from "components/icon";
import { Button, ButtonSize, ButtonVariant } from "components/molecules/button";
import { FC } from "helpers/generic-types";
import { useEffect, useRef, useState } from "react";

export type CopyButtonProps = {
  value: string;
  label?: string;
  copiedLabel?: string;
  /** How long the copied state stays visible, in ms. */
  timeout?: number;
  onCopy?: (value: string) => void;
  onError?: (error: unknown) => void;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
};

/** Copy for environments without the async clipboard API. */
export function fallbackCopyText(value: string): void {
  const textarea = document.createElement("textarea");

  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);

  if (!copied) {
    throw new Error("Copy command was rejected");
  }
}

async function copyText(value: string): Promise<void> {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.clipboard?.writeText === "function"
  ) {
    await navigator.clipboard.writeText(value);
    return;
  }

  fallbackCopyText(value);
}

export const CopyButton: FC<CopyButtonProps> = ({
  value,
  label,
  copiedLabel = "Copied",
  timeout = 1500,
  onCopy,
  onError,
  disabled = false,
  className,
  "aria-label": ariaLabel,
  size = "medium",
  variant = "basic",
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await copyText(value);
      setCopied(true);
      onCopy?.(value);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, timeout);
    } catch (error) {
      onError?.(error);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      disabled={disabled}
      className={className}
      aria-label={
        ariaLabel ?? (label ? undefined : copied ? copiedLabel : "Copy")
      }
      IconPrefix={copied ? IconMinor.Check : IconMinor.Clone}
      onClick={() => void handleCopy()}
    >
      {label ? (copied ? copiedLabel : label) : null}
    </Button>
  );
};
