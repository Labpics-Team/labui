import type { Service } from '@zag-js/core';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { describe, expect, it } from 'vitest';
import type { MachineModule } from '../src/behaviors/types.js';
import { ZagController } from '../src/lit/zag-controller.js';

const flushMicrotasks = async (): Promise<void> => {
  await Promise.resolve();
  await Promise.resolve();
};

interface ToggleSchema {
  props: { disabled?: boolean; getRootNode?: () => Node };
  context: Record<string, never>;
  state: 'off' | 'on';
  event: { type: 'TOGGLE' };
  tag: string;
  guard: string;
  action: string;
  effect: string;
  refs: Record<string, never>;
  computed: Record<string, never>;
}

interface ToggleApi {
  readonly state: string;
  readonly disabled: boolean | undefined;
}

function makeToggleModule(
  onChange?: (disabled: boolean | undefined) => void,
): MachineModule<ToggleSchema, ToggleApi> {
  return {
    machine: {
      initialState: () => 'off',
      watch({ prop, track }) {
        if (onChange) track([() => prop('disabled')], () => onChange(prop('disabled')));
      },
      states: {
        off: { on: { TOGGLE: { target: 'on' } } },
        on: { on: { TOGGLE: { target: 'off' } } },
      },
    },
    connect(service: Service<ToggleSchema>): ToggleApi {
      return { state: String(service.state.get()), disabled: service.prop('disabled') };
    },
  };
}

class FakeHost implements ReactiveControllerHost {
  readonly renderRoot = {} as unknown as HTMLElement;
  readonly controllers: ReactiveController[] = [];
  requestUpdateCount = 0;
  addController(c: ReactiveController): void {
    this.controllers.push(c);
  }
  removeController(c: ReactiveController): void {
    const i = this.controllers.indexOf(c);
    if (i >= 0) this.controllers.splice(i, 1);
  }
  requestUpdate(): void {
    this.requestUpdateCount += 1;
  }
  get updateComplete(): Promise<boolean> {
    return Promise.resolve(true);
  }
}

async function mount(
  getProps: () => ToggleSchema['props'] = () => ({}),
  onChange?: (disabled: boolean | undefined) => void,
) {
  const controller = new ZagController(new FakeHost(), makeToggleModule(onChange), getProps);
  controller.hostConnected();
  await flushMicrotasks();
  return { controller };
}

describe('Live control state', () => {
  it('shares the current view until the control changes', async () => {
    const { controller } = await mount();
    const before = controller.api;
    expect(controller.api).toBe(before);
    expect(before.state).toBe('off');

    controller.send({ type: 'TOGGLE' });
    await flushMicrotasks();
    expect(controller.api).not.toBe(before);
    expect(controller.api.state).toBe('on');
  });

  it('refreshes options without replaying previous renders or resetting the selection', async () => {
    let reads = 0;
    let options: ToggleSchema['props'] = {};
    const changes: (boolean | undefined)[] = [];
    const { controller } = await mount(
      () => {
        reads++;
        return options;
      },
      (value) => changes.push(value),
    );
    controller.send({ type: 'TOGGLE' });
    await flushMicrotasks();

    const render = () => {
      reads = 0;
      controller.hostUpdate();
      const view = controller.api;
      controller.hostUpdated();
      return { view, reads };
    };
    const first = render();
    for (let i = 0; i < 200; i++) render();
    expect(render().reads).toBeLessThanOrEqual(first.reads);

    options = { disabled: true };
    expect(render().view).toEqual({ state: 'on', disabled: true });
    expect(render().view).toEqual({ state: 'on', disabled: true });
    options = {};
    expect(render().view).toEqual({ state: 'on', disabled: undefined });
    expect(changes).toEqual([true, undefined]);
  });

  it('drops the old view on disconnect and starts a fresh machine when reattached', async () => {
    const { controller } = await mount();
    controller.send({ type: 'TOGGLE' });
    await flushMicrotasks();
    expect(controller.api.state).toBe('on');
    controller.hostDisconnected();
    expect(() => controller.api).toThrow(/machine not started/);
    controller.hostConnected();
    await flushMicrotasks();
    expect(controller.api.state).toBe('off');
  });
});

describe('ZagController DOM bindings', () => {
  it('retains one cleanup per live node, removes stale state and releases detached listeners', async () => {
    class BoundNode extends EventTarget {
      readonly tagName = 'BUTTON';
      isConnected = true;
      readonly attributes = new Map<string, string>();
      setAttribute(name: string, value: unknown): void {
        this.attributes.set(name, String(value));
      }
      removeAttribute(name: string): void {
        this.attributes.delete(name);
      }
      toggleAttribute(name: string, value: boolean): void {
        if (value) this.attributes.set(name, '');
        else this.attributes.delete(name);
      }
    }
    const { controller } = await mount();
    const node = new BoundNode();
    let clicks = 0;
    for (let render = 0; render < 100; render++) {
      controller.spread(node as unknown as Element, {
        'data-selected': render < 99 ? '' : undefined,
        onclick: () => clicks++,
      });
      controller.hostUpdated();
    }
    node.dispatchEvent(new Event('click'));
    expect(clicks).toBe(1);
    expect(node.attributes.has('data-selected')).toBe(false);
    const bindings = (controller as unknown as { spreadCleanups: Map<Element, () => void> })
      .spreadCleanups;
    expect(bindings.size).toBe(1);
    node.isConnected = false;
    controller.hostUpdated();
    expect(bindings.size).toBe(0);
    node.dispatchEvent(new Event('click'));
    expect(clicks).toBe(1);
    controller.hostDisconnected();
  });
});
