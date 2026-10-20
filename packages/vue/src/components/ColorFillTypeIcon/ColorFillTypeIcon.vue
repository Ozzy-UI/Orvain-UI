<script setup lang="ts">
import { computed, useId } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/ColorFillTypeIcon/ColorFillTypeIcon.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export type ColorType =
  | 'solid'
  | 'gradient'
  | 'radial'
  | 'angular'
  | 'diamond'
  | 'image'
  | 'video';

export interface ColorFillTypeIconProps {
  /** Figma "Type" — the fill kind drawn in the swatch (default `solid`). */
  colorType?: ColorType;
  /** Figma "Pill" — render a circular swatch instead of a rounded square. */
  pill?: boolean;
  disabled?: boolean;
  ariaLabelledby?: string;
}

const props = withDefaults(defineProps<ColorFillTypeIconProps>(), {
  colorType: 'solid',
  pill: false,
  disabled: false,
});
const { ariaLabel } = useAriaLabel();

/** Figma "Type" → swatch modifier class. */
const TYPE_CLASS: Record<ColorType, string> = {
  solid: styles.typeSolid!,
  gradient: styles.typeGradient!,
  radial: styles.typeRadial!,
  angular: styles.typeAngular!,
  diamond: styles.typeDiamond!,
  image: styles.typeImage!,
  video: styles.typeVideo!,
};

/** Accessible-name fallback for the icon-only swatch (no visible label). */
const TYPE_LABEL: Record<ColorType, string> = {
  solid: 'Solid fill',
  gradient: 'Linear gradient fill',
  radial: 'Radial gradient fill',
  angular: 'Angular gradient fill',
  diamond: 'Diamond gradient fill',
  image: 'Image fill',
  video: 'Video fill',
};

const swatchClass = computed(() => clsx(styles.swatch, TYPE_CLASS[props.colorType]));
const resolvedAriaLabel = computed(() =>
  ariaLabel.value ?? (props.ariaLabelledby ? undefined : TYPE_LABEL[props.colorType]),
);

// Unique gradient id per instance — keeps the document free of duplicate ids
// when several diamond swatches render together.
const gradientId = `cti-${useId()}`;
</script>

<template>
  <button
    type="button"
    :class="clsx(styles.root, pill && styles.pill, $attrs.class as string)"
    :disabled="disabled || undefined"
    :aria-label="resolvedAriaLabel"
    :aria-labelledby="ariaLabelledby"
  >
    <span :class="styles.halo" aria-hidden="true" />
    <span :class="swatchClass">
      <!-- Diamond — inline SVG (no CSS rhombus-gradient primitive exists). -->
      <svg
        v-if="colorType === 'diamond'"
        :class="styles.fillSvg"
        viewBox="0 0 20 20"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <g transform="matrix(6.1232e-17 1 -1 6.1232e-17 10 10)">
          <rect :id="`${gradientId}-q`" width="190" height="190" :fill="`url(#${gradientId})`" shape-rendering="crispEdges" />
          <use :href="`#${gradientId}-q`" transform="scale(1 -1)" />
          <use :href="`#${gradientId}-q`" transform="scale(-1 1)" />
          <use :href="`#${gradientId}-q`" transform="scale(-1 -1)" />
        </g>
        <defs>
          <linearGradient :id="gradientId" gradientUnits="userSpaceOnUse" x2="5" y2="5">
            <stop stop-color="#ffffff" offset="0" />
            <stop stop-color="#c7c7c7" offset="0.20192" />
            <stop stop-color="#ababab" offset="0.30288" />
            <stop stop-color="#8f8f8f" offset="0.40385" />
            <stop stop-color="#6e6e6e" offset="0.58413" />
            <stop stop-color="#4c4c4c" offset="0.76442" />
            <stop stop-color="#3b3b3b" offset="0.86538" />
            <stop stop-color="#2a2a2a" offset="0.96635" />
          </linearGradient>
        </defs>
      </svg>

      <!-- Image — Figma "image-02" (26×26, per-path stroke widths). -->
      <svg
        v-else-if="colorType === 'image'"
        :class="styles.glyphImage"
        viewBox="0 0 26 26"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3.25 17.3333L8.09214 12.4912C8.46 12.1234 8.95893 11.9167 9.47917 11.9167C9.99941 11.9167 10.4983 12.1234 10.8662 12.4912L15.1667 16.7917M15.1667 16.7917L16.7917 18.4167M15.1667 16.7917L17.3005 14.6578C17.6683 14.29 18.1673 14.0833 18.6875 14.0833C19.2077 14.0833 19.7067 14.29 20.0745 14.6578L22.75 17.3333"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M16.7917 8.66667C17.0908 8.66667 17.3333 8.42415 17.3333 8.125C17.3333 7.82585 17.0908 7.58333 16.7917 7.58333M16.7917 8.66667C16.4926 8.66667 16.25 8.42415 16.25 8.125C16.25 7.82585 16.4926 7.58333 16.7917 7.58333M16.7917 8.66667V7.58333"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M4.00613 21.3928C2.70833 19.8733 2.70833 17.5822 2.70833 13C2.70833 8.41779 2.70833 6.12668 4.00613 4.60716C4.19042 4.39138 4.39138 4.19042 4.60716 4.00613C6.12668 2.70833 8.41779 2.70833 13 2.70833C17.5822 2.70833 19.8733 2.70833 21.3928 4.00613C21.6086 4.19042 21.8096 4.39138 21.9938 4.60716C23.2917 6.12668 23.2917 8.41779 23.2917 13C23.2917 17.5822 23.2917 19.8733 21.9938 21.3928C21.8096 21.6086 21.6086 21.8096 21.3928 21.9938C19.8733 23.2917 17.5822 23.2917 13 23.2917C8.41779 23.2917 6.12668 23.2917 4.60716 21.9938C4.39138 21.8096 4.19042 21.6086 4.00613 21.3928Z"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>

      <!-- Video — Figma "video-replay" (20×20 play glyph). -->
      <svg
        v-else-if="colorType === 'video'"
        :class="styles.glyphVideo"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12.7878 10.2456C12.6405 10.7679 11.9445 11.137 10.5525 11.8751C9.20671 12.5886 8.53387 12.9455 7.99164 12.802C7.76746 12.7427 7.56321 12.6301 7.39847 12.475C7.00004 12.0998 7.00004 11.372 7.00004 9.91663C7.00004 8.46121 7.00004 7.73344 7.39847 7.35825C7.56321 7.20313 7.76746 7.09053 7.99164 7.03124C8.53387 6.88783 9.20671 7.2446 10.5525 7.95815C11.9445 8.69629 12.6405 9.06538 12.7878 9.58763C12.8485 9.80321 12.8485 10.03 12.7878 10.2456Z"
          stroke="currentColor"
          stroke-linejoin="round"
        />
      </svg>
    </span>
  </button>
</template>
