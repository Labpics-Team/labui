import { describe, expect, it } from 'vitest';
import {
  calendarBoundsValid,
  calendarFormSelection,
  calendarMessages,
  calendarSelection,
  isCalendarDate,
} from '../src/components/calendar/contract.js';
import { html, renderToString } from '../src/ssr/index.js';
import '../src/components/calendar/index.js';
import '../src/components/date-picker/index.js';

describe('date-only selection contract', () => {
  it('validates actual days without accepting timestamps or Date coercion', () => {
    expect(isCalendarDate('2024-02-29')).toBe(true);
    for (const value of [
      '0000-12-31',
      '10000-01-01',
      '2025-02-29',
      '2025-04-31',
      '2025-13-01',
      '2025-05-15T00:00:00Z',
      '15/05/2025',
      '',
    ])
      expect(isCalendarDate(value)).toBe(false);
  });
  it('keeps empty selection empty and never clamps an invalid input to a new day', () => {
    expect(calendarSelection([], 'single', { min: '2025-05-10' })).toEqual([]);
    expect(calendarSelection(['2025-05-09'], 'single', { min: '2025-05-10' })).toEqual([]);
    expect(
      calendarSelection(['2025-05-10'], 'single', { min: '2025-05-10', max: '2025-05-10' }),
    ).toEqual(['2025-05-10']);
  });
  it('sorts a range and rejects a range crossing an unavailable day', () => {
    expect(calendarSelection(['2025-05-18', '2025-05-10'], 'range')).toEqual([
      '2025-05-10',
      '2025-05-18',
    ]);
    expect(
      calendarSelection(['2025-05-10', '2025-05-18'], 'range', {
        unavailableDates: ['2025-05-15'],
      }),
    ).toEqual([]);
  });
  it('submits the current draft or blocks, never falling back to an older date', () => {
    const messages = calendarMessages();
    const options = {
      selected: ['2025-05-15'],
      mode: 'single',
      bounds: {},
      controlled: false,
      readOnly: false,
      required: false,
      messages,
    } as const;
    expect(calendarFormSelection({ ...options, draft: ['2025-02-30'] })).toEqual({
      value: [],
      error: messages.invalid,
    });
    expect(calendarFormSelection({ ...options, draft: [' 2025-05-16 ', ''] })).toEqual({
      value: ['2025-05-16'],
      error: '',
    });
    expect(calendarFormSelection({ ...options, draft: [''] })).toEqual({ value: [], error: '' });
    expect(calendarFormSelection({ ...options, controlled: true, draft: ['2025-05-16'] })).toEqual({
      value: [],
      error: messages.confirm,
    });
    expect(
      calendarFormSelection({
        ...options,
        selected: ['2025-05-15', '2025-05-18'],
        mode: 'range',
        draft: ['2025-05-17', ''],
      }),
    ).toEqual({ value: [], error: messages.incomplete });
  });
  it('does not treat an unavailable accepted date as an optional empty field', () => {
    const messages = calendarMessages();
    const options = {
      selected: ['2025-05-15'],
      mode: 'single',
      bounds: { max: '2025-05-14' },
      controlled: true,
      readOnly: false,
      required: false,
      messages,
    } as const;
    expect(calendarFormSelection(options)).toEqual({ value: [], error: messages.invalid });
    expect(calendarFormSelection({ ...options, draft: [''] })).toEqual({
      value: [],
      error: messages.confirm,
    });
    expect(calendarFormSelection({ ...options, selected: [] })).toEqual({ value: [], error: '' });
    expect(calendarFormSelection({ ...options, readOnly: true })).toEqual({ value: [], error: '' });
  });
  it('fails closed for reversed or malformed bounds', () => {
    expect(calendarBoundsValid({ min: 'bad' })).toBe(false);
    expect(calendarBoundsValid({ min: '2025-05-18', max: '2025-05-10' })).toBe(false);
    expect(calendarSelection(['2025-05-15'], 'single', { min: 'bad' })).toEqual([]);
  });
});

describe('Calendar and DatePicker initial SSR', () => {
  it('ships six weeks, selection, full day names and one day in the tab order', () => {
    const out = renderToString(
      html`<lab-calendar .defaultValue=${['2025-05-15']} .indicators=${{ '2025-05-14': 2 }} default-focused-value="2025-05-15"></lab-calendar>`,
    );
    expect((out.match(/role="gridcell"/g) ?? []).length).toBe(42);
    expect(out).toMatch(/<td[^>]*aria-selected="true"[^>]*data-value="2025-05-15"/);
    const buttons = out.match(/<button\b[^>]+>/g) ?? [];
    const label = (date: string) =>
      buttons
        .find((button) => button.includes(`data-value="${date}"`))
        ?.match(/aria-label="([^"]+)"/)?.[1];
    expect(label('2025-05-15')).toBe('Thursday, May 15, 2025');
    expect(label('2025-05-14')).toBe('Wednesday, May 14, 2025, Events: 2');
    expect((out.match(/tabindex="0"/g) ?? []).length).toBe(1);
    expect(out).toContain('shadowrootmode="open"');
  });
  it('keeps navigation within the four-digit calendar-date contract', () => {
    const first = renderToString(
      html`<lab-calendar default-focused-value="0001-01-01"></lab-calendar>`,
    );
    const last = renderToString(
      html`<lab-calendar default-focused-value="9999-12-31"></lab-calendar>`,
    );
    expect(first).toMatch(/class="lab-calendar-nav lab-calendar-prev"[^>]*disabled/);
    expect(last).toMatch(/class="lab-calendar-nav lab-calendar-next"[^>]*disabled/);
  });
  it('renders controlled empty, unavailable days and navigation bounds before hydration', () => {
    const out = renderToString(html`<lab-calendar .value=${[]} .defaultValue=${['2025-05-15']}
      default-focused-value="2025-05-15" min="2025-05-10" max="2025-05-20" .unavailableDates=${['2025-05-15']}></lab-calendar>`);
    expect(out).not.toContain('aria-selected="true"');
    expect(out).toMatch(/<td[^>]*aria-disabled="true"[^>]*data-value="2025-05-15"/);
    expect((out.match(/class="lab-calendar-nav[^>]*disabled/g) ?? []).length).toBe(2);
  });
  it('renders the actual range and date input value on the server', () => {
    const out = renderToString(html`<lab-date-picker .value=${['2025-05-10', '2025-05-12']}
      selection-mode="range" label="Dates" default-focused-value="2025-05-10"></lab-date-picker>`);
    expect(out).toMatch(/<input[^>]*value="2025-05-10"/);
    expect(out).toMatch(/<input[^>]*value="2025-05-12"/);
    expect(out).toMatch(/<td[^>]*aria-selected="true"[^>]*data-value="2025-05-11"/);
    expect(out).toContain('aria-haspopup="dialog"');
  });
});
