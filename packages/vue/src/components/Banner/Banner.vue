<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconAlertTriangle } from '@orvain/icons';
import { useDismissWithExit } from '../../internal/useDismissWithExit';
import LinkButton from '../LinkButton/LinkButton.vue';
import CloseButton from '../../internal/CloseButton.vue';
import styles from '@orvain/styles/components/Banner/Banner.module.css';

export type BannerIntent = 'error' | 'warning' | 'success' | 'information' | 'feature';
export type BannerAppearance = 'filled' | 'light' | 'lighter' | 'stroke';
export type BannerShape = 'bar' | 'card';

export interface BannerProps {
  /** Figma "🚦 Status" axis. */
  intent?: BannerIntent;
  /** Figma "🎨 Appearance" axis. */
  appearance?: BannerAppearance;
  /** Figma "✏️ Edit Text" — banner title. */
  title?: string;
  /** Figma "Left Icon" axis — show the leading status icon. */
  leftIcon?: boolean;
  /** Figma "Description" axis — show the description segment. */
  description?: boolean;
  /** Figma "✏️ Edit Description" — description text. */
  descriptionText?: string;
  /** Figma "Link Button" axis — show the trailing action button. */
  linkButton?: boolean;
  /** Action button label. */
  actionLabel?: string;
  /** Action button click handler. */
  onAction?: (event: MouseEvent) => void;
  /** Figma "Dismiss Icon" axis — show the dismiss button. */
  dismissIcon?: boolean;
  /** Dismiss button click handler. */
  onDismiss?: () => void;
  /** Accessible name for the icon-only dismiss button. */
  dismissAriaLabel?: string;
  /**
   * Visually hidden prefix read before the title ("Error: …") so screen
   * readers hear the intent, which is otherwise shown only by colour and
   * icon. Defaults to the intent name; pass `''` to omit.
   */
  intentLabel?: string;
  /** ARIA role override (defaults to "alert" for error, "status" otherwise). */
  role?: string;
  /** `bar` (default, Figma) or `card` (website inline tip). */
  shape?: BannerShape;
}

const props = withDefaults(defineProps<BannerProps>(), {
  intent: 'error',
  appearance: 'filled',
  leftIcon: true,
  description: true,
  linkButton: true,
  dismissIcon: true,
  dismissAriaLabel: 'Dismiss',
  shape: 'bar',
});

defineSlots<{
  /** Override the intent's default left icon. */
  swapLeftIcon?(): unknown;
  /** Replaces `title` (after the visually hidden intent prefix). */
  title?(): unknown;
  /** Replaces `descriptionText`; shown when `description` is on. */
  descriptionText?(): unknown;
  /** Replaces `actionLabel`; the link renders when `linkButton` is on. */
  actionLabel?(): unknown;
}>();

const slots = useSlots();
const { el: rootEl, dismiss } = useDismissWithExit(() => props.onDismiss);

const INTENT_CLASS: Record<BannerIntent, string> = {
  error:       styles.intentError!,
  warning:     styles.intentWarning!,
  success:     styles.intentSuccess!,
  information: styles.intentInformation!,
  feature:     styles.intentFeature!,
};

const APPEARANCE_CLASS: Record<BannerAppearance, string> = {
  filled:  styles.appFilled!,
  light:   styles.appLight!,
  lighter: styles.appLighter!,
  stroke:  styles.appStroke!,
};

const rootClass = computed(() =>
  clsx(styles.root, INTENT_CLASS[props.intent], APPEARANCE_CLASS[props.appearance], props.shape === 'card' && styles.shapeCard),
);

const showLeftIcon = computed(() => props.leftIcon || !!slots.swapLeftIcon);

const resolvedRole = computed(() => props.role ?? (props.intent === 'error' ? 'alert' : 'status'));

const INTENT_LABEL: Record<BannerIntent, string> = {
  error:       'Error',
  warning:     'Warning',
  success:     'Success',
  information: 'Information',
  feature:     'Feature',
};

const resolvedIntentLabel = computed(() => props.intentLabel ?? INTENT_LABEL[props.intent]);

/*
 * Figma's Banner icons are drawn on a 20px grid with 1.5px strokes — the
 * shared @orvain/icons glyphs are 24px-grid and render larger / thinner when
 * scaled to 20px, so the banner inlines Figma's own paths (see template).
 * The warning triangle is the registry's 24-grid `alert-triangle`, stroked at
 * 1.8 so it draws 1.5px at 20px like the others.
 *
 * Success uses Figma's check-circle and Error an x-circle (QA review: a check
 * says "done"), each with the glyph knocked out in --ban-knock. Feature uses the happy face on every
 * appearance — Figma's Feature/Filled layer is filled white by mistake and
 * exports as a plain disc; the intended glyph is the outline face.
 */
const statusIcon = computed<'warning' | 'information' | 'feature' | 'error' | 'check'>(() => {
  if (props.intent === 'warning') return 'warning';
  if (props.intent === 'information') return 'information';
  if (props.intent === 'feature') return 'feature';
  if (props.intent === 'error') return 'error';
  return 'check';
});
</script>

<template>
  <div ref="rootEl" :role="resolvedRole" :class="rootClass">
    <span v-if="showLeftIcon" :class="styles.icon" aria-hidden="true">
      <slot name="swapLeftIcon">
        <IconBase v-if="statusIcon === 'warning'" :icon="iconAlertTriangle" :size="20" :stroke-width="1.8" />
        <svg
          v-else-if="statusIcon === 'information'"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M18.33 10A8.33 8.33 0 1 0 1.67 10a8.33 8.33 0 0 0 16.66 0Z"
            stroke="currentColor"
            stroke-width="1.5"
          />
          <path d="M10 9.17v4.58" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          <circle cx="10" cy="6.67" r="0.83" fill="currentColor" />
        </svg>
        <svg
          v-else-if="statusIcon === 'feature'"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            transform="translate(1.0417 1.0417) scale(1.25)"
            d="M4.5 9.16667C5.10808 9.97627 6.0762 10.5 7.16667 10.5C8.25713 10.5 9.22527 9.97627 9.83333 9.16667M9.16667 4.5C9.16667 4.5 8.5 5.16667 8.5 5.83333C9 5.16667 10 5.16667 10.5 5.83333M5.16667 4.5C5.16667 4.5 5.83333 5.16667 5.83333 5.83333C5.33333 5.16667 4.33333 5.16667 3.83333 5.83333M13.8333 7.16667C13.8333 10.8486 10.8486 13.8333 7.16667 13.8333C3.48477 13.8333 0.5 10.8486 0.5 7.16667C0.5 3.48477 3.48477 0.5 7.16667 0.5C10.8486 0.5 13.8333 3.48477 13.8333 7.16667Z"
            stroke="currentColor"
            stroke-width="1.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <svg
          v-else-if="statusIcon === 'error'"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M18.33 10A8.33 8.33 0 1 0 1.67 10a8.33 8.33 0 0 0 16.66 0Z"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="1.5"
          />
          <path
            d="M12.5 7.5 7.5 12.5M12.5 12.5 7.5 7.5"
            style="stroke: var(--ban-knock)"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <svg
          v-else
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M18.33 10A8.33 8.33 0 1 0 1.67 10a8.33 8.33 0 0 0 16.66 0Z"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="1.5"
          />
          <path
            d="M6.67 10.42 8.82 12.57c.18.18.48.16.63-.05l3.88-5.44"
            style="stroke: var(--ban-knock)"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </slot>
    </span>
    <div :class="styles.text">
      <span :class="styles.title"><span
        v-if="resolvedIntentLabel"
        :class="styles.srOnly"
      >{{ `${resolvedIntentLabel}: ` }}</span><slot name="title">{{ title }}</slot></span>
      <template v-if="description && (descriptionText != null || $slots.descriptionText)">
        <span :class="styles.separator" aria-hidden="true">∙</span>
        <span :class="styles.description"><slot name="descriptionText">{{ descriptionText }}</slot></span>
      </template>
    </div>
    <LinkButton
      v-if="linkButton && (actionLabel != null || $slots.actionLabel)"
      :class="styles.action"
      default-underline
      :left-icon="false"
      :label="actionLabel"
      @click="onAction"
    >
      <template v-if="$slots.actionLabel" #default><slot name="actionLabel" /></template>
      <template #swapRightIcon>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M8.33 5.83 11.91 9.41a.83.83 0 0 1 0 1.18L8.33 14.17"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </template>
    </LinkButton>
    <CloseButton v-if="dismissIcon" :class="styles.dismiss" :label="dismissAriaLabel" @click="dismiss" />
  </div>
</template>
