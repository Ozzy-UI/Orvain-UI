<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import IconTile from '../IconTile/IconTile.vue';
import Text from '../Text/Text.vue';
import Logo from '../Asset/Logo.vue';
import type { LogoName } from '@orvain/assets';
import Badge from '../Badge/Badge.vue';
import IconButton from '../IconButton/IconButton.vue';
import { iconClose } from '@orvain/icons';
import Avatar from '../Avatar/Avatar.vue';
import type { AvatarProps } from '../Avatar/Avatar.vue';
import Switch from '../Switch/Switch.vue';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { enCommon, enGeneralContentLabel } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';

/** Leading visual: no visual, IconTile, Avatar, or a library Logo.
 * Brand/company/cardProvider accept a logoName and a custom leadingVisual override.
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
  /** Library logo for brand, company and cardProvider; leadingVisual overrides it. */
  logoName?: LogoName;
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
  closeLabel: undefined,
  toggleChecked:         undefined,
  showToggle:            false,
  defaultToggleChecked:  false,
  interactive:           false,
  hovered:               false,
  actionHover:           'row',
});

const t = useMessages(enCommon, enGeneralContentLabel);
const closeLabelText = computed(() => props.closeLabel ?? t('common.close'));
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
   *  (Music, Major Brand Logos, Card Providers); overrides logoName. */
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
    <IconTile v-if="type === 'leftIcon'" appearance="outline" intent="neutral" :size="size" :shape="interactive ? 'rounded' : 'circle'">
      <template v-if="$slots.icon" #default><slot name="icon" /></template>
    </IconTile>
    <Avatar v-if="type === 'avatar'" variant="image" :size="size === 'lg' ? 48 : 40" v-bind="avatarProps ?? {}" />
    <span v-if="type === 'brand' || type === 'company' || type === 'cardProvider'" :class="styles.plainVisual" aria-hidden="true">
      <slot name="leadingVisual"><Logo v-if="logoName" :name="logoName" :size="size === 'lg' ? 48 : 40" /></slot>
    </span>

    <div :class="styles.content">
      <div :class="styles.text">
        <div :class="styles.title">
          <!-- `title` keeps truncated (ellipsis) text readable on hover. -->
          <Text :size="size === 'lg' ? 16 : 14" weight="medium" truncate :class="styles.label" @pointerenter="titleWhenCut">{{ label }}</Text>
          <Text v-if="subLabel" :size="size === 'lg' ? 14 : 12" :tone="card ? 'secondary' : 'mutedOnFill'" truncate :class="styles.subLabel" @pointerenter="titleWhenCut">{{ subLabel }}</Text>
          <template v-if="card && resolvedShowBadge">
            <slot name="badge">
              <Badge intent="brand" appearance="soft" pill :size="size === 'lg' ? 'xs' : '2xs'">Badge</Badge> <!-- sample-text -->
            </slot>
          </template>
        </div>
        <Text v-if="!interactive || description" :size="size === 'lg' ? 16 : 14" tone="secondary" :class="styles.description">{{ description }}</Text>
      </div>
    </div>

    <!-- Plain row: Figma puts the badge after the text column, before the toggle. -->
    <template v-if="!card && resolvedShowBadge">
      <slot name="badge">
        <Badge intent="brand" appearance="soft" pill :size="size === 'lg' ? 'xs' : '2xs'">Badge</Badge> <!-- sample-text -->
      </slot>
    </template>

    <div v-if="actions && actions.length" :class="styles.actions">
      <IconButton
        v-for="action in actions"
        :key="action.id"
        :icon="action.icon"
        :size="40"
        shape="round"
        look="secondary"
        type="button"
        :class="styles.action"
        :aria-label="action.label"
        :data-action="action.id"
        @click="emit('action', action.id)"
      />
    </div>

    <IconButton v-if="card && resolvedShowClose" :icon="iconClose" :size="24" look="tertiary" :aria-label="closeLabelText" @click="$emit('close')" />

    <Switch
      v-else-if="!card && showToggle"
      :checked="isToggleChecked"
      :aria-label="toggleLabel ?? t('general.contentLabel.toggle', { label })"
      size="sm"
      @update:checked="setToggleChecked"
    />
  </div>
</template>
