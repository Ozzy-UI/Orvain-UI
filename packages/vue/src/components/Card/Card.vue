<script setup lang="ts">
import { computed, useAttrs, type Component } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Card/Card.module.css';

/**
 * `accent`: the one tinted card of a page. Its fill comes from `--card-accent`
 * (and `--card-accent-border`), which a style can set; the default is the pale
 * brand tint.
 * `flat`: a plain surface card with no edge and no shadow, for pages whose
 * cards sit on a tinted canvas.
 * `lifted`: the blocks' card: no outer stroke, a soft top highlight and a quiet
 * resting lift (a hairline in dark mode). `--card-surface` swaps its fill (a
 * block's own gradient). Pair it with `radius="xl-plus"` (20px).
 * `glass`: a solid panel (no blur) for use over a photo that follows the theme; `glass-light`
 * stays light and `glass-ink` stays dark whatever the theme.
 * `ink`: a dark band that stays dark in both themes (a closing call to action).
 */
export type CardVariant = 'bordered' | 'elevated' | 'soft' | 'ghost' | 'accent' | 'flat' | 'lifted' | 'glass' | 'glass-light' | 'glass-ink' | 'ink';
/** `xl-plus` is 20px, between `xl` (16) and `2xl` (24). */
export type CardRadius = 'sm' | 'md' | 'lg' | 'xl' | 'xl-plus' | '2xl';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl';

export interface CardProps {
  /** Rendered tag/element. Defaults to 'div'. */
  as?: string | Component;
  variant?: CardVariant;
  radius?: CardRadius;
  /** Inner padding preset. Defaults to 'md' (24px). */
  padding?: CardPadding;
  /** Renders as a clickable surface; hover darkens the edge (a 4% fill on `soft`, a tint on `flat`), with no lift or shadow. With a `@click` listener on a
   *  non-interactive tag (the default `div`), the card also becomes a keyboard
   *  button: tab stop, `role="button"`, Enter / Space click it. */
  interactive?: boolean;
  /** The chosen card of a list (with `interactive`): drawn on the inverse
   *  surface with inverted text. Set `aria-current` or `aria-pressed` to match. */
  selected?: boolean;
}

const props = withDefaults(defineProps<CardProps>(), {
  as: 'div',
  variant: 'bordered',
  radius: 'xl',
  padding: 'md',
  interactive: false,
  selected: false,
});

defineSlots<{
  /** Content; mirrors React `children`. */
  default?(): unknown;
}>();

const attrs = useAttrs();
// A clickable card on a plain tag must also work from the keyboard (APG button).
const keyboardButton = computed(
  () =>
    props.interactive &&
    attrs.onClick != null &&
    typeof props.as === 'string' &&
    !['a', 'button'].includes(props.as),
);
function onButtonKeydown(e: KeyboardEvent) {
  if (!keyboardButton.value || e.defaultPrevented || e.target !== e.currentTarget) return;
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    (e.currentTarget as HTMLElement).click();
  }
}
</script>

<template>
  <component
    :is="props.as"
    :class="clsx(
      styles.root,
      styles[`variant-${props.variant}`],
      styles[`radius-${props.radius}`],
      styles[`padding-${props.padding}`],
      props.interactive && styles.interactive,
      props.selected && styles.selected,
    )"
    :role="keyboardButton ? (attrs.role as string | undefined) ?? 'button' : undefined"
    :tabindex="keyboardButton ? (attrs.tabindex as number | undefined) ?? 0 : undefined"
    @keydown="onButtonKeydown"
  >
    <slot />
  </component>
</template>
