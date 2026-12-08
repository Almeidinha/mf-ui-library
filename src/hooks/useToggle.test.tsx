import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useToggle } from "./useToggle";

describe("useToggle", () => {
  it("starts with false by default", () => {
    const { result } = renderHook(() => useToggle());

    expect(result.current.value).toBe(false);
  });

  it("supports a custom initial value", () => {
    const { result } = renderHook(() => useToggle(true));

    expect(result.current.value).toBe(true);
  });

  it("toggles the current value", () => {
    const { result } = renderHook(() => useToggle());

    act(() => {
      result.current.toggle();
    });

    expect(result.current.value).toBe(true);

    act(() => {
      result.current.toggle();
    });

    expect(result.current.value).toBe(false);
  });

  it("can be set explicitly", () => {
    const { result } = renderHook(() => useToggle());

    act(() => {
      result.current.setTrue();
    });

    expect(result.current.value).toBe(true);

    act(() => {
      result.current.setFalse();
    });

    expect(result.current.value).toBe(false);
  });

  it("exposes the raw state setter", () => {
    const { result } = renderHook(() => useToggle());

    act(() => {
      result.current.setValue(true);
    });

    expect(result.current.value).toBe(true);

    act(() => {
      result.current.setValue((currentValue) => !currentValue);
    });

    expect(result.current.value).toBe(false);
  });
});
