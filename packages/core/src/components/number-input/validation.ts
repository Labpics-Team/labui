/** NumberInput uses a text input for formatted editing; HTML cannot enforce its
 * numeric bounds. This shared rule projects them into native form validation.
 */
export function numberInputValidationMessage(
  value: string,
  valueAsNumber: number,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
): string {
  if (value === '') return '';
  if (!Number.isFinite(valueAsNumber)) return 'Enter a number.';
  if (valueAsNumber < min) return `Value must be at least ${min}.`;
  if (valueAsNumber > max) return `Value must be at most ${max}.`;
  return '';
}

interface DecimalDraftSyntax {
  pattern: string;
  parse(draft: string): number;
  localized: boolean;
}

const decimalDrafts = new Map<string, DecimalDraftSyntax>();
const escapePattern = (symbol: string): string => symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function decimalDraftSyntax(locale = 'en-US'): DecimalDraftSyntax {
  const cached = decimalDrafts.get(locale);
  if (cached) return cached;

  const formatter = new Intl.NumberFormat(locale);
  const parts = formatter.formatToParts(-123456789012345.5);
  const symbol = (type: Intl.NumberFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value;
  const decimal = symbol('decimal') ?? '.';
  const group = symbol('group');
  const minus = symbol('minusSign') ?? '-';
  const formattedMinus = parts
    .slice(
      0,
      parts.findIndex((part) => part.type === 'integer'),
    )
    .map((part) => part.value)
    .join('');
  const integerWidths = parts
    .filter((part) => part.type === 'integer')
    .map((part) => Array.from(part.value).length);
  const primary = integerWidths.at(-1) ?? 3;
  const secondary = integerWidths.at(-2) ?? primary;
  const digits = Array.from({ length: 10 }, (_, value) => formatter.format(value));
  const localizedDigits = digits.some((digit, index) => digit !== index.toString());
  const digit = localizedDigits ? `(?:[0-9]|${digits.map(escapePattern).join('|')})` : '[0-9]';
  const mark = escapePattern(decimal);
  const separator = group && (/^\s$/u.test(group) ? '[ \\u00a0\\u202f]' : escapePattern(group));
  const grouped =
    separator &&
    `${digit}{1,${secondary}}(?:${separator}${digit}{${secondary}})*${separator}${digit}{${primary}}`;
  const integer = grouped ? `(?:${digit}+|${grouped})` : `${digit}+`;
  const minusSigns = minus === '-' ? '-' : `-|${escapePattern(minus)}`;
  const typedSign = `(?:\\+|${minusSigns})?`;
  // Intl may attach a bidi literal to the sign. Accept it only where Intl wrote it.
  const sign =
    formattedMinus && formattedMinus !== minus
      ? `(?:\\+|${minusSigns}|${escapePattern(formattedMinus)})?`
      : typedSign;
  const pattern = `\\s*${sign}(?:${integer}(?:${mark}${digit}*)?|${mark}${digit}+)(?:[eE]${typedSign}${digit}+)?\\s*`;
  const complete = new RegExp(`^${pattern}$`, 'u');
  const groups = separator ? new RegExp(separator, 'gu') : undefined;

  const syntax = {
    pattern,
    localized: decimal !== '.' || formattedMinus !== '-' || localizedDigits,
    parse(draft: string): number {
      // Grouping is valid only between complete integer groups, never in the fraction.
      if (!complete.test(draft)) return Number.NaN;
      let normalized = draft.trim();
      if (formattedMinus && formattedMinus !== minus && normalized.startsWith(formattedMinus))
        normalized = `-${normalized.slice(formattedMinus.length)}`;
      if (groups) normalized = normalized.replace(groups, '');
      if (decimal !== '.') normalized = normalized.replace(decimal, '.');
      if (minus !== '-') normalized = normalized.replaceAll(minus, '-');
      if (localizedDigits)
        for (const [value, numeral] of digits.entries())
          normalized = normalized.replaceAll(numeral, value.toString());
      const parsed = Number(normalized);
      return Number.isFinite(parsed) ? parsed : Number.NaN;
    },
  };
  decimalDrafts.set(locale, syntax);
  return syntax;
}
