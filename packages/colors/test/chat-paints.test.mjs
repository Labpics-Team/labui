import { evaluateWcag22 } from '@labpics/colors';
import components from '@labpics/ui-tokens/components.json' with { type: 'json' };
import { beforeAll, describe, expect, it } from 'vitest';
import { initializeNodeColors } from '../engine.mjs';
import config from '../labui.config.json' with { type: 'json' };
import { themeProfile } from '../profile.mjs';
import { createThemeProgram } from '../program.mjs';

beforeAll(initializeNodeColors);
const chat = components.chatBubble;
const hex = (rgb) =>
  `#${rgb
    .slice(0, 3)
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
const composite = (foreground, background) =>
  foreground
    .slice(0, 3)
    .map((value, index) =>
      Math.round(value * foreground[3] + background[index] * (1 - foreground[3])),
    );

function expectContrast(foreground, background, minimum, context) {
  const criterion = minimum === 3 ? 'sc-1.4.11-ui-component-or-state' : 'sc-1.4.3-text-default';
  const assessment = evaluateWcag22(hex(foreground), hex(background), criterion);
  const bounds = [assessment.foregroundLuminanceQ55, assessment.backgroundLuminanceQ55].sort(
    (a, b) => (BigInt(a.lower) < BigInt(b.lower) ? -1 : 1),
  );
  const scale = BigInt(assessment.q55Scale);
  // Compare the public evaluator's conservative bounds, including a 3:1
  // meaningful icon and the 7:1 increased-contrast text requirement.
  const top = 20n * BigInt(bounds[1].lower) + scale;
  const bottom = 20n * BigInt(bounds[0].upper) + scale;
  const ratio = Number(top) / Number(bottom);
  expect(
    100n * top,
    `${context}: ${hex(foreground)} on ${hex(background)}, measured ${ratio}:1, minimum ${minimum}:1`,
  ).toBeGreaterThanOrEqual(BigInt(minimum * 100) * bottom);
}

describe('Chat authored colors and readable labels', () => {
  for (const theme of ['light', 'dark']) {
    for (const mode of ['normal', 'more']) {
      it(`${theme}/${mode}: preserves readable delivery status on surfaces and arbitrary media`, () => {
        const profile = themeProfile(theme, mode);
        const { roles } = chat.status;
        expect(profile.resolve(roles.overlaySent)).not.toEqual(profile.resolve(roles.overlay));
        for (const background of [chat.roles.incoming, chat.roles.outgoing]) {
          const surface = profile.resolve(background);
          expectContrast(
            composite(profile.resolve(roles.time), surface),
            surface,
            mode === 'more' ? 7 : 4.5,
            `${theme}/${mode}/${background}/time`,
          );
          for (const name of ['sent', 'received'])
            expectContrast(
              composite(profile.resolve(chat.status.plainPaint[`${name}Role`]), surface),
              surface,
              3,
              `${theme}/${mode}/${background}/${name}`,
            );
        }
        // The dark translucent fill is monotone in every media channel. White
        // is its brightest possible backdrop, hence the limiting contrast;
        // black also verifies that the alpha is composed rather than ignored.
        for (const media of [
          [255, 255, 255],
          [0, 0, 0],
        ]) {
          const overlay = composite(profile.resolve(roles.overlayFill), media);
          expectContrast(
            composite(profile.resolve(roles.overlay), overlay),
            overlay,
            mode === 'more' ? 7 : 4.5,
            `${theme}/${mode}/${hex(media)}/overlay-time`,
          );
          expectContrast(
            composite(profile.resolve(roles.overlaySent), overlay),
            overlay,
            3,
            `${theme}/${mode}/${hex(media)}/overlay-sent`,
          );
        }
      });
      it(`${theme}/${mode}: keeps the selected delivery marks readable on both bubbles after an info edit`, () => {
        const profile = themeProfile(theme, mode);
        const program = createThemeProgram(theme, mode, { info: [16, 16, 18] });
        try {
          const outputs = program.update();
          for (const role of [chat.status.roles.sent, chat.status.roles.received]) {
            const [r, g, b, alpha = 1] = outputs[`--lab-${role}`].match(/[\d.]+/g).map(Number);
            for (const name of [chat.roles.incoming, chat.roles.outgoing]) {
              const ground = profile.resolve(name);
              expectContrast(
                composite([r, g, b, alpha], ground),
                ground,
                3,
                `${theme}/${mode}/${name}/${role}`,
              );
            }
          }
        } finally {
          program.dispose();
        }
      });
      it(`${theme}/${mode}: keeps all seven accents and readable text on both message surfaces`, () => {
        const profile = themeProfile(theme, mode);
        const program = createThemeProgram(theme, mode);
        let values;
        try {
          values = program.update();
        } finally {
          program.dispose();
        }
        expect(Object.keys(chat.colors)).toHaveLength(7);
        for (const { anchor, role, labelRole } of Object.values(chat.colors)) {
          const accent = profile.resolve(role);
          expect(accent).toEqual([
            ...(mode === 'more'
              ? config.anchors[anchor].increased[theme]
              : config.anchors[anchor][theme]),
            1,
          ]);
          const label = values[`--lab-${labelRole}`].match(/\d+/g).map(Number);
          for (const background of [chat.roles.incoming, chat.roles.outgoing]) {
            const surface = profile.resolve(background);
            const tint = accent
              .slice(0, 3)
              .map((value, index) =>
                Math.round(
                  value * chat.additional.tintOpacity +
                    surface[index] * (1 - chat.additional.tintOpacity),
                ),
              );
            for (const against of [surface, tint]) {
              const usage = mode === 'more' ? 'sc-1.4.6-text-default' : 'sc-1.4.3-text-default';
              const assessment = evaluateWcag22(hex(label), hex(against), usage);
              expect(
                assessment.decision,
                `${theme}/${mode}/${anchor}/${background}/${hex(against)}`,
              ).toBe('pass');
            }
          }
        }
      });
    }
  }
});
