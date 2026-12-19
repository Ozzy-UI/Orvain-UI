<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { iconChevronDown, iconSortUpDown } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import Text from '../Text/Text.vue';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import styles from '@orvain/styles/components/IdentityTrigger/IdentityTrigger.module.css';

/**
 * IdentityTrigger: the button that shows who or what you are signed in to and opens the
 * account or workspace menu. A face (Avatar, Logo or Icon Tile), a name, an optional second
 * line and a chevron. It says `aria-haspopup="menu"`; pass `open` while the menu shows.
 */
/** Height: `sm` 36 (a 24 or 28 face), `md` 40 (a 32 face), `lg` 64 (a 40 face, card rows). */
export type IdentityTriggerSize = 'sm' | 'md' | 'lg';
/** `plain`: clear until hover. `filled`: a soft fill at rest. `raised`: a white card with a soft shadow. */
export type IdentityTriggerLook = 'plain' | 'filled' | 'raised';
/** The mark at the end: `down` turns over while open, `upDown` is the switcher mark, `none` hides it. */
export type IdentityTriggerChevron = 'down' | 'upDown' | 'none';

export interface IdentityTriggerProps {
  /** Who or what you are signed in to: a person, a workspace, a team. The `name` slot can hold richer words. */
  name?: string | undefined;
  /** A second line: an email, a plan, a role. Also a slot. */
  description?: string | undefined;
  /** Default `down`. */
  chevron?: IdentityTriggerChevron | undefined;
  /** The menu it opens is showing: sets `aria-expanded`, holds the hover tint and turns the chevron. */
  open?: boolean | undefined;
  /** Default `md`. */
  size?: IdentityTriggerSize | undefined;
  /** Corners: `pill` (default) or `rounded` (sidebars). Default `pill`. */
  shape?: 'rounded' | 'pill' | undefined;
  /** Default `plain`. */
  look?: IdentityTriggerLook | undefined;
  /** `inverted` sits on an ink bar. Default `default`. */
  tone?: 'default' | 'inverted' | undefined;
  /** Fills the line, with the chevron at the far end (sidebars, sheets). */
  block?: boolean | undefined;
  /** Only the face shows (a collapsed sidebar, a phone bar); the name still names the button. */
  compact?: boolean | undefined;
  /** Draws an `<a href>` instead of a button (no `aria-haspopup`, no `aria-expanded`, no `type`): a link home, a profile page. */
  href?: string | undefined;
  /** `false` with no `href`: a plain `<div>` that only shows who or what (no hover, no pointer, no focus). Default `true`. */
  interactive?: boolean | undefined;
  /** Size of the name in px. Default `14`. */
  nameSize?: 14 | 16 | 18 | 20 | undefined;
}

const props = withDefaults(defineProps<IdentityTriggerProps>(), {
  name: undefined,
  description: undefined,
  chevron: 'down',
  open: undefined,
  size: 'md',
  shape: 'pill',
  look: 'plain',
  tone: 'default',
  block: false,
  compact: false,
  href: undefined,
  interactive: true,
  nameSize: 14,
});
defineSlots<{
  /** Replaces `name`. */
  name?(): unknown;
  /** Replaces `description`. */
  description?(): unknown;
  /** The face: an Avatar, a Logo or an Icon Tile, sized for the trigger's `size`. */
  leading?(): unknown;
  /** After the text, before the chevron: a Badge or a status. */
  trailing?(): unknown;
}>();

const s = styles as Record<string, string | undefined>;
const isLink = computed(() => props.href != null);
const isStatic = computed(() => !isLink.value && !props.interactive);
const tag = computed(() => (isLink.value ? 'a' : isStatic.value ? 'div' : 'button'));
// A link or a plain div is not a menu button: it says none of the button's own attributes.
const tagAttrs = computed(() =>
  isLink.value
    ? { href: props.href }
    : isStatic.value
      ? {}
      : { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': props.open },
);
</script>

<template>
  <component
    :is="tag"
    v-bind="tagAttrs"
    :class="
      clsx(
        styles.root,
        s[`size-${props.size}`],
        s[`look-${props.look}`],
        props.shape === 'pill' && styles.pill,
        props.tone === 'inverted' && styles.inverted,
        props.block && styles.block,
        props.compact && styles.compact,
        isStatic && styles.static,
      )
    "
    :data-theme="props.tone === 'inverted' ? 'dark' : undefined"
  >
    <span v-if="$slots.leading" :class="styles.leading"><slot name="leading" /></span>
    <VisuallyHidden v-if="props.compact"><slot name="name">{{ props.name }}</slot></VisuallyHidden>
    <template v-else>
      <span :class="styles.text" data-identity-text="">
        <Text as="span" :size="props.nameSize === 20 ? 'inherit' : props.nameSize" :weight="props.size === 'sm' ? 'medium' : 'semiBold'" tone="inherit" :leading="1.2" truncate :class="clsx(styles.name, props.nameSize === 20 && styles.nameXl)">
          <slot name="name">{{ props.name }}</slot>
        </Text>
        <Text v-if="$slots.description || props.description != null" as="span" :size="12" tone="inherit" :leading="1.2" truncate :class="styles.description">
          <slot name="description">{{ props.description }}</slot>
        </Text>
      </span>
      <span v-if="$slots.trailing" :class="styles.trailing"><slot name="trailing" /></span>
      <span v-if="props.chevron !== 'none'" :class="clsx(styles.chevron, props.chevron === 'down' && styles.turns)" aria-hidden="true">
        <IconBase :icon="props.chevron === 'upDown' ? iconSortUpDown : iconChevronDown" :size="16" :stroke-width="1.6" />
      </span>
    </template>
  </component>
</template>
