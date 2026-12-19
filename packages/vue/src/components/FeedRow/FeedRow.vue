<script setup lang="ts">
import { computed, getCurrentInstance, h, type Component, type VNodeChild } from 'vue';
import { clsx } from 'clsx';
import FileTile from '../FileTile/FileTile.vue';
import Text from '../Text/Text.vue';
import FeedFace from '../blocks/activityFeed/FeedParts/FeedFace.vue';
import FeedTime from '../blocks/activityFeed/FeedParts/FeedTime.vue';
import RowActions from '../blocks/activityFeed/FeedParts/RowActions.vue';
import UnreadDot from '../blocks/activityFeed/FeedParts/UnreadDot.vue';
import styles from '@orvain/styles/components/FeedRow/FeedRow.module.css';

/**
 * FeedRow: one row of an activity feed or an inbox. Something in front (a face, two faces,
 * an Icon Tile), a sentence with an optional second line, what the row carries (a quote, a
 * file, your own content), the time with an unread dot, and a tray of quiet actions on hover
 * and focus. The row is a plain `div`: give it the `role`, `tabindex` and keys its feed
 * needs. Its own controls (the dot, the file) are not tab stops: the feed moves into the row
 * with the arrow keys.
 */
/** `plain`: clear until hover. `nested`: clear, inside a grey card (hover goes one step darker). */
export type FeedRowLook = 'plain' | 'nested';
/** `inline`: the time and the dot float at the end of the first line. `corner`: they sit in the row's top right corner. */
export type FeedRowMeta = 'inline' | 'corner';
/** `corner`: over the bottom right corner. `gutter`: under a corner time. `middle`: centred on the row, in the time's place. `side`: a column of its own at the row's end (a narrow card: a line of its own); the block keeps the room. */
export type FeedRowActionsAt = 'corner' | 'gutter' | 'middle' | 'side';
/** The attachment under the text: the base File Tile. */
export interface FeedRowFile {
  name: string;
  /** A format, an extension or a file name for the icon. Defaults to `name`. */
  type?: string | undefined;
  /** The second line ("Figma · 4.2 MB"). */
  meta?: string | undefined;
}

export interface FeedRowProps {
  /** The first line: who did what. The `sentence` slot can hold richer words (`<b>` marks the names). */
  sentence?: string | undefined;
  /** The `id` of the first line, for `aria-labelledby`. */
  sentenceId?: string | undefined;
  /** A second, quieter line under it. Also a slot. */
  line?: string | undefined;
  /** Keeps the second line on one line, cut with an ellipsis. */
  lineClamp?: boolean | undefined;
  /** A face: a memoji image, cropped to a circle. */
  face?: string | undefined;
  /** Two faces folded into one library Avatar Group. Wins over `face`. */
  faces?: readonly string[] | undefined;
  /** A quoted message in a soft card under the text. Also a slot. */
  quote?: string | undefined;
  /** An attachment under the text: the base File Tile. Pressable when `fileClick` is listened to. */
  file?: FeedRowFile | undefined;
  /** The time. The `time` slot can hold a `<time>`, or one in a tooltip with the full date. */
  time?: string | undefined;
  /** The `datetime` of the time: wraps it in a `<time>`. */
  timeDateTime?: string | undefined;
  /** The full date in the time's tooltip ("Monday, 2 November, 14:05"). */
  timeFull?: string | undefined;
  /** Draws the unread dot and sets the first line in ink with bolder names. */
  unread?: boolean | undefined;
  /** Makes the dot a button ("Mark as read"): its name and its tooltip. */
  dotLabel?: string | undefined;
  /** A keycap in the dot's tooltip ("U"). */
  dotShortcut?: string | undefined;
  /** Where the time and the dot sit. Default `inline`. */
  meta?: FeedRowMeta | undefined;
  /** What the tray of actions is called. */
  actionsLabel?: string | undefined;
  /** Where the tray sits. Default `corner`. */
  actionsAt?: FeedRowActionsAt | undefined;
  /** Keeps the tray shown (a menu of one of its buttons is open). */
  actionsPinned?: boolean | undefined;
  /** Default `plain`. */
  look?: FeedRowLook | undefined;
  /** The row is the current one: surface-softer (hover goes to surface-muted). */
  selected?: boolean | undefined;
  /** Less padding: a row inside a stack. */
  compact?: boolean | undefined;
}

const props = withDefaults(defineProps<FeedRowProps>(), {
  sentence: undefined,
  sentenceId: undefined,
  line: undefined,
  lineClamp: false,
  face: undefined,
  faces: undefined,
  quote: undefined,
  file: undefined,
  time: undefined,
  timeDateTime: undefined,
  timeFull: undefined,
  unread: false,
  dotLabel: undefined,
  dotShortcut: undefined,
  meta: 'inline',
  actionsLabel: undefined,
  actionsAt: 'corner',
  actionsPinned: false,
  look: 'plain',
  selected: false,
  compact: false,
});
const emit = defineEmits<{
  /** Pressing the dot; mirrors React `onDotClick`. */
  dotClick: [event: MouseEvent];
  /** Pressing the file tile; mirrors React `onFileClick`. */
  fileClick: [event: MouseEvent];
}>();
const slots = defineSlots<{
  /** Replaces `sentence`. */
  sentence?(): unknown;
  /** Replaces `line`. */
  line?(): unknown;
  /** Anything else in front of the text (an Icon Tile). Wins over `face` and `faces`. */
  lead?(): unknown;
  /** Replaces `quote`. */
  quote?(): unknown;
  /** A small picture at the end of the text (a post's photo). */
  media?(): unknown;
  /** Replaces `time`. */
  time?(): unknown;
  /** Quiet actions (Icon Buttons, a FeedMenu) in a RowActions pill, shown on hover and focus. */
  actions?(): unknown;
  /** More under the text: reactions, buttons, a panel that opens in place. */
  default?(): unknown;
}>();

// A declared emit is not in the props, so the listener is read from the vnode (as FileTile does).
const instance = getCurrentInstance();
const listensFile = () => !!instance?.vnode.props?.onFileClick;

const s = styles as Record<string, string | undefined>;
const corner = computed(() => props.meta === 'corner');
// Slots are read on each render (they are not reactive inside a computed).
const hasLead = () => Boolean(slots.lead) || Boolean(props.faces?.length) || Boolean(props.face);
const hasTime = () => Boolean(slots.time) || props.time != null;
const hasLine = () => Boolean(slots.line) || props.line != null;
const hasQuote = () => Boolean(slots.quote) || props.quote != null;
const hasMeta = () => hasTime() || props.unread || props.dotLabel != null;

/** The time and the unread dot: one piece, placed in the first line (`inline`) or in the corner. */
const MetaBits = () =>
  h('span', { class: corner.value ? styles.metaCorner : styles.metaInline }, [
    hasTime()
      ? h(FeedTime as Component, { tone: corner.value ? 'mutedOnFill' : 'muted', weight: corner.value ? 'medium' : 'regular', dateTime: props.timeDateTime, full: props.timeFull }, () => (slots.time ? (slots.time() as VNodeChild) : props.time))
      : null,
    h(UnreadDot as Component, {
      unread: props.unread,
      as: props.dotLabel != null ? 'button' : 'dot',
      label: props.dotLabel,
      shortcut: props.dotShortcut,
      onToggle: (event: MouseEvent) => emit('dotClick', event),
    }),
  ]);
const fileAttrs = () => (listensFile() ? { 'data-act': 'file', tabindex: -1, onClick: (event: MouseEvent) => emit('fileClick', event) } : {});
</script>

<template>
  <div
    :class="
      clsx(
        styles.root,
        s[`look-${props.look}`],
        props.unread && styles.unread,
        props.selected && styles.selected,
        props.compact && styles.compact,
        $slots.actions && props.actionsAt === 'middle' && styles.swapMeta,
      )
    "
    :data-selected="props.selected ? '' : undefined"
    :data-unread="props.unread ? '' : undefined"
  >
    <span v-if="hasLead()" :class="styles.lead" data-feed-lead="">
      <slot name="lead">
        <FeedFace v-if="props.faces?.length" :faces="props.faces" :size="28" />
        <FeedFace v-else-if="props.face" :src="props.face" :size="36" />
      </slot>
    </span>
    <div :class="clsx(styles.body, corner && styles.bodyGutter)">
      <div :class="styles.withMedia">
        <div :class="styles.textCol">
          <Text :id="props.sentenceId" as="p" :size="14" :leading="1.4" :tone="props.unread ? 'primary' : 'secondary'" :class="styles.sentence">
            <MetaBits v-if="!corner && hasMeta()" />
            <slot name="sentence">{{ props.sentence }}</slot>
          </Text>
          <Text v-if="hasLine()" as="p" :size="14" :leading="1.4" tone="mutedOnFill" :class="clsx(styles.line, props.lineClamp && styles.lineClamp)"><slot name="line">{{ props.line }}</slot></Text>
        </div>
        <span v-if="$slots.media" :class="styles.media"><slot name="media" /></span>
      </div>
      <Text v-if="hasQuote()" as="div" :size="14" :leading="1.4" tone="secondary" :class="styles.quote"><slot name="quote">{{ props.quote }}</slot></Text>
      <div v-if="props.file" :class="styles.files">
        <FileTile :class="styles.fileTile" :name="props.file.name" :type="props.file.type" :meta="props.file.meta" v-bind="fileAttrs()" />
      </div>
      <slot />
    </div>
    <MetaBits v-if="corner && hasMeta()" />
    <RowActions v-if="$slots.actions" :label="props.actionsLabel" :at="props.actionsAt" :pinned="props.actionsPinned">
      <slot name="actions" />
    </RowActions>
  </div>
</template>
