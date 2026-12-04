<script setup lang="ts">
import { computed, getCurrentInstance, useSlots } from 'vue';
import { clsx } from 'clsx';
import type { OrvainMessageKey } from '@orvain/utils';
import IconBase from '../Icon/IconBase.vue';
import { iconAlertTriangle, iconCheckCircleSolid, iconChevronRightSoft, iconCloseCircleSolid, iconHappy, iconInfoCircle, iconAiSparkleRounded } from '@orvain/icons';
import { useDismissWithExit } from '../../internal/useDismissWithExit';
import { enCommon, enNavigationBanner } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import Link from '../Link/Link.vue';
import CloseButton from '../../internal/CloseButton.vue';
import styles from '@orvain/styles/components/Alert/AlertBar.module.css';

/** Figma "🚦 Status" plus the code-only `insight`: one AI-written sentence (sparkle glyph, AI accent tint). */
export type BannerIntent = 'error' | 'warning' | 'success' | 'information' | 'feature' | 'insight';
export type BannerAppearance = 'filled' | 'light' | 'lighter' | 'stroke';
export type BannerShape = 'bar' | 'card';

/** Internal: the `bar` look of Alert. */
export interface AlertBarProps {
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
  /** Figma "Dismiss Icon" axis — show the dismiss button. */
  dismissIcon?: boolean;
  /** Accessible name for the icon-only dismiss button. Default `common.dismiss` ("Dismiss"). */
  dismissAriaLabel?: string;
  /**
   * Visually hidden prefix read before the title ("Error: …") so screen
   * readers hear the intent, which is otherwise shown only by colour and
   * icon. Defaults to the intent name (`navigation.banner.<intent>`); pass `''` to omit.
   */
  intentLabel?: string;
  /** Live-region role. Defaults to `alert` for errors and `status` otherwise; pass `''` for none (a static tip). */
  role?: string;
  /** `bar` (default, Figma) or `card` (website inline tip). */
  shape?: BannerShape;
}

/** @deprecated Use `AlertProps` with `look="bar"`. */
export interface BannerProps extends AlertBarProps {
  /** Action button click handler. */
  onAction?: (event: MouseEvent) => void;
  /** Dismiss button click handler. */
  onDismiss?: () => void;
}

const props = withDefaults(defineProps<AlertBarProps>(), {
  intent: 'error',
  appearance: 'filled',
  leftIcon: true,
  description: true,
  linkButton: true,
  dismissIcon: true,
  dismissAriaLabel: undefined,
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
  /** Any action after the text, e.g. a round icon button (↗) instead of the text link. */
  action?(): unknown;
}>();

const slots = useSlots();
/** `dismiss`: the × was pressed (after the exit animation). `action`: the link button was pressed. */
const emit = defineEmits<{ (e: 'dismiss'): void; (e: 'action', event: MouseEvent): void }>();
const instance = getCurrentInstance();
const { el: rootEl, dismiss } = useDismissWithExit(() => (instance?.vnode.props?.onDismiss ? () => emit('dismiss') : undefined));

const INTENT_CLASS: Record<BannerIntent, string> = {
  error:       styles.intentError!,
  warning:     styles.intentWarning!,
  success:     styles.intentSuccess!,
  information: styles.intentInformation!,
  feature:     styles.intentFeature!,
  insight:     styles.intentInsight!,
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

const resolvedRole = computed(() =>
  props.role === '' ? undefined : (props.role ?? (props.intent === 'error' ? 'alert' : 'status')),
);

const INTENT_LABEL_KEY = {
  error:       'navigation.banner.error',
  warning:     'navigation.banner.warning',
  success:     'navigation.banner.success',
  information: 'navigation.banner.information',
  feature:     'navigation.banner.feature',
  insight:     'navigation.banner.insight',
} as const satisfies Record<BannerIntent, OrvainMessageKey>;

const t = useMessages(enCommon, enNavigationBanner);
const resolvedIntentLabel = computed(() => props.intentLabel ?? t(INTENT_LABEL_KEY[props.intent]));

/*
 * The status icons come from the icon set (24px grid), stroked at 1.8 so they draw 1.5px at 20px.
 * Success and Error are the set's filled discs: the check / X is a hole, and `discKnock` paints
 * --ban-knock behind it (intent colour on the white Filled disc, white on the intent-coloured disc elsewhere).
 * Error is an x-circle (QA review: a check says "done"). Feature uses the happy face on every
 * appearance — Figma's Feature/Filled layer is filled white by mistake and
 * exports as a plain disc; the intended glyph is the outline face.
 */
const statusIcon = computed<'warning' | 'information' | 'feature' | 'insight' | 'error' | 'check'>(() => {
  if (props.intent === 'warning') return 'warning';
  if (props.intent === 'information') return 'information';
  if (props.intent === 'feature') return 'feature';
  if (props.intent === 'insight') return 'insight';
  if (props.intent === 'error') return 'error';
  return 'check';
});
</script>

<template>
  <div ref="rootEl" :role="resolvedRole" :class="rootClass">
    <span v-if="showLeftIcon" :class="styles.icon" aria-hidden="true">
      <slot name="swapLeftIcon">
        <IconBase v-if="statusIcon === 'warning'" :icon="iconAlertTriangle" :size="20" :stroke-width="1.8" />
        <IconBase v-else-if="statusIcon === 'information'" :icon="iconInfoCircle" :size="20" :stroke-width="1.8" />
        <!-- `happy` is drawn on a 14.33 grid: 1.075 there is 1.5px at 20px. -->
        <IconBase v-else-if="statusIcon === 'feature'" :icon="iconHappy" :size="20" :stroke-width="1.075" />
        <IconBase v-else-if="statusIcon === 'insight'" :icon="iconAiSparkleRounded" :size="20" :stroke-width="1.8" />
        <IconBase v-else :icon="statusIcon === 'error' ? iconCloseCircleSolid : iconCheckCircleSolid" :size="20" :stroke-width="1.8" :class="styles.discKnock" />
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
    <span v-if="$slots.action" :class="styles.actionSlot"><slot name="action" /></span>
    <Link
      v-if="linkButton && (actionLabel != null || $slots.actionLabel)"
      variant="standalone"
      :class="styles.action"
      underline="always"
      leading-icon="none"
      @click="(e: MouseEvent) => emit('action', e)"
    >
      <slot name="actionLabel">{{ actionLabel }}</slot>
      <template #trailingIcon>
        <IconBase :icon="iconChevronRightSoft" :size="20" :stroke-width="1.8" />
      </template>
    </Link>
    <CloseButton v-if="dismissIcon" :class="styles.dismiss" :label="dismissAriaLabel ?? t('common.dismiss')" @click="dismiss" />
  </div>
</template>
