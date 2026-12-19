<script setup lang="ts">
// Internal icon renderer. Library components draw their own icons with
// definitions (`<IconBase :icon="iconChevronDown" />`) and never import an icon
// set. Names (from consumer props) resolve through the icons the app registered
// (`registerIcons`, `@orvain/icons/all`); an unregistered name draws nothing
// until it is registered.
import { computed, useAttrs, useId, watch } from 'vue';
import {
  defaultIconStrokeWidth,
  defaultIconViewBox,
  resolveIconSize,
  resolveIconStroke,
  type IconDefinition,
  type IconSize,
  type IconStroke,
} from '@orvain/icons';
import { iconDefinitionOf, unregisteredIconName, warnUnregisteredIcon } from '../../internal/iconNames';
import styles from '@orvain/styles/components/Icon/IconBase.module.css';

/** Icons that point along the reading direction, mirrored right to left. Keyboard keys,
 *  text alignment, sidebars and diagonal arrows keep their drawing. */
const MIRROR_RTL = /^(?:arrow|chevron|carousel-chevron|mega-chevron|tree-chevron|flat-arrow)-(?:left|right)(?:-|$)|^right-arrow-head$|^breadcrumb-(?:sep-(?:arrow|head)|back)$/;

export interface IconBaseProps {
  /** The icon to draw: a definition (`iconChevronDown`) or, for values that come
   *  from a consumer prop, an icon name. */
  icon: IconDefinition | string | undefined;
  /** Px, or a step of the size scale: `xs` 12, `sm` 14, `md` 16, `lg` 20, `xl` 24. */
  size?: IconSize | number;
  /** The glyph colour (inline). `null` sets none, so a stylesheet's `color` on the svg applies. */
  color?: string | null;
  /** A width, or a preset: `regular` 1.5 (default), `medium` 1.6. */
  strokeWidth?: IconStroke | number;
  title?: string;
  /** A consumer's `iconProps` `name` override; wins over `icon`, as before. */
  name?: string;
}

const props = withDefaults(defineProps<IconBaseProps>(), {
  size: 24,
  color: 'currentColor',
  strokeWidth: defaultIconStrokeWidth,
});

const generated = useId();

const source = computed(() => props.name ?? props.icon);
const definition = computed(() => iconDefinitionOf(source.value));
// The definition's name (or an unregistered name) goes out as `data-icon-name`, so a component can tune one glyph
// (e.g. its stroke) without wrapping it.
watch(
  () => unregisteredIconName(source.value),
  (name) => {
    if (name !== null) warnUnregisteredIcon(name);
  },
  { immediate: true },
);

const mirrorClass = computed(() => (definition.value && MIRROR_RTL.test(definition.value.name) ? styles.mirrorRtl : undefined));
const resolvedBody = computed(() => definition.value?.body ?? '');

const pixelSize = computed(() => resolveIconSize(props.size));
const strokePx = computed(() => resolveIconStroke(props.strokeWidth));

const viewBox = computed(() => definition.value?.viewBox ?? defaultIconViewBox);

const titleId = computed(() => (props.title ? `orvain-icon-${generated}` : undefined));

// An icon is decorative unless it has been given a name. `title` is the
// Orvain-specific path, but a consumer passing the native `aria-label` /
// `aria-labelledby` through attribute fall-through must work too — previously
// those were silently overridden by `aria-hidden="true"`.
const attrs = useAttrs();
const hasAccessibleName = computed(
  () =>
    Boolean(props.title) ||
    attrs['aria-label'] !== undefined ||
    attrs['aria-labelledby'] !== undefined,
);
</script>

<template>
  <svg
    :width="pixelSize"
    :height="pixelSize"
    :viewBox="viewBox"
    fill="none"
    :stroke-width="strokePx"
    stroke-linecap="round"
    stroke-linejoin="round"
    focusable="false"
    :data-icon-name="definition?.name ?? (typeof source === 'string' ? source : undefined)"
    :role="hasAccessibleName ? 'img' : undefined"
    :aria-hidden="hasAccessibleName ? undefined : 'true'"
    :aria-labelledby="titleId"
    :style="color === null ? undefined : { color: color }"
    :class="mirrorClass"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title v-if="title" :id="titleId">{{ title }}</title>
    <g v-html="resolvedBody" />
  </svg>
</template>
