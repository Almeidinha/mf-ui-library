import { registerDialogFocus } from "helpers/dialog-focus";
import {
  createContext,
  RefObject,
  useContext,
  useEffect,
  useId,
  useRef,
} from "react";

export const DialogFocusContext = createContext<string | null>(null);

type DialogFocusOptions = {
  enabled: boolean;
  surfaceRef: RefObject<HTMLElement | null>;
  onEscape: () => void;
  initialFocus?: () => HTMLElement | null;
};

export function useDialogFocus({
  enabled,
  surfaceRef,
  onEscape,
  initialFocus,
}: DialogFocusOptions) {
  const id = useId();
  const parentId = useContext(DialogFocusContext);
  const optionsRef = useRef({ onEscape, initialFocus });
  useEffect(() => {
    optionsRef.current = { onEscape, initialFocus };
  }, [onEscape, initialFocus]);
  useEffect(() => {
    const surface = surfaceRef.current;
    if (!enabled || !surface) {
      return;
    }
    return registerDialogFocus({
      surface,
      id,
      parentId,
      onEscape: () => optionsRef.current.onEscape(),
      initialFocus: () => optionsRef.current.initialFocus?.() ?? surface,
    });
  }, [enabled, surfaceRef, id, parentId]);
  return id;
}
