import { chatBubbleProfile } from '@labpics/ui-tokens';
export type LabChatDirection = 'incoming' | 'outgoing';
/** The content is composed from real controls; the bubble owns no media/network runtime. */
export type LabChatContentKind = 'text' | 'contented-text' | 'content' | 'file' | 'voice' | 'link';
export type LabChatDelivery = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
export type LabChatBubbleColor = keyof typeof chatBubbleProfile.colors;
export const chatBubbleDefaultColor = chatBubbleProfile.defaultColor as LabChatBubbleColor;
export function chatBubbleColor(value: string): LabChatBubbleColor {
  return Object.hasOwn(chatBubbleProfile.colors, value)
    ? (value as LabChatBubbleColor)
    : chatBubbleDefaultColor;
}
export interface LabChatQuote {
  readonly author: string;
  readonly text: string;
  /** The application supplies the thumbnail. Empty alt marks a decorative repeat. */
  readonly thumbnail?: { readonly src: string; readonly alt: string };
}
/** The application supplies a poster and accepted playback state; no decoder is created. */
export interface LabChatMediaItem {
  readonly id: string;
  readonly kind: 'image' | 'video';
  readonly alt: string;
  readonly posterSrc?: string;
  /** Width / height. Omission keeps the authored square; must be finite and positive. */
  readonly aspectRatio?: number;
  readonly playing?: boolean;
  readonly loading?: boolean;
  readonly duration?: string;
  readonly elapsed?: string;
  readonly sizeLabel?: string;
  /** Accepted progress, in percent. Omit it when progress is unknown. */
  readonly progress?: number;
}
export type LabChatAttachmentKind = 'playback' | 'document' | 'video' | 'file' | 'image';
export interface LabChatAttachment {
  readonly id: string;
  readonly kind: LabChatAttachmentKind;
  readonly title: string;
  readonly description?: string;
  readonly playing?: boolean;
  readonly progress?: number;
}
export interface LabChatMediaAction {
  readonly id: string;
  readonly action: 'play' | 'pause' | 'download' | 'open';
}
/** Shared labels can be replaced per message without coupling actions to visible text. */
export interface LabChatMediaLabels {
  readonly play: string;
  readonly pause: string;
  readonly download: string;
  readonly open: string;
  readonly loading: string;
  readonly progress: string;
}
export const chatMediaLabels: LabChatMediaLabels = {
  play: 'Воспроизвести',
  pause: 'Приостановить',
  download: 'Загрузить',
  open: 'Открыть',
  loading: 'Загрузка',
  progress: 'Прогресс',
};
export function chatProgress(value: number | undefined): number | undefined {
  return value === undefined || !Number.isFinite(value)
    ? undefined
    : Math.max(0, Math.min(100, value));
}
export function chatMediaAspectRatio(item: LabChatMediaItem): number {
  const ratio = item.aspectRatio ?? chatBubbleProfile.parts.placeholder.defaultAspectRatio;
  if (!Number.isFinite(ratio) || ratio <= 0)
    throw new RangeError('ChatBubble media aspectRatio must be finite and positive.');
  return ratio;
}
/** Reserve control space in wide videos; the row scrolls instead of shrinking controls. */
export function chatVideoAspectRatio(items: readonly LabChatMediaItem[]): number {
  return items.reduce(
    (ratio, item) => (item.kind === 'video' ? Math.max(ratio, chatMediaAspectRatio(item)) : ratio),
    1,
  );
}
/** Quantity is derived, never synchronized with a second count or silently truncated. */
export function validateChatContent(
  items: readonly LabChatMediaItem[],
  attachment?: LabChatAttachment | null,
): void {
  if (items.length > chatBubbleProfile.parts.media.maxQuantity)
    throw new RangeError(
      `ChatBubble accepts at most ${chatBubbleProfile.parts.media.maxQuantity} media items per message.`,
    );
  for (const item of items) chatMediaAspectRatio(item);
  const ids = new Set<string>();
  for (const item of attachment ? [...items, attachment] : items) {
    if (!item.id.trim() || ids.has(item.id))
      throw new TypeError('ChatBubble attachment ids must be non-empty and unique.');
    ids.add(item.id);
  }
}
export const chatDeliveryLabels: Record<LabChatDelivery, string> = {
  sending: 'Отправляется',
  sent: 'Отправлено',
  delivered: 'Доставлено',
  read: 'Прочитано',
  failed: 'Не отправлено',
};
