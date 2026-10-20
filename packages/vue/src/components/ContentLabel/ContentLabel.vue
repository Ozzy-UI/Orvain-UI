<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import { iconProfile } from '@orvain/icons';
import Avatar from '../Avatar/Avatar.vue';
import type { AvatarProps } from '../Avatar/Avatar.vue';
import Switch from '../Switch/Switch.vue';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/**
 * Figma "🧩 Type" axis on Content Label [1.0] (node 5270:712) — drives the
 * leading visual. `basic` has none; `leftIcon` wraps a glyph in a
 * bordered/shadowed circular chip; `avatar` renders an `<Avatar>`; `brand`
 * and `company` are plain (unwrapped) swap slots, sized the same as the
 * other leading visuals. `cardProvider` is the Content Card [1.0]
 * (node 5270:801) "Card Provider" type — a 37.33×28 payment-brand slot
 * (Figma default: Apple Pay).
 */
export type ContentLabelType =
  | 'basic'
  | 'leftIcon'
  | 'avatar'
  | 'brand'
  | 'company'
  | 'cardProvider';

/** Figma "📏 Size" axis — `md` = Medium (40), `lg` = Large (48). */
export type ContentLabelSize = 'md' | 'lg';

/** One trailing 40px round icon button of the interactive row (Figma
 *  popover-row "Actions": more / open). */
export interface ContentLabelAction {
  /** Passed back with the `action` emit. */
  id: string;
  /** Registry icon (Figma: `popover-row-more`, `popover-row-arrow-up-right`). */
  icon: IconSource;
  /** Accessible name of the icon-only button. */
  label: string;
}

export interface ContentLabelProps {
  /** Figma "🧩 Type" axis. */
  type?: ContentLabelType;
  /** Figma "📏 Size" axis. */
  size?: ContentLabelSize;
  /** Primary label text (Figma "Label"). */
  label: string;
  /** Optional sub-label rendered next to the label, e.g. "(Sublabel)". Hidden when omitted. */
  subLabel?: string;
  /** Description line under the title row (Figma "Insert the content description here.").
   *  On the `interactive` row it is optional (Figma's popover row hides it). */
  description: string;
  /**
   * Figma "Type=📂 Basic" et al. also ship a bordered/shadowed card
   * presentation (a separate component in Figma, colloquially "Content
   * Card") with a Close button instead of a Toggle, and a darker sublabel
   * colour. `false` (default) renders the plain, unwrapped row used in the
   * Type/Size comparison grid; `true` renders the card.
   */
  card?: boolean;
  /** Show the pill badge. Defaults to `card` (Figma: off in the plain row,
   *  on in the card). On the card it sits in the title row; on the plain row
   *  it sits after the text column, before the toggle (Figma). */
  showBadge?: boolean;
  /** Props forwarded to the inner `<Avatar>` for `type="avatar"`. */
  avatarProps?: Partial<AvatarProps>;
  /** Show the trailing switch (only rendered when `card` is `false`). Off by default. */
  showToggle?: boolean;
  /** Controlled toggle state. Use with the `toggleChange` emit. */
  toggleChecked?: boolean;
  /** Uncontrolled initial toggle state. Ignored when `toggleChecked` is provided. */
  defaultToggleChecked?: boolean;
  /** Accessible label for the toggle switch. Defaults to `Toggle ${label}`. */
  toggleLabel?: string;
  /** Show the trailing Close (×) button (only rendered when `card` is `true`).
   *  Defaults to `card`. */
  showClose?: boolean;
  /** Accessible label for the close button. Defaults to `Close`. */
  closeLabel?: string;
  /**
   * Interactive row — Figma "Content Label [1.0]" on the Popover page
   * (5275:8200): 12px padding / radius (16 on Large), a rounded-square icon
   * tile, a 12px visual-to-text gap and the 🖱️ Hover=Yes state (row tint,
   * dark action buttons) on pointer hover. Opt-in; defaults to `false`, so
   * the static row is unchanged.
   */
  interactive?: boolean;
  /** Force Figma 🖱️ Hover=Yes on the `interactive` row (static showcases). */
  hovered?: boolean;
  /** What turns the actions dark on the `interactive` row: `row` (Figma
   *  Hover=Yes, both while the row is hovered) or `button` (only the one under
   *  the pointer; the row still tints). Default `row`. */
  actionHover?: 'row' | 'button';
  /** Trailing 40px round icon buttons (Figma "Actions"). Clicks emit `action`. */
  actions?: ContentLabelAction[];
}

const props = withDefaults(defineProps<ContentLabelProps>(), {
  type:                  'basic',
  size:                  'md',
  card:                  false,
  // `showBadge` / `showClose` / `toggleChecked` are intentionally defaulted
  // to `undefined` (not left out) — Vue's implicit boolean-prop casting
  // coerces an *absent* Boolean prop to `false` unless it has an explicit
  // default, which would permanently force `showBadge`/`showClose` off
  // their `card` fallback and lock the toggle into controlled mode.
  // `default: undefined` here is
  // load-bearing, not a no-op.
  showBadge:             undefined,
  showClose:             undefined,
  closeLabel:            'Close',
  toggleChecked:         undefined,
  showToggle:            false,
  defaultToggleChecked:  false,
  interactive:           false,
  hovered:               false,
  actionHover:           'row',
});
const { ariaLabel } = useAriaLabel();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'toggleChange', checked: boolean): void;
  (e: 'action', id: string): void;
}>();

defineSlots<{
  /** Icon rendered inside the `leftIcon` type's circular chip. Defaults to
   *  the "profile" glyph (Figma's own default). */
  icon?: () => unknown;
  /** Custom badge node. Renders inside the default pill styling unless the
   *  node is already styled. */
  badge?: () => unknown;
  /** Leading visual for `type="brand"` / `type="company"` /
   *  `type="cardProvider"` — Figma ships these as designer-swappable slots
   *  (Music, Major Brand Logos, Card Providers); no default asset is bundled. */
  leadingVisual?: () => unknown;
}>();

const [isToggleChecked, setToggleChecked] = useControllableState<boolean>({
  value: () => props.toggleChecked,
  defaultValue: props.defaultToggleChecked,
  onChange: (next) => emit('toggleChange', next),
  name: 'ContentLabel toggleChecked',
});

const resolvedShowBadge = computed(() => props.showBadge ?? props.card);
const resolvedShowClose = computed(() => props.showClose ?? props.card);
/**
 * `Switch` sizes itself off `--swt-w`/`--swt-h`/`--swt-pad`/`--swt-thumb`,
 * which its `size` prop sets together (default md = pad 3 + thumb 18 when on).
 * Pinning only `--swt-w`/`--swt-h` (to match Figma's 32×20 "Toggle [1.0]"
 * asset) would leave pad/thumb at the md values — 24px, taller than the
 * pinned 20px track, so the thumb would overflow and get clipped by this
 * component's `overflow: hidden`. All four vars must be pinned together;
 * these reuse size="sm"'s pad/thumb (2 + 16 + 2 = 20, consistent with a
 * 20px-tall track) at the custom 32px width.
 */
const toggleStyle = { '--swt-w': '32px', '--swt-h': '20px', '--swt-pad': '2px', '--swt-thumb': '16px' };
const iconSize = computed(() => (props.size === 'lg' ? 24 : 20));

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.card && styles.card,
    props.size === 'lg' && styles.sizeLarge,
    props.interactive && styles.interactive,
    props.interactive && props.hovered && styles.hovered,
    props.interactive && props.actionHover === 'button' && styles.actionHoverButton,
  ),
);
</script>

<template>
  <div
    :class="rootClass"
    :data-type="type"
    :data-size="size"
    :data-card="card || undefined"
    role="group"
    :aria-label="ariaLabel ?? label"
  >
    <span v-if="type === 'leftIcon'" :class="styles.iconChip" aria-hidden="true">
      <slot name="icon">
        <IconBase :icon="iconProfile" :class="styles.defaultIcon" :size="iconSize" :stroke-width="1.5" />
      </slot>
    </span>

    <!-- Figma keeps the avatar at 40px in both sizes (Large only grows the
         text), unlike the chip / brand / company visuals (40 / 48). -->
    <Avatar v-if="type === 'avatar'" variant="image" :size="40" v-bind="avatarProps ?? {}" />

    <span v-if="type === 'brand' || type === 'company'" :class="styles.plainVisual" aria-hidden="true">
      <slot name="leadingVisual" />
    </span>

    <span v-if="type === 'cardProvider'" :class="styles.providerVisual" aria-hidden="true">
      <slot name="leadingVisual" />
    </span>

    <div :class="styles.content">
      <div :class="styles.text">
        <div :class="styles.title">
          <!-- `title` keeps truncated (ellipsis) text readable on hover. -->
          <p :class="styles.label" :title="label">{{ label }}</p>
          <p v-if="subLabel" :class="styles.subLabel" :title="subLabel">{{ subLabel }}</p>
          <template v-if="card && resolvedShowBadge">
            <slot name="badge">
              <span :class="styles.badge">Badge</span>
            </slot>
          </template>
        </div>
        <p v-if="!interactive || description" :class="styles.description">{{ description }}</p>
      </div>
    </div>

    <!-- Plain row: Figma puts the badge after the text column, before the toggle. -->
    <template v-if="!card && resolvedShowBadge">
      <slot name="badge">
        <span :class="styles.badge">Badge</span>
      </slot>
    </template>

    <div v-if="actions && actions.length" :class="styles.actions">
      <button
        v-for="action in actions"
        :key="action.id"
        type="button"
        :class="styles.action"
        :aria-label="action.label"
        :data-action="action.id"
        @click="emit('action', action.id)"
      >
        <IconBase :icon="action.icon" :size="16" />
      </button>
    </div>

    <button
      v-if="card && resolvedShowClose"
      type="button"
      :class="styles.close"
      :aria-label="closeLabel"
      @click="$emit('close')"
    >
      <!-- Figma close glyph: X spans 10.5px of the 16px box, 1px stroke
           (the registry "close" X is 8px wide). -->
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M4.125 4.125L19.875 19.875M19.875 4.125L4.125 19.875" />
      </svg>
    </button>

    <Switch
      v-else-if="!card && showToggle"
      :checked="isToggleChecked"
      :aria-label="toggleLabel ?? `Toggle ${label}`"
      :style="toggleStyle"
      @update:checked="setToggleChecked"
    />
  </div>
</template>
