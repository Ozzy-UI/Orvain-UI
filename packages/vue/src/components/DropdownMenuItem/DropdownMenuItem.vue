<script setup lang="ts">
import { computed, h, useAttrs, useSlots, type FunctionalComponent } from 'vue';
import { clsx } from 'clsx';
import Avatar from '../Avatar/Avatar.vue';
import Badge from '../Badge/Badge.vue';
import IconBase from '../Icon/IconBase.vue';
import { iconCheckBadge, iconCheckStraight, iconChevronRight, iconInfoCircle, iconKbdChevronRight } from '@orvain/icons';
import KbdKey from '../KbdKey/KbdKey.vue';
import type { KbdKeyArrow } from '../KbdKey/KbdKey.vue';
import type { AvatarProps } from '../Avatar/Avatar.vue';
import { enCommon, menuMatchParts } from '@orvain/utils';
import Highlight from '../Highlight/Highlight.vue';
import { useMessages } from '../../internal/useMessages';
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

/** Compact row height in px. Leave unset for the standard 48px row; `48` is the
 *  compact row at 48 (no hover stroke, inset focus ring, 20px glyph). */
export type DropdownMenuItemRowSize = 36 | 40 | 44 | 48;

/** Choice row: `single` is a `menuitemradio` with a trailing check, `multiple` a
 *  `menuitemcheckbox`; both show the trailing check on the checked row. */
export type DropdownMenuItemSelection = 'single' | 'multiple';

/** Colour of the resting fill of `highlightSelected`: the grey hover wash or the brand tint. */
export type DropdownMenuItemHighlightTone = 'neutral' | 'brand';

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
  /** Compact row height in px (Basic style): `36`, `40`, `44` (room for a second
   *  line) or `48` (a roomy context menu row: 12px inset, 8px gap, 20px glyph).
   *  Unset keeps the standard 48px row. Hover and pressed change the fill only; focus is an
   *  inset blue ring. */
  rowSize?: DropdownMenuItemRowSize;
  /** Choice row (not in Figma): `single` is a `menuitemradio` (a bare check on the
   *  right of the selected row), `multiple` a `menuitemcheckbox` (the same trailing
   *  check). The state is `checked`. The check
   *  slot is always reserved, so rows never jump. Sets `rowSize` to 36 unless given,
   *  and replaces the trailing checkbox (`showCheckbox`) and the default leading
   *  glyph (fill the `leading` slot to keep one). Unset keeps the row as it was. */
  selection?: DropdownMenuItemSelection;
  /** Second muted line under the label (not in Figma). Works on the compact rows;
   *  `:row-size="44"` is the row that fits it. Also the `secondLine` slot. */
  secondLine?: string;
  /** Round done mark in the trailing slot (not in Figma). `true` fills it with a
   *  tick and mutes the label, `false` draws the empty ring, unset draws nothing.
   *  A done row also says "Done" to screen readers (`common.done`). */
  done?: boolean;
  /** Lets the fill rest on the checked row (`aria-checked="true"`), so a menu
   *  shows its current choice without a sliding highlight. Off by default. */
  highlightSelected?: boolean;
  /** With `highlightSelected`: the colour of the resting fill. `neutral` (default) is the grey
   *  hover wash, `brand` the brand tint (a menu whose current choice is the highlighted one). */
  highlightTone?: DropdownMenuItemHighlightTone;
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
   *  ("More information: Label"). Default `common.moreInformation` ("More information"). */
  infoLabel?: string;
  /** Armed: a destructive row that asks once. The row turns the error fill with
   *  white text, and shows `armedLabel` (when given) instead of `label`. */
  armed?: boolean;
  /** What an armed row says ("Click again to remove"). */
  armedLabel?: string;
  /** The row's action just succeeded ("Link copied"): the leading glyph turns the
   *  success colour, and `doneLabel` (when given) shows instead of `label` in it.
   *  Not the round `done` mark. */
  success?: boolean;
  /** What a succeeded row says, in the success colour. */
  doneLabel?: string;
  /** Marks the letters of `label` (and `secondLine`) that match this query: the
   *  first case-insensitive match is drawn bold in ink (`<Highlight tone="strong">`).
   *  Empty or no match draws the plain text. */
  highlight?: string;
  /** The name type-ahead matches (`data-label`). Defaults to `label`. */
  typeaheadLabel?: string;
  /** The row opens a flyout (submenu): `aria-haspopup="menu"`, `aria-expanded`
   *  from `expanded`, and a muted chevron that nudges right on hover. */
  flyout?: boolean;
  /** With `flyout`: the flyout is open (the row keeps a soft fill). */
  expanded?: boolean;
  /** Lets the label wrap: long text breaks onto more lines and the row grows
   *  from its `rowSize` height (6px block padding, `--cmp-pb`). */
  wrap?: boolean;
  /** Keeps a long label on one line, cut with an ellipsis before the trailing slot
   *  (a dialling code, a value), instead of running into it. Default false. */
  truncate?: boolean;
  /** The row draws no fill at rest or on hover: the list it sits in draws one
   *  highlight that slides under the pointer or focus. Pressed, expanded, armed
   *  and focus still show. */
  bare?: boolean;
  /** An inline tag after the label (a model name, a status chip), 6px from it. Also the `tag` slot. */
  tag?: string;
  /** The roomier two-line row (opt-in): 9px block padding (`--cmp-roomy-pb`), an 18px
   *  title line, 2px gap and a 12.5/500 second line on 17px, so a row with a
   *  `secondLine` is 55px. Unset keeps the compact rows. */
  roomy?: boolean;
  /** The bolder 16px chevron (`iconChevronRight`) instead of the thin keyboard chevron,
   *  also on compact rows (opt-in). */
  boldChevron?: boolean;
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
  done: undefined,
  highlightSelected: false,
  highlightTone: 'neutral',
  showInfo: false,
  infoLabel: undefined,
  armed: false,
  armedLabel: undefined,
  success: false,
  doneLabel: undefined,
  highlight: undefined,
  typeaheadLabel: undefined,
  flyout: false,
  expanded: false,
  wrap: false,
  truncate: false,
  bare: false,
  tag: undefined,
  roomy: false,
  boldChevron: false,
});
const t = useMessages(enCommon);
const infoText = computed(() => props.infoLabel ?? t('common.moreInformation'));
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
  /** Overrides `secondLine`. */
  secondLine?(): unknown;
  /** Overrides `tag`: an inline tag after the label. */
  tag?(): unknown;
  /** Trailing slot after the text (not in Figma): a value, a time or any small
   *  node. Muted, tabular figures, never wraps. */
  trailing?(): unknown;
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
const size = computed(() => props.rowSize ?? (props.selection ? 36 : undefined));
const isChoice = computed(() => props.selection != null);
const slots = useSlots();
const hasSecondLine = computed(() => props.secondLine != null || !!slots.secondLine);
const hasTrailing = computed(() => !!slots.trailing || props.done !== undefined);

const rootClass = computed(() =>
  clsx(
    styles.root,
    isDescription.value && styles.description,
    size.value === 36 && styles.rowSize36,
    size.value === 40 && styles.rowSize40,
    size.value === 44 && styles.rowSize44,
    size.value === 48 && styles.rowSize48,
    props.wrap && styles.wrap,
    props.truncate && styles.truncate,
    props.roomy && styles.roomy,
    props.bare && styles.bare,
    props.armed && styles.armed,
    props.success && styles.success,
    hasSecondLine.value && styles.twoLine,
    props.done && styles.doneRow,
    props.highlightSelected && styles.restHighlight,
    props.highlightSelected && props.highlightTone === 'brand' && styles.restHighlightBrand,
    props.selection && styles.selection,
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
    isDescription.value && styles.description,
    props.spacing && spacingClassMap[props.spacing],
    (!props.showCheckbox || isChoice.value) && styles.infoNoCheckbox,
    props.disabled && styles.infoDisabled,
  ),
);

const infoName = computed(() => (props.label ? `${infoText.value}: ${props.label}` : infoText.value));

const role = computed(() =>
  props.selection === 'single'
    ? 'menuitemradio'
    : props.selection === 'multiple' || props.showCheckbox
      ? 'menuitemcheckbox'
      : 'menuitem',
);
const attrs = useAttrs();
const isOption = computed(() => attrs.role === 'option');
const ariaChecked = computed(() =>
  !isOption.value && (isChoice.value || props.showCheckbox) ? (props.checked ? 'true' : 'false') : undefined,
);
const ariaSelected = computed(() => (isOption.value ? (props.checked ? 'true' : 'false') : undefined));
const labelParts = computed(() => (props.highlight && props.label ? menuMatchParts(props.label, props.highlight) : null));
const secondParts = computed(() => (props.highlight && props.secondLine ? menuMatchParts(props.secondLine, props.highlight) : null));
const showArmed = computed(() => props.armed && props.armedLabel != null);
const showDone = computed(() => !showArmed.value && props.success && props.doneLabel != null);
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
    :aria-selected="ariaSelected"
    :aria-haspopup="flyout ? 'menu' : undefined"
    :aria-expanded="flyout ? (expanded ? 'true' : 'false') : undefined"
    :data-label="typeaheadLabel ?? label"
    :aria-label="ariaLabel"
    :aria-disabled="href != null && disabled ? 'true' : undefined"
    :disabled="href != null ? undefined : disabled"
    :data-state="state"
    :data-row-size="size"
    v-bind="$attrs"
    @click="(e: MouseEvent) => emit('click', e)"
  >
    <span :class="styles.main">
      <!-- Leading visual -->
      <template v-if="showLeading && (!isChoice || $slots.leading)">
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
          <span :class="styles.label"
            ><span v-if="showArmed" :class="styles.armedText">{{ armedLabel }}</span
            ><span v-else-if="showDone" :class="styles.doneText">{{ doneLabel }}</span
            ><slot v-else name="label"
              ><template v-if="labelParts"
                ><template v-for="(p, i) in labelParts" :key="i"
                  ><Highlight v-if="p.match" tone="strong">{{ p.text }}</Highlight
                  ><span v-else>{{ p.text }}</span></template
                ></template
              ><template v-else>{{ label }}</template></slot
            ></span
          ><span v-if="tag != null || $slots.tag" :class="styles.titleTag"><slot name="tag">{{ tag }}</slot></span
          >
          <span v-if="!isDescription && showSubLabel" :class="styles.subLabel">
            <slot name="subLabel">{{ subLabel }}</slot>
          </span>
          <template v-if="isDescription && showTitleBadge">
            <slot name="swapBadge">
              <Badge :intent="disabled ? 'disabled' : 'brand'" appearance="fill" size="xs" :pill="pill"><slot name="badgeLabel">{{ badgeLabel }}</slot></Badge>
            </slot>
          </template>
        </span>
        <span v-if="isDescription && (description != null || $slots.description)" :class="styles.descriptionText">
          <slot name="description">{{ description }}</slot>
        </span>
        <span v-if="!isDescription && hasSecondLine" :class="styles.secondLine">
          <slot name="secondLine"
            ><template v-if="secondParts"
              ><template v-for="(p, i) in secondParts" :key="i"
                ><Highlight v-if="p.match" tone="strong">{{ p.text }}</Highlight
                ><span v-else>{{ p.text }}</span></template
              ></template
            ><template v-else>{{ secondLine }}</template></slot
          >
        </span>
      </span>
    </span>

    <!-- Trailing value / time / done mark -->
    <span v-if="hasTrailing" :class="styles.trailing">
      <slot name="trailing" />
      <span
        v-if="done !== undefined"
        :class="[styles.doneMark, done && styles.doneMarkOn]"
        :data-done="done"
        :aria-hidden="done ? undefined : 'true'"
      >
        <IconBase :icon="iconCheckStraight" :size="16" :stroke-width="2" />
        <span v-if="done" :class="styles.srOnly">{{ t('common.done') }}</span>
      </span>
    </span>

    <!-- Shortcut chips (Selection List: one outlined Kbd cap) -->
    <KbdKey v-if="showShortcut && spacing" :class="styles.kbd" :arrow="shortcutArrow" aria-hidden="true">
      <template v-for="(key, i) in shortcuts" :key="i">
        <slot name="shortcuts" :shortcut="key" :index="i">{{ key }}</slot>
      </template>
    </KbdKey>
    <span v-if="showShortcut && !spacing" :class="styles.shortcuts" aria-hidden="true">
      <KbdKey v-for="(key, i) in shortcuts" :key="i" :class="styles.shortcutKey">
        <slot name="shortcuts" :shortcut="key" :index="i">{{ key }}</slot>
      </KbdKey>
    </span>

    <!-- Trailing badge -->
    <Badge v-if="showBadge" :intent="disabled ? 'disabled' : 'brand'" appearance="fill" size="xs" :pill="pill"><slot name="badgeLabel">{{ badgeLabel }}</slot></Badge>

    <!-- Trailing arrow -->
    <span v-if="showArrow || flyout" :class="[styles.arrow, flyout && !$slots.swapArrow && styles.flyoutArrow, boldChevron && !$slots.swapArrow && styles.boldArrow]" aria-hidden="true">
      <slot name="swapArrow">
        <IconBase v-if="boldChevron" :icon="iconChevronRight" :size="16" />
        <IconBase v-else :icon="iconKbdChevronRight" :size="16" :stroke-width="1" />
      </slot>
    </span>

    <span v-if="showInfo" :class="styles.infoSpacer" aria-hidden="true" />

    <!-- Trailing check (single and multiple choice): one Icon check -->
    <span
      v-if="isChoice"
      :class="[styles.selectCheck, checked && styles.selectCheckOn]"
      aria-hidden="true"
    >
      <IconBase :icon="iconCheckStraight" :size="16" :stroke-width="2" />
    </span>

    <!-- Trailing checkbox -->
    <template v-if="showCheckbox && !isChoice">
      <span v-if="$slots.swapCheckbox" :class="styles.swapSlot">
        <slot name="swapCheckbox" />
      </span>
      <span v-else :class="[styles.checkbox, checked && styles.checkboxChecked]" aria-hidden="true">
        <IconBase v-if="checked" :icon="iconCheckStraight" :size="16" :stroke-width="2" :class="styles.checkboxTick" />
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
