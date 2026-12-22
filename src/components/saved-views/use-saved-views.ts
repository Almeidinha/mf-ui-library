import { useCallback, useEffect, useState } from "react";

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
  return `view-${Date.now().toString(36)}-${savedViewCounter}`;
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

    return Array.isArray(parsed) ? (parsed as SavedView<TState>[]) : undefined;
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
  defaultViews = [],
  onViewsChange,
  onApply,
}: UseSavedViewsOptions<TState> = {}): UseSavedViewsResult<TState> {
  const [internalViews, setInternalViews] = useState<SavedView<TState>[]>(
    () => readStoredViews<TState>(storageKey) ?? defaultViews,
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

  const commitViews = useCallback(
    (nextViews: SavedView<TState>[]) => {
      if (!isControlled) {
        setInternalViews(nextViews);
      }

      onViewsChange?.(nextViews);
    },
    [isControlled, onViewsChange],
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

      commitViews([...views, view]);

      return view;
    },
    [commitViews, views],
  );

  const updateView = useCallback(
    (id: string, state: TState) => {
      commitViews(
        views.map((view) => (view.id === id ? { ...view, state } : view)),
      );
    },
    [commitViews, views],
  );

  const renameView = useCallback(
    (id: string, name: string) => {
      const trimmedName = name.trim();

      if (!trimmedName) {
        return;
      }

      commitViews(
        views.map((view) =>
          view.id === id ? { ...view, name: trimmedName } : view,
        ),
      );
    },
    [commitViews, views],
  );

  const deleteView = useCallback(
    (id: string) => {
      commitViews(views.filter((view) => view.id !== id));
      setActiveViewId((current) => (current === id ? undefined : current));
    },
    [commitViews, views],
  );

  const applyView = useCallback(
    (id: string) => {
      const view = views.find((item) => item.id === id);

      if (!view) {
        return;
      }

      setActiveViewId(id);
      onApply?.(view);
    },
    [onApply, views],
  );

  const clearActiveView = useCallback(() => {
    setActiveViewId(undefined);
  }, []);

  const activeView = views.find((view) => view.id === activeViewId);

  return {
    views,
    activeViewId,
    activeView,
    saveView,
    updateView,
    renameView,
    deleteView,
    applyView,
    clearActiveView,
  };
}
