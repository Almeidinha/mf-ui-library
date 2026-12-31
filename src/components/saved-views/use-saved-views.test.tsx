import { act, renderHook } from "@testing-library/react";
import { beforeEach, vi } from "vitest";

import { SavedView, useSavedViews } from "./use-saved-views";

type State = { sort: string };

const stateA: State = { sort: "name" };
const stateB: State = { sort: "date" };

describe("useSavedViews", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("saves, renames, updates and deletes views", () => {
    const { result } = renderHook(() => useSavedViews<State>());
    let saved: SavedView<State> | undefined;

    act(() => {
      saved = result.current.saveView("By name", stateA);
    });

    expect(result.current.views).toHaveLength(1);
    expect(result.current.views[0]).toMatchObject({
      name: "By name",
      state: stateA,
    });

    act(() => result.current.renameView(saved?.id as string, "Name sort"));
    expect(result.current.views[0].name).toBe("Name sort");

    act(() => result.current.updateView(saved?.id as string, stateB));
    expect(result.current.views[0].state).toEqual(stateB);

    act(() => result.current.deleteView(saved?.id as string));
    expect(result.current.views).toHaveLength(0);
  });

  it("ignores empty names", () => {
    const { result } = renderHook(() => useSavedViews<State>());
    let saved: SavedView<State> | undefined;

    act(() => {
      saved = result.current.saveView("   ", stateA);
    });

    expect(saved).toBeUndefined();
    expect(result.current.views).toHaveLength(0);
  });

  it("applies a view and tracks the active one", () => {
    const onApply = vi.fn();
    const { result } = renderHook(() => useSavedViews<State>({ onApply }));
    let saved: SavedView<State> | undefined;

    act(() => {
      saved = result.current.saveView("By name", stateA);
    });
    act(() => result.current.applyView(saved?.id as string));

    expect(onApply).toHaveBeenCalledWith(
      expect.objectContaining({ id: saved?.id, state: stateA }),
    );
    expect(result.current.activeViewId).toBe(saved?.id);
    expect(result.current.activeView?.name).toBe("By name");

    act(() => result.current.clearActiveView());
    expect(result.current.activeViewId).toBeUndefined();
  });

  it("persists to localStorage and restores", () => {
    const { result, unmount } = renderHook(() =>
      useSavedViews<State>({ storageKey: "views-test" }),
    );

    act(() => {
      result.current.saveView("Persisted", stateA);
    });
    unmount();

    const { result: restored } = renderHook(() =>
      useSavedViews<State>({ storageKey: "views-test" }),
    );

    expect(restored.current.views).toHaveLength(1);
    expect(restored.current.views[0].name).toBe("Persisted");
  });

  it("drops malformed and duplicate stored entries on restore", () => {
    window.localStorage.setItem(
      "views-test",
      JSON.stringify([
        { id: "a", name: "A", state: stateA, createdAt: 1 },
        { id: "a", name: "A duplicate", state: stateA, createdAt: 2 },
        { id: "b", name: "B", createdAt: 3 }, // missing state
        "not an object",
        { id: "c", name: "C", state: stateB, createdAt: 4 },
      ]),
    );

    const { result } = renderHook(() =>
      useSavedViews<State>({ storageKey: "views-test" }),
    );

    expect(result.current.views.map((view) => view.id)).toEqual(["a", "c"]);
  });

  it("survives corrupt stored JSON", () => {
    window.localStorage.setItem("views-test", "{not json");

    const { result } = renderHook(() =>
      useSavedViews<State>({ storageKey: "views-test" }),
    );

    expect(result.current.views).toEqual([]);
  });

  it("keeps both saves when called twice in one batch", () => {
    const { result } = renderHook(() => useSavedViews<State>());

    act(() => {
      result.current.saveView("One", stateA);
      result.current.saveView("Two", stateB);
    });

    expect(result.current.views.map((view) => view.name)).toEqual([
      "One",
      "Two",
    ]);
  });

  it("clears the active id when a controlled parent removes the view", () => {
    const views: SavedView<State>[] = [
      { id: "a", name: "A", state: stateA, createdAt: 1 },
    ];
    const { result, rerender } = renderHook(
      ({ currentViews }: { currentViews: SavedView<State>[] }) =>
        useSavedViews<State>({ views: currentViews }),
      { initialProps: { currentViews: views } },
    );

    act(() => result.current.applyView("a"));
    expect(result.current.activeViewId).toBe("a");

    rerender({ currentViews: [] });
    expect(result.current.activeViewId).toBeUndefined();
    expect(result.current.activeView).toBeUndefined();
  });

  it("reports changes without owning the state when controlled", () => {
    const onViewsChange = vi.fn();
    const views: SavedView<State>[] = [
      { id: "a", name: "A", state: stateA, createdAt: 1 },
    ];
    const { result } = renderHook(() =>
      useSavedViews<State>({ views, onViewsChange }),
    );

    act(() => {
      result.current.saveView("B", stateB);
    });

    expect(onViewsChange).toHaveBeenCalledTimes(1);
    expect(onViewsChange.mock.calls[0][0]).toHaveLength(2);
    expect(result.current.views).toBe(views);
  });
});
