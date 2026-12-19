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
import { Radio, RadioGroup } from './radio-group.js';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const multipleFields = 'lab-choicebox-fields';
const missingChoice = 'Выберите вариант.';
type ChoiceboxFields = HTMLElement & { refreshValidity?(): void };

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
        this.refreshValidity();
      }
      refreshValidity(): void {
        const form = this.#internals.form;
        if (!form || !this.hasAttribute('data-required')) {
          this.#internals.setValidity({});
          return;
        }
        const inputs = Array.from(
          this.querySelectorAll<HTMLInputElement>(
            ':scope > fieldset > [data-lab-checkbox] > input[type="checkbox"]',
          ),
        ).filter((input) => input.form === form && !input.matches(':disabled'));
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
  const bindRoot = useCallback((element: ChoiceboxFields | null) => {
    root.current = element;
  }, []);
  const mounted = useRef(false);
  const [localValue, setLocalValue] = useState<readonly string[]>(defaultValue);
  const selected = value ?? localValue;
  const current = useRef({ value, defaultValue });
  const nativeSelection = (): string[] =>
    Array.from(
      root.current?.querySelectorAll<HTMLInputElement>('input:checked') ?? [],
      (input) => input.value,
    );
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
  // biome-ignore lint/correctness/useExhaustiveDependencies: rebind when the renderer or form changes.
  useEffect(() => {
    const input = root.current?.querySelector<HTMLInputElement>('input');
    if (!input) return;
    return listenSelectionReset(
      input,
      () => {
        const next = current.current.value ?? current.current.defaultValue;
        for (const item of root.current?.querySelectorAll<HTMLInputElement>('input') ?? [])
          item.checked = next.includes(item.value);
        if (current.current.value === undefined) setLocalValue(next);
      },
      root.current ?? input,
    );
  }, [multiple, form, name, items]);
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
    </fieldset>,
  );
}
