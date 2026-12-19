<script setup lang="ts">
import { computed, getCurrentInstance, useSlots } from 'vue';
import { clsx } from 'clsx';
import type { OrvainMessageKey } from '@orvain/utils';
import IconBase from '../Icon/IconBase.vue';
import { iconChevronRightSoft } from '@orvain/icons';
import { ALERT_CARD_GLYPHS, STATUS_GLYPH } from './glyphs';
import { AiMark } from '../AiMark';
import { useDismissWithExit } from '../../internal/useDismissWithExit';
import { enCommon, enNavigationBanner } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import Link from '../Link/Link.vue';
import CloseButton from '../../internal/CloseButton.vue';
import styles from '@orvain/styles/components/Alert/AlertBar.module.css';

/** Figma "🚦 Status" plus the code-only `insight`: one AI-written sentence (the AI Star mark, AI accent tint). */
export type BannerIntent = 'error' | 'warning' | 'success' | 'information' | 'feature' | 'insight';
/** `soft` (default): the lightest grey bar. `solid`: the bar filled with the status colour, for loud page-wide news. */
export type BannerAppearance = 'soft' | 'solid';

/** Internal: the `bar` look of Alert. Hook: `data-stack="narrow"` on it stacks it as on a phone when its container is 480px or less. */
export interface AlertBarProps {
  /** Figma "🚦 Status" axis. */
  intent?: BannerIntent;
  /** `soft` (default) or `solid`. */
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
}

const props = withDefaults(defineProps<AlertBarProps>(), {
  intent: 'error',
  appearance: 'soft',
  leftIcon: true,
  description: true,
  linkButton: true,
  dismissIcon: true,
  dismissAriaLabel: undefined,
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
  soft:  styles.appSoft!,
  solid: styles.appSolid!,
};

const rootClass = computed(() =>
  clsx(styles.root, INTENT_CLASS[props.intent], APPEARANCE_CLASS[props.appearance]),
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

/** The banner draws the same status set as the alert cards and toasts (one icon per case), a little larger. */
const BAR_GLYPH: Record<Exclude<BannerIntent, 'insight'>, keyof typeof ALERT_CARD_GLYPHS> = {
  information: STATUS_GLYPH.info,
  success: STATUS_GLYPH.success,
  warning: STATUS_GLYPH.warning,
  error: STATUS_GLYPH.error,
  feature: STATUS_GLYPH.update,
};
</script>

<template>
  <div ref="rootEl" :role="resolvedRole" :class="rootClass">
    <span v-if="showLeftIcon" :class="styles.icon" aria-hidden="true">
      <slot name="swapLeftIcon">
        <AiMark v-if="intent === 'insight'" appearance="star" size="xs" />
        <IconBase v-else :icon="ALERT_CARD_GLYPHS[BAR_GLYPH[intent]]" :size="20" :stroke-width="1.6" />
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
