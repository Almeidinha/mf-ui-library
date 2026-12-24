import { act, renderHook } from "@testing-library/react";
import { vi } from "vitest";

import { useWindowEvent } from "./useWindowEvent";

it("calls the latest handler and respects enabled", () => {
  const first = vi.fn();
  const second = vi.fn();
  const { rerender, unmount } = renderHook(
    ({ handler, enabled }: { handler: () => void; enabled: boolean }) =>
      useWindowEvent("resize", handler, enabled),
    { initialProps: { handler: first, enabled: true } },
  );

  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
  expect(first).toHaveBeenCalledTimes(1);

  rerender({ handler: second, enabled: true });
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
  expect(first).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenCalledTimes(1);

  rerender({ handler: second, enabled: false });
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
  expect(second).toHaveBeenCalledTimes(1);

  rerender({ handler: second, enabled: true });
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
  expect(second).toHaveBeenCalledTimes(2);

  unmount();
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
  expect(second).toHaveBeenCalledTimes(2);
});

it("forwards capture options so nested scroll events are observed", () => {
  const handler = vi.fn();
  const container = document.createElement("div");
  document.body.append(container);

  const { unmount } = renderHook(() =>
    useWindowEvent("scroll", handler, true, {
      capture: true,
      passive: true,
    }),
  );

  act(() => {
    // scroll does not bubble, so only a capture listener on window sees it
    container.dispatchEvent(new Event("scroll"));
  });
  expect(handler).toHaveBeenCalledTimes(1);

  unmount();
  act(() => {
    container.dispatchEvent(new Event("scroll"));
  });
  expect(handler).toHaveBeenCalledTimes(1);
  container.remove();
});
