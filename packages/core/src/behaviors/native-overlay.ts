import type { MachineSchema } from '@zag-js/core';
import type { MachineModule } from './types.js';

/** Native top-layer boundaries own focus, dismissal and document isolation.
 * Machines retain accepted state, trigger semantics, hover delays and positioning.
 * Keeping this seam shared prevents two focus/dismiss executors per overlay.
 */
export function nativeOverlayModule<T extends MachineSchema, Api>(
  module: MachineModule<T, Api>,
): MachineModule<T, Api> {
  const implementations = module.machine.implementations;
  if (!implementations) return module;
  const native = { ...implementations };
  if (implementations.effects) {
    const effects = { ...implementations.effects };
    for (const name of [
      'trackDismissableElement',
      'trackEscapeKey',
      'trapFocus',
      'preventScroll',
      'hideContentBelow',
      'proxyTabFocus',
    ]) {
      if (Object.hasOwn(effects, name)) Reflect.set(effects, name, () => {});
    }
    native.effects = effects;
  }
  if (implementations.actions) {
    const actions = { ...implementations.actions };
    for (const name of ['setInitialFocus', 'setFinalFocus']) {
      if (Object.hasOwn(actions, name)) Reflect.set(actions, name, () => {});
    }
    native.actions = actions;
  }
  return {
    ...module,
    machine: { ...module.machine, implementations: native },
  };
}
