'use client';
import type { LabChoiceboxLayout } from '@labpics/ui-core/choicebox';
import { listenSelectionReset } from '@labpics/ui-core/selection/runtime';
import {
  type ReactNode,
  createElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { ChoiceboxCheckbox } from './internal/checkbox-control.js';
import { Radio, RadioGroup } from './radio-group.js';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const multipleFields = 'lab-choicebox-fields';
const missingChoice = 'Выберите вариант.';
const noChoices: readonly string[] = [];
type ChoiceboxFields = HTMLElement & {
  refreshValidity?(): void;
  bindSelectionReset?(reset: () => void): () => void;
};

function choiceInputs(root: HTMLElement | null): HTMLInputElement[] {
  return Array.from(
    root?.querySelectorAll<HTMLInputElement>(
      ':scope > fieldset > [data-lab-checkbox] > input[type="checkbox"]',
    ) ?? [],
  );
}

function localSelection(initial: readonly string[]) {
  let value = initial;
  let listener: (() => void) | undefined;
  let pending: { accepted(): boolean; defaults: readonly string[] } | undefined;
  const read = (): readonly string[] => (pending?.accepted() ? pending.defaults : value);
  const accept = (next: readonly string[], nativeReset = false): void => {
    if (value === next && !pending) return;
    value = next;
    pending = undefined;
    if (nativeReset) {
      // The native reset is already readable. Do not redraw in the middle
      // of a subsequent native activation in the same application action.
      queueMicrotask(() => {
        if (read() === next) listener?.();
      });
    } else listener?.();
  };
  return {
    read,
    initial: () => initial,
    subscribe(notify: () => void) {
      listener = notify;
      return () => {
        if (listener === notify) listener = undefined;
      };
    },
    observeReset(
      accepted: () => boolean,
      defaults: readonly string[],
      reset: (inputInFlight: boolean, defaults: readonly string[]) => void,
    ) {
      if (pending?.accepted()) accept(pending.defaults, true);
      const next = { accepted, defaults };
      pending = next;
      return (inputInFlight?: boolean) => {
        if (pending !== next) return;
        pending = undefined;
        if (inputInFlight !== undefined && next.accepted()) reset(inputInFlight, next.defaults);
      };
    },
    updateResetDefaults(defaults: readonly string[]) {
      // Changes during Reset belong to that native action; later changes belong to the next one.
      if (pending && !pending.accepted()) pending.defaults = defaults;
    },
    accept,
  };
}

// One constraint for the group, with no form value of its own. Individual
// checkboxes remain the native fields and keep their HTML reset behavior.
if (
  typeof customElements !== 'undefined' &&
  typeof ElementInternals !== 'undefined' &&
  !customElements.get(multipleFields)
)
  customElements.define(
    multipleFields,
    class extends HTMLElement {
      static formAssociated = true;
      readonly #internals = this.attachInternals();
      #resetSelection?: () => void;

      bindSelectionReset(reset: () => void): () => void {
        this.#resetSelection = reset;
        return () => {
          if (this.#resetSelection === reset) this.#resetSelection = undefined;
        };
      }

      constructor() {
        super();
        this.addEventListener('change', () => this.refreshValidity());
      }
      formAssociatedCallback(): void {
        this.refreshValidity();
      }
      formDisabledCallback(): void {
        this.refreshValidity();
      }
      formResetCallback(): void {
        this.#resetSelection?.();
        this.refreshValidity();
      }
      refreshValidity(): void {
        const form = this.#internals.form;
        if (!form || !this.hasAttribute('data-required')) {
          this.#internals.setValidity({});
          return;
        }
        const inputs = choiceInputs(this).filter(
          (input) => input.form === form && !input.matches(':disabled'),
        );
        if (inputs.length && !inputs.some((input) => input.checked))
          this.#internals.setValidity({ valueMissing: true }, missingChoice, inputs[0]);
        else this.#internals.setValidity({});
      }
    },
  );

export interface ChoiceboxItem {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}
export interface ChoiceboxProps {
  items: readonly ChoiceboxItem[];
  multiple?: boolean;
  layout?: LabChoiceboxLayout;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  form?: string;
  label?: ReactNode;
  'aria-label'?: string;
}
/** Cards preserve Checkbox/Radio's actual form controls and their content composition. */
export function Choicebox({
  items,
  multiple = false,
  layout = 'card',
  value,
  defaultValue = noChoices,
  onValueChange,
  disabled = false,
  required = false,
  name,
  form,
  label,
  'aria-label': ariaLabel,
}: ChoiceboxProps): ReactNode {
  const id = useId();
  const root = useRef<ChoiceboxFields | null>(null);
  const fieldset = useRef<HTMLFieldSetElement>(null);
  const bindRoot = useCallback((element: ChoiceboxFields | null) => {
    root.current = element;
  }, []);
  const [adoptedNative, setAdoptedNative] = useState(false);
  const [local] = useState(() => localSelection(defaultValue));
  const localValue = useSyncExternalStore(local.subscribe, local.read, local.initial);
  const selected = value ?? localValue;
  const current = useRef({ value, defaultValue });
  const nativeSelection = (edit?: { key: string; checked: boolean }): string[] => {
    const inputs = choiceInputs(root.current);
    const mountedValues = new Set(inputs.map((input) => input.value));
    const accepted = local.read();
    return [
      ...inputs
        .filter((input) =>
          edit
            ? input.value === edit.key
              ? edit.checked
              : accepted.includes(input.value)
            : input.checked,
        )
        .map((input) => input.value),
      ...accepted.filter((key) => !mountedValues.has(key)),
    ];
  };
  useClientLayoutEffect(() => {
    current.current = { value, defaultValue };
    local.updateResetDefaults(defaultValue);
    if (!adoptedNative) {
      // Preserve the browser's real choices made before hydration, then let the group own them.
      if (value === undefined) local.accept(nativeSelection());
      setAdoptedNative(true);
    }
    root.current?.refreshValidity?.();
  });
  const resetSelection = useCallback(
    (inputInFlight?: boolean, defaults = current.current.defaultValue) => {
      const next = current.current.value ?? defaults;
      if (current.current.value === undefined) local.accept(next, true);
      if (!inputInFlight)
        for (const item of choiceInputs(root.current)) item.checked = next.includes(item.value);
    },
    [local],
  );
  // The form-associated group remains mounted while its options reload.
  useClientLayoutEffect(() => {
    if (!multiple) return;
    return root.current?.bindSelectionReset?.(resetSelection);
  }, [multiple, resetSelection]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: multiple switches the group root.
  useEffect(() => {
    const fields = root.current;
    const native = fieldset.current;
    if (!fields || !native || fields.bindSelectionReset) return;
    return listenSelectionReset(native, resetSelection, fields, (accepted) => {
      if (current.current.value === undefined)
        return local.observeReset(accepted, current.current.defaultValue, resetSelection);
    });
  }, [multiple, resetSelection, local]);
  useEffect(() => {
    if (!multiple || root.current?.refreshValidity) return;
    const inputs = Array.from(root.current?.querySelectorAll<HTMLInputElement>('input') ?? []);
    const missing =
      required && !inputs.some((input) => input.checked && !input.matches(':disabled'));
    for (const input of inputs)
      input.setCustomValidity(missing && !input.matches(':disabled') ? missingChoice : '');
  });
  const change = (next: string[]): void => {
    if (value === undefined) local.accept(next);
    onValueChange?.(next);
    const committed = current.current.value;
    if (!multiple && committed !== undefined)
      for (const input of root.current?.querySelectorAll<HTMLInputElement>('input') ?? [])
        input.checked = committed.includes(input.value);
  };
  const proposeCheckbox = (key: string, checked: boolean): void => {
    const committed = current.current.value;
    const next =
      committed === undefined
        ? nativeSelection({ key, checked })
        : items
            .filter((item) => (item.value === key ? checked : committed.includes(item.value)))
            .map((item) => item.value);
    if (committed === undefined) {
      // Publish the accepted group before a callback can submit the native form.
      for (const input of choiceInputs(root.current)) input.checked = next.includes(input.value);
      local.accept(next);
    }
    root.current?.refreshValidity?.();
    onValueChange?.(next);
  };
  if (!multiple)
    return (
      <div ref={bindRoot}>
        <RadioGroup
          variant={layout}
          value={value === undefined ? undefined : (selected[0] ?? null)}
          defaultValue={defaultValue[0] ?? null}
          disabled={disabled}
          required={required}
          name={name}
          form={form}
          label={label}
          aria-label={ariaLabel}
          onValueChange={(next) => change(next === null ? [] : [next])}
        >
          {items.map((item) => (
            <Radio
              key={item.value}
              value={item.value}
              disabled={item.disabled}
              icon={item.icon}
              description={item.description}
            >
              {item.label}
            </Radio>
          ))}
        </RadioGroup>
      </div>
    );
  return createElement(
    multipleFields,
    {
      ref: bindRoot,
      form: name ? form : '',
      'data-required': required ? '' : undefined,
      style: { display: 'block' },
    },
    <fieldset
      ref={fieldset}
      form={name ? form : ''}
      data-lab-radio-group=""
      disabled={disabled}
      aria-labelledby={label != null ? `${id}-label` : undefined}
      aria-label={label == null ? ariaLabel : undefined}
    >
      {label != null && (
        <legend className="lab-selection-group-label" id={`${id}-label`}>
          {label}
        </legend>
      )}
      {items.map((item) => (
        <ChoiceboxCheckbox
          key={item.value}
          variant={layout}
          checked={value !== undefined || adoptedNative ? selected.includes(item.value) : undefined}
          defaultChecked={defaultValue.includes(item.value)}
          resetChecked={(value ?? defaultValue).includes(item.value)}
          disabled={disabled || item.disabled}
          name={name}
          value={item.value}
          form={name ? form : ''}
          icon={item.icon}
          description={item.description}
          onCheckedChange={(next) => proposeCheckbox(item.value, next === true)}
        >
          {item.label}
        </ChoiceboxCheckbox>
      ))}
    </fieldset>,
  );
}
