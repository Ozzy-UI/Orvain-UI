<script setup lang="ts">
import { computed, ref, useAttrs, useId, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import IconButton from '../IconButton/IconButton.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconBold, iconEditorChevronDown } from '@orvain/icons';
import { shortcutAria, shortcutLabel } from '@orvain/utils';
import Tooltip from '../Tooltip/Tooltip.vue';
import type { TooltipAppearance, TooltipProps, TooltipTheme } from '../Tooltip/Tooltip.vue';
import styles from '@orvain/styles/components/EditorIconButton/EditorIconButton.module.css';
import { KbdKey } from '../KbdKey';

/** Figma "✨ Style" axis, plus `toolbar` (code only): the rich editors' 36px toolbar button, a grey chip
 *  on hover and while pressed or while its menu is open.
 *
 *  Tooltip look per style (one look per context, deliberately): `basic` and `border` sit on light
 *  editor chrome and share the white `solid` Tooltip (rounded tail); `fancy` is the dark tray
 *  look from Figma "Editor Icon Interaction" and keeps its dark `flat` pill Tooltip; `toolbar`
 *  (RichEditor / EditorToolbar) shows a tail-less inverse (ink) Tooltip. */
export type EditorIconButtonVariant = 'basic' | 'border' | 'fancy' | 'toolbar';

/** Side of the button the tooltip opens on. */
export type EditorIconButtonTipSide = 'top' | 'bottom';

/** Figma "🖱️ State" axis — forced visual state (natural :hover/:focus-visible/:active also apply). */
export type EditorIconButtonState = 'default' | 'hover' | 'focused' | 'pressed';

export interface EditorIconButtonProps {
  /** Accessible name + hover/focus tooltip label (Figma "Icon Name"). Required — icon-only control. */
  name: string;
  /** Figma "✨ Style" axis. Defaults to Figma's default variant. */
  variant?: EditorIconButtonVariant;
  /** Figma "💊 Pill" axis — fully rounded when true. */
  pill?: boolean;
  /** Figma "Show Drop Down Icon" boolean — trailing chevron. */
  showDropdownIcon?: boolean;
  /** Keyboard shortcut, `aria-keyshortcuts` style (`Mod+B`): set as `aria-keyshortcuts` and shown as a
   *  keycap in the tooltip ("⌘B" on Apple platforms, "Ctrl+B" elsewhere). */
  shortcut?: string;
  /** Keycap text in the tooltip instead of the one derived from `shortcut` (e.g. "↵"). */
  shortcutText?: string;
  /** Side of the button the tooltip opens on. Default `top`; `bottom` for a bar at the head of an editor
   *  (the tooltip's tail then points up at the button). */
  tipSide?: EditorIconButtonTipSide;
  /** Show the tooltip. Default `true`; turn it off while a visible label already says the same. */
  tip?: boolean;
  /** The visible default slot already names the button: leave `aria-label` off so the text is the name. */
  visibleLabel?: boolean;
  /** Toggle on-state (Figma "Active"). Pass a boolean only for toggle buttons
   *  (Bold, Italic, lists…): it is announced via `aria-pressed`. Leave it
   *  undefined for action / menu buttons (link, mention, colour…), which then
   *  render as plain buttons. */
  active?: boolean;
  /** Forced visual state (Figma "State" axis) for docs / regression. */
  state?: EditorIconButtonState;
  /** `toolbar` only: the button sits on an ink panel (surface-inverse), so glyph, wash and ring use the inverse content tokens. */
  onInk?: boolean;
  /** Native disabled. */
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <EditorIconButton :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to the inner `<Tooltip>`.
   *  @example <EditorIconButton :tooltip-props="{ appearance: 'flat', theme: 'dark' }" /> */
  tooltipProps?: Partial<TooltipProps>;
}

const props = withDefaults(defineProps<EditorIconButtonProps>(), {
  variant: 'basic',
  pill: false,
  showDropdownIcon: false,
  active: undefined,
  state: 'default',
  onInk: false,
  disabled: false,
  type: 'button',
  shortcut: undefined,
  shortcutText: undefined,
  tipSide: 'top',
  tip: true,
  visibleLabel: false,
});

// React spreads `...rest` onto the <button>. Route everything except class /
// style there (aria-*, data-*, id, listeners…); class and style stay on the
// wrapper span so existing layout usage keeps working. The `toolbar` variant sends them to the
// button, as React does, so a block's own button class styles the button.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const rootAttrs = () => (props.variant === 'toolbar' ? {} : { class: attrs.class, style: attrs.style });
const buttonAttrs = () =>
  Object.fromEntries(
    Object.entries(attrs).filter(([k]) => props.variant === 'toolbar' || (k !== 'class' && k !== 'style')),
  );

defineSlots<{
  /** Editor glyph override (Figma swapIcon). Defaults to a Bold "B" placeholder. */
  icon?(): unknown;
  /** Visible text after the glyph (the text variant: the button grows to its label). Without an `icon` slot,
   *  the default Bold placeholder glyph is left out and the button is text only. */
  default?(): unknown;
}>();
const slots = useSlots();
const hasText = computed(() => !!slots.default);
const showGlyph = computed(() => !!slots.icon || !hasText.value);
const keycap = computed(() => props.shortcutText ?? (props.shortcut ? shortcutLabel(props.shortcut) : undefined));

const variantClassMap: Record<EditorIconButtonVariant, string> = {
  basic: styles.variantBasic ?? '',
  border: styles.variantBorder ?? '',
  fancy: styles.variantFancy ?? '',
  toolbar: styles.variantToolbar ?? '',
};

const forcedStateClassMap: Record<Exclude<EditorIconButtonState, 'default'>, string> = {
  hover: styles.stateHover ?? '',
  focused: styles.stateFocused ?? '',
  pressed: styles.statePressed ?? '',
};

/** Tooltip presentation per Figma "Style": Basic=solid light, Border=flat light, Fancy=flat dark. */
/** Nudges a shown tooltip back inside the nearest clipping box (or the window) when it would hang past its edge. */
function keepTipInside(wrapper: HTMLElement) {
  const tip = wrapper.querySelector<HTMLElement>(`.${styles.tooltip}`);
  if (!tip) return;
  tip.style.removeProperty('--eii-tip-shift');
  const r = tip.getBoundingClientRect();
  if (!r.width) return;
  let left = 0;
  let right = document.documentElement.clientWidth;
  for (let n = wrapper.parentElement; n; n = n.parentElement) {
    if (getComputedStyle(n).overflowX === 'visible') continue;
    const b = n.getBoundingClientRect();
    left = Math.max(left, b.left);
    right = Math.min(right, b.right);
    break;
  }
  const shift = r.left < left + 4 ? left + 4 - r.left : r.right > right - 4 ? right - 4 - r.right : 0;
  if (shift) tip.style.setProperty('--eii-tip-shift', `${shift}px`);
}

/** Tooltip look per style (see `EditorIconButtonVariant`): Basic/Border = solid light,
 *  Fancy = flat dark pill, Toolbar = tail-less ink. */
const tooltipAppearanceMap: Record<EditorIconButtonVariant, TooltipAppearance> = {
  basic: 'solid',
  border: 'solid',
  fancy: 'flat',
  toolbar: 'flat',
};
const tooltipThemeMap: Record<EditorIconButtonVariant, TooltipTheme> = {
  basic: 'light',
  border: 'light',
  fancy: 'dark',
  toolbar: 'light', // drawn as the inverse surface (see `tipInk`), so it follows the theme
};

// The button itself, for a block that moves focus to it or anchors a popover on it (`ref.value.el`).
const btn = ref<{ $el: HTMLElement } | null>(null);
defineExpose({ el: computed(() => btn.value?.$el ?? null), focus: () => btn.value?.$el.focus() });

const tooltipId = useId();
const showTooltip = computed(() => props.tip && !props.disabled);
// Escape hides the tooltip without moving focus; it returns on the next hover / focus.
const tipDismissed = ref(false);
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && showTooltip.value) tipDismissed.value = true;
}
const tooltipAppearance = computed(() => tooltipAppearanceMap[props.variant]);
const tooltipTheme = computed(() => tooltipThemeMap[props.variant]);
const tooltipPill = computed(() => (props.variant === 'fancy' ? true : props.pill));

const rootClass = computed(() =>
  clsx(
    styles.root,
    variantClassMap[props.variant],
    props.pill && styles.pill,
    hasText.value && styles.text,
    props.active && styles.active,
    props.onInk && props.variant === 'toolbar' && styles.onInk,
    props.disabled && styles.disabled,
    props.state !== 'default' && forcedStateClassMap[props.state],
  ),
);
</script>

<!--
  EditorIconButton — a rich-text editor toolbar icon button.

  Role: a button that activates on Enter/Space — a toggle button (aria-pressed)
  when `active` is a boolean, a plain action button otherwise — and
  surfaces the glyph's name in a Tooltip on hover AND focus
  (aria-describedby). Figma only depicts the tooltip on Hover; showing it on
  focus as well satisfies the WAI-ARIA tooltip pattern.

  The wrapper is the hover region (button + tooltip), not a widget.
-->
<template>
  <span
    v-bind="rootAttrs()"
    role="presentation"
    :class="[styles.wrapper, tipDismissed && styles.tipDismissed, tipSide === 'bottom' && styles.tipBottom]"
    @mouseenter="(e: MouseEvent) => showTooltip && keepTipInside(e.currentTarget as HTMLElement)"
    @focusin="(e: FocusEvent) => showTooltip && keepTipInside(e.currentTarget as HTMLElement)"
    @mouseleave="tipDismissed = false"
    @focusout="tipDismissed = false"
  >
    <IconButton
      ref="btn"
      unstyled
      :type="type"
      :disabled="disabled"
      :aria-label="visibleLabel && hasText ? undefined : name"
      :aria-keyshortcuts="shortcut ? shortcutAria(shortcut) : undefined"
      :aria-pressed="active"
      :aria-describedby="showTooltip ? tooltipId : undefined"
      :class="rootClass"
      v-bind="buttonAttrs()"
      @keydown="onKeydown"
    >
      <span :class="styles.iconBox">
        <span v-if="showGlyph" :class="styles.glyph" aria-hidden="true">
          <slot name="icon"><IconBase :icon="iconBold" :size="16" v-bind="iconProps ?? {}" /></slot>
        </span>
        <span v-if="hasText" :class="styles.label"><slot /></span>
        <span v-if="showDropdownIcon" :class="styles.dropdown" aria-hidden="true">
          <IconBase :icon="iconEditorChevronDown" :size="12" v-bind="iconProps ?? {}" />
        </span>
      </span>
    </IconButton>

    <span v-if="showTooltip" :class="styles.tooltip">
      <Tooltip
        :id="tooltipId"
        :placement="tipSide === 'bottom' ? 'top-center' : 'bottom-center'"
        :appearance="tooltipAppearance"
        :theme="tooltipTheme"
        :pill="tooltipPill"
        :class="variant === 'toolbar' ? styles.tipInk : undefined"
        v-bind="tooltipProps ?? {}"
      >{{ name }}<KbdKey v-if="keycap" size="2xs" :surface="variant === 'toolbar' || variant === 'fancy' ? 'ink' : 'default'" :label="keycap" :class="styles.tipKey" /></Tooltip>
    </span>
  </span>
</template>
