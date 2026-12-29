const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button",
  "textarea",
  "input",
  "select",
  "[tabindex]",
  '[contenteditable]:not([contenteditable="false"])',
].join(",");

function getFocusableElements(surface: HTMLElement) {
  const view = surface.ownerDocument.defaultView;
  return Array.from(
    surface.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((element) => {
    if (
      element.tabIndex < 0 ||
      element.matches(":disabled") ||
      element.closest('[hidden], [inert], [aria-hidden="true"]')
    ) {
      return false;
    }
    for (
      let node: HTMLElement | null = element;
      node;
      node = node.parentElement
    ) {
      const style = view?.getComputedStyle(node);
      if (style?.display === "none" || style?.visibility === "hidden") {
        return false;
      }
      if (node === surface) {
        break;
      }
    }
    return true;
  });
}

export type DialogFocusEntry = {
  surface: HTMLElement;
  id: string;
  parentId: string | null;
  onEscape: () => void;
  initialFocus: () => HTMLElement | null;
};

// Each document owns its stack, including dialogs rendered through portals.
const managers = new WeakMap<Document, ReturnType<typeof createManager>>();

function createManager(document: Document) {
  const entries: DialogFocusEntry[] = [];
  const inertElements = new Map<Element, string | null>();
  const top = () => entries[entries.length - 1];
  const getPortals = (entry: DialogFocusEntry) =>
    Array.from(
      document.querySelectorAll<HTMLElement>("[data-mf-dialog-owner]"),
    ).filter(
      (element) => element.getAttribute("data-mf-dialog-owner") === entry.id,
    );
  const containsTarget = (entry: DialogFocusEntry, target: Node) =>
    entry.surface.contains(target) ||
    getPortals(entry).some((portal) => portal.contains(target));
  const focusEntry = (entry: DialogFocusEntry) => {
    const initial = entry.initialFocus();
    const target =
      initial && entry.surface.contains(initial) ? initial : entry.surface;
    target.focus();
  };
  const updateInert = () => {
    const entry = top();
    const desired = new Set<Element>();
    if (entry) {
      // Preserve the overlay/backdrop and popups owned by this dialog, even
      // when those popups are portalled elsewhere in the document.
      const roots = [
        entry.surface.parentElement ?? entry.surface,
        ...getPortals(entry),
      ];
      const keep = new Set<Element>();
      const parents = new Set<Element>();
      for (const root of roots) {
        for (let node: Element | null = root; node; node = node.parentElement) {
          keep.add(node);
          if (node.parentElement) {
            parents.add(node.parentElement);
          }
          if (node === document.body) {
            break;
          }
        }
      }
      for (const parent of parents) {
        if (roots.some((root) => root.contains(parent))) {
          continue;
        }
        for (const sibling of parent.children) {
          if (!keep.has(sibling)) {
            desired.add(sibling);
          }
        }
      }
    }
    // Apply only the delta: rewriting inert on every background element on
    // every DOM mutation caused thousands of attribute writes (and style
    // invalidations) while a dialog was open over a changing page.
    inertElements.forEach((value, element) => {
      if (!desired.has(element)) {
        if (value === null) {
          element.removeAttribute("inert");
        } else {
          element.setAttribute("inert", value);
        }
        inertElements.delete(element);
      }
    });
    desired.forEach((element) => {
      if (!inertElements.has(element)) {
        inertElements.set(element, element.getAttribute("inert"));
        element.setAttribute("inert", "");
      }
    });
  };

  // Coalesce mutation bursts to at most one inert recomputation per frame.
  let inertFrame: number | null = null;
  const scheduleUpdateInert = () => {
    const view = document.defaultView;
    if (!view || typeof view.requestAnimationFrame !== "function") {
      updateInert();
      return;
    }
    if (inertFrame !== null) {
      return;
    }
    inertFrame = view.requestAnimationFrame(() => {
      inertFrame = null;
      updateInert();
    });
  };

  const handleFocus = (event: FocusEvent) => {
    const entry = top();
    if (entry && !containsTarget(entry, event.target as Node)) {
      focusEntry(entry);
    }
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    const entry = top();
    if (!entry || event.defaultPrevented) {
      return;
    }
    if (event.key === "Escape" || event.key === "Esc") {
      event.preventDefault();
      event.stopPropagation();
      entry.onEscape();
      return;
    }
    if (event.key !== "Tab") {
      return;
    }
    const roots = [
      entry.surface,
      ...getPortals(entry).filter((portal) => !entry.surface.contains(portal)),
    ];
    const elements = roots.flatMap(getFocusableElements);
    event.preventDefault();
    if (!elements.length) {
      entry.surface.focus();
      return;
    }
    // Portal DOM order can differ from dialog order. Move explicitly so Tab
    // never passes through background controls between the two roots.
    elements.sort(
      (a, b) =>
        (a.tabIndex || Number.MAX_SAFE_INTEGER) -
        (b.tabIndex || Number.MAX_SAFE_INTEGER),
    );
    const index = elements.findIndex(
      (element) => element === document.activeElement,
    );
    const nextIndex =
      index === -1
        ? event.shiftKey
          ? elements.length - 1
          : 0
        : (index + (event.shiftKey ? -1 : 1) + elements.length) %
          elements.length;
    elements[nextIndex].focus();
  };

  const observer = new document.defaultView!.MutationObserver(
    scheduleUpdateInert,
  );

  return {
    add(entry: DialogFocusEntry) {
      const previous = document.activeElement as HTMLElement | null;
      const descendantIndex = entries.findIndex(
        (item) =>
          item.parentId === entry.id || entry.surface.contains(item.surface),
      );
      if (descendantIndex === -1) {
        entries.push(entry);
      } else {
        entries.splice(descendantIndex, 0, entry);
      }
      if (entries.length === 1) {
        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("focusin", handleFocus);
        observer.observe(document.body, { childList: true, subtree: true });
      }
      updateInert();
      if (top() === entry) {
        focusEntry(entry);
      }
      return () => {
        const wasTop = top() === entry;
        entries.splice(entries.indexOf(entry), 1);
        updateInert();
        if (!entries.length) {
          if (inertFrame !== null) {
            document.defaultView?.cancelAnimationFrame(inertFrame);
            inertFrame = null;
          }
          observer.disconnect();
          document.removeEventListener("keydown", handleKeyDown);
          document.removeEventListener("focusin", handleFocus);
        }
        if (wasTop) {
          if (previous?.isConnected && !previous.closest("[inert]")) {
            previous.focus();
          } else if (top()) {
            focusEntry(top());
          }
        }
      };
    },
  };
}

export function registerDialogFocus(entry: DialogFocusEntry) {
  const document = entry.surface.ownerDocument;
  let manager = managers.get(document);
  if (!manager) {
    manager = createManager(document);
    managers.set(document, manager);
  }
  return manager.add(entry);
}

export function getFirstDialogFocusable(surface: HTMLElement) {
  return getFocusableElements(surface)[0] ?? surface;
}
