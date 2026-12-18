import { rendererOwnedForm } from '../../behaviors/native-form.js';
import type { MachineModule, MachineSchema } from '../../behaviors/types.js';

export type NativeNumberEditor = {
  draftValue: string;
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
  if (actions && Object.hasOwn(actions, 'syncInputElement'))
    Reflect.set(actions, 'syncInputElement', () => {});
  return {
    machine: { ...formMachine, on, implementations: { ...implementations, actions } },
    connect(service, normalize) {
      return {
        ...module.connect(service, normalize),
        draftValue: service.context.get('value'),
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
