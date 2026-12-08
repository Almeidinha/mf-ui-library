import { getFirstDialogFocusable } from "helpers/dialog-focus";
import { useDialogFocus } from "hooks/useDialogFocus";
import { RefObject } from "react";

export const useTemporaryDrawerFocus = ({
  enabled,
  open,
  surfaceRef,
  onRequestClose,
  closeOnEsc,
}: {
  enabled: boolean;
  open: boolean;
  surfaceRef: RefObject<HTMLElement | null>;
  onRequestClose: () => void;
  closeOnEsc: boolean;
}) => {
  return useDialogFocus({
    enabled: enabled && open,
    surfaceRef,
    onEscape: () => {
      if (closeOnEsc) {
        onRequestClose();
      }
    },
    initialFocus: () =>
      surfaceRef.current ? getFirstDialogFocusable(surfaceRef.current) : null,
  });
};
