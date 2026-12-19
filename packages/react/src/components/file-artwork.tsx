import {
  type FileArtworkNode,
  fileArtworkTree,
  fileDropBorderTree,
  fileIconTree,
} from '@labpics/ui-core/file-upload/contract';
import { createElement, useMemo } from 'react';

function render(node: FileArtworkNode, key: string): ReturnType<typeof createElement> {
  return createElement(
    node.tag,
    { ...node.attributes, key },
    ...node.children.map((child, index) => render(child, `${key}/${index}`)),
  );
}
export function FileArtwork({ id }: { id: string }) {
  return useMemo(() => render(fileArtworkTree(id), 'artwork'), [id]);
}
const glyph = render(fileIconTree(), 'glyph');
const border = render(fileDropBorderTree(), 'border');
export function FileDropBorder() {
  return border;
}
export function FileGlyph() {
  return glyph;
}
