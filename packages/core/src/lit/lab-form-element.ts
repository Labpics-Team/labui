import type { PropertyDeclarations } from 'lit';
import { LabElement } from './lab-element.js';

/** The browser owns form association, disabled fieldsets and cancelled resets.
 * Each field projects its accepted value/validity and restores its own state.
 * No document listeners or hidden light-DOM mirrors are needed.
 */
export abstract class LabFormElement extends LabElement {
  static formAssociated = true;
  static override properties: PropertyDeclarations = {
    disabledByForm: { state: true },
  };

  protected declare disabledByForm: boolean;
  protected readonly internals?: ElementInternals;
  protected restoringForm = false;

  constructor() {
    super();
    this.disabledByForm = false;
    if (typeof ElementInternals !== 'undefined') this.internals = this.attachInternals();
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }
  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }
  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }
  checkValidity(): boolean {
    return this.internals?.checkValidity() ?? true;
  }
  reportValidity(): boolean {
    return this.internals?.reportValidity() ?? true;
  }
  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
  }
  formResetCallback(): void {
    this.restoreForm(undefined);
  }
  formStateRestoreCallback(state: string | File | FormData): void {
    if (typeof state === 'string') this.restoreForm(state);
  }

  private restoreForm(state: string | undefined): void {
    this.restoringForm = true;
    try {
      this.restoreFormState(state);
    } finally {
      // VanillaMachine sends on a microtask. Keep restoration silent until that
      // transition has applied, then project its accepted state back to the form.
      queueMicrotask(() => {
        this.restoringForm = false;
        this.requestUpdate();
      });
    }
  }

  /** Undefined is reset; a string is the state last passed to setFormValue. */
  protected abstract restoreFormState(state: string | undefined): void;

  protected syncNativeValidity(
    input: HTMLInputElement,
    error: string,
    anchor: HTMLElement = input,
  ): void {
    input.setCustomValidity(error);
    if (!input.willValidate) this.internals?.setValidity({});
    else this.internals?.setValidity(input.validity, input.validationMessage, anchor);
  }
}
