<script setup lang="ts">
import { computed, Comment, Fragment, h, Text, type FunctionalComponent, type VNode } from 'vue';
import { clsx } from 'clsx';
import { iconCheck01, iconChevronDown, type IconSource } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/ButtonGroup/ButtonGroup.module.css';

/** `bordered`: one face with a hairline around it, cells joined edge to edge. `tray`: a filled tray with padding, holding round cells. `separated`: each cell is its own outlined pill, a gap apart, wrapping; a cell that is on gets a tick. */
export type ButtonGroupLook = 'bordered' | 'tray' | 'separated';
/** Cell height in px, on the button ladder. */
export type ButtonGroupSize = 24 | 28 | 32 | 36 | 40 | 44;
/** Colour of a `tray`: `grey` (default), `white` (with a hairline), `dark` (the inverse surface: ink in light mode, white in dark mode), `ink` (dark in both themes) or `glass` (translucent, blurred, over a photo). */
export type ButtonGroupTone = 'grey' | 'white' | 'dark' | 'ink' | 'glass';
/** `rounded` (default): the button radius. `round`: fully round ends (a pill). */
export type ButtonGroupCorners = 'rounded' | 'round';
/** `none` (default): every cell is an action. `single`: one cell is on at a time. `multi`: each cell toggles. */
export type ButtonGroupSelection = 'none' | 'single' | 'multi';
/** Colour of a cell that is on: `neutral` (default, the group's own face) or `brand` (a brand tint with brand text). */
export type ButtonGroupSelectedTone = 'neutral' | 'brand';

export interface ButtonGroupItem {
  value: string;
  label?: string;
  /** Glyph before the label, or alone (give the item an `aria-label` then). The `item` slot replaces it. */
  icon?: IconSource;
  'aria-label'?: string;
  /** Extra words read after the cell's name (`aria-description`), e.g. "Monday" for a cell that shows "M". */
  description?: string;
  disabled?: boolean;
  /** Shortcut announced with the cell (`aria-keyshortcuts`), e.g. `Meta+B`. */
  keyshortcuts?: string;
  /** The cell opens a menu: a chevron after the label that turns over while the menu is open (`expanded`). */
  menu?: boolean;
  /** The kind of popup the cell opens (`aria-haspopup`), e.g. `listbox` or `dialog`; the cell then reports `aria-expanded` from `expanded`. Without `menu` it adds no chevron. */
  haspopup?: 'menu' | 'listbox' | 'dialog' | 'tree' | 'grid';
  /** A square icon cell (an item with an `icon` and no `label` is square already; use this for custom content). */
  square?: boolean;
  /** Extra attributes for the cell's button, for example a menu trigger's ref and handlers. */
  buttonProps?: Record<string, unknown>;
}

export interface ButtonGroupProps {
  /** Accessible name of the group. Leave it out only where the cells' own names say enough (a toolbar's groups). */
  label?: string;
  /** The cells. Leave it out to put your own buttons in the default slot. */
  items?: readonly ButtonGroupItem[];
  /** Default `bordered`. */
  look?: ButtonGroupLook;
  /** Cell height. Default 36. */
  size?: ButtonGroupSize;
  /** Colour of a `tray`. Default `grey`. */
  tone?: ButtonGroupTone;
  /** Hairlines between the cells. Default on for `bordered`, off for `tray`. */
  dividers?: boolean;
  /** Default `rounded`. */
  corners?: ButtonGroupCorners;
  selection?: ButtonGroupSelection;
  /** Colour of the cells that are on. Default `neutral`. */
  selectedTone?: ButtonGroupSelectedTone;
  /** `tray` only: the cells sit edge to edge as one strip (no gap, square inner corners) on a rounded tray. */
  joined?: boolean;
  /** The value (`single`) or values (`multi`) that are on (`v-model`). */
  modelValue?: string | readonly string[];
  /** The `menu` item whose menu is open. */
  expanded?: string;
  /** Stretches across its row; the cells share the width. */
  full?: boolean;
  /** Every cell is a square icon cell. */
  iconOnly?: boolean;
  /** A split button: the main action, then a narrow last cell that opens a menu. */
  split?: boolean;
  /**
   * The slot holds your own Flat Buttons and Icon Buttons: they keep their own look and the
   * group draws only the tray (and the dividers between them).
   */
  ownButtons?: boolean;
}

const props = withDefaults(defineProps<ButtonGroupProps>(), {
  label: undefined,
  items: undefined,
  look: 'bordered',
  size: 36,
  tone: 'grey',
  dividers: undefined,
  corners: 'rounded',
  selection: 'none',
  selectedTone: 'neutral',
  joined: false,
  modelValue: undefined,
  expanded: undefined,
  full: false,
  iconOnly: false,
  split: false,
  ownButtons: false,
});

const emit = defineEmits<{
  /** A cell was pressed (every selection mode). */
  press: [value: string];
  'update:modelValue': [value: string | string[]];
  /** The next value (`single`) or values (`multi`). */
  valueChange: [value: string | string[]];
}>();

defineSlots<{
  /** Your own cells: plain `<button>`s (styled as cells; add `data-square` for a square one), or with `ownButtons` Flat Buttons and Icon Buttons. */
  default?(): VNode[];
  /** Replaces a cell's content. */
  item?(p: { item: ButtonGroupItem; pressed: boolean }): unknown;
}>();

const showDividers = computed(() => props.dividers ?? props.look === 'bordered');
const on = computed<readonly string[]>(() =>
  props.modelValue === undefined
    ? []
    : typeof props.modelValue === 'string'
      ? [props.modelValue]
      : props.modelValue,
);

const cls = computed(() =>
  clsx(
    styles.root,
    styles[`size${props.size}`],
    props.look === 'tray' ? styles.tray : props.look === 'separated' ? styles.separated : styles.bordered,
    props.look === 'tray' && props.tone === 'grey' && styles.toneGrey,
    props.look === 'tray' && props.tone === 'white' && styles.toneWhite,
    props.look === 'tray' && props.tone === 'dark' && styles.toneDark,
    props.look === 'tray' && props.tone === 'ink' && styles.toneInk,
    props.look === 'tray' && props.tone === 'glass' && styles.toneGlass,
    props.corners === 'round' && styles.round,
    props.look === 'tray' && props.joined && styles.joined,
    props.selectedTone === 'brand' && styles.onBrand,
    props.full && styles.full,
    !props.ownButtons && styles.cells,
    showDividers.value && styles.dividers,
    props.iconOnly && styles.iconOnly,
    props.split && styles.split,
  ),
);

function press(it: ButtonGroupItem) {
  if (it.disabled) return;
  emit('press', it.value);
  if (props.selection === 'none') return;
  const next =
    props.selection === 'single'
      ? it.value
      : on.value.includes(it.value)
        ? on.value.filter((v) => v !== it.value)
        : [...on.value, it.value];
  emit('update:modelValue', next);
  emit('valueChange', next);
}

function flatten(nodes: VNode[]): VNode[] {
  return nodes.flatMap((n) => {
    if (n.type === Comment) return [];
    if (n.type === Text && typeof n.children === 'string' && n.children.trim() === '') return [];
    if (n.type === Fragment && Array.isArray(n.children)) return flatten(n.children as VNode[]);
    return [n];
  });
}

/** The caller's own buttons, with a divider mark between them when `dividers` is on. */
const Own: FunctionalComponent<{ dividers: boolean }> = (p, { slots: s }) => {
  const kids = flatten((s.default?.() as VNode[] | undefined) ?? []);
  if (!p.dividers) return kids;
  return kids.flatMap((k, i) =>
    i ? [h('span', { class: styles.divider, 'aria-hidden': 'true' }), k] : [k],
  );
};
</script>

<template>
  <div role="group" :aria-label="label" :class="cls">
    <template v-if="items">
      <button
        v-for="it in items"
        :key="it.value"
        type="button"
        :aria-pressed="selection === 'none' ? undefined : on.includes(it.value)"
        :aria-label="it['aria-label']"
        :aria-description="it.description"
        :aria-keyshortcuts="it.keyshortcuts"
        :data-item="it.value"
        :aria-haspopup="it.haspopup ?? (it.menu ? 'menu' : undefined)"
        :aria-expanded="it.menu || it.haspopup ? expanded === it.value : undefined"
        :aria-disabled="it.disabled || undefined"
        :data-square="it.square || (!!it.icon && !it.label && !$slots.item) || undefined"
        v-bind="it.buttonProps"
        @click="press(it)"
      >
        <IconBase
          v-if="look === 'separated' && selection !== 'none'"
          :icon="iconCheck01"
          :size="16"
          :class="styles.tick"
        />
        <slot name="item" :item="it" :pressed="on.includes(it.value)">
          <IconBase v-if="it.icon" :icon="it.icon" :size="16" />{{ it.label }}
        </slot>
        <IconBase v-if="it.menu" :icon="iconChevronDown" :size="16" :class="styles.chev" />
      </button>
    </template>
    <Own v-else-if="ownButtons" :dividers="showDividers"><slot /></Own>
    <slot v-else />
  </div>
</template>
