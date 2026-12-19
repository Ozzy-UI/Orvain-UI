<script lang="ts">
/** Height of the pill: 24, 28 (default), 30 (a tighter step for chips that lead with a 20px tile) or 32. */
export type TagSoftSize = 'sm' | 'md' | '30' | 'lg';


/** Looks the pill can be held in for a story or a screenshot. Live hover,
 *  press and keyboard focus apply on their own in `default`. */
export type TagSoftState = 'default' | 'hover' | 'pressed' | 'focused';

/** Corner of the chip: `pill` (default) is fully round; `rounded` is a 10px radius, for a chip that sits
 *  beside rectangular surfaces (the file chips of a composer). */
export type TagSoftShape = 'pill' | 'rounded';

/** Colour of the chip: `neutral` (grey, default), `brand`, `success`, `warning`, `error` (a pale
 *  tint with its text colour) or `ink` (the inverse surface). A selected tag is brand-tinted
 *  whatever its tone. */
export type TagSoftTone = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'ink';

/** What a selectable tag is: a `toggle` (`<button aria-pressed>`, default) or a choice in a
 *  group, `radio` (`role="radio"`, `aria-checked`) or `menuitemradio`. The group owns the arrow
 *  keys and the roving `tabindex` (pass `tabindex` to the tag). */
export type TagSoftSelectionMode = 'toggle' | 'radio' | 'menuitemradio';

export interface TagSoftProps {
  /** Height of the pill: `sm` 24, `md` 28 (default), `30`, `lg` 32. */
  size?: TagSoftSize;
  /** Corner of the chip. Default `pill`. */
  shape?: TagSoftShape;
  /** Holds a look (hover, pressed, focused) without the pointer or keyboard. */
  state?: TagSoftState;
  /** Colour of the chip, see {@link TagSoftTone}. Default `neutral`. */
  tone?: TagSoftTone;
  /** A free colour for the chip, as a hex (`#7C4DDB`): the tag takes a tint of it and a text colour in
   *  the same hue that stays readable, in light and in dark. For a tag that shows a colour the person
   *  picked (a label colour). It replaces `tone`. */
  customColor?: string;
  /** What a `selected` tag is, see {@link TagSoftSelectionMode}. Default `toggle`. */
  selectionMode?: TagSoftSelectionMode;
  /** Fill of the tag while `selected`: `brand` tint (default), the `inverse` (ink) surface, or `neutral`: the
   *  tag stays the grey chip while on and turns into a hairline outline with muted text and a hollow dot
   *  while off (a row of category filters that are all on at first). */
  selectedTone?: 'brand' | 'inverse' | 'neutral';
  /** Makes the tag a toggle (filter chip): a `<button aria-pressed>` that turns brand-tinted
   *  while selected. Omit for a static tag. Supports `v-model:selected`. */
  selected?: boolean;
  /** An "add" chip: a dashed hairline and no fill (use with `action`). */
  dashed?: boolean;
  /** A filter chip that sits on a tray: a hairline and no fill; while `selected` it is the page surface with an ink hairline (not the brand tint). */
  outlined?: boolean;
  /** A white chip that sits above its surface: the card fill, a hairline ring and a light shadow.
   *  For a tag that floats over a map or a photo, a chip inside running text or on a grey panel.
   *  A selected raised tag stays white: its label says the state. */
  raised?: boolean;
  /** A ring around the tag that marks it as the one picked out in a strip: armed for removal (Backspace
   *  pressed once in the field) or the current one. The focus ring look, held without focus, and the
   *  fill one step deeper. It is a look only: say the state in words too (a live message). */
  marked?: boolean;
  /** Plays the arrival once: the tag pops in (a short fade and a small spring) when it is added to a row.
   *  Off under reduced motion. */
  entering?: boolean;
  /** The owner plays the exit: while `true` the tag fades and shrinks in place and takes no clicks; the
   *  owner takes it out of the row after `--orvain-motion-duration-exit`. When this prop is passed
   *  (`true` or `false`) the × and the keys report at once, instead of the tag playing its own exit first.
   *  Off under reduced motion. */
  leaving?: boolean;
  /** Disables the tag (and its remove button). */
  disabled?: boolean;
  /** A tick in the leading slot while `selected`. It replaces the dot, icon or avatar. */
  showCheck?: boolean;
  /** Leading 6px dot in the label colour. */
  dot?: boolean;
  /** Colour of the `dot` when it is not the label colour (a status colour). Any CSS colour or colour token. */
  dotColor?: string;
  /** Leading colour swatch: a 12px dot filled with this colour (any CSS colour or colour token) inside a
   *  hairline ring, for a tag that names a colour or carries one the person picked. The chip stays its
   *  own tone (use `customColor` to tint the whole chip instead). */
  swatch?: string;
  /** Shape of the `swatch`: `round` (default) or a small `square`. */
  swatchShape?: 'round' | 'square';
  /** Trailing count in muted text. */
  count?: string | number;
  /** Trailing chevron for a tag that opens a menu. Makes it a button; add `aria-haspopup`. */
  menu?: boolean;
  /** Renders the tag as a plain `<button>` for a one-shot action, handled with `@click`.
   *  Ignored on a selectable tag. */
  action?: boolean;
  /** Trailing remove button (×). */
  dismissible?: boolean;
  /** One tab stop for a removable tag: the × leaves the tab order, and Backspace or Delete on the focused
   *  tag removes it (`dismiss` then carries the key event). The × still takes a click and keeps its name for
   *  screen readers. A static tag becomes focusable (`tabindex` 0; pass `tabindex="-1"` when a group roves
   *  the focus). Use with `dismissible`. */
  dismissKeys?: boolean;
  /** Accessible name for the × button. Defaults to "Remove {label}" when the label is plain text. */
  dismissAriaLabel?: string;
  /** A filter token (field, operator, value): 36px tall with a 10px corner on the light grey wash.
   *  The text is muted and the value (a `<b>` in the label) is ink. The body and the × are two halves
   *  that tint on their own, and the × emits `dismiss` at once (the owner animates the token away).
   *  Use with `action` (and `dismissible` or `menu`). */
  token?: boolean;
  /** Attributes for the body button of an interactive tag (`aria-haspopup`, `aria-expanded`, a key
   *  handler): the inner button when the tag also holds a ×, the root button otherwise. */
  mainProps?: Record<string, unknown>;
}
</script>

<script setup lang="ts">
import { computed, Comment, Fragment, onBeforeUnmount, type VNode } from 'vue';
import { clsx } from 'clsx';
import { removeClosest } from '../../../internal/removeAnimation';
import IconBase from '../../Icon/IconBase.vue';
import { iconCheck, iconChevronDown, iconClose } from '@orvain/icons';
import styles from '@orvain/styles/components/Tag/variants/TagSoft.module.css';
import { useAriaLabel } from '../../../internal/useAriaLabel';
import { enCommon, enGeneralShared, tagColours } from '@orvain/utils';
import { useMessages } from '../../../internal/useMessages';

const props = withDefaults(defineProps<TagSoftProps>(), {
  size: 'md',
  shape: 'pill',
  state: 'default',
  tone: 'neutral',
  customColor: undefined,
  selectionMode: 'toggle',
  selectedTone: 'brand',
  selected: undefined,
  disabled: false,
  dashed: false,
  outlined: false,
  raised: false,
  marked: false,
  entering: false,
  leaving: undefined,
  showCheck: false,
  dot: false,
  swatch: undefined,
  swatchShape: 'round',
  count: undefined,
  menu: false,
  action: false,
  dismissible: false,
  dismissKeys: false,
  token: false,
  mainProps: undefined,
});
const { ariaLabel } = useAriaLabel();

const emit = defineEmits<{
  (e: 'dismiss', event: MouseEvent | KeyboardEvent): void;
  (e: 'update:selected', value: boolean): void;
  (e: 'selectedChange', value: boolean): void;
}>();

const slots = defineSlots<{
  /** Tag label. */
  default?(): VNode[];
  /** Trailing count; overrides `count`. */
  count?(): unknown;
  /** Trailing mark after the label and count, in the muted colour: a small arrow, an "opens" glyph. Decorative. */
  trailing?(): unknown;
  /** Leading icon, sized to the pill. */
  leading?(): unknown;
  /** Leading avatar (an `<img>`, an `<Avatar>` or two initials ("AR")), sized to the pill. */
  avatar?(): unknown;
  /** `token`: the field name, in the secondary ink before the label. */
  tokenKey?(): unknown;
}>();

const SIZE_CLASS: Record<TagSoftSize, string | undefined> = {
  sm: styles.sizeSm,
  md: undefined,
  '30': styles.size30,
  lg: styles.sizeLg,
};

const TONE_CLASS: Record<TagSoftTone, string | undefined> = {
  neutral: undefined,
  brand: styles.toneBrand,
  success: styles.toneSuccess,
  warning: styles.toneWarning,
  error: styles.toneError,
  ink: styles.toneInk,
};

const STATE_CLASS: Record<TagSoftState, string | undefined> = {
  default: undefined,
  hover: styles.stateHover,
  pressed: styles.statePressed,
  focused: styles.stateFocused,
};

const isSelectable = computed(() => props.selected !== undefined);
const isAction = computed(() => (props.action || props.menu) && !isSelectable.value);
const isInteractive = computed(() => isSelectable.value || isAction.value);
const isSelected = computed(() => isSelectable.value && !!props.selected);
// A toggle is pressed; a choice in a group is checked.
const selectionAttrs = computed(() =>
  !isSelectable.value
    ? {}
    : props.selectionMode === 'toggle'
      ? { 'aria-pressed': props.selected }
      : { role: props.selectionMode, 'aria-checked': props.selected },
);

const leadingKind = computed<'check' | 'avatar' | 'icon' | 'swatch' | 'dot' | null>(() => {
  if (props.showCheck && isSelected.value) return 'check';
  if (slots.avatar) return 'avatar';
  if (slots.leading) return 'icon';
  if (props.swatch) return 'swatch';
  if (props.dot) return 'dot';
  return null;
});

const custom = computed(() => (props.customColor ? tagColours(props.customColor) : null));
const rootStyle = computed(() =>
  custom.value
    ? { '--tag-custom-bg': custom.value.bg, '--tag-custom-bg-dark': custom.value.bgDark, '--tag-custom-fg': custom.value.ink, '--tag-custom-fg-dark': custom.value.inkDark }
    : undefined,
);
const rootClass = computed(() =>
  clsx(
    styles.root,
    SIZE_CLASS[props.size],
    props.shape === 'rounded' && styles.shapeRounded,
    STATE_CLASS[props.state],
    props.dashed && styles.dashed,
    props.outlined && styles.outlined,
    props.token && styles.token,
    props.raised && styles.raised,
    custom.value ? styles.toneCustom : TONE_CLASS[props.tone],
    (custom.value || props.tone !== 'neutral') && styles.toned,
    isSelected.value && styles.selected,
    isSelected.value && props.selectedTone === 'inverse' && styles.selectedInverse,
    isSelectable.value && props.selectedTone === 'neutral' && styles.selectedNeutral,
    isInteractive.value && styles.interactive,
    props.marked && styles.marked,
    props.entering && styles.entering,
    props.disabled && styles.disabled,
    leadingKind.value && styles.hasLeading,
    props.dismissible && styles.hasRemove,
  ),
);

const hasCount = computed(() => !!slots.count || props.count !== undefined && props.count !== null && props.count !== '');

/** Plain-text label (for the × name and the truncation tooltip). Called from
 *  the template so the slot is only invoked during render. */
function labelText(): string | undefined {
  const nodes = slots.default?.();
  if (!nodes) return undefined;
  return plainText(nodes)?.trim() || undefined;
}

/** Concatenated text of plain-text vnodes; undefined if any node is an element/component.
 *  Fragments are flattened: the `Tag` wrapper forwards its slots as one. */
function plainText(nodes: VNode[]): string | undefined {
  let text = '';
  for (const node of nodes) {
    if (node.type === Comment) continue;
    if (node.type === Fragment && Array.isArray(node.children)) {
      const inner = plainText(node.children as VNode[]);
      if (inner === undefined) return undefined;
      text += inner;
      continue;
    }
    if (typeof node.children !== 'string') return undefined;
    text += node.children;
  }
  return text;
}

const t = useMessages(enCommon, enGeneralShared);

function dismissLabel(): string {
  const text = labelText();
  return props.dismissAriaLabel ?? (text ? t('common.removeItem', { label: text }) : t('general.shared.removeTag'));
}

// The tag shrinks, fades and closes its gap before the dismiss callback runs.
let cancelRemoval: (() => void) | undefined;
onBeforeUnmount(() => cancelRemoval?.());

// A click on the × never reaches a click handler around the tag.
function handleDismiss(event: MouseEvent) {
  event.stopPropagation();
  dismiss(event);
}

function dismiss(event: MouseEvent | KeyboardEvent) {
  if (props.disabled) return;
  // A token, or a tag whose owner drives `leaving`, leaves under its owner's animation: report at once.
  if (props.token || props.leaving !== undefined) {
    emit('dismiss', event);
    return;
  }
  cancelRemoval = removeClosest(event.currentTarget as Element, styles.root, () => {
    emit('dismiss', event);
  });
}

// dismissKeys: Backspace or Delete on the focused tag removes it. The key still bubbles, so a
// strip that roves the focus can move it to a neighbour.
function handleKeyDown(event: KeyboardEvent) {
  if (!props.dismissKeys || event.defaultPrevented) return;
  if (event.key !== 'Backspace' && event.key !== 'Delete') return;
  event.preventDefault();
  dismiss(event);
}

function onToggle() {
  if (!isSelectable.value) return;
  toggle();
}

function toggle() {
  if (props.disabled) return;
  emit('update:selected', !props.selected);
  emit('selectedChange', !props.selected);
}
</script>

<template>
  <!-- A button with a × beside it: two sibling buttons, never one inside the other. -->
  <!-- dismissKeys: the tag is the one tab stop of a removable tag and takes Backspace / Delete; the owner gives it its role (a listitem of its strip) -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <span
    v-if="dismissible"
    :class="rootClass"
    :style="rootStyle"
    :data-size="size"
    :data-selected="isSelected || undefined"
    :data-marked="marked || undefined"
    :data-leaving="leaving ? '' : undefined"
    :aria-disabled="disabled || undefined"
    :aria-label="ariaLabel"
    :tabindex="dismissKeys && !isInteractive && !disabled ? 0 : undefined"
    @keydown="handleKeyDown"
  >
    <button
      v-if="isInteractive"
      type="button"
      :class="styles.main"
      v-bind="{ ...selectionAttrs, ...mainProps }"
      :disabled="disabled"
      @click="onToggle"
    >
      <span v-if="leadingKind === 'check'" :class="styles.check" aria-hidden="true"><IconBase :icon="iconCheck" :size="16" :stroke-width="2" /></span>
      <span v-else-if="leadingKind === 'avatar'" :class="styles.avatar" aria-hidden="true"><slot name="avatar" /></span>
      <span v-else-if="leadingKind === 'icon'" :class="styles.icon" aria-hidden="true"><slot name="leading" /></span>
      <span v-else-if="leadingKind === 'swatch'" :class="[styles.swatch, swatchShape === 'square' && styles.swatchSquare]" :style="{ '--tag-swatch': swatch }" aria-hidden="true" />
      <span v-else-if="leadingKind === 'dot'" :class="styles.dot" :style="dotColor ? { '--tag-dot-color': dotColor } : undefined" aria-hidden="true" />
      <span v-if="token && $slots.tokenKey" :class="styles.tokenKey"><slot name="tokenKey" /></span>
    <span v-if="$slots.default" :class="styles.label" :title="labelText()"><slot /></span>
      <span v-if="hasCount" :class="styles.count"><slot name="count">{{ count }}</slot></span>
      <span v-if="$slots.trailing" :class="styles.trailing" aria-hidden="true"><slot name="trailing" /></span>
      <IconBase v-if="menu" :class="styles.chevron" :icon="iconChevronDown" :size="16" :stroke-width="1.5" aria-hidden="true" />
    </button>
    <span v-else :class="styles.main">
      <span v-if="leadingKind === 'check'" :class="styles.check" aria-hidden="true"><IconBase :icon="iconCheck" :size="16" :stroke-width="2" /></span>
      <span v-else-if="leadingKind === 'avatar'" :class="styles.avatar" aria-hidden="true"><slot name="avatar" /></span>
      <span v-else-if="leadingKind === 'icon'" :class="styles.icon" aria-hidden="true"><slot name="leading" /></span>
      <span v-else-if="leadingKind === 'swatch'" :class="[styles.swatch, swatchShape === 'square' && styles.swatchSquare]" :style="{ '--tag-swatch': swatch }" aria-hidden="true" />
      <span v-else-if="leadingKind === 'dot'" :class="styles.dot" :style="dotColor ? { '--tag-dot-color': dotColor } : undefined" aria-hidden="true" />
      <span v-if="token && $slots.tokenKey" :class="styles.tokenKey"><slot name="tokenKey" /></span>
    <span v-if="$slots.default" :class="styles.label" :title="labelText()"><slot /></span>
      <span v-if="hasCount" :class="styles.count"><slot name="count">{{ count }}</slot></span>
      <span v-if="$slots.trailing" :class="styles.trailing" aria-hidden="true"><slot name="trailing" /></span>
    </span>
    <button
      type="button"
      :class="styles.remove"
      :disabled="disabled"
      :tabindex="dismissKeys ? -1 : undefined"
      :aria-label="dismissLabel()"
      @click="handleDismiss"
    >
      <IconBase :icon="iconClose" :size="token ? 14 : 12" :stroke-width="1.5" aria-hidden="true" />
    </button>
  </span>

  <button
    v-else-if="isInteractive"
    type="button"
    :class="rootClass"
    :style="rootStyle"
    :data-size="size"
    :data-selected="isSelected || undefined"
    :data-marked="marked || undefined"
    :data-leaving="leaving ? '' : undefined"
    v-bind="{ ...selectionAttrs, ...mainProps }"
    :aria-label="ariaLabel"
    :disabled="disabled"
    @click="onToggle"
  >
    <span v-if="leadingKind === 'check'" :class="styles.check" aria-hidden="true"><IconBase :icon="iconCheck" :size="16" :stroke-width="2" /></span>
    <span v-else-if="leadingKind === 'avatar'" :class="styles.avatar" aria-hidden="true"><slot name="avatar" /></span>
    <span v-else-if="leadingKind === 'icon'" :class="styles.icon" aria-hidden="true"><slot name="leading" /></span>
    <span v-else-if="leadingKind === 'swatch'" :class="[styles.swatch, swatchShape === 'square' && styles.swatchSquare]" :style="{ '--tag-swatch': swatch }" aria-hidden="true" />
      <span v-else-if="leadingKind === 'dot'" :class="styles.dot" :style="dotColor ? { '--tag-dot-color': dotColor } : undefined" aria-hidden="true" />
    <span v-if="token && $slots.tokenKey" :class="styles.tokenKey"><slot name="tokenKey" /></span>
    <span v-if="$slots.default" :class="styles.label" :title="labelText()"><slot /></span>
    <span v-if="hasCount" :class="styles.count"><slot name="count">{{ count }}</slot></span>
    <span v-if="$slots.trailing" :class="styles.trailing" aria-hidden="true"><slot name="trailing" /></span>
    <IconBase v-if="menu" :class="styles.chevron" :icon="iconChevronDown" :size="16" :stroke-width="1.5" aria-hidden="true" />
  </button>

  <span
    v-else
    :class="rootClass"
    :style="rootStyle"
    :data-size="size"
    :data-selected="isSelected || undefined"
    :data-marked="marked || undefined"
    :data-leaving="leaving ? '' : undefined"
    :aria-disabled="disabled || undefined"
    :aria-label="ariaLabel"
  >
    <span v-if="leadingKind === 'check'" :class="styles.check" aria-hidden="true"><IconBase :icon="iconCheck" :size="16" :stroke-width="2" /></span>
    <span v-else-if="leadingKind === 'avatar'" :class="styles.avatar" aria-hidden="true"><slot name="avatar" /></span>
    <span v-else-if="leadingKind === 'icon'" :class="styles.icon" aria-hidden="true"><slot name="leading" /></span>
    <span v-else-if="leadingKind === 'swatch'" :class="[styles.swatch, swatchShape === 'square' && styles.swatchSquare]" :style="{ '--tag-swatch': swatch }" aria-hidden="true" />
      <span v-else-if="leadingKind === 'dot'" :class="styles.dot" :style="dotColor ? { '--tag-dot-color': dotColor } : undefined" aria-hidden="true" />
    <span v-if="token && $slots.tokenKey" :class="styles.tokenKey"><slot name="tokenKey" /></span>
    <span v-if="$slots.default" :class="styles.label" :title="labelText()"><slot /></span>
    <span v-if="hasCount" :class="styles.count"><slot name="count">{{ count }}</slot></span>
    <span v-if="$slots.trailing" :class="styles.trailing" aria-hidden="true"><slot name="trailing" /></span>
  </span>
</template>
