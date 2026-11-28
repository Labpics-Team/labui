import { describe, expect, it } from 'vitest';
import {
  chatMediaAspectRatio,
  chatProgress,
  chatVideoAspectRatio,
  validateChatContent,
} from '../src/components/chat-bubble/contract.js';
import { html, renderToString } from '../src/ssr/index.js';
import '../src/components/chat-bubble/index.js';
describe('Chat media contract', () => {
  it('rejects ambiguous identities and unsupported quantity instead of silently dropping media', () => {
    const item = { id: 'clip', kind: 'video', alt: 'Clip' } as const;
    expect(() => validateChatContent([item, item])).toThrow(TypeError);
    expect(() => validateChatContent([{ ...item, id: '' }])).toThrow(TypeError);
    expect(() =>
      validateChatContent(Array.from({ length: 5 }, (_, n) => ({ ...item, id: String(n) }))),
    ).toThrow(RangeError);
    expect(() => validateChatContent([item], { id: 'clip', kind: 'file', title: 'File' })).toThrow(
      TypeError,
    );
    expect(() => validateChatContent([])).not.toThrow();
  });
  it('does not invent unknown progress and clamps finite values', () => {
    expect(chatProgress(Number.NaN)).toBeUndefined();
    expect(chatProgress(undefined)).toBeUndefined();
    expect(chatProgress(-10)).toBe(0);
    expect(chatProgress(120)).toBe(100);
  });
  it('accepts authored media ratios and rejects invalid values before rendering', () => {
    const item = { id: 'clip', kind: 'video', alt: 'Clip' } as const;
    expect(chatMediaAspectRatio(item)).toBe(1);
    for (const aspectRatio of [1, 3 / 4, 9 / 16, 1 / 2, 4 / 3, 16 / 9, 2, 3]) {
      expect(() => validateChatContent([{ ...item, aspectRatio }])).not.toThrow();
      expect(chatMediaAspectRatio({ ...item, aspectRatio })).toBe(aspectRatio);
    }
    for (const aspectRatio of [
      0,
      -1,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
    ]) {
      expect(() => validateChatContent([{ ...item, aspectRatio }])).toThrow(RangeError);
    }
    expect(chatVideoAspectRatio([{ ...item, aspectRatio: 3 }])).toBe(3);
  });
  it('renders authored Additional and media status in the first DSD response', () => {
    const source = renderToString(
      html`<lab-chat-bubble kind="content" color="mint" author="Автор" timestamp="12:30" delivery="delivered" .quote=${{ author: 'Коллега', text: 'Цитата', thumbnail: { src: '/thumb.png', alt: 'Эскиз' } }} .mediaItems=${[{ id: 'image', kind: 'image', alt: 'Изображение', aspectRatio: 16 / 9 }]}></lab-chat-bubble>`,
    );
    expect(source).toContain('data-color="mint"');
    expect(source).toContain('class="lab-chat-quote-thumbnail"');
    expect(source).toMatch(/<footer[^>]*data-chat-status-overlay/);
    expect(source).toContain('data-delivery="delivered"');
    expect(source).not.toMatch(/<article[^>]*data-tail/);
  });
  it('ships accepted controls, loading and progress in the first DSD response', () => {
    const source = renderToString(
      html`<lab-chat-bubble .mediaItems=${[{ id: 'clip', kind: 'video', alt: 'Clip', loading: true, progress: 50 }]} .attachment=${{ id: 'audio', kind: 'playback', title: 'Voice', playing: true }}></lab-chat-bubble>`,
    );
    expect(source).toContain('shadowrootmode="open"');
    expect(source).toContain('data-quantity="1"');
    expect(source).toMatch(/class="lab-chat-play"[^>]*disabled/);
    expect(source).toContain('aria-label="Приостановить: Voice"');
    expect(source).toMatch(/<progress[^>]*value="50"/);
    expect(source).not.toContain('<video');
  });
});
