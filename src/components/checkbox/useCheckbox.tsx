import { useCallback, useState } from "react";

import { nextCheckboxState } from "./checkbox.shared";

export type CheckedState<T extends boolean> = T extends true
  ? boolean | undefined
  : boolean;

type UseCheckboxOptions<T extends boolean> = {
  indeterminate?: T;
  checked?: CheckedState<T>;
  defaultChecked?: CheckedState<T>;
  disabled?: boolean;
  onChange?: (next: CheckedState<T>) => void;
  controlled?: boolean;
};

type UseCheckboxResult<T extends boolean> = {
  checked: CheckedState<T>;
  toggle: () => void;
};

export function useCheckbox<T extends boolean = false>({
  indeterminate,
  checked: controlledChecked,
  defaultChecked,
  disabled,
  onChange,
  controlled,
}: UseCheckboxOptions<T> = {}): UseCheckboxResult<T> {
  const [internalChecked, setInternalChecked] = useState<boolean | undefined>(
    defaultChecked ?? false,
  );
  // An explicit undefined checked value is a controlled mixed state in V2.
  const isControlled = controlled ?? controlledChecked !== undefined;
  const checked = isControlled ? controlledChecked : internalChecked;
  const toggle = useCallback(() => {
    if (disabled) {
      return;
    }
    const next = indeterminate ? nextCheckboxState(checked) : !checked;
    if (!isControlled) {
      setInternalChecked(next);
    }
    onChange?.(next as CheckedState<T>);
  }, [disabled, indeterminate, checked, isControlled, onChange]);
  return { checked: checked as CheckedState<T>, toggle };
}
