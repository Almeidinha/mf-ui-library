# Hooks

All hooks are exported from `@almeidinha/mf-ui/hooks`, except `useDensity`
which lives in the `theme` entry.

```tsx
import { useMediaQuery, useToggle } from "@almeidinha/mf-ui/hooks";
```

## State

| Hook | Signature | Description |
| --- | --- | --- |
| `useToggle` | `(initialValue = false) => { value, setValue, toggle, setTrue, setFalse }` | Boolean state with helpers. |
| `useControllableState` | `({ value, defaultValue, onChange, readOnly }) => [value, setValue]` | Bridges controlled and uncontrolled usage, with dev warnings. |
| `useDebounce` | `(value, delay) => T` | Debounced copy of a value. |

## DOM and events

| Hook | Signature | Description |
| --- | --- | --- |
| `useMediaQuery` | `(query, { defaultMatches }?) => boolean` | SSR-safe media query subscription. |
| `usePrefersColorScheme` | `(defaultScheme = "light") => "light" \| "dark"` | Tracks `prefers-color-scheme`. |
| `useBreakpointUp` / `Down` / `Between` / `Only` | `(breakpoint(s), defaultMatches?) => boolean` | Breakpoint helpers built on the design-system breakpoints. |
| `useIsMobile` | `() => boolean` | True below the `lg` breakpoint. |
| `useKeyDown` | `(targetKeys, handler, { enabled, eventTarget }?)` | Global key handler with stable references. |
| `useWindowEvent` | `(event, handler, options?)` | Typed `window` event subscription. |
| `useOnClickOutside` | `(handler) => ref` | Calls the handler on outside pointer presses. |
| `useLockBodyScroll` | `(locked: boolean)` | Locks body scroll (with scrollbar compensation) while true. |
| `useMergedRefs` | `(...refs) => callback ref` | Combines object, callback and forwarded refs. |
| `useDirection` | `() => [ref, "ltr" \| "rtl"]` | Resolved writing direction of an element. |
| `useRepositionOnScroll` | `({ enabled, onReposition, scrollContainerRef?, anchorRef?, panelRef? })` | Re-runs positioning on scroll and resize with a rAF throttle. |

## Async

| Hook | Signature | Description |
| --- | --- | --- |
| `useFetchData` | `(fetcher, dependencies?, { enabled, initialData }?) => { data, error, loading, refetch }` | Minimal data fetching with dependency tracking and stale-request protection. |

## Dialogs

| Hook | Signature | Description |
| --- | --- | --- |
| `useDialogFocus` | `({ enabled, surfaceRef, onEscape, initialFocus }) => id` | Stacked focus trap, focus restore and Escape handling used by Modal and Drawer. |

## Theme

| Hook | Signature | Description |
| --- | --- | --- |
| `useDensity` | `() => { density, scale }` | Current density from the nearest `DensityProvider`. |
