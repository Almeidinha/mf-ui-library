import { Flex } from "components/layout";
import { Focus } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Padding } from "foundation/spacing";
import { If } from "helpers/nothing";
import React, { forwardRef, HTMLAttributes } from "react";
import { styled } from "styled-components";

import { CloseButton, TagLabel } from "./components";

const TagFrame = styled(Flex)<{ $clickable?: boolean }>`
  display: inline-flex;
  flex-direction: row;
  align-items: stretch;
  padding: ${Padding.none};
  border-radius: ${Radii.sm};
  cursor: ${({ $clickable }) => ($clickable ? "pointer" : "default")};

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: 2px;
  }
`;

export interface TagProps extends HTMLAttributes<HTMLDivElement> {
  closable?: boolean;
  disabled?: boolean;
  onClose?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /**
   * Accessible label for the close button. Defaults to "Remove tag";
   * pass a tag-specific name (e.g. `Remove revenue tag`) when several
   * closable tags are on screen.
   */
  closeLabel?: string;
}

export const Tag = forwardRef<HTMLDivElement, TagProps>(function Tag(
  {
    disabled,
    closable,
    onClose,
    onClick,
    onKeyDown,
    onKeyUp,
    closeLabel,
    children,
    ...domProps
  },
  ref,
) {
  const clickable = typeof onClick === "function";

  const handleClick: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (disabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onClick?.(e);
  };

  // Div-with-role="button" keyboard activation (the tag itself must stay
  // a div: a real <button> cannot contain the close <button>). Enter
  // activates on keydown, Space on keyup (native button behavior);
  // activation reuses the click path via HTMLElement.click().
  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    onKeyDown?.(e);
    if (disabled || e.defaultPrevented) {
      return;
    }
    if (e.key === " ") {
      e.preventDefault();
    } else if (e.key === "Enter") {
      e.currentTarget.click();
    }
  };

  const handleKeyUp: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    onKeyUp?.(e);
    if (disabled || e.defaultPrevented) {
      return;
    }
    if (e.key === " ") {
      e.preventDefault();
      e.currentTarget.click();
    }
  };

  const handleClose: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    e.stopPropagation();
    if (disabled) {
      e.preventDefault();
      return;
    }
    onClose?.(e);
  };

  return (
    <TagFrame
      {...domProps}
      ref={ref}
      $clickable={clickable}
      onClick={handleClick}
      onKeyDown={clickable ? handleKeyDown : onKeyDown}
      onKeyUp={clickable ? handleKeyUp : onKeyUp}
      {...(clickable ? { role: "button", tabIndex: disabled ? -1 : 0 } : {})}
      aria-disabled={disabled || undefined}
    >
      <TagLabel disabled={disabled} closable={closable}>
        {children}
      </TagLabel>

      <If is={closable}>
        <CloseButton
          disabled={disabled}
          onClick={handleClose}
          ariaLabel={closeLabel ?? "Remove tag"}
        />
      </If>
    </TagFrame>
  );
});
