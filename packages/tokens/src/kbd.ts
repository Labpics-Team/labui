import components from './components.js';
import authored from './components.json' with { type: 'json' };
import { type TextStyleRole, textStyle } from './generated/tokens.js';

type KbdTextStyles = {
  [Size in keyof typeof components.kbd.sizes]: (typeof textStyle)[TextStyleRole];
};

const textStyles = Object.fromEntries(
  Object.entries(authored.kbd.sizes).map(([size, metrics]) => [
    size,
    textStyle[metrics.$textStyle as TextStyleRole],
  ]),
) as KbdTextStyles;

export const kbdProfile = { ...components.kbd, textStyles };
