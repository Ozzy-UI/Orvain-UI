<script setup lang="ts">
import { computed, h, type FunctionalComponent } from 'vue';
import { clsx } from 'clsx';
import Avatar from '../Avatar/Avatar.vue';
import IconBase from '../Icon/IconBase.vue';
import { iconCheckBadge, iconCheckStraight, iconInfoCircle, iconKbdChevronRight } from '@orvain/icons';
import KbdKey from '../KbdKey/KbdKey.vue';
import type { KbdKeyArrow } from '../KbdKey/KbdKey.vue';
import type { AvatarProps } from '../Avatar/Avatar.vue';
import styles from '@orvain/styles/components/DropdownMenuItem/DropdownMenuItem.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "🧩 Type" axis — the leading visual. */
export type DropdownMenuItemType = 'icon' | 'iconContainer' | 'avatar';

/** Figma "🌼 Style" axis (sans Pill) — single-line vs two-line + inline badge. */
export type DropdownMenuItemVariant = 'basic' | 'description';

/**
 * Figma "🖱️ State" axis (sans Disabled, which is the native `disabled` prop).
 * `hover` / `focused` also light up from real pointer / keyboard interaction.
 */
export type DropdownMenuItemState =
  | 'default'
  | 'hover'
  | 'focused'
  | 'activeNeutral'
  | 'activeBrand';

/** Selection List [1.0] "🎨 Application" axis — tints the leading icon / label. */
export type DropdownMenuItemApplication = 'primary' | 'secondary' | 'error';

/** Selection List [1.0] "🧩 Type" axis (sm - Space / md - Space). */
export type DropdownMenuItemSpacing = 'sm' | 'md';

export interface DropdownMenuItemProps {
  /** Figma editTitleLabel — primary label. */
  label?: string;
  /** Figma subLabel — inline secondary text (Basic style). */
  subLabel?: string;
  /** Figma showSubLabel — render the inline sub-label (Basic style). */
  showSubLabel?: boolean;
  /** Figma editDescriptions — second-line text (Description style). */
  description?: string | null;
  /** Figma "Style" axis. */
  variant?: DropdownMenuItemVariant;
  /** Figma "Type" axis — leading visual. */
  type?: DropdownMenuItemType;
  /** Figma "Pill" axis — full-radius surfaces. */
  pill?: boolean;
  /** Figma "State" axis — forces the visual state (Storybook / controlled). */
  state?: DropdownMenuItemState;
  /** Native `disabled` (Figma State=Disabled). */
  disabled?: boolean;
  /** Figma showRightIcons — render the leading visual. */
  showLeading?: boolean;
  /** Figma titleShowBadge — render the inline badge next to the label (Description style). */
  showTitleBadge?: boolean;
  /** Figma rightBadge — render a trailing badge chip. */
  showBadge?: boolean;
  /** Badge chip text (inline + trailing). */
  badgeLabel?: string;
  /** Figma rightShowArrow — render the trailing chevron. */
  showArrow?: boolean;
  /** Figma showCheckBox — render the trailing checkbox indicator. */
  showCheckbox?: boolean;
  /** Trailing checkbox checked state (drives `aria-checked`). */
  checked?: boolean;
  /** Figma showShortcut — render the keyboard shortcut chips. */
  showShortcut?: boolean;
  /** Shortcut chip glyphs. */
  shortcuts?: string[];
  /** Renders the row as a link (`<a href>`) for menu items that navigate.
   *  A disabled link drops its `href` and is marked `aria-disabled`. */
  href?: string;
  /** Figma Selection List "Application" — Primary (brand icon), Secondary (grey
   *  icon + label) or Error (red icon + label, pink hover). Omit for the
   *  Dropdown Items [1.0] colours. */
  application?: DropdownMenuItemApplication;
  /** Figma Selection List "Type" (sm / md - Space). Opts the row into the
   *  Selection List geometry: 32px icon slot, 8 / 12px padding, 16px radius,
   *  shortcuts drawn as one outlined `<KbdKey>` cap, muted chevron. */
  spacing?: DropdownMenuItemSpacing;
  /** Figma Selection List "Shadow?" — square outlined card with a light shadow. */
  shadow?: boolean;
  /** Directional glyph inside the Selection List `<KbdKey>` cap (e.g. `left` for "‹ ⌘R"). */
  shortcutArrow?: KbdKeyArrow;
  /** Figma "Skeuomorphic Buttons" info button (24px, before the checkbox), drawn
   *  on the Disabled rows of Type=Icon Container / Avatars. Opt-in. It stays
   *  focusable and clickable while the row is disabled, and is a sibling
   *  `menuitem` of the row (keeps the APG menu valid). Opens nothing itself:
   *  it emits `info`. */
  showInfo?: boolean;
  /** Accessible name of the info button; the row label is appended
   *  ("More information: Label"). */
  infoLabel?: string;
  /** Overrides forwarded to the inner `<Avatar>`.
   *  @example <DropdownMenuItem :avatar-props="{ variant: 'image' }" /> */
  avatarProps?: Partial<AvatarProps>;
}

const props = withDefaults(defineProps<DropdownMenuItemProps>(), {
  shortcuts: () => [],
  showSubLabel: true,
  variant: 'basic',
  type: 'icon',
  pill: false,
  state: 'default',
  disabled: false,
  showLeading: true,
  showTitleBadge: true,
  showBadge: false,
  showArrow: false,
  showCheckbox: true,
  checked: false,
  showShortcut: false,
  shadow: false,
  showInfo: false,
  infoLabel: 'More information',
});
const { ariaLabel } = useAriaLabel();

// Attributes (class, style, listeners) always land on the row <button>, also
// when the info button adds a wrapper around it.
defineOptions({ inheritAttrs: false });

defineSlots<{
  /** Figma swapRightIcon — leading content override. */
  leading?(): unknown;
  /** Figma swapRightArrow — trailing chevron override. */
  swapArrow?(): unknown;
  /** Figma swapCheckBox — trailing checkbox override. */
  swapCheckbox?(): unknown;
  /** Replaces the inline title badge (Description style), e.g. a `<Badge>` in another tone. */
  swapBadge?(): unknown;
  /** Overrides `label`. */
  label?(): unknown;
  /** Overrides `subLabel`. */
  subLabel?(): unknown;
  /** Overrides `description`. */
  description?(): unknown;
  /** Overrides `badgeLabel` in both the title and the trailing badge chip. */
  badgeLabel?(): unknown;
  /** Renders each entry of `shortcuts` (e.g. a glyph for `⌘`); falls back to the string. */
  shortcuts?(props: { shortcut: string; index: number }): unknown;
}>();

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void;
  (e: 'info', event: MouseEvent): void;
}>();

/** Renders a `role="none"` wrapper only when the info button is shown, so the
 *  default output stays a single `<button>`. */
const InfoWrap: FunctionalComponent<{ on: boolean; cls: string }> = (p, { slots }) =>
  p.on ? h('div', { role: 'none', class: p.cls }, slots.default?.()) : slots.default?.();
InfoWrap.props = ['on', 'cls'];

const typeClassMap: Record<DropdownMenuItemType, string | undefined> = {
  icon:          undefined,
  iconContainer: styles.typeIconContainer,
  avatar:        styles.typeAvatar,
};

const applicationClassMap: Record<DropdownMenuItemApplication, string | undefined> = {
  primary:   styles.appPrimary,
  secondary: styles.appSecondary,
  error:     styles.appError,
};

const spacingClassMap: Record<DropdownMenuItemSpacing, string | undefined> = {
  sm: styles.spacingSm,
  md: styles.spacingMd,
};

const stateClassMap: Record<DropdownMenuItemState, string | undefined> = {
  default:       undefined,
  hover:         styles.stateHover,
  focused:       styles.stateFocused,
  activeNeutral: styles.stateActiveNeutral,
  activeBrand:   styles.stateActiveBrand,
};

const isDescription = computed(() => props.variant === 'description');

const rootClass = computed(() =>
  clsx(
    styles.root,
    typeClassMap[props.type],
    isDescription.value && styles.description,
    props.pill && styles.pill,
    props.spacing && spacingClassMap[props.spacing],
    props.application && applicationClassMap[props.application],
    props.shadow && styles.shadow,
    stateClassMap[props.state],
    props.disabled && styles.disabled,
  ),
);

const infoWrapClass = computed(() =>
  clsx(
    styles.infoWrap,
    typeClassMap[props.type],
    isDescription.value && styles.description,
    props.spacing && spacingClassMap[props.spacing],
    !props.showCheckbox && styles.infoNoCheckbox,
    props.disabled && styles.infoDisabled,
  ),
);

const infoName = computed(() => (props.label ? `${props.infoLabel}: ${props.label}` : props.infoLabel));

const role = computed(() => (props.showCheckbox ? 'menuitemcheckbox' : 'menuitem'));
const ariaChecked = computed(() =>
  props.showCheckbox ? (props.checked ? 'true' : 'false') : undefined,
);
</script>

<template>
  <InfoWrap :on="showInfo" :cls="infoWrapClass">
  <component
    :is="href != null ? 'a' : 'button'"
    :type="href != null ? undefined : 'button'"
    :href="href != null && !disabled ? href : undefined"
    :class="rootClass"
    :role="role"
    :aria-checked="ariaChecked"
    :aria-label="ariaLabel"
    :aria-disabled="href != null && disabled ? 'true' : undefined"
    :disabled="href != null ? undefined : disabled"
    :data-state="state"
    v-bind="$attrs"
    @click="(e: MouseEvent) => emit('click', e)"
  >
    <span :class="styles.main">
      <!-- Leading visual -->
      <template v-if="showLeading">
        <span v-if="type === 'iconContainer'" :class="styles.iconContainer">
          <span :class="styles.leading">
            <slot name="leading">
              <IconBase :icon="iconCheckBadge" :size="20" :stroke-width="1.8" />
            </slot>
          </span>
        </span>
        <template v-else-if="type === 'avatar'">
          <slot name="leading">
            <!-- Figma Avatar [1.0]: 32px on Basic rows, 56px on Description rows. -->
            <Avatar variant="icon" :size="isDescription ? 56 : 32" v-bind="avatarProps ?? {}" />
          </slot>
        </template>
        <span v-else :class="styles.leading">
          <slot name="leading">
            <IconBase :icon="iconCheckBadge" :size="20" :stroke-width="1.8" />
          </slot>
        </span>
      </template>

      <!-- Text -->
      <span :class="styles.content">
        <span :class="styles.titleRow">
          <span :class="styles.label"><slot name="label">{{ label }}</slot></span>
          <span v-if="!isDescription && showSubLabel" :class="styles.subLabel">
            <slot name="subLabel">{{ subLabel }}</slot>
          </span>
          <template v-if="isDescription && showTitleBadge">
            <slot name="swapBadge">
              <span :class="styles.badge"><slot name="badgeLabel">{{ badgeLabel }}</slot></span>
            </slot>
          </template>
        </span>
        <span v-if="isDescription && (description != null || $slots.description)" :class="styles.descriptionText">
          <slot name="description">{{ description }}</slot>
        </span>
      </span>
    </span>

    <!-- Shortcut chips (Selection List: one outlined Kbd cap) -->
    <KbdKey v-if="showShortcut && spacing" :class="styles.kbd" :arrow="shortcutArrow" aria-hidden="true">
      <template v-for="(key, i) in shortcuts" :key="i">
        <slot name="shortcuts" :shortcut="key" :index="i">{{ key }}</slot>
      </template>
    </KbdKey>
    <span v-if="showShortcut && !spacing" :class="styles.shortcuts" aria-hidden="true">
      <span v-for="(key, i) in shortcuts" :key="i" :class="styles.shortcutKey">
        <slot name="shortcuts" :shortcut="key" :index="i">{{ key }}</slot>
      </span>
    </span>

    <!-- Trailing badge -->
    <span v-if="showBadge" :class="styles.badge"><slot name="badgeLabel">{{ badgeLabel }}</slot></span>

    <!-- Trailing arrow -->
    <span v-if="showArrow" :class="styles.arrow" aria-hidden="true">
      <slot name="swapArrow">
        <IconBase :icon="iconKbdChevronRight" :size="16" :stroke-width="1" />
      </slot>
    </span>

    <span v-if="showInfo" :class="styles.infoSpacer" aria-hidden="true" />

    <!-- Trailing checkbox -->
    <template v-if="showCheckbox">
      <span v-if="$slots.swapCheckbox" :class="styles.swapSlot">
        <slot name="swapCheckbox" />
      </span>
      <span v-else :class="[styles.checkbox, checked && styles.checkboxChecked]" aria-hidden="true">
        <span :class="styles.checkboxBox" />
        <IconBase v-if="checked" :icon="iconCheckStraight" :size="12" :stroke-width="2.5" :class="styles.checkboxTick" />
      </span>
    </template>
  </component>
  <button
    v-if="showInfo"
    type="button"
    role="menuitem"
    :class="styles.infoButton"
    :aria-label="infoName"
    @click="(e) => emit('info', e)"
  >
    <IconBase :icon="iconInfoCircle" :size="16" :stroke-width="2.25" />
  </button>
  </InfoWrap>
</template>
