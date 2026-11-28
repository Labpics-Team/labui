import { describe, expect, it } from 'vitest';
import { chatProgress, validateChatContent } from '../src/components/chat-bubble/contract.js';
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
