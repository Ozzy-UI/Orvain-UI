<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, onUpdated, ref, useSlots } from 'vue';
import { clsx } from 'clsx';
import { enGeneralChatMessage } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import Avatar from '../Avatar/Avatar.vue';
import type { AvatarProps } from '../Avatar';
import Link from '../Link/Link.vue';
import Text from '../Text/Text.vue';
import SpinnerInline from '../Spinner/SpinnerInline.vue';
import styles from '@orvain/styles/components/ChatMessage/ChatMessage.module.css';

/** Avatar height in px. */
export type ChatMessageAvatarSize = 20 | 24 | 28 | 32;
/** The bubble's text: `md` 16px, `sm` 14px for dense feeds and side panels. */
export type ChatMessageSize = 'md' | 'sm';

/** `message` (default): a chat bubble. `ask`: the question put to an assistant, used with `own`: a soft grey
 *  bubble with regular 14px text, the tight corner at the bottom end and the avatar level with the bubble's foot. */
export type ChatMessageAppearance = 'message' | 'ask';

export interface ChatMessageProps {
  /** Who wrote it, on the author line (or the `author` slot). */
  author?: string | undefined;
  /** When, after the author ("10:42"), or the `time` slot. */
  time?: string | undefined;
  /**
   * The author's Avatar (`src`, `initials`, `presence`…). Gives the message its avatar column; without it the
   * bubble starts at the edge (your own messages usually have none). It is decoration: the author line names them.
   */
  avatar?: Partial<AvatarProps> | undefined;
  /** Avatar height. Default 28. */
  avatarSize?: ChatMessageAvatarSize;
  /** Your message: ink bubble, mirrored to the end. */
  own?: boolean;
  /** Default `message`. `ask` is the question bubble of the assistant blocks (use with `own`). */
  appearance?: ChatMessageAppearance;
  /** Show the author and time line. Turn it off for the next messages of the same author. Default true. */
  showAuthor?: boolean;
  /** Show the avatar (its column stays when hidden, so grouped bubbles line up). Default true. */
  showAvatar?: boolean;
  /** Another message of the same author follows: the bottom corner on the avatar side stays tight. */
  continued?: boolean;
  /** The bubble shows the typing dots instead of the default slot. */
  typing?: boolean;
  /**
   * The `actions` slot sits above the bubble instead of beside it (no room beside it). `auto` measures the
   * room on hover and focus and moves the tools above when they would not fit; while hidden they wait
   * inside the bubble, so they never widen the page.
   */
  actionsAbove?: boolean | 'auto';
  /** The bubble's text size. Default `md` (16px). */
  size?: ChatMessageSize | undefined;
  /** The content is its own surface (a File Tile, a picture): no bubble fill or padding around it. */
  bare?: boolean | undefined;
  /** Folds a long message after this many lines, with a "Show more" link under the bubble. */
  clampLines?: 2 | 3 | 4 | undefined;
  /** The folded message is open (controlled). Pair it with `update:expanded` (`v-model:expanded`). */
  expanded?: boolean | undefined;
  /** Open at first (uncontrolled). */
  defaultExpanded?: boolean | undefined;
  /** The link's words while folded. Default "Show more". */
  moreLabel?: string | undefined;
  /** The link's words while open. Default "Show less". */
  lessLabel?: string | undefined;
}

/**
 * ChatMessage — one message of a chat thread: avatar with presence, the author and time line, the bubble (soft for
 * incoming, ink for yours), reactions and a meta line. Consecutive messages of one author hide the author line and the
 * avatar (`showAuthor`, `showAvatar`) and keep the tail corner tight while another one follows (`continued`).
 */
const props = withDefaults(defineProps<ChatMessageProps>(), {
  author: undefined,
  time: undefined,
  avatar: undefined,
  avatarSize: 28,
  own: false,
  appearance: 'message',
  showAuthor: true,
  showAvatar: true,
  continued: false,
  typing: false,
  actionsAbove: false,
  size: 'md',
  bare: false,
  clampLines: undefined,
  expanded: undefined,
  defaultExpanded: false,
  moreLabel: undefined,
  lessLabel: undefined,
});
const t = useMessages(enGeneralChatMessage);
const emit = defineEmits<{
  /** Fires with the next state when the link under a folded message is pressed (`v-model:expanded`). */
  'update:expanded': [expanded: boolean];
  /** The link under a folded message was pressed; mirrors React `onExpandedChange`. */
  expandedChange: [expanded: boolean];
}>();
defineSlots<{
  /** The message: plain text, or text with highlighted parts (mentions, links). */
  default?(): unknown;
  /** Replaces `author`. */
  author?(): unknown;
  /** Replaces `time`. */
  time?(): unknown;
  /** Reactions under the bubble (ReactionPill, size 24). */
  reactions?(): unknown;
  /** A line under the message, such as "Seen" and an AvatarGroup. */
  meta?(): unknown;
  /** Tools shown beside the bubble on hover or focus. */
  actions?(): unknown;
  /** After the time on the author line: an "Edited" note, an unread dot. */
  headerEnd?(): unknown;
}>();
const slots = useSlots();
const hasAuthor = computed(() => props.author != null || !!slots.author);
const hasTime = computed(() => props.time != null || !!slots.time);
const header = computed(() => props.showAuthor && (hasAuthor.value || hasTime.value || !!slots.headerEnd));

const wrap = ref<HTMLElement | null>(null);
const text = ref<HTMLElement | null>(null);
const openState = ref(props.defaultExpanded);
const open = computed(() => props.expanded ?? openState.value);
const long = ref(false);
const noRoom = ref(false);
const auto = computed(() => props.actionsAbove === 'auto');
const above = computed(() => (auto.value ? noRoom.value : props.actionsAbove === true));
const clamped = computed(() => props.clampLines != null && !open.value);

function toggle() {
  const next = !open.value;
  if (props.expanded === undefined) openState.value = next;
  emit('update:expanded', next);
  emit('expandedChange', next);
}

// A folded message that does not fit its lines gets the link; once shown it stays (it also folds the message back).
function measure() {
  const el = text.value;
  if (el && clamped.value && el.scrollHeight > el.clientHeight + 1) long.value = true;
}
let ro: ResizeObserver | null = null;
let watched: HTMLElement | null = null;
function watchText() {
  measure();
  if (typeof ResizeObserver === 'undefined' || watched === text.value) return;
  ro?.disconnect();
  watched = text.value;
  if (!watched) return;
  ro = new ResizeObserver(measure);
  ro.observe(watched);
}
onMounted(watchText);
onUpdated(watchText);
onBeforeUnmount(() => ro?.disconnect());

// `actionsAbove="auto"`: is there room for the tools beside the bubble, inside the message's column?
function place(event: Event) {
  if (!auto.value) return;
  const root = event.currentTarget as HTMLElement;
  const w = wrap.value;
  const tools = w?.querySelector<HTMLElement>(`:scope > .${styles.actions}`);
  if (!w || !tools) return;
  const outer = root.getBoundingClientRect();
  const inner = w.getBoundingClientRect();
  const room = props.own ? inner.left - outer.left : outer.right - inner.right;
  noRoom.value = room < tools.offsetWidth + 6;
}
</script>

<template>
  <div
    :class="
      clsx(
        styles.root,
        own && styles.own,
        appearance === 'ask' && styles.ask,
        avatar && styles.hasAvatar,
        avatar && styles[`av${avatarSize}`],
        header && styles.withHeader,
        continued && styles.continued,
        above && styles.actionsAbove,
        auto && styles.actionsAuto,
        size === 'sm' && styles.sizeSm,
      )
    "
    @pointerenter="place"
    @focus="place"
  >
    <div v-if="avatar" :class="styles.avatar">
      <Avatar v-if="showAvatar" variant="soft" alt="" v-bind="avatar" :size="avatarSize" aria-hidden="true" />
    </div>
    <div :class="styles.body">
      <div v-if="header" :class="styles.header">
        <Text v-if="hasAuthor" as="b" :size="14" weight="semiBold" leading="snug" tone="primary" truncate :class="styles.author">
          <slot name="author">{{ author }}</slot>
        </Text>
        <Text v-if="hasTime" as="span" :size="14" weight="medium" leading="snug" tone="mutedOnFill" numeric>· <slot name="time">{{ time }}</slot></Text>
        <span v-if="$slots.headerEnd" :class="styles.headerEnd"><slot name="headerEnd" /></span>
      </div>
      <div ref="wrap" :class="styles.bubbleWrap">
        <div :class="clsx(styles.bubble, typing && styles.typing, bare && !typing && styles.bare)">
          <SpinnerInline v-if="typing" type="dots" :size="24" aria-hidden="true" />
          <div v-else-if="clampLines != null" ref="text" :class="clsx(styles.text, clamped && styles.clamp)" :style="{ '--cm-lines': clampLines }"><slot /></div>
          <slot v-else />
        </div>
        <div v-if="$slots.actions" :class="styles.actions"><slot name="actions" /></div>
      </div>
      <Link v-if="clampLines != null && !typing && (long || open)" :class="styles.more" :aria-expanded="open" @click="toggle">{{ open ? (lessLabel ?? t('general.chatMessage.showLess')) : (moreLabel ?? t('general.chatMessage.showMore')) }}</Link>
      <div v-if="$slots.reactions" :class="styles.reactions"><slot name="reactions" /></div>
      <div v-if="$slots.meta" :class="styles.meta"><slot name="meta" /></div>
    </div>
  </div>
</template>
