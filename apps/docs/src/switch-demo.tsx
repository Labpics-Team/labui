/*
 * Switch parity demo — the React half.
 *
 * Mounts the native-React <Switch> with the SAME specimens as the Lit
 * `<lab-switch>` markup in switch.html, so the Playwright suite can read both
 * renderers' computed styles (visual parity, ADR-0001) and drive each one's
 * machine behaviour (click / Space toggles, disabled blocks).
 *
 * It also registers the Lit element (side-effect import) and wires the theme
 * switcher, so the single page carries both renderers under one [data-theme].
 */
import '@labpics/ui-core/switch';
import { Switch } from '@labpics/ui-react/switch';
import { StrictMode, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { wireThemeSwitch } from './theme-switch.js';

wireThemeSwitch();

const mount = document.querySelector<HTMLElement>('#react-root');
if (!mount) throw new Error('Missing #react-root mount node in switch.html');

function ControlledSwitch() {
  const [value, setValue] = useState(false);
  const [savedAlerts, setSavedAlerts] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  return (
    <>
      <Switch checked={value} onCheckedChange={setValue}>
        Согласованное значение
      </Switch>
      <form ref={form} data-testid="react-controlled-form">
        <Switch
          name="alerts"
          value="yes"
          required
          checked={savedAlerts}
          onCheckedChange={(proposed) => {
            if (proposed && form.current?.hasAttribute('action')) form.current.requestSubmit();
          }}
        >
          Закреплённое значение
        </Switch>
        <button className="demo-action" type="button" onClick={() => setSavedAlerts(true)}>
          Загрузить сохранённое значение
        </button>
      </form>
    </>
  );
}

function ChangingDefaults() {
  const [initial, setInitial] = useState(true);
  return (
    <form data-testid="react-changing-default">
      <Switch name="alerts" value="yes" defaultChecked={initial}>
        Значение по умолчанию
      </Switch>
      <button className="demo-action" type="button" onClick={() => setInitial(false)}>
        Обновить исходное значение
      </button>
      <button className="demo-action" type="reset">
        Сбросить
      </button>
    </form>
  );
}

function ResetAndSave({ resetOnEdit = false }: { resetOnEdit?: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const [revision, setRevision] = useState(0);
  const [override, setOverride] = useState<boolean>();
  const reset = () => {
    const native = form.current;
    native?.reset();
    setRevision((value) => value + 1);
    native?.requestSubmit();
  };
  return (
    <form ref={form} data-testid={resetOnEdit ? 'react-reset-on-edit' : 'react-reset-and-render'}>
      <Switch
        name="alerts"
        value="yes"
        checked={override}
        onCheckedChange={resetOnEdit ? reset : () => flushSync(() => setRevision((v) => v + 1))}
      >
        Напоминания
      </Switch>
      <output aria-label="Версия настроек">{revision}</output>
      {!resetOnEdit && (
        <>
          <button className="demo-action" type="button" onClick={reset}>
            Сбросить и сохранить
          </button>
          <button className="demo-action" type="button" onClick={() => setOverride(true)}>
            Загрузить настройку
          </button>
          <button className="demo-action" type="button" onClick={() => setOverride(undefined)}>
            Вернуть локальную настройку
          </button>
        </>
      )}
      <button className="demo-action" type="submit">
        Сохранить
      </button>
    </form>
  );
}

// The Switch owns its public prop API (no arbitrary prop passthrough — a clean,
// composable surface, craft-frontend P1), so the test id rides on a wrapper. The
// spec targets the `[data-lab-switch]` label inside each wrapper.
createRoot(mount).render(
  <StrictMode>
    <span data-testid="react-accent-off">
      <Switch type="accent">Wi-Fi</Switch>
    </span>
    <span data-testid="react-accent-on">
      <Switch type="accent" defaultChecked>
        Wi-Fi
      </Switch>
    </span>
    <span data-testid="react-neutral-on">
      <Switch type="neutral" defaultChecked>
        Quiet
      </Switch>
    </span>
    <span data-testid="react-danger-on">
      <Switch type="danger" defaultChecked>
        Airplane
      </Switch>
    </span>
    <span data-testid="react-disabled">
      <Switch type="accent" disabled>
        Off
      </Switch>
    </span>
    <form data-testid="react-form">
      <Switch name="alerts" value="yes" aria-label="Уведомления" required defaultChecked>
        <span className="switch-caption">Включить уведомления</span>
      </Switch>
      <button className="demo-action" type="reset">
        Сбросить
      </button>
      <fieldset disabled>
        <Switch name="disabled" defaultChecked>
          Недоступно
        </Switch>
      </fieldset>
    </form>
    <div data-testid="react-controlled">
      <ControlledSwitch />
    </div>
    <ChangingDefaults />
    {new URLSearchParams(location.search).has('reset-on-edit') && (
      <>
        <ResetAndSave resetOnEdit />
        <ResetAndSave />
      </>
    )}
    <span data-testid="react-long">
      <Switch size="l" icon labelStart="Включить">
        Отправлять уведомления о завершении обработки фотографий автоматически
      </Switch>
    </span>
    <span data-testid="react-icon-only">
      <Switch type="accent" icon aria-label="Mute" />
    </span>
    <div data-testid="react-matrix">
      {(['s', 'm', 'l'] as const).flatMap((size) =>
        (['neutral', 'accent', 'danger'] as const).flatMap((type) =>
          [false, true].map((checked) => (
            <Switch
              key={`${size}-${type}-${checked}`}
              size={size}
              type={type}
              checked={checked}
              icon
              labelStart="Label"
            >
              Label
            </Switch>
          )),
        ),
      )}
    </div>
  </StrictMode>,
);
