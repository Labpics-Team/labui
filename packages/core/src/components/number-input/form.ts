import type { Params } from '@zag-js/core';
import { rendererOwnedForm } from '../../behaviors/native-form.js';
import type { MachineModule, MachineSchema } from '../../behaviors/types.js';
import { decimalDraftSyntax } from './validation.js';

const localizedDecimalFormat: Intl.NumberFormatOptions = {
  useGrouping: false,
  maximumSignificantDigits: 21,
};

const plainDecimal = (format: unknown): boolean =>
  format == null || format === localizedDecimalFormat;
const stringLocale = (locale: unknown): string | undefined =>
  typeof locale === 'string' ? locale : undefined;

type NumericDraftContext<T extends MachineSchema> = Pick<Params<T>, 'context'> & {
  prop(key: 'formatOptions' | 'locale'): unknown;
  computed(key: 'valueAsNumber'): number;
};

export type NativeNumberEditor = {
  draftValue: string;
  restoreInput(value: string): void;
  resumeInput(input: HTMLInputElement, uncontrolled: boolean): void;
};

/** A server-rendered editor can already hold a draft and own focus when its machine starts. */
export function numberInputForm<
  T extends MachineSchema & { context: { value: string } },
  Api extends { valueAsNumber: number },
>(module: MachineModule<T, Api>): MachineModule<T, Api & NativeNumberEditor> {
  const formMachine = rendererOwnedForm(module).machine;
  // Reflect native focus without taking it back if the app moves it during the same commit.
  const on = { ...formMachine.on, 'NATIVE.FOCUS': { target: 'focused' } };
  // Both renderers project accepted text before notifying consumers. A second,
  // deferred write would replace a selection made since that edit or reset.
  const implementations = formMachine.implementations;
  const actions = implementations?.actions && { ...implementations.actions };
  const configure = formMachine.props;
  const props =
    configure &&
    ((params: Parameters<typeof configure>[0]) => {
      const next = configure(params);
      if (!next || !plainDecimal(Reflect.get(next, 'formatOptions'))) return next;
      const syntax = decimalDraftSyntax(stringLocale(Reflect.get(next, 'locale')));
      const notify: unknown = Reflect.get(next, 'onValueChange');
      return {
        ...next,
        pattern: syntax.pattern,
        ...(syntax.localized ? { formatOptions: localizedDecimalFormat } : {}),
        onValueChange:
          typeof notify === 'function'
            ? (detail: { value: string; valueAsNumber: number }) =>
                notify({ ...detail, valueAsNumber: syntax.parse(detail.value) })
            : undefined,
      };
    });
  const computed = formMachine.computed && { ...formMachine.computed };
  const readNumber: unknown = computed && Reflect.get(computed, 'valueAsNumber');
  if (computed && typeof readNumber === 'function')
    Reflect.set(computed, 'valueAsNumber', (params: NumericDraftContext<T>) =>
      plainDecimal(params.prop('formatOptions'))
        ? decimalDraftSyntax(stringLocale(params.prop('locale'))).parse(params.context.get('value'))
        : readNumber(params),
    );
  const formatDraft: unknown = computed && Reflect.get(computed, 'formattedValue');
  if (computed && typeof formatDraft === 'function')
    Reflect.set(computed, 'formattedValue', (params: NumericDraftContext<T>) =>
      // A controlled value can accept an unfinished draft; keep it visible and invalid.
      plainDecimal(params.prop('formatOptions')) &&
      !Number.isFinite(params.computed('valueAsNumber'))
        ? params.context.get('value')
        : formatDraft(params),
    );
  if (actions && Object.hasOwn(actions, 'syncInputElement'))
    Reflect.set(actions, 'syncInputElement', () => {});
  for (const name of ['setFormattedValue', 'setClampedValue', 'invokeOnValueCommit']) {
    const original: unknown = actions && Reflect.get(actions, name);
    if (actions && typeof original === 'function')
      Reflect.set(actions, name, (params: NumericDraftContext<T>) => {
        if (
          plainDecimal(params.prop('formatOptions')) &&
          params.context.get('value') !== '' &&
          !Number.isFinite(params.computed('valueAsNumber'))
        )
          return;
        original(params);
      });
  }
  return {
    machine: {
      ...formMachine,
      on,
      props,
      computed,
      implementations: { ...implementations, actions },
    },
    connect(service, normalize) {
      return {
        ...module.connect(service, normalize),
        draftValue: service.context.get('value'),
        restoreInput: (value) => service.context.set('value', value),
        resumeInput(input, uncontrolled) {
          const focused = input.matches(':focus');
          if (focused) service.send({ type: 'NATIVE.FOCUS' });
          if (!uncontrolled || input.value === input.defaultValue) return;
          if (focused) service.send({ type: 'INPUT.CHANGE', value: input.value, hint: 'set' });
          else service.context.set('value', input.value);
        },
      };
    },
  };
}
