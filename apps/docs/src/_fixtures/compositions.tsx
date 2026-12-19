import '@labpics/ui-core/alert';
import '@labpics/ui-core/timeline';
import '@labpics/ui-core/chat-bubble';
import '@labpics/ui-core/drag-button';
import '@labpics/ui-core/charts';
import '@labpics/ui-core/button';
import '@labpics/ui-core/input';
import '../foundation.css';
import type { LabDragButtonState, LabTimelineItem } from '@labpics/ui-core';
import { Alert } from '@labpics/ui-react/alert';
import { Button } from '@labpics/ui-react/button';
import { Charts } from '@labpics/ui-react/charts';
import { ChatBubble } from '@labpics/ui-react/chat-bubble';
import { DragButton } from '@labpics/ui-react/drag-button';
import { Timeline } from '@labpics/ui-react/timeline';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { chartExamples } from '../components/charts.examples.js';

const items: LabTimelineItem[] = [
  {
    key: 'brief',
    title: 'Задача согласована',
    description: 'Цель и результат определены.',
    status: 'complete',
  },
  {
    key: 'work',
    title: 'В работе',
    description: 'Проверяем решение на реальных сценариях.',
    status: 'current',
  },
  { key: 'delivery', title: 'Доставка', description: 'Публикуем проверенный результат.' },
];
const litRoot = document.querySelector('#lit');
if (!litRoot) throw new Error('Missing Lit fixture root');
const root = litRoot;
function block(title: string) {
  const section = document.createElement('div');
  section.className = 'case';
  const heading = document.createElement('h3');
  heading.textContent = title;
  section.append(heading);
  root.append(section);
  return section;
}
const alert = document.createElement('lab-alert');
Object.assign(alert, {
  heading: 'Изменения сохранены',
  description: 'Можно продолжать работу.',
  dismissible: true,
  stackCount: 3,
});
block('Уведомление').append(alert);
for (const orientation of ['vertical', 'horizontal'] as const) {
  const timeline = document.createElement('lab-timeline');
  timeline.items = items;
  timeline.orientation = orientation;
  block(`Timeline · ${orientation}`).append(timeline);
}
for (const direction of ['incoming', 'outgoing'] as const) {
  const chat = document.createElement('lab-chat-bubble');
  Object.assign(chat, {
    author: 'Анна',
    text: 'Проверила новый вариант. Можно отправлять.',
    timestamp: '18:45',
    direction,
    delivery: direction === 'outgoing' ? 'read' : '',
  });
  block(`Сообщение · ${direction}`).append(chat);
}
const dragArea = block('Подтверждение');
dragArea.innerHTML +=
  '<label><input type="checkbox" data-accept checked>Принимать подтверждение</label><label><input type="checkbox" data-disable>Отключить</label>';
const drag = document.createElement('lab-drag-button');
drag.label = 'Отправить';
const count = document.createElement('output');
count.dataset.testid = 'confirm-count';
count.textContent = '0';
const reset = document.createElement('lab-button');
reset.type = 'neutral';
reset.kind = 'border';
reset.textContent = 'Сначала';
reset.onclick = () => {
  drag.state = 'idle';
  count.textContent = '0';
};
drag.addEventListener('confirm', () => {
  count.textContent = String(Number(count.textContent) + 1);
  if (dragArea.querySelector<HTMLInputElement>('[data-accept]')?.checked) drag.state = 'success';
});
dragArea.querySelector('[data-disable]')?.addEventListener('change', (event) => {
  drag.disabled = (event.target as HTMLInputElement).checked;
});
dragArea.append(drag, count, reset);
const charts = document.createElement('div');
charts.className = 'charts';
root.append(charts);
for (const [kind, data] of Object.entries(chartExamples)) {
  const section = document.createElement('div');
  section.className = 'chart-case';
  section.dataset.kind = kind;
  const title = document.createElement('h3');
  title.textContent = kind;
  const chart = document.createElement('lab-charts');
  chart.data = data;
  chart.label = `Пример ${kind}`;
  chart.locale = 'ru-RU';
  if (kind === 'ring') {
    chart.centerLabel = 'Цель';
    chart.centerValue = '100%';
  }
  section.append(title, chart);
  charts.append(section);
}
function ReactExamples() {
  const [state, setState] = useState<LabDragButtonState>('idle');
  const [count, setCount] = useState(0);
  const [accept, setAccept] = useState(true);
  const [disabled, setDisabled] = useState(false);
  return (
    <>
      <h2>React</h2>
      <div className="case">
        <h3>Уведомление</h3>
        <Alert
          heading="Изменения сохранены"
          description="Можно продолжать работу."
          dismissible
          stackCount={3}
        />
      </div>
      {(['vertical', 'horizontal'] as const).map((orientation) => (
        <div className="case" key={orientation}>
          <h3>Timeline · {orientation}</h3>
          <Timeline items={items} orientation={orientation} />
        </div>
      ))}
      {(['incoming', 'outgoing'] as const).map((direction) => (
        <div className="case" key={direction}>
          <h3>Сообщение · {direction}</h3>
          <ChatBubble
            author="Анна"
            text="Проверила новый вариант. Можно отправлять."
            timestamp="18:45"
            direction={direction}
            delivery={direction === 'outgoing' ? 'read' : undefined}
          />
        </div>
      ))}
      <div className="case">
        <h3>Подтверждение</h3>
        <label>
          <input
            type="checkbox"
            checked={accept}
            onChange={(event) => setAccept(event.currentTarget.checked)}
          />
          Принимать подтверждение
        </label>
        <label>
          <input
            type="checkbox"
            checked={disabled}
            onChange={(event) => setDisabled(event.currentTarget.checked)}
          />
          Отключить
        </label>
        <DragButton
          label="Отправить"
          state={state}
          disabled={disabled}
          onConfirm={() => {
            setCount((value) => value + 1);
            if (accept) setState('success');
          }}
        />
        <output data-testid="confirm-count">{count}</output>
        <Button
          type="neutral"
          kind="border"
          onClick={() => {
            setState('idle');
            setCount(0);
          }}
        >
          Сначала
        </Button>
      </div>
      <div className="charts">
        {Object.entries(chartExamples).map(([kind, data]) => (
          <div className="chart-case" data-kind={kind} key={kind}>
            <h3>{kind}</h3>
            <Charts
              data={data}
              label={`Пример ${kind}`}
              locale="ru-RU"
              centerLabel={kind === 'ring' ? 'Цель' : undefined}
              centerValue={kind === 'ring' ? '100%' : undefined}
            />
          </div>
        ))}
      </div>
    </>
  );
}
const reactRoot = document.querySelector('#react');
if (!reactRoot) throw new Error('Missing React fixture root');
createRoot(reactRoot).render(
  <StrictMode>
    <ReactExamples />
  </StrictMode>,
);
