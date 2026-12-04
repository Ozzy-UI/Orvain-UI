<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import { clsx } from 'clsx';
import { iconTimelineTick } from '@orvain/icons';
import FileTypeIcon from '../FileTypeIcon/FileTypeIcon.vue';
import IconBase from '../Icon/IconBase.vue';
import Image from '../Image/Image.vue';
import Text from '../Text/Text.vue';
import styles from '@orvain/styles/components/FileTile/FileTile.module.css';

/** `tile`: a filled tile with the name over a second line. `row`: a clear one-line row for a list of attachments. */
export type FileTileLayout = 'tile' | 'row';

/** The tile's fill: `muted` on a white card, `light` on a grey page or bubble. */
export type FileTileSurface = 'muted' | 'light';

export interface FileTileProps {
  /** The file name. */
  name: string;
  /** A format, an extension or a file name for the icon ("fig", "PDF", "report.xlsx"). Defaults to `name`. */
  type?: string;
  /** A picture to show instead of the file-type icon. */
  src?: string;
  /** The second line ("Figma · 4.2 MB"). */
  meta?: string;
  /** See {@link FileTileLayout}. Defaults to `tile`. */
  layout?: FileTileLayout;
  /** See {@link FileTileSurface}; `tile` only. Defaults to `muted`. */
  surface?: FileTileSurface;
  /** Keeps a slot for a tick before the file; `true` draws the tick. On a button it is also the pressed state when `selected` is not set. */
  tick?: boolean;
  /** What the tick says to a screen reader ("Done"). Leave it out on a button, where the pressed state already says it. */
  tickLabel?: string;
  /** The selected look. A button gets `aria-pressed`, a link `aria-current`. */
  selected?: boolean;
  /** Cannot be pressed; the picture or icon greys out. */
  disabled?: boolean;
  /** Renders a link. */
  href?: string;
}

/*
 * FileTile: one attachment. A thumbnail picture or the file-type icon, the
 * file name, an optional second line, optional trailing content and an
 * optional tick, as a filled tile or a one-line row. `href` renders a link,
 * `onClick` a button, otherwise a static span. Other attributes (aria-*,
 * data-*, tabindex) reach the root. Width: the tile fills its container; set
 * `--file-tile-width` to fix it.
 */
const props = withDefaults(defineProps<FileTileProps>(), {
  type: undefined,
  src: undefined,
  meta: undefined,
  layout: 'tile',
  surface: 'muted',
  tick: undefined,
  tickLabel: undefined,
  selected: undefined,
  disabled: false,
  href: undefined,
});

const emit = defineEmits<{
  /** Listening to `click` renders a button (when there is no `href`); mirrors React `onClick`. */
  click: [event: MouseEvent];
}>();
// A declared emit is not in the props, so the listener is read from the vnode (as AgentRow does).
const instance = getCurrentInstance();
const listensClick = () => !!instance?.vnode.props?.onClick;

const slots = defineSlots<{
  /** Content after the text (a count bubble, a small action); mirrors React `trailing`. */
  trailing?(): unknown;
}>();

const row = computed(() => props.layout === 'row');
const tag = computed(() => (props.href !== undefined ? 'a' : listensClick() ? 'button' : 'span'));

const rootClass = computed(() =>
  clsx(
    styles.root,
    row.value ? styles.row : props.surface === 'light' && styles.surfaceLight,
    tag.value !== 'span' && styles.interactive,
    props.selected && styles.selected,
    props.disabled && styles.disabled,
  ),
);

const attrs = computed(() => {
  if (tag.value === 'a') {
    return {
      href: props.disabled ? undefined : props.href,
      'aria-current': props.selected ? ('true' as const) : undefined,
      'aria-disabled': props.disabled ? ('true' as const) : undefined,
    };
  }
  if (tag.value === 'button') {
    return { type: 'button' as const, 'aria-pressed': props.selected ?? props.tick, disabled: props.disabled };
  }
  return {};
});

function press(event: MouseEvent) {
  if (!props.disabled && tag.value !== 'span') emit('click', event);
}
</script>

<template>
  <component
    :is="tag"
    :class="rootClass"
    :data-layout="layout"
    :data-selected="selected ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    v-bind="attrs"
    @click="press"
  >
    <span v-if="tick !== undefined" :class="styles.tick">
      <IconBase v-if="tick" :icon="iconTimelineTick" :size="16" :aria-label="tickLabel || undefined" />
    </span>
    <span :class="styles.thumb" aria-hidden="true">
      <Image v-if="src" :src="src" alt="" :class="styles.picture" loading="eager" />
      <FileTypeIcon v-else-if="row" :type="type ?? name" :size="20" :class="styles.icon" />
      <FileTypeIcon v-else :type="type ?? name" :size="40" :radius="6" :class="styles.icon" />
    </span>
    <span :class="styles.text">
      <Text as="span" :size="14" :weight="row ? 'medium' : 'semiBold'" :tone="disabled ? 'disabled' : 'primary'" :leading="20" truncate :class="styles.name">{{ name }}</Text>
      <!-- a space between the lines, so the name and the second line read as two words -->
      <template v-if="meta">{{ ' ' }}<Text as="span" :size="12" weight="medium" :tone="disabled ? 'disabled' : 'mutedOnFill'" :leading="16" numeric truncate :class="styles.meta">{{ meta }}</Text></template>
    </span>
    <span v-if="slots.trailing" :class="styles.trailing"><slot name="trailing" /></span>
  </component>
</template>
