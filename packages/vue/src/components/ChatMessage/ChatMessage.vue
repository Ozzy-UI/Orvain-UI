<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, onUpdated, ref, useSlots, type ButtonHTMLAttributes } from 'vue';
import { clsx } from 'clsx';
import { enGeneralChatMessage } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import Avatar from '../Avatar/Avatar.vue';
import type { AvatarProps } from '../Avatar';
import Link from '../Link/Link.vue';
import Text from '../Text/Text.vue';
import SpinnerInline from '../Spinner/SpinnerInline.vue';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { usePresence } from '../../internal/usePresence';
import styles from '@orvain/styles/components/ChatMessage/ChatMessage.module.css';

/** Avatar height in px. */
export type ChatMessageAvatarSize = 20 | 24 | 28 | 32;
/** The bubble's text: `md` 16px, `sm` 14px for dense feeds and side panels. */
export type ChatMessageSize = 'md' | 'sm';

/** The incoming bubble's fill: `soft` (default) on a plain page, `light` on a grey panel or card. */
export type ChatMessageSurface = 'soft' | 'light';

/** `sent` (default), or `sending`: the message is on its way, the bubble is quieter and the row is `aria-busy`. */
export type ChatMessageStatus = 'sent' | 'sending';

/** `message` (default): a chat bubble. `ask`: the question put to an assistant, used with `own`: a soft grey
 *  bubble with regular 14px text, the tight corner at the bottom end and the avatar level with the bubble's foot. */
export type ChatMessageAppearance = 'message' | 'ask';

/** Attributes and handlers for the pressable bubble button: native button attributes plus `data-*`. */
export type ChatMessageBubbleProps = ButtonHTMLAttributes & { 'aria-description'?: string | undefined; [key: `data-${string}`]: string | undefined };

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
   * The `actions` slot sits above the bubble instead of beside it. By default (and with `auto`) the tools sit
   * beside it and the shared floating engine flips them above when there is no room.
   */
  actionsAbove?: boolean | 'auto';
  /** The incoming bubble's fill. `light` is for a message on a grey panel (an assistant block). Default `soft`. */
  surface?: ChatMessageSurface | undefined;
  /** A hairline round the bubble (a bubble that sits on a panel of its own colour). */
  bordered?: boolean | undefined;
  /** Indents an `ask` row from the start, so a short question sits towards the end of a wide column. */
  indent?: boolean | undefined;
  /** `sending` quiets the bubble while the message goes out. Default `sent`. */
  status?: ChatMessageStatus | undefined;
  /** Names the typing dots for a screen reader ("Pam is typing"). */
  typingLabel?: string | undefined;
  /** The bubble's text size. Default `md` (16px). */
  size?: ChatMessageSize | undefined;
  /** The bubble is a button (it opens a menu or takes a tap): a soft wash on hover and while its menu is open, its own focus ring. Give it `aria-*`, `data-*` and handlers in `bubbleProps`. */
  pressable?: boolean | undefined;
  /** Attributes and handlers for the pressable bubble button (`aria-haspopup`, `aria-expanded`, `onClick`, `data-*`). Only used with `pressable`. */
  bubbleProps?: ChatMessageBubbleProps | undefined;
  /** Receives the bubble element: the button when `pressable`, else the bubble box. */
  bubbleRef?: ((el: HTMLElement | null) => void) | undefined;
  /** The bubble spans the whole row instead of fitting its content (a voice note, a wide card). */
  fill?: boolean | undefined;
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
  surface: 'soft',
  bordered: false,
  indent: false,
  status: 'sent',
  typingLabel: undefined,
  size: 'md',
  pressable: false,
  bubbleProps: undefined,
  bubbleRef: undefined,
  fill: false,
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
  /** Tools that float beside the bubble on hover or focus. A message with tools takes keyboard focus; Tab goes on into them. */
  actions?(): unknown;
  /** After the time on the author line: an "Edited" note, an unread dot. */
  headerEnd?(): unknown;
  /** Pinned on the bubble's bottom end corner (a stacked ReactionPill). */
  badge?(): unknown;
}>();
const slots = useSlots();
const hasAuthor = computed(() => props.author != null || !!slots.author);
const hasTime = computed(() => props.time != null || !!slots.time);
const header = computed(() => props.showAuthor && (hasAuthor.value || hasTime.value || !!slots.headerEnd));

const wrap = ref<HTMLElement | null>(null);
const tools = ref<HTMLElement | null>(null);
const text = ref<{ $el?: HTMLElement } | HTMLElement | null>(null);
const textEl = () => {
  const t = text.value;
  return t instanceof HTMLElement ? t : (t?.$el ?? null);
};
const openState = ref(props.defaultExpanded);
const open = computed(() => props.expanded ?? openState.value);
const long = ref(false);
const clamped = computed(() => props.clampLines != null && !open.value);
const hasActions = computed(() => !!slots.actions);

function toggle() {
  const next = !open.value;
  if (props.expanded === undefined) openState.value = next;
  emit('update:expanded', next);
  emit('expandedChange', next);
}

// A folded message that does not fit its lines gets the link; once shown it stays (it also folds the message back).
function measure() {
  const el = textEl();
  if (el && clamped.value && el.scrollHeight > el.clientHeight + 1) long.value = true;
}
let ro: ResizeObserver | null = null;
let watched: HTMLElement | null = null;
function watchText() {
  measure();
  if (typeof ResizeObserver === 'undefined' || watched === textEl()) return;
  ro?.disconnect();
  watched = textEl();
  if (!watched) return;
  ro = new ResizeObserver(measure);
  ro.observe(watched);
}
onMounted(watchText);
onUpdated(watchText);
onBeforeUnmount(() => ro?.disconnect());

// The tools float beside the bubble while the message is hovered or holds focus; the floating engine flips them above when there is no room.
const hot = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
function show() {
  clearTimeout(timer);
  hot.value = true;
}
function hide(root: HTMLElement) {
  clearTimeout(timer);
  const check = () => {
    // A menu opened from the tools keeps them; so does focus inside the message.
    if (tools.value?.querySelector('[aria-expanded="true"]') || root.matches(':focus-within')) {
      timer = setTimeout(check, 100);
      return;
    }
    hot.value = false;
  };
  timer = setTimeout(check, 100);
}
onBeforeUnmount(() => clearTimeout(timer));
function onBlur(event: FocusEvent) {
  const root = event.currentTarget as HTMLElement;
  if (!root.contains(event.relatedTarget as Node | null)) hide(root);
}
const { present } = usePresence(() => hot.value && hasActions.value, tools);
const beside = computed(() => props.actionsAbove !== true);
useFloating({
  open: () => present.value,
  anchor: () => wrap.value,
  floating: () => tools.value,
  options: () => ({
    side: beside.value ? (props.own ? 'inline-start' : 'inline-end') : 'top',
    align: beside.value ? 'start' : props.own ? 'start' : 'end',
    flip: beside.value ? ['top'] : true,
    shift: 'both',
  }),
});
</script>

<template>
  <div
    :class="
      clsx(
        styles.root,
        own && styles.own,
        appearance === 'ask' && styles.ask,
        avatar && styles.hasAvatar,
        continued && styles.continued,
        surface === 'light' && styles.surfaceLight,
        bordered && styles.bordered,
        indent && styles.indent,
        fill && styles.fill,
        status === 'sending' && styles.sending,
      )
    "
    :tabindex="hasActions ? 0 : undefined"
    :aria-busy="status === 'sending' ? true : undefined"
    @pointerenter="show"
    @pointerleave="hide($event.currentTarget as HTMLElement)"
    @focusin="show"
    @focusout="onBlur"
  >
    <div v-if="avatar" :class="styles.avatar">
      <Avatar variant="soft" alt="" v-bind="avatar" :size="avatarSize" aria-hidden="true" :class="!showAvatar && styles.ghost" />
    </div>
    <div :class="styles.body">
      <div v-if="header" :class="styles.header">
        <Text v-if="hasAuthor" as="b" :size="14" weight="semiBold" leading="snug" tone="primary" truncate full-text-on-hover :class="styles.author">
          <slot name="author">{{ author }}</slot>
        </Text>
        <Text v-if="hasTime" as="span" :size="14" weight="medium" leading="snug" tone="mutedOnFill" numeric>· <slot name="time">{{ time }}</slot></Text>
        <Text v-if="$slots.headerEnd" as="span" :size="14" weight="medium" leading="snug" tone="mutedOnFill" :class="styles.headerEnd"><slot name="headerEnd" /></Text>
      </div>
      <div ref="wrap" :class="styles.bubbleWrap">
        <component
          :is="pressable ? 'button' : 'div'"
          :ref="(el: unknown) => bubbleRef?.((el as HTMLElement | null) ?? null)"
          data-chat-bubble=""
          v-bind="pressable ? { type: 'button', ...bubbleProps } : {}"
          :class="clsx(styles.bubble, typing && styles.typing, bare && !typing && styles.bare, pressable && styles.pressable)"
        >
          <SpinnerInline v-if="typing" type="dots" :size="24" :label="typingLabel" />
          <slot v-else-if="bare" />
          <Text
            v-else
            ref="text"
            :as="pressable ? 'span' : 'div'"
            :size="size === 'sm' || appearance === 'ask' ? 14 : 16"
            :weight="appearance === 'ask' ? 'regular' : 'medium'"
            leading="normal"
            tone="inherit"
            :lines="clamped ? clampLines : undefined"
            :class="styles.text"
          ><slot /></Text>
        </component>
        <span v-if="$slots.badge" :class="styles.badge"><slot name="badge" /></span>
        <div v-if="hasActions" ref="tools" :class="[floatingClass, styles.actions, present ? styles.live : styles.idle]"><slot name="actions" /></div>
      </div>
      <Link v-if="clampLines != null && !typing && (long || open)" :class="styles.more" :aria-expanded="open" @click="toggle">{{ open ? (lessLabel ?? t('general.chatMessage.showLess')) : (moreLabel ?? t('general.chatMessage.showMore')) }}</Link>
      <div v-if="$slots.reactions" :class="styles.reactions"><slot name="reactions" /></div>
      <Text v-if="$slots.meta" as="div" :size="12" weight="medium" leading="snug" tone="mutedOnFill" :class="styles.meta"><slot name="meta" /></Text>
    </div>
  </div>
</template>
