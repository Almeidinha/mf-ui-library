import { render, screen } from "@testing-library/react";
import { createRef, Ref, StrictMode } from "react";
import { vi } from "vitest";

import { useMergedRefs } from "./useMergedRefs";

function Example({ refs }: { refs: Array<Ref<HTMLDivElement> | undefined> }) {
  const ref = useMergedRefs(...refs);
  return <div ref={ref}>Target</div>;
}

describe("useMergedRefs", () => {
  it("keeps stable refs attached through unrelated renders and cleans up on unmount", () => {
    const objectRef = createRef<HTMLDivElement>();
    const cleanup = vi.fn();
    const callback = vi.fn(() => cleanup);
    const legacyCallback = vi.fn();
    const { rerender, unmount } = render(
      <Example refs={[objectRef, callback, legacyCallback, undefined]} />,
    );
    const target = screen.getByText("Target");
    expect(objectRef.current).toBe(target);
    rerender(
      <Example refs={[objectRef, callback, legacyCallback, undefined]} />,
    );
    expect(callback).toHaveBeenCalledTimes(1);
    expect(legacyCallback).toHaveBeenCalledTimes(1);
    expect(cleanup).not.toHaveBeenCalled();
    unmount();
    expect(objectRef.current).toBeNull();
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(legacyCallback).toHaveBeenLastCalledWith(null);
  });

  it("detaches a replaced ref and attaches the replacement", () => {
    const first = createRef<HTMLDivElement>();
    const second = createRef<HTMLDivElement>();
    const { rerender } = render(<Example refs={[first]} />);
    rerender(<Example refs={[second]} />);
    expect(first.current).toBeNull();
    expect(second.current).toBe(screen.getByText("Target"));
  });

  it("balances callback setup and cleanup during StrictMode replay", () => {
    const cleanup = vi.fn();
    const ref = vi.fn(() => cleanup);
    const { unmount } = render(
      <StrictMode>
        <Example refs={[ref]} />
      </StrictMode>,
    );
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(ref.mock.calls.length);
  });
});
