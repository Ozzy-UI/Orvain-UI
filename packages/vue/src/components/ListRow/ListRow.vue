<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { iconChevronRight } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import Text from '../Text/Text.vue';
import styles from '@orvain/styles/components/ListRow/ListRow.module.css';

/**
 * ListRow: one pressable row. Something in front (an Icon Tile, an Avatar, a file icon), a
 * title with an optional second line, and something at the end (a value, a Badge, a chevron).
 * It is a `button`, or a link with `href`; give it a `role` (`radio`, `menuitem`, `option`)
 * where the list around it needs one. Three sizes for menus, cards and sheets.
 */
/** Row height: `sm` 40 (compact menus), `md` 44 (the menu row), `lg` 56 (cards and sheets). */
export type ListRowSize = 'sm' | 'md' | 'lg';
/** `plain`: clear until hover. `filled`: a soft fill at rest. */
export type ListRowLook = 'plain' | 'filled';
/** `danger` draws the row in the error ink. */
export type ListRowTone = 'default' | 'danger';

export interface ListRowProps {
  /** The words of the row. The `title` slot can hold richer words. */
  title?: string | undefined;
  /** A second, quieter line under the title. Also a slot. */
  description?: string | undefined;
  /** Quiet text at the end: a value, a size, a count, a shortcut. Also a slot. */
  meta?: string | undefined;
  /** A chevron at the very end: the row leads somewhere. */
  chevron?: boolean | undefined;
  /**
   * `div`: a static row that only displays (no hover, no press, no pointer, no button).
   * Ignores `href` and `selected`.
   */
  as?: 'div' | undefined;
  /** Makes the row a link. */
  href?: string | undefined;
  /** With `href`. */
  target?: string | undefined;
  /** With `href`. */
  rel?: string | undefined;
  /** Default `md`. */
  size?: ListRowSize | undefined;
  /** Default `plain`. */
  look?: ListRowLook | undefined;
  /** Default `default`. */
  tone?: ListRowTone | undefined;
  /**
   * The row is the current choice. It sets `aria-checked` with a radio, checkbox or
   * switch `role`, `aria-selected` with `option` / `tab` / `row`, `aria-current` on a
   * link and `aria-pressed` on a plain button.
   */
  selected?: boolean | undefined;
  /** Cannot be pressed. */
  disabled?: boolean | undefined;
  /** No padding and no hover tint: the row sits inside a table cell or a card that has its own. */
  flush?: boolean | undefined;
  /** Keeps each line of text on one line, cut with an ellipsis. */
  truncate?: boolean | undefined;
  /** The ARIA role the list around the row needs (`radio`, `menuitem`, `option`). */
  role?: string | undefined;
}

const props = withDefaults(defineProps<ListRowProps>(), {
  title: undefined,
  description: undefined,
  meta: undefined,
  chevron: false,
  as: undefined,
  href: undefined,
  target: undefined,
  rel: undefined,
  size: 'md',
  look: 'plain',
  tone: 'default',
  selected: undefined,
  disabled: false,
  flush: false,
  truncate: false,
  role: undefined,
});
const slots = defineSlots<{
  /** Replaces `title`. */
  title?(): unknown;
  /** Replaces `description`. */
  description?(): unknown;
  /** In front of the text: an Icon Tile, an Avatar, a file icon, a ring, a radio dot. */
  leading?(): unknown;
  /** Replaces `meta`. */
  meta?(): unknown;
  /** After the text and the meta: a Badge, a dot, a meter, an icon. */
  trailing?(): unknown;
}>();

const CHECKED_ROLES = new Set(['radio', 'menuitemradio', 'menuitemcheckbox', 'checkbox', 'switch']);
const SELECTED_ROLES = new Set(['option', 'tab', 'row', 'gridcell']);

const s = styles as Record<string, string | undefined>;
const isStatic = computed(() => props.as === 'div');
const link = computed(() => !isStatic.value && props.href != null);
/** A switch or checkbox row is the one control: a div, so a decorative Switch or Checkbox inside is valid. */
const control = computed(() => !isStatic.value && (props.role === 'switch' || props.role === 'checkbox'));
const hasDescription = computed(() => Boolean(slots.description) || props.description != null);
/** The ARIA attribute that says "this row is the current choice", by element and role. */
const selectedAttrs = computed<Record<string, boolean | 'true' | undefined>>(() => {
  const { role, selected } = props;
  if (isStatic.value) return {};
  if (role && CHECKED_ROLES.has(role)) return { 'aria-checked': selected === true };
  if (role && SELECTED_ROLES.has(role)) return { 'aria-selected': selected === true };
  if (selected === undefined || role) return {};
  return link.value ? { 'aria-current': selected ? 'true' : undefined } : { 'aria-pressed': selected };
});
const elementAttrs = computed(() =>
  isStatic.value
    ? {}
    : control.value
      ? { tabindex: props.disabled ? -1 : 0, 'aria-disabled': props.disabled ? true : undefined }
      : link.value
    ? { href: props.disabled ? undefined : props.href, target: props.target, rel: props.rel, 'aria-disabled': props.disabled ? true : undefined }
    : { type: 'button', disabled: props.disabled },
);

function keyPress(event: KeyboardEvent) {
  if (!control.value || props.disabled) return;
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    (event.currentTarget as HTMLElement).click();
  }
}

function press(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
</script>

<template>
  <component
    :is="isStatic || control ? 'div' : link ? 'a' : 'button'"
    v-bind="{ ...elementAttrs, ...selectedAttrs }"
    :role="props.role"
    :class="
      clsx(
        styles.root,
        s[`size-${props.size}`],
        s[`look-${props.look}`],
        props.tone !== 'default' && s[`tone-${props.tone}`],
        props.flush && styles.flush,
        isStatic && styles.static,
      )
    "
    :data-selected="props.selected && !isStatic ? '' : undefined"
    @click.capture="press"
    @keydown="keyPress"
  >
    <span v-if="$slots.leading" :class="styles.leading"><slot name="leading" /></span>
    <span :class="styles.text">
      <Text as="span" :size="14" :weight="hasDescription ? 'semiBold' : 'medium'" tone="inherit" :truncate="props.truncate" :full-text-on-hover="props.truncate" :class="styles.title">
        <slot name="title">{{ props.title }}</slot>
      </Text>
      <Text v-if="hasDescription" as="span" :size="12" tone="muted" :truncate="props.truncate" :full-text-on-hover="props.truncate" :class="styles.description">
        <slot name="description">{{ props.description }}</slot>
      </Text>
    </span>
    <Text v-if="$slots.meta || props.meta != null" as="span" :size="props.size === 'sm' ? 12 : 14" tone="muted" numeric :class="styles.meta">
      <slot name="meta">{{ props.meta }}</slot>
    </Text>
    <span v-if="$slots.trailing" :class="styles.trailing"><slot name="trailing" /></span>
    <span v-if="props.chevron" :class="styles.chevron" aria-hidden="true">
      <IconBase :icon="iconChevronRight" size="md" />
    </span>
  </component>
</template>
