import { act, renderHook } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, vi } from "vitest";

import { useRepositionOnScroll } from "./useRepositionOnScroll";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("coalesces captured nested scroll and resize events, uses the latest callback, and cancels on close", () => {
  const frames = new Map<number, FrameRequestCallback>();
  const sequence = { value: 0 };
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback: FrameRequestCallback) => {
      sequence.value += 1;
      frames.set(sequence.value, callback);
      return sequence.value;
    }),
  );
  vi.stubGlobal(
    "cancelAnimationFrame",
    vi.fn((id: number) => frames.delete(id)),
  );
  const observe = vi.fn();
  const disconnect = vi.fn();
  const notification: { callback?: ResizeObserverCallback } = {};
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: ResizeObserverCallback) {
        notification.callback = callback;
      }
      observe = observe;
      disconnect = disconnect;
    },
  );
  const container = document.createElement("div");
  document.body.append(container);
  const ref = createRef<HTMLDivElement>();
  ref.current = container;
  const first = vi.fn();
  const second = vi.fn();
  const { rerender, unmount } = renderHook(
    ({ enabled, callback }) =>
      useRepositionOnScroll({
        enabled,
        onReposition: callback,
        scrollContainerRef: ref,
        anchorRef: ref,
      }),
    { initialProps: { enabled: true, callback: first } },
  );
  expect(observe).toHaveBeenCalledTimes(1);
  act(() => {
    container.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("resize"));
    notification.callback?.([], {} as ResizeObserver);
  });
  expect(first).not.toHaveBeenCalled();
  expect(frames.size).toBe(1);
  rerender({ enabled: true, callback: second });
  act(() => {
    frames.forEach((callback, id) => {
      frames.delete(id);
      callback(0);
    });
  });
  expect(first).not.toHaveBeenCalled();
  expect(second).toHaveBeenCalledTimes(1);
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
  rerender({ enabled: false, callback: second });
  expect(frames.size).toBe(0);
  expect(disconnect).toHaveBeenCalledTimes(1);
  unmount();
  container.remove();
});

it("observes the replacement element when an anchor ref swaps nodes", () => {
  const observe = vi.fn();
  const unobserve = vi.fn();
  const disconnect = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = observe;
      unobserve = unobserve;
      disconnect = disconnect;
    },
  );
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn(() => 1),
  );
  vi.stubGlobal("cancelAnimationFrame", vi.fn());

  const first = document.createElement("div");
  const second = document.createElement("div");
  document.body.append(first, second);
  const firstRef = createRef<HTMLDivElement>();
  firstRef.current = first;
  const secondRef = createRef<HTMLDivElement>();
  secondRef.current = second;

  const { rerender, unmount } = renderHook(
    ({ anchorRef }) =>
      useRepositionOnScroll({
        enabled: true,
        onReposition: vi.fn(),
        anchorRef,
      }),
    { initialProps: { anchorRef: firstRef } },
  );
  expect(observe).toHaveBeenCalledWith(first);
  expect(observe).toHaveBeenCalledTimes(1);

  rerender({ anchorRef: secondRef });
  expect(unobserve).toHaveBeenCalledWith(first);
  expect(observe).toHaveBeenCalledWith(second);

  unmount();
  first.remove();
  second.remove();
});
