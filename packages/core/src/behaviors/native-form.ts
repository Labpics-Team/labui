import type { MachineSchema } from '@zag-js/core';
import type { MachineModule } from './types.js';

/** A renderer that supplies native form ownership must also own reset and fieldset
 * state. Zag's eager reset listeners otherwise run even when reset is cancelled,
 * and its nearest-fieldset observer cannot implement nested/legend exemptions.
 */
export function rendererOwnedForm<T extends MachineSchema, Api>(
  module: MachineModule<T, Api>,
): MachineModule<T, Api> {
  const implementations = module.machine.implementations;
  if (!implementations?.effects) return module;
  const effects = { ...implementations.effects };
  for (const name of ['trackFormControl', 'trackFormControlState']) {
    if (Object.hasOwn(effects, name)) Reflect.set(effects, name, () => {});
  }
  return {
    ...module,
    machine: {
      ...module.machine,
      implementations: {
        ...implementations,
        effects,
      },
    },
  };
}
