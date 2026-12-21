import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
import '@labpics/ui-core/checkbox';
import '@labpics/ui-core/radio-group';
import '@labpics/ui-core/choicebox';
import '@labpics/ui-core/segmented-control';
import '@labpics/ui-core/selection-controls.css';
import '@labpics/ui-core/theme.css';
import '@labpics/ui-tokens/tokens.css';
import '@labpics/fonts/fonts.css';
import '../theme-switch.js';
import { Checkbox } from '@labpics/ui-react/checkbox';
import { Choicebox } from '@labpics/ui-react/choicebox';
import { Radio, RadioGroup } from '@labpics/ui-react/radio-group';
import { SegmentedControl } from '@labpics/ui-react/segmented-control';
import { StrictMode, createElement, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@labpics/ui-colors/contract.css';

function saveSelection(name: string): void {
  const form = document.forms.namedItem(name);
  if (!form?.hasAttribute('action')) return;
  if (form.hasAttribute('data-reset-selection')) form.reset();
  form.requestSubmit();
}

function ManagedTerms() {
  const name = 'managed-terms';
  const [accepted, setAccepted] = useState(false);
  const [approval, setApproval] = useState(false);
  return (
    <form name={name} data-testid="react-managed-terms">
      <Checkbox
        name="check"
        value="yes"
        required
        checked={accepted}
        onCheckedChange={(next) => {
          if (approval) flushSync(() => setAccepted(next === true));
          saveSelection(name);
        }}
      >
        Принять условия
      </Checkbox>
      <button type="button" onClick={() => setApproval(true)}>
        Разрешить изменение
      </button>
      <Choicebox
        label="Доставка"
        name="delivery"
        multiple
        required
        value={['regular']}
        items={[
          { value: 'regular', label: 'По будням' },
          { value: 'weekend', label: 'В выходные' },
        ]}
        onValueChange={(proposal) => {
          const form = document.forms.namedItem(name);
          if (form) form.dataset.proposal = proposal.join(',');
          saveSelection(name);
        }}
      />
    </form>
  );
}

const initialDeliveryItems = [{ value: 'west', label: 'Запад' }];
const availableDelivery = new URLSearchParams(location.search).has('deferred-delivery')
  ? fetch('/available-delivery').then(
      (response) => response.json() as Promise<typeof initialDeliveryItems>,
    )
  : undefined;

function DeferredDelivery({ example }: { example: 'saved' | 'chosen' }) {
  const [items, setItems] = useState(initialDeliveryItems);
  useEffect(() => {
    void availableDelivery?.then(setItems);
  }, []);
  return (
    <form
      data-testid={`react-deferred-${example}`}
      method="post"
      action={`/save-deferred-delivery?case=react-${example}`}
    >
      <RadioGroup label="Доставка" name="delivery" required defaultValue="north">
        {items.map((item) => (
          <Radio key={item.value} value={item.value}>
            {item.label}
          </Radio>
        ))}
      </RadioGroup>
      <label>
        Примечание
        <input name="note" />
      </label>
      <button type="submit">Сохранить доставку</button>
    </form>
  );
}

if (availableDelivery) {
  for (const example of ['saved', 'chosen']) {
    const form = document.createElement('form');
    form.dataset.testid = `lit-deferred-${example}`;
    form.method = 'post';
    form.action = `/save-deferred-delivery?case=lit-${example}`;
    form.innerHTML =
      '<lab-radio-group label="Доставка" name="delivery" required default-value="north"></lab-radio-group><label>Примечание<input name="note"></label><button>Сохранить доставку</button>';
    const group = form.querySelector('lab-radio-group');
    if (!group) throw new Error('Missing deferred RadioGroup');
    group.items = initialDeliveryItems;
    document.querySelector('#lit')?.append(form);
    void availableDelivery.then((items) => {
      group.items = items;
    });
  }
}

const contacts = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
];

function ContactPreferences({ renderer }: { renderer: 'react' | 'lit' }) {
  const [items, setItems] = useState(contacts);
  const [defaultValue, setDefaultValue] = useState(['email']);
  const [waiting, setWaiting] = useState<typeof contacts>();
  const timing = new URLSearchParams(location.search).get('refresh-contacts');
  const commitOnReset = timing === 'on-reset';
  const saveAfterReset = timing === 'after-reset';
  async function reload() {
    setItems([]);
    const response = await fetch(`/available-contacts?renderer=${renderer}`);
    const options = (await response.json()) as typeof contacts;
    if (commitOnReset || saveAfterReset) setWaiting(options);
    else setItems(options);
  }
  function showLoadedContacts() {
    if (waiting)
      flushSync(() => {
        setItems(waiting);
        setWaiting(undefined);
        if (saveAfterReset) setDefaultValue(['phone']);
      });
  }
  return (
    <form
      data-testid={`${renderer}-contact-preferences`}
      data-options-ready={waiting ? '' : undefined}
      onReset={commitOnReset ? showLoadedContacts : undefined}
      method="post"
      action={`/save-contacts?renderer=${renderer}`}
    >
      {renderer === 'react' ? (
        <Choicebox
          name="contact"
          label="Каналы связи"
          multiple
          required
          defaultValue={defaultValue}
          items={items}
        />
      ) : (
        createElement('lab-choicebox', {
          name: 'contact',
          label: 'Каналы связи',
          required: '',
          multiple: '',
          'default-value': '["email"]',
          items: JSON.stringify(items),
        })
      )}
      <button type="button" onClick={() => void reload()}>
        Обновить каналы
      </button>
      <label>
        Примечание
        <input name="note" />
      </label>
      <button type="reset">Сбросить каналы</button>
      <button type="submit">Сохранить каналы</button>
      {saveAfterReset && (
        <button
          type="button"
          onClick={(event) => {
            const form = event.currentTarget.form;
            if (!form) return;
            form.reset();
            showLoadedContacts();
            form.requestSubmit();
          }}
        >
          Сбросить и сохранить
        </button>
      )}
    </form>
  );
}

function ReportInterval({ managed = false }: { managed?: boolean }) {
  const name = managed ? 'report-managed' : 'report-local';
  const [available, setAvailable] = useState(managed);
  const [accepted, setAccepted] = useState('week');
  const [editable, setEditable] = useState(false);
  return (
    <form name={name} data-testid={name}>
      <SegmentedControl
        name="interval"
        label="Период отчёта"
        required
        value={managed ? accepted : undefined}
        defaultValue="day"
        items={[
          { value: 'day', label: 'День', disabled: available },
          { value: 'week', label: 'Неделя' },
          { value: 'month', label: 'Месяц', disabled: !available },
        ]}
        onValueChange={(next) => {
          if (managed && editable) flushSync(() => setAccepted(next));
          saveSelection(name);
        }}
      />
      <button type="button" onClick={() => setAvailable(true)}>
        Обновить доступность
      </button>
      {managed && (
        <button type="button" onClick={() => setEditable(true)}>
          Разрешить изменение
        </button>
      )}
    </form>
  );
}

const node = document.getElementById('react');
if (!node) throw new Error('Missing React fixture');
createRoot(node).render(
  <StrictMode>
    <form name="react-selection" data-testid="react-form">
      <Checkbox
        name="check"
        value="yes"
        required
        defaultChecked
        onCheckedChange={() => saveSelection('react-selection')}
      >
        Условия
      </Checkbox>
      <Checkbox name="mixed" defaultChecked="indeterminate">
        Часть
      </Checkbox>
      <RadioGroup label="Доставка" name="radio" required defaultValue="a">
        <Radio value="a">Обычная</Radio>
        <Radio value="b" disabled>
          Недоступная
        </Radio>
        <Radio value="c">Срочная</Radio>
      </RadioGroup>
      <Choicebox
        label="План"
        name="single"
        required
        defaultValue={['a']}
        items={[
          { value: 'a', label: 'Личный' },
          { value: 'b', label: 'Командный' },
        ]}
      />
      <Choicebox
        label="Дополнения"
        name="multi"
        required
        multiple
        defaultValue={['a']}
        onValueChange={() => saveSelection('react-selection')}
        items={[
          { value: 'a', label: 'История' },
          { value: 'b', label: 'Архив' },
        ]}
      />
      <fieldset disabled>
        <Checkbox name="blocked" checked>
          Недоступно
        </Checkbox>
        <RadioGroup label="Дополнительная доставка" name="delivery-option" defaultValue="later">
          <Radio value="later">Позже</Radio>
          <Radio value="today">Сегодня</Radio>
        </RadioGroup>
      </fieldset>
      <button type="reset">Сбросить</button>
    </form>
    <form
      name="partial-delivery"
      data-testid="react-partial-delivery"
      onSubmit={(event) => {
        if (!event.currentTarget.hasAttribute('action')) event.preventDefault();
      }}
    >
      <RadioGroup
        label="Способ получения"
        name="delivery"
        required
        defaultValue="pickup"
        onValueChange={() => saveSelection('partial-delivery')}
      >
        <fieldset disabled>
          <Radio value="pickup">Самовывоз</Radio>
        </fieldset>
        <Radio value="courier">Курьер</Radio>
      </RadioGroup>
      <button type="submit">Применить способ получения</button>
    </form>
    <div data-testid="react-controlled">
      <Checkbox checked>Закреплённый</Checkbox>
    </div>
    <form name="controlled-delivery" data-testid="react-controlled-radio">
      <RadioGroup name="radio" value="a" onValueChange={() => saveSelection('controlled-delivery')}>
        <Radio value="a">Первый</Radio>
        <Radio value="b">Второй</Radio>
      </RadioGroup>
    </form>
    <ManagedTerms />
    {new URLSearchParams(location.search).has('refresh-contacts') && (
      <>
        <ContactPreferences renderer="react" />
        <ContactPreferences renderer="lit" />
      </>
    )}
    {availableDelivery && (
      <>
        <DeferredDelivery example="saved" />
        <DeferredDelivery example="chosen" />
      </>
    )}
    {new URLSearchParams(location.search).has('report') && (
      <>
        <ReportInterval />
        <ReportInterval managed />
      </>
    )}
    <div className="long" data-testid="react-long">
      <Checkbox size="l" labelStart="Включить">
        Отправлять уведомления о завершении обработки фотографий автоматически
      </Checkbox>
    </div>
    <div className="long" data-testid="react-rich">
      <Choicebox
        layout="row"
        defaultValue={['a']}
        items={[
          {
            value: 'a',
            label: <strong>Совместная обработка изображений</strong>,
            description: 'Доступ участников рабочего пространства к исходным материалам',
            icon: (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13 1 4 14h7l-1 9 10-14h-7z" />
              </svg>
            ),
          },
        ]}
      />
    </div>
  </StrictMode>,
);
const hydrated = document.getElementById('react-hydrate');
if (hydrated)
  hydrateRoot(
    hydrated,
    <Checkbox name="ssr" defaultChecked>
      Серверный выбор
    </Checkbox>,
  );
const matrix = document.getElementById('matrix');
for (const kind of ['checkbox', 'radio-group'] as const)
  for (const type of ['accent', 'neutral'])
    for (const size of ['tiny', 's', 'm', 'l']) {
      const cell = document.createElement('div');
      const element = document.createElement(`lab-${kind}`);
      element.setAttribute('type', type);
      element.setAttribute('size', size);
      if (kind === 'checkbox') {
        element.setAttribute('checked', '');
        element.innerHTML = '<span slot="label-start">Label</span>Label';
      } else {
        element.setAttribute('value', 'on');
        element.setAttribute('items', JSON.stringify([{ value: 'on', label: 'Label' }]));
      }
      cell.dataset.specimen = `${kind}-${type}-${size}`;
      cell.append(element);
      matrix?.append(cell);
    }
