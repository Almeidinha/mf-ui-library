import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useFetchData } from "./useFetchData";

describe("useFetchData", () => {
  it("fetches data on mount", async () => {
    const fetcher = vi.fn().mockResolvedValue(["Ada", "Linus"]);

    const { result } = renderHook(() => useFetchData(fetcher));

    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBeNull();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.data).toEqual(["Ada", "Linus"]);
    });

    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("captures request errors", async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error("Network failed"));

    const { result } = renderHook(() => useFetchData(fetcher));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error?.message).toBe("Network failed");
    });

    expect(result.current.data).toBeUndefined();
  });

  it("does not fetch automatically when disabled", () => {
    const fetcher = vi.fn().mockResolvedValue(["Ada"]);

    const { result } = renderHook(() =>
      useFetchData(fetcher, [], { enabled: false }),
    );

    expect(fetcher).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
    expect(result.current.data).toBeUndefined();
  });

  it("supports manual refetching", async () => {
    const fetcher = vi.fn().mockResolvedValue(["Ada"]);

    const { result } = renderHook(() =>
      useFetchData(fetcher, [], { enabled: false }),
    );

    await act(async () => {
      await result.current.refetch();
    });

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result.current.data).toEqual(["Ada"]);
    expect(result.current.loading).toBe(false);
  });

  it("refetches when dependencies change", async () => {
    const fetcher = vi.fn((query: string) => Promise.resolve([query]));

    const { result, rerender } = renderHook(
      ({ query }) => useFetchData(() => fetcher(query), [query]),
      {
        initialProps: { query: "first" },
      },
    );

    await waitFor(() => {
      expect(result.current.data).toEqual(["first"]);
    });

    rerender({ query: "second" });

    await waitFor(() => {
      expect(result.current.data).toEqual(["second"]);
    });

    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("does not refetch when dependency values stay the same", async () => {
    const fetcher = vi.fn((query: string) => Promise.resolve([query]));

    const { result, rerender } = renderHook(
      ({ query }) => useFetchData(() => fetcher(query), [query]),
      {
        initialProps: { query: "first" },
      },
    );

    await waitFor(() => {
      expect(result.current.data).toEqual(["first"]);
    });

    rerender({ query: "first" });

    await waitFor(() => {
      expect(result.current.data).toEqual(["first"]);
    });

    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
