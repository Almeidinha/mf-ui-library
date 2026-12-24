import { useEffect, useRef } from "react";

export function useWindowEvent<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  enabled = true,
  options?: AddEventListenerOptions,
) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  // Depend on the primitive flags, not the options object identity, so
  // inline option literals don't resubscribe on every render.
  const capture = options?.capture ?? false;
  const passive = options?.passive ?? false;
  const once = options?.once ?? false;

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const listener = (event: WindowEventMap[K]) => {
      handlerRef.current(event);
    };

    window.addEventListener(eventName, listener as EventListener, {
      capture,
      passive,
      once,
    });

    return () => {
      window.removeEventListener(eventName, listener as EventListener, {
        capture,
      });
    };
  }, [eventName, enabled, capture, passive, once]);
}
