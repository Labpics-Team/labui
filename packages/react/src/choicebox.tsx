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
} from 'react';
import { Checkbox } from './checkbox.js';
import { ChoiceboxInitialSelection } from './components/choicebox-initial-selection.js';
import { Radio, RadioGroup } from './radio-group.js';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const multipleFields = 'lab-choicebox-fields';
const missingChoice = 'Выберите вариант.';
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
  defaultValue = [],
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
  const mounted = useRef(false);
  const [localValue, setLocalValue] = useState<readonly string[]>(defaultValue);
  const selected = value ?? localValue;
  const current = useRef({ value, defaultValue });
  const nativeSelection = (): string[] => {
    const inputs = choiceInputs(root.current);
    const mountedValues = new Set(inputs.map((input) => input.value));
    return [
      ...inputs.filter((input) => input.checked).map((input) => input.value),
      ...localValue.filter((key) => !mountedValues.has(key)),
    ];
  };
  useClientLayoutEffect(() => {
    current.current = { value, defaultValue };
    // The group accepts the same early native choice preserved by its uncontrolled inputs.
    if (!mounted.current && value === undefined) {
      const accepted = nativeSelection();
      if (
        accepted.length !== localValue.length ||
        accepted.some((item, index) => item !== localValue[index])
      )
        setLocalValue(accepted);
    }
    mounted.current = true;
    root.current?.refreshValidity?.();
  });
  const resetSelection = useCallback(() => {
    const next = current.current.value ?? current.current.defaultValue;
    for (const item of choiceInputs(root.current)) item.checked = next.includes(item.value);
    if (current.current.value === undefined) setLocalValue(next);
  }, []);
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
    return listenSelectionReset(native, resetSelection, fields);
  }, [multiple, resetSelection]);
  useEffect(() => {
    if (!multiple || root.current?.refreshValidity) return;
    const inputs = Array.from(root.current?.querySelectorAll<HTMLInputElement>('input') ?? []);
    const missing =
      required && !inputs.some((input) => input.checked && !input.matches(':disabled'));
    for (const input of inputs)
      input.setCustomValidity(missing && !input.matches(':disabled') ? missingChoice : '');
  });
  const change = (next: string[]): void => {
    if (value === undefined) setLocalValue(next);
    onValueChange?.(next);
    const committed = current.current.value;
    if (!multiple && committed !== undefined)
      for (const input of root.current?.querySelectorAll<HTMLInputElement>('input') ?? [])
        input.checked = committed.includes(input.value);
  };
  const proposeCheckbox = (key: string, checked: boolean): void => {
    const accepted = current.current.value;
    // A controlled Checkbox has already restored its native checked state.
    root.current?.refreshValidity?.();
    change(
      accepted === undefined
        ? nativeSelection()
        : items
            .filter((item) => (item.value === key ? checked : accepted.includes(item.value)))
            .map((item) => item.value),
    );
  };
  const initialChoice = (input: HTMLInputElement): boolean | undefined => {
    const group = root.current;
    if (group && input.parentElement?.parentElement?.parentElement === group)
      return selected.includes(input.value);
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
      <ChoiceboxInitialSelection.Provider
        value={value === undefined && mounted.current ? initialChoice : undefined}
      >
        {items.map((item) => (
          <Checkbox
            key={item.value}
            variant={layout}
            checked={value === undefined ? undefined : selected.includes(item.value)}
            defaultChecked={defaultValue.includes(item.value)}
            disabled={disabled || item.disabled}
            name={name}
            value={item.value}
            form={name ? form : ''}
            icon={item.icon}
            description={item.description}
            onCheckedChange={(next) => proposeCheckbox(item.value, next === true)}
          >
            {item.label}
          </Checkbox>
        ))}
      </ChoiceboxInitialSelection.Provider>
    </fieldset>,
  );
}
