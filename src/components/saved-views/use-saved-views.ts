import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type SavedView<TState> = {
  id: string;
  name: string;
  state: TState;
  createdAt: number;
};

export type UseSavedViewsOptions<TState> = {
  /** localStorage key. Omit to keep views in memory only. */
  storageKey?: string;
  /** Controlled views. */
  views?: SavedView<TState>[];
  defaultViews?: SavedView<TState>[];
  onViewsChange?: (views: SavedView<TState>[]) => void;
  onApply?: (view: SavedView<TState>) => void;
};

export type UseSavedViewsResult<TState> = {
  views: SavedView<TState>[];
  activeViewId?: string;
  activeView?: SavedView<TState>;
  /** Returns the new view, or undefined for an empty name. */
  saveView: (name: string, state: TState) => SavedView<TState> | undefined;
  updateView: (id: string, state: TState) => void;
  renameView: (id: string, name: string) => void;
  deleteView: (id: string) => void;
  applyView: (id: string) => void;
  clearActiveView: () => void;
};

let savedViewCounter = 0;

function createViewId(): string {
  savedViewCounter += 1;
  // crypto.randomUUID when available (collision-safe across tabs);
  // timestamp+counter fallback otherwise.
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `view-${Date.now().toString(36)}-${savedViewCounter}`;
}

function isSavedView<TState>(value: unknown): value is SavedView<TState> {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === "string" &&
    candidate.id !== "" &&
    typeof candidate.name === "string" &&
    typeof candidate.createdAt === "number" &&
    Number.isFinite(candidate.createdAt) &&
    "state" in candidate
  );
}

function readStoredViews<TState>(
  storageKey?: string,
): SavedView<TState>[] | undefined {
  if (!storageKey || typeof window === "undefined") {
    return undefined;
  }

  try {
    const raw = window.localStorage.getItem(storageKey);

    if (!raw) {
      return undefined;
    }

    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return undefined;
    }

    // Drop malformed entries instead of trusting the whole blob: a
    // corrupted/hand-edited value shouldn't crash rendering, and one
    // bad row shouldn't discard the valid ones.
    const valid = parsed.filter(isSavedView<TState>);
    const seen = new Set<string>();
    return valid.filter((view) => {
      if (seen.has(view.id)) {
        return false;
      }
      seen.add(view.id);
      return true;
    });
  } catch {
    return undefined;
  }
}

/**
 * Named snapshots of any state (table columns, filters, etc.) with optional
 * localStorage persistence.
 */
export function useSavedViews<TState>({
  storageKey,
  views: controlledViews,
  defaultViews,
  onViewsChange,
  onApply,
}: UseSavedViewsOptions<TState> = {}): UseSavedViewsResult<TState> {
  const [internalViews, setInternalViews] = useState<SavedView<TState>[]>(
    () => readStoredViews<TState>(storageKey) ?? defaultViews ?? [],
  );
  const [activeViewId, setActiveViewId] = useState<string | undefined>(
    undefined,
  );

  const isControlled = controlledViews !== undefined;
  const views = controlledViews ?? internalViews;

  useEffect(() => {
    if (isControlled || !storageKey || typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(internalViews));
    } catch {
      // Storage can be full or blocked; views still work in memory.
    }
  }, [internalViews, isControlled, storageKey]);

  // Latest-value ref so the callbacks below stay identity-stable while
  // always operating on the current views/callbacks.
  const latestRef = useRef({ views, isControlled, onViewsChange, onApply });
  useEffect(() => {
    latestRef.current = { views, isControlled, onViewsChange, onApply };
  });

  const commitViews = useCallback(
    (
      updater:
        | SavedView<TState>[]
        | ((current: SavedView<TState>[]) => SavedView<TState>[]),
    ) => {
      const {
        views: currentViews,
        isControlled: controlled,
        onViewsChange: notify,
      } = latestRef.current;
      const nextViews =
        typeof updater === "function"
          ? (updater as (current: SavedView<TState>[]) => SavedView<TState>[])(
              currentViews,
            )
          : updater;

      // Update the ref synchronously so back-to-back commits in the same
      // batch build on each other instead of the pre-batch list.
      latestRef.current = { ...latestRef.current, views: nextViews };

      if (!controlled) {
        setInternalViews(nextViews);
      }

      notify?.(nextViews);
      return nextViews;
    },
    [],
  );

  const saveView = useCallback(
    (name: string, state: TState) => {
      const trimmedName = name.trim();

      if (!trimmedName) {
        return undefined;
      }

      const view: SavedView<TState> = {
        id: createViewId(),
        name: trimmedName,
        state,
        createdAt: Date.now(),
      };

      commitViews((current) => [...current, view]);

      return view;
    },
    [commitViews],
  );

  const updateView = useCallback(
    (id: string, state: TState) => {
      commitViews((current) =>
        current.map((view) => (view.id === id ? { ...view, state } : view)),
      );
    },
    [commitViews],
  );

  const renameView = useCallback(
    (id: string, name: string) => {
      const trimmedName = name.trim();

      if (!trimmedName) {
        return;
      }

      commitViews((current) =>
        current.map((view) =>
          view.id === id ? { ...view, name: trimmedName } : view,
        ),
      );
    },
    [commitViews],
  );

  const deleteView = useCallback(
    (id: string) => {
      commitViews((current) => current.filter((view) => view.id !== id));
      setActiveViewId((current) => (current === id ? undefined : current));
    },
    [commitViews],
  );

  const applyView = useCallback((id: string) => {
    const { views: currentViews, onApply: apply } = latestRef.current;
    const view = currentViews.find((item) => item.id === id);

    if (!view) {
      return;
    }

    setActiveViewId(id);
    apply?.(view);
  }, []);

  const clearActiveView = useCallback(() => {
    setActiveViewId(undefined);
  }, []);

  // A controlled parent may remove/replace views externally; keep the
  // active id honest instead of pointing at a view that no longer exists.
  const resolvedActiveViewId = useMemo(() => {
    if (
      activeViewId !== undefined &&
      !views.some((view) => view.id === activeViewId)
    ) {
      return undefined;
    }
    return activeViewId;
  }, [activeViewId, views]);

  const activeView = useMemo(
    () => views.find((view) => view.id === resolvedActiveViewId),
    [views, resolvedActiveViewId],
  );

  return useMemo<UseSavedViewsResult<TState>>(
    () => ({
      views,
      activeViewId: resolvedActiveViewId,
      activeView,
      saveView,
      updateView,
      renameView,
      deleteView,
      applyView,
      clearActiveView,
    }),
    [
      views,
      resolvedActiveViewId,
      activeView,
      saveView,
      updateView,
      renameView,
      deleteView,
      applyView,
      clearActiveView,
    ],
  );
}
