import authored from './components.json' with { type: 'json' };
import { resolveTextStyles } from './resolve-text-styles.mjs';

const components = resolveTextStyles(authored);
const { avatar, segmented, tabs } = components;
const { rounded, regular, sharp } = segmented.shapes;

function innerRadius(outer: number, inset: number) {
  return Math.max(0, outer - inset);
}

// The portrait is one drawing, scaled from the 32px master.
function avatarSize(diameter: number) {
  const scale = diameter / 32;
  return {
    diameter,
    fontSize: 14 * scale,
    lineHeight: 12 * scale,
    statusSize: 8 * scale,
    statusGap: 2 * scale,
  };
}

export default {
  ...components,
  avatar: {
    ...avatar,
    sizes: {
      s: avatarSize(avatar.sizes.s),
      m: avatarSize(avatar.sizes.m),
      l: avatarSize(avatar.sizes.l),
    },
  },
  tabs: {
    ...tabs,
    list: { ...tabs.list, controlRadius: innerRadius(tabs.list.radius, tabs.list.padding) },
  },
  segmented: {
    ...segmented,
    shapes: {
      rounded: { ...rounded, controlRadius: rounded.trackRadius },
      regular: { ...regular, controlRadius: innerRadius(regular.trackRadius, segmented.padding) },
      sharp,
    },
  },
};
