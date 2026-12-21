import { expect, test } from 'vitest';
import { decimalDraftSyntax } from '../src/components/number-input/validation.js';

test.each(['ar-EG', 'fa-IR'])(
  'the decimal editor can read its own negative format in %s',
  (locale) => {
    const format = new Intl.NumberFormat(locale, {
      useGrouping: false,
      maximumSignificantDigits: 21,
    });
    const syntax = decimalDraftSyntax(locale);
    const output = format.format(-1.5);
    expect(syntax.parse(output)).toBe(-1.5);
    expect(new RegExp(`^(?:${syntax.pattern})$`, 'v').test(output)).toBe(true);

    const literal = format.formatToParts(-1.5).find((part) => part.type === 'literal')?.value;
    if (literal) expect(syntax.parse(`1${literal}5`)).toBeNaN();
  },
);
