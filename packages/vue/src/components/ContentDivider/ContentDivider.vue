<script setup lang="ts">
import { Comment, computed, Fragment, Text, type VNode } from 'vue';
import { clsx } from 'clsx';
import FlatButton from '../FlatButton/FlatButton.vue';
import IconButton from '../IconButton/IconButton.vue';
import styles from '@orvain/styles/components/ContentDivider/ContentDivider.module.css';

/** Figma "Type" axis — one value per Figma variant, camelCased from the Figma name. */
export type ContentDividerType =
  | 'sectionDivider'
  | 'centerLabelDivider'
  | 'orbDivider'
  | 'leftLabelDivider'
  | 'solidTextDivider'
  | 'iconButton'
  | 'textButton'
  | 'groupedIconButtons'
  | 'groupedTextButtons';
/** @deprecated The line is always solid; `dashed` is ignored. */
export type ContentDividerPattern = 'solid' | 'dashed';

/** Label size of `leftLabelDivider`: `md` (default, 14px) or `sm`, the 12px bold overline for a day line in a feed. */
export type ContentDividerLabelSize = 'md' | 'sm';
/** `brand` draws the label and the line in the brand colour (a "New" line in a feed). Default `default`. */
export type ContentDividerTone = 'default' | 'brand';

/** Item descriptor for the `groupedIconButtons` / `groupedTextButtons` types — one per cell. */
export interface ContentDividerGroupItem {
  /** Unique key for v-for. */
  key: string;
  /** Text label for `groupedTextButtons` — rendered as escaped text. */
  text?: string;
  /** Accessible name — required for `groupedIconButtons` (icon-only); optional for text where the label suffices. */
  'aria-label'?: string;
  /** Click handler. */
  onClick?: (event: MouseEvent) => void;
  /** Disable this individual button. */
  disabled?: boolean;
}

export interface ContentDividerProps {
  /** Figma "Type" axis — content layout (line only, centred label, orb, buttons, etc). */
  type?: ContentDividerType;
  /** @deprecated The line is always solid; this is ignored. */
  pattern?: ContentDividerPattern;
  /** Figma "Show Dash" — renders the trailing line on `leftLabelDivider` / `solidTextDivider`. */
  showDash?: boolean;
  /** Label size of `leftLabelDivider`. Default `md`; `sm` is the 12px bold overline. */
  labelSize?: ContentDividerLabelSize;
  /** Colour of the label and the line. Default `default`; `brand` for a "New" line. */
  tone?: ContentDividerTone;
  /** Accessible name for the centred button — required when `type="iconButton"` (icon-only). */
  buttonAriaLabel?: string;
  /** Items for `type="groupedIconButtons"` / `"groupedTextButtons"` — one cell per item. */
  groupItems?: ContentDividerGroupItem[];
  /** Accessible name for the `role="group"` wrapping the grouped buttons (e.g. "Pagination"). */
  groupAriaLabel?: string;
}

/** Types that render interactive controls. ARIA makes a separator's children
 *  presentational, so these drop `role="separator"` and expose the buttons
 *  (or group) directly; the lines stay aria-hidden. */
const CONTROL_TYPES: ReadonlySet<ContentDividerType> = new Set([
  'iconButton',
  'textButton',
  'groupedIconButtons',
  'groupedTextButtons',
]);

const props = withDefaults(defineProps<ContentDividerProps>(), {
  type: 'sectionDivider',
  showDash: true,
  labelSize: 'md',
  tone: 'default',
});

const slots = defineSlots<{
  /** Label / icon / button-text content. Used by `centerLabelDivider`, `leftLabelDivider`, `solidTextDivider`, `iconButton`, `textButton`. */
  default?(): VNode[];
  /** Icon of each `groupedIconButtons` cell (React's `groupItems[].icon`), auto-sized to 18×18 by CSS. */
  icon?(props: { item: ContentDividerGroupItem }): unknown;
}>();

const emit = defineEmits<{
  /** Emitted when the centred button is clicked — for `type="iconButton"` or `"textButton"`. */
  (event: 'buttonClick', mouseEvent: MouseEvent): void;
}>();

const TYPE_CLASS: Record<ContentDividerType, string | undefined> = {
  sectionDivider:     styles['type-sectionDivider'],
  centerLabelDivider: undefined,
  orbDivider:         undefined,
  leftLabelDivider:   styles['type-leftLabelDivider'],
  solidTextDivider:   styles['type-solidTextDivider'],
  iconButton:         undefined,
  textButton:         undefined,
  groupedIconButtons: undefined,
  groupedTextButtons: undefined,
};

const showLeadingLabel = computed(
  () => props.type === 'leftLabelDivider' || props.type === 'solidTextDivider',
);
const hasCenterSlot = computed(() => props.type !== 'sectionDivider' && !showLeadingLabel.value);
const isGrouped = computed(
  () => props.type === 'groupedIconButtons' || props.type === 'groupedTextButtons',
);
const hasControls = computed(() => CONTROL_TYPES.has(props.type));
const isLabelled = computed(() => showLeadingLabel.value || props.type === 'centerLabelDivider');

/** Labelled separators take their plain-text slot content as the accessible
 *  name. Called from the template so the slot is read during render. */
function labelText(): string | undefined {
  if (!isLabelled.value) return undefined;
  // Flatten fragments (e.g. `<template v-if>` wrappers) and skip comments;
  // anything other than text means the label isn't plain text — no name.
  const collect = (nodes: VNode[]): string | undefined => {
    let out = '';
    for (const n of nodes) {
      if (n.type === Comment) continue;
      if (n.type === Text) out += String(n.children ?? '');
      else if (n.type === Fragment && Array.isArray(n.children)) {
        const inner = collect(n.children as VNode[]);
        if (inner === undefined) return undefined;
        out += inner;
      } else return undefined;
    }
    return out;
  };
  const text = collect(slots.default?.() ?? [])?.trim();
  return text || undefined;
}

const rootClass = computed(() =>
  clsx(
    styles.root,
    TYPE_CLASS[props.type],
    props.labelSize === 'sm' && styles.labelSm,
    props.tone === 'brand' && styles.toneBrand,
  ),
);
</script>

<template>
  <div
    :role="hasControls ? undefined : 'separator'"
    :aria-orientation="hasControls ? undefined : 'horizontal'"
    :aria-label="labelText()"
    :class="rootClass"
    :data-type="type"
    :data-tone="tone === 'brand' ? tone : undefined"
  >
    <!-- leftLabelDivider / solidTextDivider: label first, then an optional trailing line. -->
    <template v-if="showLeadingLabel">
      <span :class="styles.leftLabel"><slot /></span>
      <span v-if="showDash" :class="styles.line" aria-hidden="true" />
    </template>

    <!-- Every other type: line — slot? — line. sectionDivider has gap=0 so the segments fuse. -->
    <template v-else>
      <span :class="styles.line" aria-hidden="true" />
      <span v-if="type === 'centerLabelDivider'" :class="styles.centerLabel"><slot /></span>
      <span v-if="type === 'orbDivider'" :class="styles.orb" aria-hidden="true" />
      <IconButton
        v-if="type === 'iconButton'"
        look="secondary"
        intent="neutral"
        size="sm"
        shape="round"
        :aria-label="buttonAriaLabel"
        @click="(e: MouseEvent) => emit('buttonClick', e)"
      >
        <slot />
      </IconButton>
      <FlatButton
        v-else-if="type === 'textButton'"
        variant="secondary"
        intent="neutral"
        size="xs"
        pill
        :aria-label="buttonAriaLabel"
        @click="(e: MouseEvent) => emit('buttonClick', e)"
      >
        <slot />
      </FlatButton>
      <div v-if="isGrouped" :class="styles.groupContainer" role="group" :aria-label="groupAriaLabel">
        <template v-if="type === 'groupedIconButtons'">
          <IconButton
            v-for="item in groupItems ?? []"
            :key="item.key"
            look="secondary"
            intent="neutral"
            size="sm"
            shape="round"
            :aria-label="item['aria-label']"
            :disabled="item.disabled"
            @click="(e: MouseEvent) => item.onClick?.(e)"
          ><slot name="icon" :item="item" /></IconButton>
        </template>
        <template v-else>
          <FlatButton
            v-for="item in groupItems ?? []"
            :key="item.key"
            variant="secondary"
            intent="neutral"
            size="xs"
            pill
            :aria-label="item['aria-label']"
            :disabled="item.disabled"
            @click="(e: MouseEvent) => item.onClick?.(e)"
          >{{ item.text }}</FlatButton>
        </template>
      </div>
      <span v-if="hasCenterSlot" :class="styles.line" aria-hidden="true" />
    </template>
  </div>
</template>
