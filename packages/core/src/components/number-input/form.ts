import type * as numberInput from '@zag-js/number-input';
import { rendererOwnedForm } from '../../behaviors/native-form.js';
import type { MachineModule, SchemaOf } from '../../behaviors/types.js';

type NumberSchema = SchemaOf<numberInput.Service>;
export type NativeNumberInputApi = numberInput.Api & {
  draftValue: string;
  resumeInput(input: HTMLInputElement, uncontrolled: boolean): void;
};

/** A server-rendered editor can already hold a draft and own focus when its machine starts. */
export function numberInputForm(
  module: MachineModule<NumberSchema, numberInput.Api>,
): MachineModule<NumberSchema, NativeNumberInputApi> {
  const formMachine = rendererOwnedForm(module).machine;
  return {
    machine: {
      ...formMachine,
      // Reflect native focus without taking it back if the app moves it during the same commit.
      on: { ...formMachine.on, 'NATIVE.FOCUS': { target: 'focused' } },
    },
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
