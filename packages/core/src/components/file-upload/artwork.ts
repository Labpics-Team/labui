import { shadowProfile } from '@labpics/ui-shadow';
import { fileUploadProfile } from '@labpics/ui-tokens';

const p = fileUploadProfile.illustration;
const role = (name: string) => `var(--lab-${name})`;
type SvgTag =
  | 'svg'
  | 'g'
  | 'defs'
  | 'path'
  | 'rect'
  | 'filter'
  | 'feGaussianBlur'
  | 'feOffset'
  | 'feFlood'
  | 'feComposite'
  | 'feMerge'
  | 'feMergeNode'
  | 'linearGradient'
  | 'stop';
export interface FileArtworkNode {
  tag: SvgTag;
  attributes: Readonly<Record<string, string | number>>;
  children: readonly FileArtworkNode[];
}
const node = (
  tag: SvgTag,
  attributes: FileArtworkNode['attributes'] = {},
  children: readonly FileArtworkNode[] = [],
): FileArtworkNode => ({ tag, attributes, children });
const shadowColor =
  'color-mix(in srgb,var(--lab-shadow-color),var(--lab-surface-shadow-tint,var(--lab-shadow-color)) calc(var(--lab-shadow-tint-strength) * 100%))';

/** An inert, typed vector tree shared by Lit and React. All geometry is profile-owned. */
export function fileArtworkTree(prefix: string): FileArtworkNode {
  const id = prefix.replace(/[^a-zA-Z0-9_-]/g, '_');
  const levels = [...new Set([p.restBackShadow, p.restFrontShadow, p.hoverShadow, p.dragShadow])];
  const filters = levels.map((level) => {
    const layers = shadowProfile.levels[level];
    if (!layers) throw new TypeError(`Unknown FileUpload shadow level: ${level}`);
    return node(
      'filter',
      { id: `${id}-${level}`, x: '-100%', y: '-100%', width: '300%', height: '300%' },
      [
        ...layers.flatMap((layer, index) => [
          node('feGaussianBlur', {
            in: 'SourceAlpha',
            stdDeviation: layer.blur / 2,
            result: `blur${index}`,
          }),
          node('feOffset', {
            in: `blur${index}`,
            dx: layer.x,
            dy: layer.y,
            result: `offset${index}`,
          }),
          node('feFlood', {
            floodColor: shadowColor,
            floodOpacity: `var(--lab-shadow-alpha-${layer.slot})`,
            result: `color${index}`,
          }),
          node('feComposite', {
            in: `color${index}`,
            in2: `offset${index}`,
            operator: 'in',
            result: `shadow${index}`,
          }),
        ]),
        node('feMerge', {}, [
          ...layers.map((_, index) => node('feMergeNode', { in: `shadow${index}` })),
          node('feMergeNode', { in: 'SourceGraphic' }),
        ]),
      ],
    );
  });
  const fold = p.fold.gradient;
  const gradient = node(
    'linearGradient',
    {
      id: `${id}-fold`,
      x1: fold.x1,
      y1: fold.y1,
      x2: fold.x2,
      y2: fold.y2,
      gradientUnits: 'userSpaceOnUse',
    },
    [
      node('stop', { offset: fold.stop, stopColor: role(p.paperRole) }),
      node('stop', { offset: 1, stopColor: role(p.foldRole) }),
    ],
  );
  const groups = Object.entries(p.layouts).map(([state, papers]) => {
    const ratio = state === 'drag' ? p.width / p.dragWidth : 1;
    return node(
      'g',
      { className: 'lab-file-art-state', 'data-art-state': state },
      Object.entries(papers).map(([name, paper]) => {
        const front = name === 'front';
        const shadow =
          state === 'drag'
            ? p.dragShadow
            : state === 'hover'
              ? p.hoverShadow
              : front
                ? p.restFrontShadow
                : p.restBackShadow;
        const transform = `translate(${paper.x * ratio} ${paper.y * ratio}) rotate(${paper.rotation}) scale(${paper.scale * ratio})`;
        return node('g', { transform }, [
          node(
            'g',
            {
              fill: role(p.paperRole),
              stroke: role(fileUploadProfile.roles.border),
              strokeWidth: front ? p.frontStroke : p.backStroke,
              filter: `url(#${id}-${shadow})`,
            },
            [
              front
                ? node('path', { d: p.body.data })
                : node('rect', { width: p.body.width, height: p.body.height, rx: p.backRadius }),
            ],
          ),
          node('path', {
            d: p.lines.data,
            transform: `translate(${p.lines.x} ${p.lines.y})`,
            fill: role(p.linesRole),
            opacity: p.lineOpacity,
          }),
          ...(front
            ? [
                node('path', {
                  d: p.fold.data,
                  transform: `translate(${p.fold.x} ${p.fold.y})`,
                  fill: `url(#${id}-fold)`,
                }),
              ]
            : []),
        ]);
      }),
    );
  });
  return node(
    'svg',
    {
      className: 'lab-file-art',
      viewBox: `0 0 ${p.width} ${p.height}`,
      'aria-hidden': 'true',
      focusable: 'false',
      xmlns: 'http://www.w3.org/2000/svg',
    },
    [node('defs', {}, [...filters, gradient]), ...groups],
  );
}
export function fileIconTree(): FileArtworkNode {
  const icon = fileUploadProfile.icon;
  return node(
    'svg',
    {
      className: 'lab-file-icon',
      viewBox: `0 0 ${icon.viewBox} ${icon.viewBox}`,
      'aria-hidden': 'true',
      focusable: 'false',
      xmlns: 'http://www.w3.org/2000/svg',
    },
    [node('path', { d: icon.data, fill: 'currentColor', fillRule: 'evenodd' })],
  );
}
const attributes: Readonly<Record<string, string>> = {
  className: 'class',
  strokeWidth: 'stroke-width',
  fillRule: 'fill-rule',
  stopColor: 'stop-color',
  floodColor: 'flood-color',
  floodOpacity: 'flood-opacity',
};
const escapeAttribute = (value: string | number) =>
  String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
function serialize(source: FileArtworkNode): string {
  return `<${source.tag}${Object.entries(source.attributes)
    .map(([name, value]) => ` ${attributes[name] ?? name}="${escapeAttribute(value)}"`)
    .join('')}>${source.children.map(serialize).join('')}</${source.tag}>`;
}
/** Lit receives only this escaped serialization of the source-owned tree. */
export const fileArtworkSvg = (prefix: string): string => serialize(fileArtworkTree(prefix));
export const fileIconSvg = (): string => serialize(fileIconTree());
export function fileDropBorderTree(): FileArtworkNode {
  return node(
    'svg',
    {
      className: 'lab-file-drop-border',
      'aria-hidden': 'true',
      focusable: 'false',
      xmlns: 'http://www.w3.org/2000/svg',
    },
    [node('rect')],
  );
}
export const fileDropBorderSvg = (): string => serialize(fileDropBorderTree());
